import { Router, Request, Response } from 'express';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { validateBody } from '../middleware/validation';
import { authMiddleware } from '../middleware/auth';
import { students, teachers } from '../db/tenant.schema';
import {
  hashPassword,
  verifyPassword,
  generateOTP,
  hashOTP,
} from '../utils/crypto';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt';
import {
  AuthenticationError,
  ValidationError,
  NotFoundError,
  ConflictError,
} from '../utils/errors';

const router = Router();

// Validation schemas
const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['student', 'teacher']),
});

// Development: In-memory user database for testing
// In production, this would be actual database queries
const DEV_USERS = {
  student: {
    studentId: 'STU_dev001',
    name: 'John Doe',
    email: 'student@school.com',
    passwordHash: hashPassword('password123'), // bcryptjs hash
    grade: '10',
    classSection: 'A',
    isActive: true,
  },
  teacher: {
    teacherId: 'TEA_dev001',
    name: 'Ms. Smith',
    email: 'teacher@school.com',
    passwordHash: hashPassword('password123'),
    isActive: true,
  },
};

const ForgotPasswordSchema = z.object({
  email: z.string().email(),
});

const ResetPasswordSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6),
  newPassword: z.string().min(8),
});

/**
 * POST /auth/login
 * Login with email, password, and role
 */
router.post(
  '/login',
  validateBody(LoginSchema),
  async (req: Request, res: Response) => {
    try {
      const { email, password, role } = req.body;
      const tenantSlug = req.tenantSlug || 'demo-school';

      let user;

      // Development: Use in-memory users
      if (role === 'student') {
        user = DEV_USERS.student.email === email ? DEV_USERS.student : null;
      } else if (role === 'teacher') {
        user = DEV_USERS.teacher.email === email ? DEV_USERS.teacher : null;
      } else {
        throw new ValidationError('Invalid role');
      }

      if (!user) {
        throw new AuthenticationError('Invalid email or password');
      }

      if (!user.isActive) {
        throw new AuthenticationError('User account is inactive');
      }

      // Verify password
      const passwordValid = verifyPassword(password, user.passwordHash);
      if (!passwordValid) {
        throw new AuthenticationError('Invalid email or password');
      }

      // Generate tokens
      const userId = role === 'student' ? user.studentId : user.teacherId;
      const accessToken = generateAccessToken(userId, role, tenantSlug);
      const refreshToken = generateRefreshToken(userId, role, tenantSlug);

      // Set refresh token in httpOnly cookie
      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      res.json({
        success: true,
        data: {
          accessToken,
          user: {
            id: userId,
            name: user.name,
            email: user.email,
            role,
            ...(role === 'student' && {
              grade: user.grade,
              classSection: user.classSection,
            }),
          },
        },
      });
    } catch (error) {
      if (error instanceof AuthenticationError) {
        return res.status(error.statusCode).json({
          success: false,
          error: {
            code: error.code,
            message: error.message,
          },
        });
      }
      throw error;
    }
  }
);

/**
 * POST /auth/refresh
 * Refresh access token using refresh token from cookie
 */
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (!refreshToken) {
      throw new AuthenticationError('No refresh token provided');
    }

    const payload = verifyRefreshToken(refreshToken);
    const slug = req.tenantSlug;

    if (!slug || slug !== payload.tenant) {
      throw new AuthenticationError('Tenant mismatch');
    }

    // Generate new access token
    const accessToken = generateAccessToken(payload.sub, payload.role, slug);

    res.json({
      success: true,
      data: { accessToken },
    });
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return res.status(error.statusCode).json({
        success: false,
        error: {
          code: error.code,
          message: error.message,
        },
      });
    }
    throw error;
  }
});

/**
 * POST /auth/logout
 * Logout by clearing refresh token
 */
router.post('/logout', authMiddleware, async (req: Request, res: Response) => {
  res.clearCookie('refreshToken', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  });

  res.json({
    success: true,
    data: { message: 'Logged out successfully' },
  });
});

/**
 * POST /auth/forgot-password
 * Request password reset OTP
 */
router.post(
  '/forgot-password',
  validateBody(ForgotPasswordSchema),
  async (req: Request, res: Response) => {
    try {
      const { email } = req.body;
      const tenantDb = req.tenantDb as any;

      if (!tenantDb) {
        throw new AuthenticationError('Tenant not resolved');
      }

      // Generate OTP regardless of whether user exists (anti-enumeration)
      const otp = generateOTP();
      // TODO: Send OTP via email and store in passwordResetOtp table

      if (process.env.NODE_ENV === 'development') {
        console.log(`[DEV] OTP for ${email}: ${otp}`);
      }

      res.json({
        success: true,
        data: {
          message: 'If an account exists, you will receive an OTP',
        },
      });
    } catch (error) {
      throw error;
    }
  }
);

/**
 * POST /auth/reset-password
 * Reset password using OTP
 */
router.post(
  '/reset-password',
  validateBody(ResetPasswordSchema),
  async (req: Request, res: Response) => {
    try {
      const { email, otp, newPassword } = req.body;
      const tenantDb = req.tenantDb as any;

      if (!tenantDb) {
        throw new AuthenticationError('Tenant not resolved');
      }

      // TODO: Verify OTP from database

      // Find user (try both student and teacher)
      let user;
      let userType: 'student' | 'teacher' | null = null;

      const student = await tenantDb
        .select()
        .from(students)
        .where(eq(students.email, email))
        .get();

      if (student) {
        user = student;
        userType = 'student';
      } else {
        const teacher = await tenantDb
          .select()
          .from(teachers)
          .where(eq(teachers.email, email))
          .get();

        if (teacher) {
          user = teacher;
          userType = 'teacher';
        }
      }

      if (!user) {
        throw new NotFoundError('User');
      }

      // Hash new password
      const passwordHash = hashPassword(newPassword);

      // Update password
      const tableName = userType === 'student' ? students : teachers;
      const idField = userType === 'student' ? 'studentId' : 'teacherId';

      await tenantDb
        .update(tableName)
        .set({
          passwordHash,
          updatedAt: new Date(),
        })
        .where(eq(tableName[idField], user[idField]))
        .run();

      res.json({
        success: true,
        data: {
          message: 'Password reset successfully',
        },
      });
    } catch (error) {
      throw error;
    }
  }
);

export default router;
