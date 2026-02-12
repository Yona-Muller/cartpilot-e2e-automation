import { BasePage } from './BasePage.js';
import { SELECTORS } from '../selectors.js';
import { waitForVisible } from '../helpers/waitHelpers.js';

export interface CartItemData {
  name: string;
  price: string;
  quantity: string;
}

export class CartPage extends BasePage {
  protected readonly pageUrl = '/cart';

  async waitForReady(): Promise<void> {
    await this.page.waitForLoadState('networkidle', { timeout: 10000 });
  }

  async isEmpty(): Promise<boolean> {
    return this.isVisible(SELECTORS.cart.empty);
  }

  async getCartItems(): Promise<CartItemData[]> {
    const hasItems = await this.isVisible(SELECTORS.cart.item);
    if (!hasItems) return [];

    return this.page.$$eval(SELECTORS.cart.item, (items) => {
      return items.map((item) => ({
        name: item.querySelector('[data-testid="cart-item-title"]')?.textContent?.trim() || '',
        price: item.querySelector('[data-testid="cart-item-price"]')?.textContent?.trim() || '',
        quantity: (item.querySelector('[data-testid="cart-item-quantity"]') as HTMLSelectElement)?.value || '1',
      }));
    });
  }

  async proceedToCheckout(): Promise<void> {
    await this.click(SELECTORS.cart.checkoutBtn);
    await this.page.waitForLoadState('networkidle', { timeout: 10000 });
  }
}
