import { logger } from '../../logging/logger.js';

export interface RetryOptions {
  attempts: number;
  baseDelayMs: number;
  maxDelayMs?: number;
  backoffFactor?: number;
  retryableErrors?: (error: Error) => boolean;
}

const DEFAULT_OPTIONS: Required<RetryOptions> = {
  attempts: 3,
  baseDelayMs: 1000,
  maxDelayMs: 10000,
  backoffFactor: 2,
  retryableErrors: () => true,
};

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  options: Partial<RetryOptions> = {},
  context?: { requestId?: string; stepName?: string }
): Promise<T> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= opts.attempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));

      if (attempt === opts.attempts || !opts.retryableErrors(lastError)) {
        throw lastError;
      }

      const delayMs = Math.min(
        opts.baseDelayMs * Math.pow(opts.backoffFactor, attempt - 1),
        opts.maxDelayMs
      );

      logger.warn(
        {
          ...context,
          attempt,
          maxAttempts: opts.attempts,
          delayMs,
          error: lastError.message,
        },
        `Retry attempt ${attempt}/${opts.attempts}, waiting ${delayMs}ms`
      );

      await delay(delayMs);
    }
  }

  throw lastError;
}
