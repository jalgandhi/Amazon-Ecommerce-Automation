const { expect } = require('@playwright/test');

class OrderPlacePage {
  constructor(page) {
    this.page = page;
    this.orderConfirmation = page.getByText(/thank you|order placed|order confirmed/i);
  }

  async assertOrderWasNotPlaced() {
    await expect(this.orderConfirmation).toHaveCount(0);
  }
}

module.exports = { OrderPlacePage };
