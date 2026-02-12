import { BasePage } from './BasePage.js';
import { SELECTORS } from '../selectors.js';
import { waitForVisible } from '../helpers/waitHelpers.js';
import { normalizeProduct, Product, RawProductData } from '../../domain/Product.js';
import { config } from '../../config/index.js';
import { logger } from '../../logging/logger.js';

export class ProductsPage extends BasePage {
  protected readonly pageUrl = '/';

  async waitForReady(): Promise<void> {
    await waitForVisible(this.page, SELECTORS.products.productGrid);
  }

  async searchProducts(query: string): Promise<void> {
    await this.fill(SELECTORS.header.searchInput, query);
    await this.click(SELECTORS.header.searchSubmit);
    await this.page.waitForLoadState('networkidle', { timeout: 15000 });
    logger.info({ requestId: this.requestId, query }, 'Search submitted on site');
  }

  async scrapeProducts(): Promise<Product[]> {
    await waitForVisible(this.page, SELECTORS.products.productGrid);

    const rawProducts: RawProductData[] = await this.page.$$eval(
      SELECTORS.products.productCard,
      (cards, baseUrl) => {
        return cards.map((card) => {
          const titleEl = card.querySelector('[data-testid="product-title"]');
          const priceEl = card.querySelector('[data-testid="product-price"]');
          const imgEl = card.querySelector('[data-testid="product-image"]') as HTMLImageElement | null;

          // The product card links to /product/:id
          const linkEl = card as HTMLAnchorElement;
          const href = linkEl.getAttribute('href') || linkEl.closest('a')?.getAttribute('href') || '';

          return {
            titleText: titleEl?.textContent?.trim() || '',
            priceText: priceEl?.textContent?.trim() || '',
            imageUrl: imgEl?.src || '',
            productUrl: href ? (baseUrl + href) : baseUrl,
          };
        });
      },
      config.target.baseUrl
    );

    return rawProducts
      .filter((r) => r.titleText && r.priceText)
      .map(normalizeProduct);
  }

  async clickProduct(index: number): Promise<void> {
    const cards = this.page.locator(SELECTORS.products.productCard);
    const card = cards.nth(index);
    await card.click();
    await this.page.waitForLoadState('networkidle', { timeout: 10000 });
    logger.info({ requestId: this.requestId, index }, 'Clicked on product card');
  }

  async addToCartFromDetail(): Promise<void> {
    await waitForVisible(this.page, SELECTORS.productDetail.addToCartBtn);
    await this.click(SELECTORS.productDetail.addToCartBtn);

    // Wait for "Added to cart!" confirmation message
    await waitForVisible(this.page, SELECTORS.productDetail.addedMessage, 5000);
    logger.info({ requestId: this.requestId }, 'Product added to cart from detail page');
  }

  async goToCart(): Promise<void> {
    await this.click(SELECTORS.header.cartIcon);
    await this.page.waitForLoadState('networkidle', { timeout: 10000 });
  }
}
