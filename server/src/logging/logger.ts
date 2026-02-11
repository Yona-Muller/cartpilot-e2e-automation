import { createRequire } from 'module';
import { config } from '../config/index.js';
import { requestContext } from './requestContext.js';

const require = createRequire(import.meta.url);
const pino = require('pino') as typeof import('pino').default;

const baseLogger = pino({
  level: config.logLevel,
  transport:
    config.nodeEnv === 'development'
      ? { target: 'pino-pretty', options: { colorize: true } }
      : undefined,
});

export const logger = new Proxy(baseLogger, {
  get(target, prop, receiver) {
    const value = Reflect.get(target, prop, receiver);
    if (typeof value === 'function' && ['info', 'error', 'warn', 'debug', 'trace', 'fatal'].includes(prop as string)) {
      return (...args: unknown[]) => {
        const ctx = requestContext.getStore();
        if (ctx?.requestId) {
          const child = target.child({ requestId: ctx.requestId });
          return (child as unknown as Record<string, Function>)[prop as string](...args);
        }
        return (value as Function).apply(target, args);
      };
    }
    return value;
  },
});
