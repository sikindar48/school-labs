import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { tenantMiddleware } from './middleware/tenant';
import authRoutes from './routes/auth';
import { getEnv } from './utils/env';

const app = express();

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(cookieParser());

// CORS
app.use(
  cors({
    origin: getEnv('FRONTEND_URL', 'http://localhost:5173'),
    credentials: true,
  })
);

// Tenant resolver (must be before auth routes)
app.use(tenantMiddleware);

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(getEnv('RATE_LIMIT_WINDOW_MS', '900000')),
  max: parseInt(getEnv('RATE_LIMIT_MAX_REQUESTS', '100')),
  message: 'Too many requests from this IP, please try again later.',
});

app.use('/api/', limiter);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/auth', authRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Route not found',
    },
  });
});

// Error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[ERROR]', err);

  const status = err.statusCode || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message = err.message || 'Internal server error';

  res.status(status).json({
    success: false,
    error: {
      code,
      message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    },
  });
});

export default app;
