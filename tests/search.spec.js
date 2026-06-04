const { test, expect } = require('@playwright/test');
const testData = require('../testdata/testdata');
const { ProductSearchPage } = require('../POM/productsearchpage');

test.describe('Product search', () => {
  test('should show search results for configured product category', async ({ page }) => {
    await page.goto(testData.baseUrl);

    const productSearchPage = new ProductSearchPage(page);
    await productSearchPage.search(testData.productSearch.keyword);

    expect(await productSearchPage.results.count()).toBeGreaterThan(0);
  });
});
