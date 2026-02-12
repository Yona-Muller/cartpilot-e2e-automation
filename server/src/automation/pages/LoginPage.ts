import { BasePage } from './BasePage.js';
import { SELECTORS } from '../selectors.js';
import { waitForVisible, waitForNavigation } from '../helpers/waitHelpers.js';
import { AutomationError } from '../../api/middleware/errorHandler.js';
import { config } from '../../config/index.js';
import { logger } from '../../logging/logger.js';

export class LoginPage extends BasePage {
  protected readonly pageUrl = '/login';

  async waitForReady(): Promise<void> {
    await waitForVisible(this.page, SELECTORS.login.submitBtn);
  }

  async login(email: string, password: string): Promise<void> {
    await this.fill(SELECTORS.login.email, email);
    await this.fill(SELECTORS.login.password, password);
    await this.click(SELECTORS.login.submitBtn);

    // Wait for navigation away from login page
    await this.page.waitForLoadState('networkidle', { timeout: 10000 });

    // Check for error
    const hasError = await this.isVisible(SELECTORS.login.error);
    if (hasError) {
      const errorMsg = await this.getText(SELECTORS.login.error);
      throw new AutomationError(
        errorMsg || 'Login failed: incorrect credentials',
        'LOGGING_IN'
      );
    }

    logger.info({ requestId: this.requestId }, 'Login successful');
  }

  async navigateToRegister(): Promise<void> {
    const url = config.target.baseUrl + '/register';
    logger.debug({ requestId: this.requestId, url }, 'Navigating to register page');
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  async waitForRegisterReady(): Promise<void> {
    await waitForVisible(this.page, SELECTORS.register.submitBtn);
  }

  async register(
    firstName: string,
    lastName: string,
    email: string,
    password: string
  ): Promise<void> {
    await this.fill(SELECTORS.register.firstName, firstName);
    await this.fill(SELECTORS.register.lastName, lastName);
    await this.fill(SELECTORS.register.email, email);
    await this.fill(SELECTORS.register.password, password);
    await this.click(SELECTORS.register.submitBtn);

    // Wait for redirect to home page (auto-login after register)
    await this.page.waitForLoadState('networkidle', { timeout: 10000 });

    // Check for registration error
    const hasError = await this.isVisible(SELECTORS.register.error);
    if (hasError) {
      const errorMsg = await this.getText(SELECTORS.register.error);
      throw new AutomationError(
        errorMsg || 'Registration failed',
        'CREATING_ACCOUNT'
      );
    }

    logger.info({ requestId: this.requestId }, 'Account registered successfully');
  }

  async isLoggedIn(): Promise<boolean> {
    return this.isVisible(SELECTORS.header.accountBtn);
  }
}
