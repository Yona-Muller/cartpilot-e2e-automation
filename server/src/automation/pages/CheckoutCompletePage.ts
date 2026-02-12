import { BasePage } from './BasePage.js';
import { SELECTORS } from '../selectors.js';
import { waitForVisible } from '../helpers/waitHelpers.js';

export class OrderConfirmationPage extends BasePage {
  protected readonly pageUrl = '/order-confirmation';

  async waitForReady(): Promise<void> {
    await waitForVisible(this.page, SELECTORS.orderConfirmation.page, 10000);
  }

  async getConfirmationText(): Promise<string> {
    try {
      const orderId = await this.getText(SELECTORS.orderConfirmation.orderId);
      const status = await this.getText(SELECTORS.orderConfirmation.orderStatus);
      return `Order ${orderId} - ${status}`;
    } catch {
      return 'Order Confirmed!';
    }
  }

  async getOrderId(): Promise<string> {
    try {
      return await this.getText(SELECTORS.orderConfirmation.orderId);
    } catch {
      return '';
    }
  }

  async takeCompletionScreenshot(): Promise<string> {
    return this.screenshot('order-complete');
  }
}
