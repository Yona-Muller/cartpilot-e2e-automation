import { BasePage } from './BasePage.js';
import { SELECTORS } from '../selectors.js';
import { waitForVisible, waitForNavigation } from '../helpers/waitHelpers.js';

export interface CartItemData {
  name: string;
  price: string;
  quantity: string;
}

export class CartPage extends BasePage {
  protected readonly pageUrl = '/cart.html';

  async waitForReady(): Promise<void> {
    await waitForVisible(this.page, SELECTORS.cart.container);
  }

  async getCartItems(): Promise<CartItemData[]> {
    await this.waitForReady();

    return this.page.$$eval(SELECTORS.cart.item, (items) => {
      return items.map((item) => ({
        name: item.querySelector('.inventory_item_name')?.textContent?.trim() || '',
        price: item.querySelector('.inventory_item_price')?.textContent?.trim() || '',
        quantity: item.querySelector('.cart_quantity')?.textContent?.trim() || '1',
      }));
    });
  }

  async proceedToCheckout(): Promise<void> {
    await this.click(SELECTORS.cart.checkoutButton);
    await waitForNavigation(this.page, /checkout-step-one\.html/);
  }
}
