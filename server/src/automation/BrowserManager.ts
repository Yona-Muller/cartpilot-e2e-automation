import { Browser, BrowserContext, Page, chromium } from 'playwright';
import { config } from '../config/index.js';
import { logger } from '../logging/logger.js';

export class BrowserManager {
  private browser: Browser | null = null;
  private context: BrowserContext | null = null;

  async launch(headless?: boolean): Promise<void> {
    const isHeadless = headless ?? config.browser.headless;
    logger.info({ headless: isHeadless }, 'Launching browser');

    this.browser = await chromium.launch({ headless: isHeadless });
    this.context = await this.browser.newContext({
      viewport: { width: 1280, height: 720 },
    });
  }

  async newPage(): Promise<Page> {
    if (!this.context) {
      throw new Error('Browser not launched. Call launch() first.');
    }
    const page = await this.context.newPage();
    page.setDefaultTimeout(config.browser.defaultTimeoutMs);
    return page;
  }

  async close(): Promise<void> {
    try {
      if (this.context) {
        await this.context.close();
        this.context = null;
      }
      if (this.browser) {
        await this.browser.close();
        this.browser = null;
      }
    } catch (err) {
      logger.warn({ err }, 'Error closing browser');
    }
  }

  isRunning(): boolean {
    return this.browser !== null && this.browser.isConnected();
  }
}
