import { BasePage } from './BasePage.js';
import { SELECTORS } from '../selectors.js';
import { waitForVisible } from '../helpers/waitHelpers.js';

export class CheckoutCompletePage extends BasePage {
  protected readonly pageUrl = '/checkout-complete.html';

  async waitForReady(): Promise<void> {
    await waitForVisible(this.page, SELECTORS.checkoutComplete.completeHeader);
  }

  async getConfirmationHeader(): Promise<string> {
    return this.getText(SELECTORS.checkoutComplete.completeHeader);
  }

  async getConfirmationText(): Promise<string> {
    return this.getText(SELECTORS.checkoutComplete.completeText);
  }

  async takeCompletionScreenshot(): Promise<string> {
    return this.screenshot('checkout-complete');
  }
}
