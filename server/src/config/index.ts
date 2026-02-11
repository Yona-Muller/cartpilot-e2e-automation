import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

export interface Config {
  port: number;
  nodeEnv: string;
  saucedemo: {
    baseUrl: string;
    username: string;
    password: string;
  };
  browser: {
    headless: boolean;
    defaultTimeoutMs: number;
  };
  retry: {
    attempts: number;
    baseDelayMs: number;
  };
  screenshotDir: string;
  logLevel: string;
  shipping: {
    firstName: string;
    lastName: string;
    postalCode: string;
  };
}

export const config: Config = Object.freeze({
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  saucedemo: {
    baseUrl: process.env.SAUCEDEMO_BASE_URL || 'https://www.saucedemo.com',
    username: process.env.SAUCEDEMO_USERNAME || 'standard_user',
    password: process.env.SAUCEDEMO_PASSWORD || 'secret_sauce',
  },
  browser: {
    headless: process.env.BROWSER_HEADLESS !== 'false',
    defaultTimeoutMs: parseInt(process.env.DEFAULT_TIMEOUT_MS || '30000', 10),
  },
  retry: {
    attempts: parseInt(process.env.RETRY_ATTEMPTS || '3', 10),
    baseDelayMs: parseInt(process.env.RETRY_BASE_DELAY_MS || '1000', 10),
  },
  screenshotDir: path.resolve(
    __dirname,
    '../../',
    process.env.SCREENSHOT_DIR || './screenshots'
  ),
  logLevel: process.env.LOG_LEVEL || 'info',
  shipping: {
    firstName: process.env.SHIPPING_FIRST_NAME || 'Cart',
    lastName: process.env.SHIPPING_LAST_NAME || 'Pilot',
    postalCode: process.env.SHIPPING_POSTAL_CODE || '90210',
  },
});
