import { BasePage } from './BasePage.js';
import { SELECTORS } from '../selectors.js';
import { waitForVisible } from '../helpers/waitHelpers.js';

export interface CartItemData {
  name: string;
  price: string;
  quantity: string;
}

export class CartPage extends BasePage {
  protected readonly pageUrl = '/view_cart';

  async waitForReady(): Promise<void> {
    // Wait for either cart table or empty cart message
    await this.page.waitForLoadState('networkidle', { timeout: 10000 });
  }

  async isEmpty(): Promise<boolean> {
    return this.isVisible(SELECTORS.cart.emptyCartText);
  }

  async getCartItems(): Promise<CartItemData[]> {
    const hasTable = await this.isVisible(SELECTORS.cart.cartInfoTable);
    if (!hasTable) return [];

    return this.page.$$eval(SELECTORS.cart.cartRow, (rows) => {
      return rows
        .filter((row) => row.querySelector('.cart_description'))
        .map((row) => ({
          name: row.querySelector('.cart_description h4 a')?.textContent?.trim() || '',
          price: row.querySelector('.cart_price p')?.textContent?.trim() || '',
          quantity: row.querySelector('.cart_quantity button')?.textContent?.trim() || '1',
        }));
    });
  }

  async proceedToCheckout(): Promise<void> {
    await this.click(SELECTORS.cart.checkoutButton);

    // If not logged in, a modal appears — check for it
    try {
      const modalVisible = await this.page.waitForSelector(
        SELECTORS.cart.checkoutModal,
        { state: 'visible', timeout: 3000 }
      );
      if (modalVisible) {
        // Click "Register / Login" link in modal
        await this.click(SELECTORS.cart.registerLoginLink);
        await this.page.waitForLoadState('networkidle', { timeout: 10000 });
        return; // Caller should handle login flow
      }
    } catch {
      // No modal = already logged in, proceeded to checkout page
    }

    await this.page.waitForLoadState('networkidle', { timeout: 10000 });
  }
}
