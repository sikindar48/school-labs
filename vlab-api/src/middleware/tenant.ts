import { Request, Response, NextFunction } from 'express';

declare global {
  namespace Express {
    interface Request {
      tenantSlug?: string;
      tenantDb?: any;
    }
  }
}

/**
 * Tenant resolver middleware
 * For development: resolves tenant from domain or header
 * For production: would resolve from subdomain or database
 */
export function tenantMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    // Development mode: accept tenant from header or use default
    const tenantSlug = req.headers['x-tenant-slug'] as string || 'demo-school';
    
    // In development, we can use in-memory database or file-based SQLite
    // In production, this would fetch the tenant's database connection from a registry
    
    req.tenantSlug = tenantSlug;
    
    // For now, attach a mock database object
    // In production, this would be the actual tenant database connection
    req.tenantDb = {
      select: () => ({
        from: () => ({
          where: () => ({
            get: async () => null,
          }),
        }),
      }),
      update: () => ({
        set: () => ({
          where: () => ({
            run: async () => null,
          }),
        }),
      }),
      insert: () => ({
        values: () => ({
          returning: () => ({
            get: async () => null,
          }),
        }),
      }),
    };
    
    next();
  } catch (error) {
    console.error('[TENANT MIDDLEWARE ERROR]', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'TENANT_ERROR',
        message: 'Failed to resolve tenant',
      },
    });
  }
}
