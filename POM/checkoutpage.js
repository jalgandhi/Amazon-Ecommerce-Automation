const { expect } = require('@playwright/test');

class CheckoutPage {
  constructor(page) {
    this.page = page;
    this.addressForm = page.locator('#address-ui-widgets-form-submit-button, [data-testid="Address_selectShipToThisAddress"]');
    this.useThisAddress = page.locator('#address-ui-widgets-form-submit-button, [data-testid="Address_selectShipToThisAddress"]').first();
    this.paymentOptions = page.locator('input[name*="payment"], [data-testid*="payment"], text=/upi|card|cash on delivery|net banking/i');
    this.orderSummary = page.locator('#subtotals-marketplace-table, #spc-orders, [data-testid*="order-summary"], text=/order summary/i').first();
    this.placeOrder = page.locator('#placeYourOrder, input[name="placeYourOrder1"]');
  }

  async assertAddressPageLoaded() {
    await expect(this.addressForm.or(this.page.getByText(/select a delivery address|add a new address/i))).toBeVisible({
      timeout: 20000,
    });
  }

  async continueFromAddressIfPossible() {
    if (await this.useThisAddress.isVisible().catch(() => false)) {
      await this.useThisAddress.click();
      await this.page.waitForLoadState('domcontentloaded');
    }
  }

  async assertPaymentPageLoaded() {
    await expect(this.paymentOptions.first()).toBeVisible({ timeout: 20000 });
    await expect(this.orderSummary).toBeVisible({ timeout: 20000 });
    await expect(this.placeOrder).toHaveCount(0);
  }
}

module.exports = { CheckoutPage };
