import { BasePage } from './BasePage.js';
import { SELECTORS } from '../selectors.js';
import { waitForVisible, waitForNavigation } from '../helpers/waitHelpers.js';
import { AutomationError } from '../../api/middleware/errorHandler.js';
import { config } from '../../config/index.js';
import { logger } from '../../logging/logger.js';

export class LoginPage extends BasePage {
  protected readonly pageUrl = '/login';

  async waitForReady(): Promise<void> {
    await waitForVisible(this.page, SELECTORS.login.loginButton);
  }

  async login(email: string, password: string): Promise<void> {
    await this.fill(SELECTORS.login.loginEmail, email);
    await this.fill(SELECTORS.login.loginPassword, password);
    await this.click(SELECTORS.login.loginButton);

    // Wait for page response
    await this.page.waitForLoadState('networkidle', { timeout: 10000 });

    // Check for error
    const hasError = await this.isVisible(SELECTORS.login.loginError);
    if (hasError) {
      const errorMsg = await this.getText(SELECTORS.login.loginError);
      throw new AutomationError(
        errorMsg || 'Login failed: incorrect credentials',
        'LOGGING_IN'
      );
    }

    logger.info({ requestId: this.requestId }, 'Login successful');
  }

  async signup(name: string, email: string): Promise<void> {
    await this.fill(SELECTORS.login.signupName, name);
    await this.fill(SELECTORS.login.signupEmail, email);
    await this.click(SELECTORS.login.signupButton);

    // Wait for signup form page to load
    await waitForNavigation(this.page, /signup/, 10000);
  }

  async fillSignupForm(): Promise<void> {
    // Select title
    await this.click(SELECTORS.signup.genderMr);

    // Fill password
    await this.fill(SELECTORS.signup.password, config.target.password);

    // Birth date
    await this.page.selectOption(SELECTORS.signup.days, '15');
    await this.page.selectOption(SELECTORS.signup.months, '6');
    await this.page.selectOption(SELECTORS.signup.years, '1990');

    // Address info
    await this.fill(SELECTORS.signup.firstName, config.account.firstName);
    await this.fill(SELECTORS.signup.lastName, config.account.lastName);
    await this.fill(SELECTORS.signup.address, config.account.address);
    await this.page.selectOption(SELECTORS.signup.country, config.account.country);
    await this.fill(SELECTORS.signup.state, config.account.state);
    await this.fill(SELECTORS.signup.city, config.account.city);
    await this.fill(SELECTORS.signup.zipcode, config.account.zipcode);
    await this.fill(SELECTORS.signup.mobile, config.account.mobile);

    // Submit
    await this.click(SELECTORS.signup.createAccountButton);

    // Wait for account created page
    await waitForVisible(this.page, SELECTORS.accountCreated.title, 15000);
    logger.info({ requestId: this.requestId }, 'Account created successfully');

    // Click continue
    await this.click(SELECTORS.accountCreated.continueButton);
    await this.page.waitForLoadState('networkidle', { timeout: 10000 });
  }

  async isLoggedIn(): Promise<boolean> {
    return this.isVisible(SELECTORS.nav.loggedInAs);
  }
}
