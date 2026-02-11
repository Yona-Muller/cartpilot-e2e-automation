import { BasePage } from './BasePage.js';
import { SELECTORS } from '../selectors.js';
import { waitForVisible, waitForNavigation } from '../helpers/waitHelpers.js';
import { AutomationError } from '../../api/middleware/errorHandler.js';

export class LoginPage extends BasePage {
  protected readonly pageUrl = '/';

  async waitForReady(): Promise<void> {
    await waitForVisible(this.page, SELECTORS.login.loginButton);
  }

  async login(username: string, password: string): Promise<void> {
    await this.fill(SELECTORS.login.usernameInput, username);
    await this.fill(SELECTORS.login.passwordInput, password);
    await this.click(SELECTORS.login.loginButton);

    // Check for error or successful navigation
    try {
      await waitForNavigation(this.page, /inventory\.html/, 10000);
    } catch {
      const errorMsg = await this.getErrorMessage();
      throw new AutomationError(
        errorMsg || 'Login failed: could not navigate to inventory',
        'LOGGING_IN'
      );
    }
  }

  async getErrorMessage(): Promise<string | null> {
    const visible = await this.isVisible(SELECTORS.login.errorMessage);
    if (!visible) return null;
    return this.getText(SELECTORS.login.errorMessage);
  }
}
