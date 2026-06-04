const { expect } = require('@playwright/test');

class ProductSearchPage {
  constructor(page) {
    this.page = page;
    this.searchBox = page.locator('#twotabsearchtextbox');
    this.searchButton = page.locator('#nav-search-submit-button');
    this.results = page.locator('[data-component-type="s-search-result"][data-asin]:has(h2 a)');
  }

  async search(keyword) {
    await this.searchBox.fill(keyword);
    await this.searchButton.click();
    await expect(this.results.first()).toBeVisible({ timeout: 20000 });
  }

  async openResultByIndex(index) {
    const result = this.results.nth(index);
    const name = (await result.locator('h2').innerText()).trim();
    const href = await result.locator('h2 a').getAttribute('href');
    expect(href).toBeTruthy();

    const productPage = await this.page.context().newPage();
    await productPage.goto(new URL(href, this.page.url()).toString(), { waitUntil: 'domcontentloaded' });
    return { page: productPage, name };
  }
}

module.exports = { ProductSearchPage };
