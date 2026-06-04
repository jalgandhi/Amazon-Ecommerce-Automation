const { test } = require('@playwright/test');
const testData = require('../testdata/testdata');
const { RegistrationPage } = require('../POM/registrationpage');

test.describe('User registration', () => {
  test('user should be able to register successfully', async ({ page }) => {
    await page.goto(testData.baseUrl);0

    const registrationPage = new RegistrationPage(page);
    await registrationPage.openRegistration();
    await registrationPage.register(testData.registrationUser);
    await registrationPage.assertOtpOrValidationReached();
  });
});
