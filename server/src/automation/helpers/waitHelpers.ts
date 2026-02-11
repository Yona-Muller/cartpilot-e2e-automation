import { Page } from 'playwright';
import { config } from '../../config/index.js';

export async function waitForVisible(
  page: Page,
  selector: string,
  timeoutMs?: number
): Promise<void> {
  await page.waitForSelector(selector, {
    state: 'visible',
    timeout: timeoutMs || config.browser.defaultTimeoutMs,
  });
}

export async function waitForNavigation(
  page: Page,
  urlPattern: string | RegExp,
  timeoutMs?: number
): Promise<void> {
  await page.waitForURL(urlPattern, {
    timeout: timeoutMs || config.browser.defaultTimeoutMs,
  });
}

export async function waitForNetworkIdle(
  page: Page,
  timeoutMs?: number
): Promise<void> {
  await page.waitForLoadState('networkidle', {
    timeout: timeoutMs || config.browser.defaultTimeoutMs,
  });
}
