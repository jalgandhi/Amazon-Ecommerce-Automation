const { test } = require('@playwright/test');
const testData = require('../testdata/testdata');
const { LoginPage } = require('../POM/loginpage');
const { ProductSearchPage } = require('../POM/productsearchpage');
const { CartPage } = require('../POM/cartpage');
const { CheckoutPage } = require('../POM/checkoutpage');
const { OrderPlacePage } = require('../POM/orderplacepage');

function hasConfiguredValidCredentials() {
  const { email, password, displayName } = testData.login.validUser;
  return ![email, password, displayName].some((value) => value.startsWith('replace-with-'));
}

test.describe('Flow 3: Checkout navigation validations', () => {
  test('should navigate to address and payment page without placing order', async ({ page }) => {
    test.skip(!hasConfiguredValidCredentials(), 'Add valid test credentials in testdata/credentials.json to run checkout navigation.');

    await page.goto(testData.baseUrl);

    const loginPage = new LoginPage(page);
    await loginPage.openSignIn();
    await loginPage.login(testData.login.validUser.email, testData.login.validUser.password);
    await loginPage.assertLoggedIn(testData.login.validUser.displayName);

    const productSearchPage = new ProductSearchPage(page);
    await productSearchPage.search(testData.productSearch.keyword);

    const { page: productPage } = await productSearchPage.openResultByIndex(0);
    const productCartPage = new CartPage(productPage);
    await productCartPage.addCurrentProductToCart();
    await productPage.close();

    const cartPage = new CartPage(page);
    await cartPage.openCart();
    await cartPage.proceedToCheckout();

    const checkoutPage = new CheckoutPage(page);
    await checkoutPage.assertAddressPageLoaded();
    await checkoutPage.continueFromAddressIfPossible();
    await checkoutPage.assertPaymentPageLoaded();

    const orderPlacePage = new OrderPlacePage(page);
    await orderPlacePage.assertOrderWasNotPlaced();
  });
});
