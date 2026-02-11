import { BasePage } from './BasePage.js';
import { SELECTORS } from '../selectors.js';
import { waitForVisible } from '../helpers/waitHelpers.js';

export class CheckoutPage extends BasePage {
  protected readonly pageUrl = '/checkout';

  async waitForReady(): Promise<void> {
    await waitForVisible(this.page, SELECTORS.checkout.placeOrderLink);
  }

  async getDeliveryAddressText(): Promise<string> {
    return this.getText(SELECTORS.checkout.deliveryAddress);
  }

  async addComment(comment: string): Promise<void> {
    await this.fill(SELECTORS.checkout.commentTextarea, comment);
  }

  async placeOrder(): Promise<void> {
    await this.click(SELECTORS.checkout.placeOrderLink);
    await this.page.waitForLoadState('networkidle', { timeout: 10000 });
  }
}
