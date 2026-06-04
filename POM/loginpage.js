const { expect } = require('@playwright/test');

class LoginPage {
  constructor(page) {
    this.page = page;
    this.accountList = page.locator('#nav-link-accountList');
    this.email = page.locator('#ap_email');
    this.continueButton = page.locator('#continue');
    this.password = page.locator('#ap_password');
    this.signInSubmit = page.locator('#signInSubmit');
    this.errorMessage = page.locator('#auth-error-message-box, #auth-warning-message-box, .a-alert-error');
  }

  async openSignIn() {
    await this.accountList.click();
    await expect(this.page).toHaveURL(/signin|ap\/signin/i);
  }

  async login(email, password) {
    await this.email.fill(email);
    await this.continueButton.click();
    await this.password.fill(password);
    await this.signInSubmit.click();
  }

  async assertLoggedIn(displayName) {
    await expect(this.page.locator('#nav-link-accountList-nav-line-1')).toContainText(displayName, {
      timeout: 20000,
    });
  }

  async assertLoginError() {
    await expect(this.errorMessage.first()).toBeVisible({ timeout: 15000 });
  }

  async logout() {
    await this.accountList.hover();
    await this.page.getByRole('link', { name: /sign out/i }).click();
  }

  async assertLoggedOut() {
    await expect(this.page.locator('#nav-link-accountList-nav-line-1')).toContainText(/sign in/i);
  }
}

module.exports = { LoginPage };
