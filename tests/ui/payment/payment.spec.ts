import { validPaymentDetails, invalidPaymentDetails_missingFieldData, invalidPaymentDetails_invalidFormatField, invalidPaymentDetails_invalidFieldValue } from '@data/ui/payment';
import { test } from "@fixtures/ui/common";
import { CartPage } from "@pages/CartPage";
import { CheckoutPage } from "@pages/CheckoutPage";
import { LogInSignUpPage } from "@pages/LogInSignUpPage";
import { PaymentDonePage } from '@pages/PaymentDonePage';
import { PaymentPage } from "@pages/PaymentPage";
import { knownIssueMeta } from '@utils/dataHelpers';

test.beforeEach(async ({ page, createdUser }) => {
    console.log("[BEFORE EACH HOOK] Logging in with test user for checkout tests: " + createdUser.email);

    const loginPage = new LogInSignUpPage(page);
    const header = loginPage.header;
    
    await loginPage.navigateTo();
    await loginPage.login(createdUser.email, createdUser.password);
    await header.verifyLoggedInAsText(createdUser.name);

    console.log("============================================================\n");
});

test.describe('Payment Success', () => {
    test('Should display success message after payment and redirection to Payment Done page', {tag: "@smoke"}, async ({ page, preparedCartProducts, createdUser }) => {
        console.log("[TEST] Verify payment success message and redirection to Payment Done page for user: " + createdUser.email);

        const cartPage = new CartPage(page);
        const checkoutPage = new CheckoutPage(page);
        const paymentPage = new PaymentPage(page);
        const paymentDonePage = new PaymentDonePage(page);
        
        await cartPage.navigateTo();
        await cartPage.clickProceedToCheckoutButton();
        await checkoutPage.clickPlaceOrder();
        const totalAmount = checkoutPage.calTotalAmount(preparedCartProducts);
        await paymentPage.fillPaymentForm(validPaymentDetails);

        await Promise.all([
            paymentPage.verifySucessMessageDisplayed({ timeout: 10000 }),
            paymentPage.clickPayAndConfirmOrder()
        ]);

        await paymentDonePage.verifyCurrentPage(totalAmount.value);
    });
});

test.describe('Payment Form Validation - Missing Fields', () => {
    for (const testCase of invalidPaymentDetails_missingFieldData) {
        test(`Should display validation error when "${testCase.name}"`, testCase.smoke ? {tag: "@smoke"} : {}, async ({ page, preparedCartProducts }) => {
            console.log(`[TEST] Case: ${testCase.name}`);

            const cartPage = new CartPage(page);
            const checkoutPage = new CheckoutPage(page);
            const paymentPage = new PaymentPage(page);

            await cartPage.navigateTo();
            await cartPage.clickProceedToCheckoutButton();
            await checkoutPage.clickPlaceOrder();
            await paymentPage.fillPaymentForm(testCase.data);
            await paymentPage.clickPayAndConfirmOrder();

            await paymentPage.verifyFormFieldIsInvalid(testCase.expectedFieldError);
            await paymentPage.verifyCurrentPage();        
        });
    }
});

test.describe('Payment Form Validation - Invalid Format Fields', () => {
    for (const testCase of invalidPaymentDetails_invalidFormatField) {
        test(`Should display validation error when "${testCase.name}"`, knownIssueMeta(testCase.knownIssue), async ({ page, preparedCartProducts }) => {
            test.fail(!!testCase.knownIssue, testCase.knownIssue?.reason);

            console.log(`[TEST] Case: ${testCase.name}`);

            const cartPage = new CartPage(page);
            const checkoutPage = new CheckoutPage(page);
            const paymentPage = new PaymentPage(page);

            await cartPage.navigateTo();
            await cartPage.clickProceedToCheckoutButton();
            await checkoutPage.clickPlaceOrder();
            await paymentPage.fillPaymentForm(testCase.data);
            await paymentPage.clickPayAndConfirmOrder();

            await paymentPage.verifyFormFieldIsInvalid(testCase.expectedFieldError);
            await paymentPage.verifyCurrentPage();
        });
    }
});

test.describe('Payment Form Validation - Invalid Card', () => {
    for (const testCase of invalidPaymentDetails_invalidFieldValue) {
        test(`Should display validation error when "${testCase.name}"`, knownIssueMeta(testCase.knownIssue), async ({ page, preparedCartProducts }) => {
            test.fail(!!testCase.knownIssue, testCase.knownIssue?.reason);

            console.log(`[TEST] Case: ${testCase.name}`);

            const cartPage = new CartPage(page);
            const checkoutPage = new CheckoutPage(page);
            const paymentPage = new PaymentPage(page);

            await cartPage.navigateTo();
            await cartPage.clickProceedToCheckoutButton();
            await checkoutPage.clickPlaceOrder();
            await paymentPage.fillPaymentForm(testCase.data);
            await paymentPage.clickPayAndConfirmOrder();

            await paymentPage.verifyErrorMessageDisplayed(testCase.errorMessage);
            await paymentPage.verifyCurrentPage();
        });
    }
});