import jwt from 'jsonwebtoken';

interface AccessTokenPayload {
  sub: string; // user ID
  role: 'student' | 'teacher' | 'admin';
  tenant: string; // tenant slug
  type: 'access';
}

interface RefreshTokenPayload {
  sub: string; // user ID
  role: 'student' | 'teacher' | 'admin';
  tenant: string; // tenant slug
  type: 'refresh';
}

/**
 * Generate an access token (short-lived)
 */
export function generateAccessToken(
  userId: string,
  role: 'student' | 'teacher' | 'admin',
  tenant: string
): string {
  const payload: AccessTokenPayload = {
    sub: userId,
    role,
    tenant,
    type: 'access',
  };

  return jwt.sign(payload, process.env.JWT_SECRET || 'secret', {
    expiresIn: process.env.JWT_ACCESS_EXPIRY || '15m',
    algorithm: 'HS256',
  });
}

/**
 * Generate a refresh token (long-lived)
 */
export function generateRefreshToken(
  userId: string,
  role: 'student' | 'teacher' | 'admin',
  tenant: string
): string {
  const payload: RefreshTokenPayload = {
    sub: userId,
    role,
    tenant,
    type: 'refresh',
  };

  return jwt.sign(payload, process.env.JWT_REFRESH_SECRET || 'refresh-secret', {
    expiresIn: process.env.JWT_REFRESH_EXPIRY || '7d',
    algorithm: 'HS256',
  });
}

/**
 * Verify and decode an access token
 */
export function verifyAccessToken(token: string): AccessTokenPayload {
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'secret', {
      algorithms: ['HS256'],
    });

    if (typeof payload === 'string') {
      throw new Error('Invalid token format');
    }

    if (payload.type !== 'access') {
      throw new Error('Invalid token type');
    }

    return payload as AccessTokenPayload;
  } catch (error) {
    throw new Error(`Invalid access token: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Verify and decode a refresh token
 */
export function verifyRefreshToken(token: string): RefreshTokenPayload {
  try {
    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET || 'refresh-secret', {
      algorithms: ['HS256'],
    });

    if (typeof payload === 'string') {
      throw new Error('Invalid token format');
    }

    if (payload.type !== 'refresh') {
      throw new Error('Invalid token type');
    }

    return payload as RefreshTokenPayload;
  } catch (error) {
    throw new Error(`Invalid refresh token: ${error instanceof Error ? error.message : String(error)}`);
  }
}
