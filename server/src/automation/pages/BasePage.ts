import { Page } from 'playwright';
import { config } from '../../config/index.js';
import { logger } from '../../logging/logger.js';
import path from 'path';
import fs from 'fs';

export abstract class BasePage {
  constructor(
    protected readonly page: Page,
    protected readonly requestId: string
  ) {}

  protected abstract readonly pageUrl: string;

  async navigate(): Promise<void> {
    const url = config.saucedemo.baseUrl + this.pageUrl;
    logger.debug({ requestId: this.requestId, url }, 'Navigating to page');
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  async screenshot(name: string): Promise<string> {
    // Ensure screenshot directory exists
    if (!fs.existsSync(config.screenshotDir)) {
      fs.mkdirSync(config.screenshotDir, { recursive: true });
    }

    const filename = `${this.requestId}-${name}.png`;
    const filePath = path.join(config.screenshotDir, filename);

    await this.page.screenshot({ path: filePath, fullPage: true });
    logger.info({ requestId: this.requestId, filename }, 'Screenshot saved');
    return filename;
  }

  async getText(selector: string): Promise<string> {
    const el = await this.page.waitForSelector(selector, { state: 'visible' });
    return (await el?.textContent()) || '';
  }

  async getAttribute(selector: string, attr: string): Promise<string | null> {
    const el = await this.page.waitForSelector(selector, { state: 'visible' });
    return el?.getAttribute(attr) ?? null;
  }

  async click(selector: string): Promise<void> {
    await this.page.click(selector);
  }

  async fill(selector: string, value: string): Promise<void> {
    await this.page.fill(selector, value);
  }

  async isVisible(selector: string): Promise<boolean> {
    return this.page.isVisible(selector);
  }
}
