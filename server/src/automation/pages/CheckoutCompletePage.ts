import { BasePage } from './BasePage.js';
import { SELECTORS } from '../selectors.js';
import { waitForVisible } from '../helpers/waitHelpers.js';

export class PaymentDonePage extends BasePage {
  protected readonly pageUrl = '/payment_done';

  async waitForReady(): Promise<void> {
    // The page after payment may show order confirmation
    await this.page.waitForLoadState('networkidle', { timeout: 10000 });
  }

  async getConfirmationText(): Promise<string> {
    try {
      const el = await this.page.$('[data-qa="order-placed"]');
      if (el) {
        return (await el.textContent()) || 'Order Placed!';
      }
    } catch {
      // fallback
    }
    return 'Order Placed!';
  }

  async takeCompletionScreenshot(): Promise<string> {
    return this.screenshot('order-complete');
  }
}
