import { config } from '../config/index.js';
import { StepName } from '../domain/types.js';
import { Product, filterProducts } from '../domain/Product.js';
import { BrowserManager } from '../automation/BrowserManager.js';
import { LoginPage } from '../automation/pages/LoginPage.js';
import { InventoryPage } from '../automation/pages/InventoryPage.js';
import { ProgressEmitter } from './ProgressEmitter.js';
import { withRetry } from '../automation/helpers/retry.js';
import { logger } from '../logging/logger.js';

const SEARCH_STEPS: StepName[] = [
  StepName.LAUNCHING_BROWSER,
  StepName.LOGGING_IN,
  StepName.NAVIGATING_TO_INVENTORY,
  StepName.SCRAPING_PRODUCTS,
  StepName.FILTERING_PRODUCTS,
  StepName.CLOSING_BROWSER,
];

export class SearchService {
  constructor(private readonly progressEmitter: ProgressEmitter) {}

  async search(params: {
    requestId: string;
    query: string;
    maxPrice?: number;
  }): Promise<Product[]> {
    const { requestId, query, maxPrice } = params;
    const browserManager = new BrowserManager();

    this.progressEmitter.initProgress(requestId, SEARCH_STEPS);

    try {
      // 1. Launch browser
      this.progressEmitter.stepStarted(requestId, StepName.LAUNCHING_BROWSER);
      await browserManager.launch();
      const page = await browserManager.newPage();
      this.progressEmitter.stepCompleted(requestId, StepName.LAUNCHING_BROWSER);

      // 2. Login
      this.progressEmitter.stepStarted(requestId, StepName.LOGGING_IN);
      const loginPage = new LoginPage(page, requestId);
      await loginPage.navigate();
      await loginPage.waitForReady();
      await withRetry(
        () => loginPage.login(config.saucedemo.username, config.saucedemo.password),
        { attempts: config.retry.attempts, baseDelayMs: config.retry.baseDelayMs },
        { requestId, stepName: 'LOGGING_IN' }
      );
      this.progressEmitter.stepCompleted(requestId, StepName.LOGGING_IN);

      // 3. Navigate to inventory
      this.progressEmitter.stepStarted(requestId, StepName.NAVIGATING_TO_INVENTORY);
      const inventoryPage = new InventoryPage(page, requestId);
      await inventoryPage.waitForReady();
      this.progressEmitter.stepCompleted(requestId, StepName.NAVIGATING_TO_INVENTORY);

      // 4. Scrape products
      this.progressEmitter.stepStarted(requestId, StepName.SCRAPING_PRODUCTS);
      const allProducts = await withRetry(
        () => inventoryPage.scrapeAllProducts(),
        { attempts: config.retry.attempts, baseDelayMs: config.retry.baseDelayMs },
        { requestId, stepName: 'SCRAPING_PRODUCTS' }
      );
      this.progressEmitter.stepCompleted(requestId, StepName.SCRAPING_PRODUCTS, {
        totalScraped: allProducts.length,
      });

      // 5. Filter products
      this.progressEmitter.stepStarted(requestId, StepName.FILTERING_PRODUCTS);
      const filtered = filterProducts(allProducts, query, maxPrice);
      this.progressEmitter.stepCompleted(requestId, StepName.FILTERING_PRODUCTS, {
        totalFiltered: filtered.length,
      });

      // 6. Close browser
      this.progressEmitter.stepStarted(requestId, StepName.CLOSING_BROWSER);
      await browserManager.close();
      this.progressEmitter.stepCompleted(requestId, StepName.CLOSING_BROWSER);

      this.progressEmitter.markCompleted(requestId);

      return filtered;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      logger.error({ requestId, err: error }, 'Search failed');

      // Fail the current step if identifiable
      const progress = this.progressEmitter.getProgress(requestId);
      if (progress?.currentStep) {
        this.progressEmitter.stepFailed(requestId, progress.currentStep, error.message);
      }

      await browserManager.close();
      throw error;
    }
  }
}
