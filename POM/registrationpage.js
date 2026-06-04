const { expect } = require('@playwright/test');

class RegistrationPage {
  constructor(page) {
    this.page = page;
    this.accountList = page.locator('#nav-link-accountList');
    this.startHere = page.getByRole('link', { name: /start here/i }).first();
    this.customerName = page.locator('#ap_customer_name');
    this.emailOrMobile = page.locator('#ap_email, #ap_phone_number');
    this.password = page.locator('#ap_password');
    this.passwordCheck = page.locator('#ap_password_check');
    this.continueButton = page.locator('#continue');
    this.validationMessage = page.locator('.a-alert-content, #auth-error-message-box, #auth-warning-message-box');
  }

  async openRegistration() {
    await this.accountList.click();
    await this.startHere.click();
    await expect(this.page).toHaveURL(/register|ap\/register|create/i);
  }

  async register(user) {
    await this.customerName.fill(user.name);
    await this.emailOrMobile.fill(user.mobileOrEmail);
    await this.password.fill(user.password);

    if (await this.passwordCheck.isVisible().catch(() => false)) {
      await this.passwordCheck.fill(user.password);
    }

    await this.continueButton.click();
  }

  async assertOtpOrValidationReached() {
    const otpOrChallenge = this.page.locator(
      '#auth-pv-enter-code, input[name="code"], input[name="otpCode"], text=/verify|verification|otp|enter code/i'
    );

    await expect(otpOrChallenge.or(this.validationMessage.first())).toBeVisible({ timeout: 15000 });
  }
}

module.exports = { RegistrationPage };
