import { BasePage } from './BasePage.js';
import { SELECTORS } from '../selectors.js';
import { waitForVisible, waitForNavigation } from '../helpers/waitHelpers.js';

export interface OrderSummary {
  itemTotal: string;
  tax: string;
  total: string;
}

export class CheckoutStepTwoPage extends BasePage {
  protected readonly pageUrl = '/checkout-step-two.html';

  async waitForReady(): Promise<void> {
    await waitForVisible(this.page, SELECTORS.checkoutStepTwo.finishButton);
  }

  async getOrderSummary(): Promise<OrderSummary> {
    return {
      itemTotal: await this.getText(SELECTORS.checkoutStepTwo.itemTotal),
      tax: await this.getText(SELECTORS.checkoutStepTwo.tax),
      total: await this.getText(SELECTORS.checkoutStepTwo.total),
    };
  }

  async finish(): Promise<void> {
    await this.click(SELECTORS.checkoutStepTwo.finishButton);
    await waitForNavigation(this.page, /checkout-complete\.html/);
  }
}
