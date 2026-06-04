const { test } = require('@playwright/test');
const testData = require('../testdata/testdata');
const { LoginPage } = require('../POM/loginpage');

function hasConfiguredValidCredentials() {
  const { email, password, displayName } = testData.login.validUser;
  return ![email, password, displayName].some((value) => value.startsWith('replace-with-'));
}

test.describe('Logout', () => {
  test('should logout and redirect user to signed-out home state', async ({ page }) => {
    test.skip(!hasConfiguredValidCredentials(), 'Add valid test credentials in testdata/credentials.json to run logout.');

    await page.goto(testData.baseUrl);

    const loginPage = new LoginPage(page);
    await loginPage.openSignIn();
    await loginPage.login(testData.login.validUser.email, testData.login.validUser.password);
    await loginPage.assertLoggedIn(testData.login.validUser.displayName);

    await loginPage.logout();
    await loginPage.assertLoggedOut();
  });
});
