import { BasePage } from './BasePage.js';
import { SELECTORS } from '../selectors.js';
import { waitForVisible, waitForNavigation } from '../helpers/waitHelpers.js';
import { ShippingDetails } from '../../domain/Order.js';
import { AutomationError } from '../../api/middleware/errorHandler.js';

export class CheckoutStepOnePage extends BasePage {
  protected readonly pageUrl = '/checkout-step-one.html';

  async waitForReady(): Promise<void> {
    await waitForVisible(this.page, SELECTORS.checkoutStepOne.continueButton);
  }

  async fillShippingDetails(details: ShippingDetails): Promise<void> {
    await this.fill(SELECTORS.checkoutStepOne.firstNameInput, details.firstName);
    await this.fill(SELECTORS.checkoutStepOne.lastNameInput, details.lastName);
    await this.fill(SELECTORS.checkoutStepOne.postalCodeInput, details.postalCode);
  }

  async continue(): Promise<void> {
    await this.click(SELECTORS.checkoutStepOne.continueButton);

    try {
      await waitForNavigation(this.page, /checkout-step-two\.html/, 10000);
    } catch {
      const errorMsg = await this.getErrorMessage();
      throw new AutomationError(
        errorMsg || 'Failed to proceed to checkout step 2',
        'FILLING_SHIPPING'
      );
    }
  }

  async getErrorMessage(): Promise<string | null> {
    const visible = await this.isVisible(SELECTORS.checkoutStepOne.errorMessage);
    if (!visible) return null;
    return this.getText(SELECTORS.checkoutStepOne.errorMessage);
  }
}
