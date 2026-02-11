import { BasePage } from './BasePage.js';
import { SELECTORS } from '../selectors.js';
import { waitForVisible } from '../helpers/waitHelpers.js';
import { config } from '../../config/index.js';
import { logger } from '../../logging/logger.js';

export class PaymentPage extends BasePage {
  protected readonly pageUrl = '/payment';

  async waitForReady(): Promise<void> {
    await waitForVisible(this.page, SELECTORS.payment.payButton);
  }

  async fillPaymentDetails(): Promise<void> {
    await this.fill(SELECTORS.payment.nameOnCard, config.payment.nameOnCard);
    await this.fill(SELECTORS.payment.cardNumber, config.payment.cardNumber);
    await this.fill(SELECTORS.payment.cvc, config.payment.cvc);
    await this.fill(SELECTORS.payment.expiryMonth, config.payment.expiryMonth);
    await this.fill(SELECTORS.payment.expiryYear, config.payment.expiryYear);
    logger.info({ requestId: this.requestId }, 'Payment details filled');
  }

  async pay(): Promise<void> {
    await this.click(SELECTORS.payment.payButton);
    await this.page.waitForLoadState('networkidle', { timeout: 15000 });
  }
}
