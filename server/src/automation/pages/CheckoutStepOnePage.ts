import { BasePage } from './BasePage.js';
import { SELECTORS } from '../selectors.js';
import { waitForVisible } from '../helpers/waitHelpers.js';
import { config } from '../../config/index.js';
import { logger } from '../../logging/logger.js';

export class CheckoutPage extends BasePage {
  protected readonly pageUrl = '/checkout';

  async waitForReady(): Promise<void> {
    await waitForVisible(this.page, SELECTORS.checkout.shippingForm);
  }

  async fillShippingForm(): Promise<void> {
    const fullName = `${config.account.firstName} ${config.account.lastName}`;
    await this.fill(SELECTORS.checkout.shippingFullName, fullName);
    await this.fill(SELECTORS.checkout.shippingAddress, config.account.address);
    await this.fill(SELECTORS.checkout.shippingCity, config.account.city);
    await this.fill(SELECTORS.checkout.shippingState, config.account.state);
    await this.fill(SELECTORS.checkout.shippingZip, config.account.zipcode);
    await this.fill(SELECTORS.checkout.shippingCountry, config.account.country);
    logger.info({ requestId: this.requestId }, 'Shipping form filled');
  }

  async submitShipping(): Promise<void> {
    await this.click(SELECTORS.checkout.shippingSubmit);
    // Wait for step 2 (payment form) to appear
    await waitForVisible(this.page, SELECTORS.checkout.paymentForm, 10000);
  }

  async fillPaymentForm(): Promise<void> {
    await this.fill(SELECTORS.checkout.paymentName, config.payment.nameOnCard);
    await this.fill(SELECTORS.checkout.paymentCardNumber, config.payment.cardNumber);
    await this.fill(SELECTORS.checkout.paymentExpiry, config.payment.expiry);
    await this.fill(SELECTORS.checkout.paymentCvv, config.payment.cvv);
    logger.info({ requestId: this.requestId }, 'Payment form filled');
  }

  async submitPayment(): Promise<void> {
    await this.click(SELECTORS.checkout.paymentSubmit);
    // Wait for step 3 (review) to appear
    await waitForVisible(this.page, SELECTORS.checkout.review, 10000);
  }

  async confirmOrder(): Promise<void> {
    await this.click(SELECTORS.checkout.confirmBtn);
    // Wait for redirect to order confirmation page
    await this.page.waitForURL(/\/order-confirmation\//, { timeout: 15000 });
  }
}
