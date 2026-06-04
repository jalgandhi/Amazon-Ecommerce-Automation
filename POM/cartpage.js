const { expect } = require('@playwright/test');

function parsePrice(priceText) {
  const normalized = priceText.replace(/,/g, '').match(/[\d]+(?:\.\d+)?/);
  return normalized ? Number(normalized[0]) : 0;
}

class CartPage {
  constructor(page) {
    this.page = page;
    this.cartLink = page.locator('#nav-cart');
    this.cartItems = page.locator('[data-name="Active Items"] [data-asin], .sc-list-item');
    this.subtotal = page.locator('#sc-subtotal-amount-activecart .a-size-medium, #sc-subtotal-amount-buybox .a-color-price').first();
    this.proceedToBuy = page.locator('input[name="proceedToRetailCheckout"], #sc-buy-box-ptc-button input');
  }

  async addCurrentProductToCart() {
    const title = (await this.page.locator('#productTitle').innerText()).trim();
    const priceLocator = this.page.locator(
      '#corePriceDisplay_desktop_feature_div .a-price .a-offscreen, #priceblock_ourprice, #priceblock_dealprice'
    ).first();
    const price = parsePrice(await priceLocator.innerText().catch(() => '0'));

    const addToCart = this.page.locator('#add-to-cart-button, input[name="submit.add-to-cart"]').first();
    await expect(addToCart).toBeVisible({ timeout: 15000 });
    await addToCart.click();

    const noThanks = this.page.locator('#attachSiNoCoverage, input[aria-labelledby="attachSiNoCoverage-announce"]').first();
    if (await noThanks.isVisible({ timeout: 5000 }).catch(() => false)) {
      await noThanks.click();
    }

    await expect(this.page.locator('#attachDisplayAddBaseAlert, #NATC_SMART_WAGON_CONF_MSG_SUCCESS, text=/added to cart/i').first())
      .toBeVisible({ timeout: 15000 });

    return { title, price, quantity: 1 };
  }

  async openCart() {
    await this.cartLink.click();
    await expect(this.page).toHaveURL(/cart|gp\/cart/i);
  }

  async getCartProducts() {
    const products = [];
    const count = await this.cartItems.count();

    for (let index = 0; index < count; index += 1) {
      const item = this.cartItems.nth(index);
      const name = (await item.locator('.sc-product-title, .a-truncate-full, h4').first().innerText().catch(() => '')).trim();
      const price = parsePrice(await item.locator('.sc-product-price, .a-price .a-offscreen').first().innerText().catch(() => '0'));
      const quantityText = await item.locator('select[name="quantity"], .a-dropdown-prompt').first().innerText().catch(() => '1');
      const quantity = Number(quantityText.match(/\d+/)?.[0] || 1);

      if (name) {
        products.push({ name, price, quantity });
      }
    }

    return products;
  }

  async assertInitialCart(expectedProducts) {
    const actualProducts = await this.getCartProducts();
    expect(actualProducts.length).toBeGreaterThanOrEqual(Math.min(expectedProducts.length, 4));

    for (const product of expectedProducts) {
      await expect(this.page.getByText(product.title.slice(0, 40), { exact: false })).toBeVisible();
    }

    await this.assertSubtotalMatchesCalculatedTotal();
  }

  async assertSubtotalMatchesCalculatedTotal() {
    const products = await this.getCartProducts();
    const expectedTotal = products.reduce((total, product) => total + product.price * product.quantity, 0);
    const displayedTotal = parsePrice(await this.subtotal.innerText());

    expect(displayedTotal).toBeCloseTo(expectedTotal, 0);
  }

  async updateQuantitiesAndRemoveOne() {
    await this.setQuantity(0, 2);
    await this.setQuantity(1, 2);
    await this.setQuantity(2, 1);
    const removedName = await this.removeItem(3);
    await expect(this.page.getByText(removedName.slice(0, 40), { exact: false })).toHaveCount(0);
    await this.assertSubtotalMatchesCalculatedTotal();
  }

  async setQuantity(itemIndex, quantity) {
    const item = this.cartItems.nth(itemIndex);
    const select = item.locator('select[name="quantity"]').first();

    if (await select.isVisible().catch(() => false)) {
      await select.selectOption(String(quantity));
      await this.page.waitForLoadState('networkidle').catch(() => {});
    }
  }

  async removeItem(itemIndex) {
    const item = this.cartItems.nth(itemIndex);
    const name = (await item.locator('.sc-product-title, .a-truncate-full, h4').first().innerText()).trim();
    await item.locator('input[value="Delete"], input[data-action="delete"], .sc-action-delete input').first().click();
    await expect(item).toBeHidden({ timeout: 15000 });
    return name;
  }

  async proceedToCheckout() {
    await this.proceedToBuy.first().click();
    await expect(this.page).toHaveURL(/checkout|signin|address|buy/i, { timeout: 20000 });
  }
}

module.exports = { CartPage, parsePrice };
