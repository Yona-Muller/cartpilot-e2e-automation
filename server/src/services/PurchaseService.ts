import { config } from '../config/index.js';
import { StepName } from '../domain/types.js';
import { BrowserManager } from '../automation/BrowserManager.js';
import { LoginPage } from '../automation/pages/LoginPage.js';
import { ProductsPage } from '../automation/pages/InventoryPage.js';
import { CartPage } from '../automation/pages/CartPage.js';
import { CheckoutPage } from '../automation/pages/CheckoutStepOnePage.js';
import { OrderConfirmationPage } from '../automation/pages/CheckoutCompletePage.js';
import { ProgressEmitter } from './ProgressEmitter.js';
import { withRetry } from '../automation/helpers/retry.js';
import { logger } from '../logging/logger.js';

const PURCHASE_STEPS: StepName[] = [
  StepName.LAUNCHING_BROWSER,
  StepName.CREATING_ACCOUNT,
  StepName.LOGGING_IN,
  StepName.NAVIGATING_TO_PRODUCTS,
  StepName.SEARCHING_PRODUCTS,
  StepName.SELECTING_PRODUCT,
  StepName.ADDING_TO_CART,
  StepName.NAVIGATING_TO_CART,
  StepName.PROCEEDING_TO_CHECKOUT,
  StepName.FILLING_PAYMENT,
  StepName.COMPLETING_ORDER,
  StepName.TAKING_SCREENSHOT,
  StepName.CLOSING_BROWSER,
];

export interface PurchaseParams {
  requestId: string;
  productId: string;
  productIndex: number;
  searchQuery: string;
}

export interface PurchaseResult {
  orderId: string;
  confirmationText: string;
  screenshotFilename: string;
}

export class PurchaseService {
  constructor(private readonly progressEmitter: ProgressEmitter) {}

