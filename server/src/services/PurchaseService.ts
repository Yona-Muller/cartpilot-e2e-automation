import { config } from '../config/index.js';
import { StepName } from '../domain/types.js';
import { BrowserManager } from '../automation/BrowserManager.js';
import { LoginPage } from '../automation/pages/LoginPage.js';
import { ProductsPage } from '../automation/pages/InventoryPage.js';
import { CartPage } from '../automation/pages/CartPage.js';
import { CheckoutPage } from '../automation/pages/CheckoutStepOnePage.js';
import { PaymentPage } from '../automation/pages/CheckoutStepTwoPage.js';
import { PaymentDonePage } from '../automation/pages/CheckoutCompletePage.js';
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
  StepName.PLACING_ORDER,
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

      // 2. Create account (signup)
      this.progressEmitter.stepStarted(requestId, StepName.CREATING_ACCOUNT);
      const loginPage = new LoginPage(page, requestId);
      await loginPage.navigate();
      await loginPage.waitForReady();
      await loginPage.signup(config.account.name, uniqueEmail);
      await loginPage.fillSignupForm();
      this.progressEmitter.stepCompleted(requestId, StepName.CREATING_ACCOUNT);

      // 3. Verify logged in
      this.progressEmitter.stepStarted(requestId, StepName.LOGGING_IN);
      const loggedIn = await loginPage.isLoggedIn();
      if (!loggedIn) {
        throw new Error('Account created but not logged in automatically');
      }
      this.progressEmitter.stepCompleted(requestId, StepName.LOGGING_IN);

      // 4. Navigate to products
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

      // 6. Select the product
      this.progressEmitter.stepStarted(requestId, StepName.SELECTING_PRODUCT);
      const targetProduct = products.find((p) => p.id === productId);
      const targetIndex = targetProduct
        ? products.indexOf(targetProduct)
        : Math.min(productIndex, products.length - 1);
      if (products.length === 0) {
        throw new Error(`No products found for search "${searchQuery}"`);
      }
      const selectedProduct = products[targetIndex] || products[0];
      this.progressEmitter.stepCompleted(requestId, StepName.SELECTING_PRODUCT, {
        product: selectedProduct.title,
      });

      // 7. Add to cart
      this.progressEmitter.stepStarted(requestId, StepName.ADDING_TO_CART);
      await withRetry(
        () => productsPage.addToCartByIndex(targetIndex >= 0 ? targetIndex : 0),
        { attempts: config.retry.attempts, baseDelayMs: config.retry.baseDelayMs },
        { requestId, stepName: 'ADDING_TO_CART' }
      );
      this.progressEmitter.stepCompleted(requestId, StepName.ADDING_TO_CART);

      // 8. Navigate to cart
      this.progressEmitter.stepStarted(requestId, StepName.NAVIGATING_TO_CART);
      await productsPage.clickViewCart();
      const cartPage = new CartPage(page, requestId);
      await cartPage.waitForReady();
      this.progressEmitter.stepCompleted(requestId, StepName.NAVIGATING_TO_CART);

      // 9. Proceed to checkout
      this.progressEmitter.stepStarted(requestId, StepName.PROCEEDING_TO_CHECKOUT);
      await cartPage.proceedToCheckout();
      this.progressEmitter.stepCompleted(requestId, StepName.PROCEEDING_TO_CHECKOUT);

      // 10. Place order (checkout page - review address and click Place Order)
      this.progressEmitter.stepStarted(requestId, StepName.PLACING_ORDER);
      const checkoutPage = new CheckoutPage(page, requestId);
      await checkoutPage.waitForReady();
      await checkoutPage.addComment('Order placed via CartPilot automation');
      await checkoutPage.placeOrder();
      this.progressEmitter.stepCompleted(requestId, StepName.PLACING_ORDER);

      // 11. Fill payment details
      this.progressEmitter.stepStarted(requestId, StepName.FILLING_PAYMENT);
      const paymentPage = new PaymentPage(page, requestId);
      await paymentPage.waitForReady();
      await paymentPage.fillPaymentDetails();
      this.progressEmitter.stepCompleted(requestId, StepName.FILLING_PAYMENT);

      // 12. Complete order (submit payment)
      this.progressEmitter.stepStarted(requestId, StepName.COMPLETING_ORDER);
      await paymentPage.pay();
      this.progressEmitter.stepCompleted(requestId, StepName.COMPLETING_ORDER);

      // 13. Take screenshot of confirmation
      this.progressEmitter.stepStarted(requestId, StepName.TAKING_SCREENSHOT);
      const donePage = new PaymentDonePage(page, requestId);
      await donePage.waitForReady();
      const confirmationText = await donePage.getConfirmationText();
      const screenshotFilename = await donePage.takeCompletionScreenshot();
      this.progressEmitter.stepCompleted(requestId, StepName.TAKING_SCREENSHOT, {
        screenshotFilename,
      });

      // 14. Close browser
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
