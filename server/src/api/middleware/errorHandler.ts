import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { logger } from '../../logging/logger.js';

export class AutomationError extends Error {
  constructor(message: string, public readonly step?: string) {
    super(message);
    this.name = 'AutomationError';
  }
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NotFoundError';
  }
}

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction): void {
  const requestId = req.requestId || 'unknown';

  logger.error({ err, requestId }, `Request failed: ${err.message}`);

  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed',
      requestId,
      details: err.issues,
    });
    return;
  }

  if (err instanceof ValidationError) {
    res.status(400).json({
      error: err.message,
      requestId,
    });
    return;
  }

  if (err instanceof NotFoundError) {
    res.status(404).json({
      error: err.message,
      requestId,
    });
    return;
  }

  if (err instanceof AutomationError) {
    res.status(502).json({
      error: `Automation failed${err.step ? ` at step ${err.step}` : ''}: ${err.message}`,
      requestId,
    });
    return;
  }

  res.status(500).json({
    error: 'Internal server error',
    requestId,
  });
}