  async purchase(params: PurchaseParams): Promise<PurchaseResult> {
    const { requestId, productId, productIndex, searchQuery } = params;
    const browserManager = new BrowserManager();

    // Use a unique email per request to avoid "email already exists" conflicts
    const uniqueEmail = `cartpilot_${requestId.slice(0, 8)}@testmail.com`;

    this.progressEmitter.initProgress(requestId, PURCHASE_STEPS);

    try {
      // 1. Launch browser
      this.progressEmitter.stepStarted(requestId, StepName.LAUNCHING_BROWSER);
      await browserManager.launch();
      const page = await browserManager.newPage();
      this.progressEmitter.stepCompleted(requestId, StepName.LAUNCHING_BROWSER);

      // 2. Create account (register)
      this.progressEmitter.stepStarted(requestId, StepName.CREATING_ACCOUNT);
      const loginPage = new LoginPage(page, requestId);
      await loginPage.navigateToRegister();
      await loginPage.waitForRegisterReady();
      await loginPage.register(
        config.account.firstName,
        config.account.lastName,
        uniqueEmail,
        config.target.password
      );
      this.progressEmitter.stepCompleted(requestId, StepName.CREATING_ACCOUNT);

      // 3. Verify logged in
      this.progressEmitter.stepStarted(requestId, StepName.LOGGING_IN);
      const loggedIn = await loginPage.isLoggedIn();
      if (!loggedIn) {
        throw new Error('Account created but not logged in automatically');
      }
      this.progressEmitter.stepCompleted(requestId, StepName.LOGGING_IN);

      // 4. Navigate to products (home page)
      this.progressEmitter.stepStarted(requestId, StepName.NAVIGATING_TO_PRODUCTS);
      const productsPage = new ProductsPage(page, requestId);
      await productsPage.navigate();
      await productsPage.waitForReady();
      this.progressEmitter.stepCompleted(requestId, StepName.NAVIGATING_TO_PRODUCTS);

      // 5. Search for the product on the site
      this.progressEmitter.stepStarted(requestId, StepName.SEARCHING_PRODUCTS);
      await productsPage.searchProducts(searchQuery);
      const products = await productsPage.scrapeProducts();
      this.progressEmitter.stepCompleted(requestId, StepName.SEARCHING_PRODUCTS, {
        found: products.length,
      });

      // 6. Select the product — click on it to go to detail page
      this.progressEmitter.stepStarted(requestId, StepName.SELECTING_PRODUCT);
      const targetProduct = products.find((p) => p.id === productId);
      const targetIndex = targetProduct
        ? products.indexOf(targetProduct)
        : Math.min(productIndex, products.length - 1);
      if (products.length === 0) {
        throw new Error(`No products found for search "${searchQuery}"`);
      }
      const selectedProduct = products[targetIndex] || products[0];
      await productsPage.clickProduct(targetIndex >= 0 ? targetIndex : 0);
      this.progressEmitter.stepCompleted(requestId, StepName.SELECTING_PRODUCT, {
        product: selectedProduct.title,
      });

      // 7. Add to cart from product detail page
      this.progressEmitter.stepStarted(requestId, StepName.ADDING_TO_CART);
      await withRetry(
        () => productsPage.addToCartFromDetail(),
        { attempts: config.retry.attempts, baseDelayMs: config.retry.baseDelayMs },
        { requestId, stepName: 'ADDING_TO_CART' }
      );
      this.progressEmitter.stepCompleted(requestId, StepName.ADDING_TO_CART);

      // 8. Navigate to cart
      this.progressEmitter.stepStarted(requestId, StepName.NAVIGATING_TO_CART);
      await productsPage.goToCart();
      const cartPage = new CartPage(page, requestId);
      await cartPage.waitForReady();
      this.progressEmitter.stepCompleted(requestId, StepName.NAVIGATING_TO_CART);

      // 9. Proceed to checkout — fill shipping form (step 1)
      this.progressEmitter.stepStarted(requestId, StepName.PROCEEDING_TO_CHECKOUT);
      await cartPage.proceedToCheckout();
      const checkoutPage = new CheckoutPage(page, requestId);
      await checkoutPage.waitForReady();
      await checkoutPage.fillShippingForm();
      await checkoutPage.submitShipping();
      this.progressEmitter.stepCompleted(requestId, StepName.PROCEEDING_TO_CHECKOUT);

      // 10. Fill payment details (step 2)
      this.progressEmitter.stepStarted(requestId, StepName.FILLING_PAYMENT);
      await checkoutPage.fillPaymentForm();
      await checkoutPage.submitPayment();
      this.progressEmitter.stepCompleted(requestId, StepName.FILLING_PAYMENT);

      // 11. Review and confirm order (step 3)
      this.progressEmitter.stepStarted(requestId, StepName.COMPLETING_ORDER);
      await checkoutPage.confirmOrder();
      this.progressEmitter.stepCompleted(requestId, StepName.COMPLETING_ORDER);

      // 12. Take screenshot of confirmation
      this.progressEmitter.stepStarted(requestId, StepName.TAKING_SCREENSHOT);
      const confirmationPage = new OrderConfirmationPage(page, requestId);
      await confirmationPage.waitForReady();
      const confirmationText = await confirmationPage.getConfirmationText();
      const screenshotFilename = await confirmationPage.takeCompletionScreenshot();
      this.progressEmitter.stepCompleted(requestId, StepName.TAKING_SCREENSHOT, {
        screenshotFilename,
      });

      // 13. Close browser
      this.progressEmitter.stepStarted(requestId, StepName.CLOSING_BROWSER);
      await browserManager.close();
      this.progressEmitter.stepCompleted(requestId, StepName.CLOSING_BROWSER);

      const screenshotUrl = `/api/screenshots/${screenshotFilename}`;
      this.progressEmitter.markCompleted(requestId, screenshotUrl);

      return {
        orderId: requestId,
        confirmationText,
        screenshotFilename,
      };
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      logger.error({ requestId, err: error }, 'Purchase failed');

      const progress = this.progressEmitter.getProgress(requestId);
      if (progress?.currentStep) {
        this.progressEmitter.stepFailed(requestId, progress.currentStep, error.message);
      }

      await browserManager.close();
      throw error;
    }
  }
}
