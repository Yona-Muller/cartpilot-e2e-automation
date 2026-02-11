import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

export interface Config {
  port: number;
  nodeEnv: string;
  target: {
    baseUrl: string;
    email: string;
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
  account: {
    name: string;
    firstName: string;
    lastName: string;
    address: string;
    city: string;
    state: string;
    zipcode: string;
    country: string;
    mobile: string;
  };
  payment: {
    nameOnCard: string;
    cardNumber: string;
    cvc: string;
    expiryMonth: string;
    expiryYear: string;
  };
}

export const config: Config = Object.freeze({
  port: parseInt(process.env.PORT || '3001', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  target: {
    baseUrl: process.env.TARGET_BASE_URL || 'https://automationexercise.com',
    email: process.env.TARGET_EMAIL || 'cartpilot_test@testmail.com',
    password: process.env.TARGET_PASSWORD || 'CartPilot123!',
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
  account: {
    name: process.env.ACCOUNT_NAME || 'Cart Pilot',
    firstName: process.env.ACCOUNT_FIRST_NAME || 'Cart',
    lastName: process.env.ACCOUNT_LAST_NAME || 'Pilot',
    address: process.env.ACCOUNT_ADDRESS || '123 Automation Ave',
    city: process.env.ACCOUNT_CITY || 'Tel Aviv',
    state: process.env.ACCOUNT_STATE || 'IL',
    zipcode: process.env.ACCOUNT_ZIPCODE || '6100000',
    country: process.env.ACCOUNT_COUNTRY || 'Israel',
    mobile: process.env.ACCOUNT_MOBILE || '0501234567',
  },
  payment: {
    nameOnCard: process.env.PAYMENT_NAME_ON_CARD || 'Cart Pilot',
    cardNumber: process.env.PAYMENT_CARD_NUMBER || '4111111111111111',
    cvc: process.env.PAYMENT_CVC || '123',
    expiryMonth: process.env.PAYMENT_EXPIRY_MONTH || '12',
    expiryYear: process.env.PAYMENT_EXPIRY_YEAR || '2030',
  },
});
