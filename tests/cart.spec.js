const { test } = require('@playwright/test');
const testData = require('../testdata/testdata');
const { ProductSearchPage } = require('../POM/productsearchpage');
const { CartPage } = require('../POM/cartpage');

test.describe('Add to cart', () => {
  test('should add 4 to 5 products and validate cart totals', async ({ page }) => {
    await page.goto(testData.baseUrl);

    const productSearchPage = new ProductSearchPage(page);
    const addedProducts = [];

    await productSearchPage.search(testData.productSearch.keyword);

    for (let index = 0; index < testData.productSearch.productsToAdd; index += 1) {
      const { page: productPage } = await productSearchPage.openResultByIndex(index);
      const cartPageOnProduct = new CartPage(productPage);
      addedProducts.push(await cartPageOnProduct.addCurrentProductToCart());
      await productPage.close();
    }

    const cartPage = new CartPage(page);
    await cartPage.openCart();
    await cartPage.assertInitialCart(addedProducts);
    await cartPage.updateQuantitiesAndRemoveOne();
  });
});
