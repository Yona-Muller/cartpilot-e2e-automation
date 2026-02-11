import { BasePage } from './BasePage.js';
import { SELECTORS } from '../selectors.js';
import { waitForVisible } from '../helpers/waitHelpers.js';
import { normalizeProduct, Product, RawProductData } from '../../domain/Product.js';
import { config } from '../../config/index.js';
import { logger } from '../../logging/logger.js';

export class ProductsPage extends BasePage {
  protected readonly pageUrl = '/products';

  async waitForReady(): Promise<void> {
    await waitForVisible(this.page, SELECTORS.products.featuresItems);
  }

  async dismissConsentIfPresent(): Promise<void> {
    try {
      const consent = await this.page.$(SELECTORS.consent.consentButton);
      if (consent) {
        await consent.click();
        await this.page.waitForTimeout(500);
      }
    } catch {
      // No consent overlay, continue
    }
  }

  async searchProducts(query: string): Promise<void> {
    await this.dismissConsentIfPresent();
    await this.fill(SELECTORS.products.searchInput, query);
    await this.click(SELECTORS.products.searchButton);
    await this.page.waitForLoadState('networkidle', { timeout: 15000 });
    logger.info({ requestId: this.requestId, query }, 'Search submitted on site');
  }

  async scrapeProducts(): Promise<Product[]> {
    await waitForVisible(this.page, SELECTORS.products.featuresItems);

    const rawProducts: RawProductData[] = await this.page.$$eval(
      SELECTORS.products.productCard,
      (cards, baseUrl) => {
        return cards.map((card) => {
          const infoEl = card.querySelector('.productinfo');
          const nameEl = infoEl?.querySelector('p');
          const priceEl = infoEl?.querySelector('h2');
          const imgEl = infoEl?.querySelector('img') as HTMLImageElement | null;
          const linkEl = card.querySelector('a[href*="/product_details/"]') as HTMLAnchorElement | null;

          return {
            titleText: nameEl?.textContent?.trim() || '',
            priceText: priceEl?.textContent?.trim() || '',
            imageUrl: imgEl?.src || '',
            productUrl: linkEl ? (baseUrl + linkEl.getAttribute('href')) : baseUrl,
          };
        });
      },
      config.target.baseUrl
    );

    return rawProducts
      .filter((r) => r.titleText && r.priceText)
      .map(normalizeProduct);
  }

  async addToCartByIndex(index: number): Promise<void> {
    // Hover to reveal overlay, then click the overlay add-to-cart button
    const cards = this.page.locator(SELECTORS.products.productCard);
    const card = cards.nth(index);
    await card.hover();
    const addBtn = card.locator('.product-overlay .add-to-cart');
    await addBtn.click();

    // Wait for modal
    await waitForVisible(this.page, SELECTORS.cartModal.modal);
    logger.info({ requestId: this.requestId, index }, 'Product added to cart');
  }

  async clickContinueShopping(): Promise<void> {
    await this.click(SELECTORS.cartModal.continueButton);
    await this.page.waitForTimeout(300);
  }

  async clickViewCart(): Promise<void> {
    await this.click(SELECTORS.cartModal.viewCartLink);
    await this.page.waitForLoadState('networkidle', { timeout: 10000 });
  }

  async goToCart(): Promise<void> {
    await this.click(SELECTORS.nav.cartLink);
    await this.page.waitForLoadState('networkidle', { timeout: 10000 });
  }
}
