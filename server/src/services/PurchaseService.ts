import { config } from '../config/index.js';
import { StepName } from '../domain/types.js';
import { ShippingDetails } from '../domain/Order.js';
import { BrowserManager } from '../automation/BrowserManager.js';
import { LoginPage } from '../automation/pages/LoginPage.js';
import { InventoryPage } from '../automation/pages/InventoryPage.js';
import { CartPage } from '../automation/pages/CartPage.js';
import { CheckoutStepOnePage } from '../automation/pages/CheckoutStepOnePage.js';
import { CheckoutStepTwoPage } from '../automation/pages/CheckoutStepTwoPage.js';
import { CheckoutCompletePage } from '../automation/pages/CheckoutCompletePage.js';
import { ProgressEmitter } from './ProgressEmitter.js';
import { withRetry } from '../automation/helpers/retry.js';
import { logger } from '../logging/logger.js';

const PURCHASE_STEPS: StepName[] = [
  StepName.LAUNCHING_BROWSER,
  StepName.LOGGING_IN,
  StepName.NAVIGATING_TO_INVENTORY,
  StepName.SELECTING_PRODUCT,
  StepName.ADDING_TO_CART,
  StepName.NAVIGATING_TO_CART,
  StepName.PROCEEDING_TO_CHECKOUT,
  StepName.FILLING_SHIPPING,
  StepName.REVIEWING_ORDER,
  StepName.COMPLETING_ORDER,
  StepName.TAKING_SCREENSHOT,
  StepName.CLOSING_BROWSER,
];

export interface PurchaseParams {
  requestId: string;
  productId: string;
  shipping?: Partial<ShippingDetails>;
}

export interface PurchaseResult {
  orderId: string;
  confirmationHeader: string;
  confirmationText: string;
  screenshotFilename: string;
  orderSummary: {
    itemTotal: string;
    tax: string;
    total: string;
  };
}

export class PurchaseService {
  constructor(private readonly progressEmitter: ProgressEmitter) {}

  async purchase(params: PurchaseParams): Promise<PurchaseResult> {
    const { requestId, productId } = params;
    const browserManager = new BrowserManager();

    const shipping: ShippingDetails = {
      firstName: params.shipping?.firstName || config.shipping.firstName,
      lastName: params.shipping?.lastName || config.shipping.lastName,
      postalCode: params.shipping?.postalCode || config.shipping.postalCode,
    };

    this.progressEmitter.initProgress(requestId, PURCHASE_STEPS);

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

      // 4. Select product (verify it exists on page)
      this.progressEmitter.stepStarted(requestId, StepName.SELECTING_PRODUCT);
      const allProducts = await inventoryPage.scrapeAllProducts();
      const product = allProducts.find((p) => p.id === productId);
      if (!product) {
        throw new Error(`Product "${productId}" not found on inventory page`);
      }
      this.progressEmitter.stepCompleted(requestId, StepName.SELECTING_PRODUCT, {
        product: product.title,
      });

      // 5. Add to cart
      this.progressEmitter.stepStarted(requestId, StepName.ADDING_TO_CART);
      await withRetry(
        () => inventoryPage.addToCartByProductId(productId),
        { attempts: config.retry.attempts, baseDelayMs: config.retry.baseDelayMs },
        { requestId, stepName: 'ADDING_TO_CART' }
      );
      const badgeCount = await inventoryPage.getCartBadgeCount();
      this.progressEmitter.stepCompleted(requestId, StepName.ADDING_TO_CART, {
        cartItems: badgeCount,
      });

      // 6. Navigate to cart
      this.progressEmitter.stepStarted(requestId, StepName.NAVIGATING_TO_CART);
      await inventoryPage.goToCart();
      const cartPage = new CartPage(page, requestId);
      await cartPage.waitForReady();
      this.progressEmitter.stepCompleted(requestId, StepName.NAVIGATING_TO_CART);

      // 7. Proceed to checkout
      this.progressEmitter.stepStarted(requestId, StepName.PROCEEDING_TO_CHECKOUT);
      await cartPage.proceedToCheckout();
      this.progressEmitter.stepCompleted(requestId, StepName.PROCEEDING_TO_CHECKOUT);

      // 8. Fill shipping details
      this.progressEmitter.stepStarted(requestId, StepName.FILLING_SHIPPING);
      const checkoutStepOne = new CheckoutStepOnePage(page, requestId);
      await checkoutStepOne.waitForReady();
      await checkoutStepOne.fillShippingDetails(shipping);
      await checkoutStepOne.continue();
      this.progressEmitter.stepCompleted(requestId, StepName.FILLING_SHIPPING);

      // 9. Review order
      this.progressEmitter.stepStarted(requestId, StepName.REVIEWING_ORDER);
      const checkoutStepTwo = new CheckoutStepTwoPage(page, requestId);
      await checkoutStepTwo.waitForReady();
      const orderSummary = await checkoutStepTwo.getOrderSummary();
      this.progressEmitter.stepCompleted(requestId, StepName.REVIEWING_ORDER, {
        orderSummary,
      });

      // 10. Complete order
      this.progressEmitter.stepStarted(requestId, StepName.COMPLETING_ORDER);
      await checkoutStepTwo.finish();
      this.progressEmitter.stepCompleted(requestId, StepName.COMPLETING_ORDER);

      // 11. Take screenshot
      this.progressEmitter.stepStarted(requestId, StepName.TAKING_SCREENSHOT);
      const completePage = new CheckoutCompletePage(page, requestId);
      await completePage.waitForReady();
      const confirmationHeader = await completePage.getConfirmationHeader();
      const confirmationText = await completePage.getConfirmationText();
      const screenshotFilename = await completePage.takeCompletionScreenshot();
      this.progressEmitter.stepCompleted(requestId, StepName.TAKING_SCREENSHOT, {
        screenshotFilename,
      });

      // 12. Close browser
      this.progressEmitter.stepStarted(requestId, StepName.CLOSING_BROWSER);
      await browserManager.close();
      this.progressEmitter.stepCompleted(requestId, StepName.CLOSING_BROWSER);

      const screenshotUrl = `/api/screenshots/${screenshotFilename}`;
      this.progressEmitter.markCompleted(requestId, screenshotUrl);

      return {
        orderId: requestId,
        confirmationHeader,
        confirmationText,
        screenshotFilename,
        orderSummary,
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
