const { test } = require('@playwright/test');
const testData = require('../testdata/testdata');
const { LoginPage } = require('../POM/loginpage');

function hasConfiguredValidCredentials() {
  const { email, password, displayName } = testData.login.validUser;
  return ![email, password, displayName].some((value) => value.startsWith('replace-with-'));
}

test.describe('Login validation', () => {
  test('valid user should login successfully', async ({ page }) => {
    test.skip(!hasConfiguredValidCredentials(), 'Add valid test credentials in testdata/credentials.json to run this case.');

    await page.goto(testData.baseUrl);

    const loginPage = new LoginPage(page);
    await loginPage.openSignIn();
    await loginPage.login(testData.login.validUser.email, testData.login.validUser.password);
    await loginPage.assertLoggedIn(testData.login.validUser.displayName);
  });

  test('invalid user should show an error message', async ({ page }) => {
    await page.goto(testData.baseUrl);

    const loginPage = new LoginPage(page);
    await loginPage.openSignIn();
    await loginPage.login(testData.login.invalidUser.email, testData.login.invalidUser.password);
    await loginPage.assertLoginError();
  });
});
