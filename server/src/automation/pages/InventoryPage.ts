import { BasePage } from './BasePage.js';
import { SELECTORS } from '../selectors.js';
import { waitForVisible, waitForNavigation } from '../helpers/waitHelpers.js';
import { normalizeProduct, Product, RawProductData } from '../../domain/Product.js';
import { config } from '../../config/index.js';

export class InventoryPage extends BasePage {
  protected readonly pageUrl = '/inventory.html';

  async waitForReady(): Promise<void> {
    await waitForVisible(this.page, SELECTORS.inventory.container);
  }

  async scrapeAllProducts(): Promise<Product[]> {
    await this.waitForReady();

    const rawProducts: RawProductData[] = await this.page.$$eval(
      SELECTORS.inventory.item,
      (items, baseUrl) => {
        return items.map((item) => {
          const nameEl = item.querySelector('.inventory_item_name');
          const priceEl = item.querySelector('.inventory_item_price');
          const imgEl = item.querySelector('.inventory_item_img img') as HTMLImageElement | null;
          const linkEl = item.querySelector('a');

          return {
            titleText: nameEl?.textContent?.trim() || '',
            priceText: priceEl?.textContent?.trim() || '',
            imageUrl: imgEl?.src || '',
            productUrl: linkEl?.href || baseUrl,
          };
        });
      },
      config.saucedemo.baseUrl
    );

    return rawProducts.map(normalizeProduct);
  }

  async addToCartByProductId(productSlug: string): Promise<void> {
    const selector = `[data-test="add-to-cart-${productSlug}"]`;
    await this.click(selector);
  }

  async getCartBadgeCount(): Promise<number> {
    const visible = await this.isVisible(SELECTORS.inventory.cartBadge);
    if (!visible) return 0;
    const text = await this.getText(SELECTORS.inventory.cartBadge);
    return parseInt(text, 10) || 0;
  }

  async goToCart(): Promise<void> {
    await this.click(SELECTORS.inventory.cartLink);
    await waitForNavigation(this.page, /cart\.html/);
  }
}
