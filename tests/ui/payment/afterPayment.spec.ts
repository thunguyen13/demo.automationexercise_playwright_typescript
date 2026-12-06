import { validPaymentDetails } from '@data/ui/payment';
import { test } from "@fixtures/ui/common";
import { CartPage } from "@pages/CartPage";
import { CheckoutPage } from "@pages/CheckoutPage";
import { HomePage } from '@pages/HomePage';
import { LogInSignUpPage } from "@pages/LogInSignUpPage";
import { PaymentDonePage } from '@pages/PaymentDonePage';
import { PaymentPage } from "@pages/PaymentPage";
import path from 'path';

test.beforeEach(async ({ page, createdUser }) => {
    console.log("[BEFORE EACH HOOK] Logging in with test user for checkout tests: " + createdUser.email);

    const loginPage = new LogInSignUpPage(page);
    const header = loginPage.header;
    
    await loginPage.navigateTo();
    await loginPage.login(createdUser.email, createdUser.password);
    await header.verifyLoggedInAsText(createdUser.name);

    console.log("============================================================\n");
});

test.describe('Verify Continue button', () => {
    test('Should direct to Home page after clicking Continue button', async ({ page, preparedCartProducts }) => {
        console.log("[TEST] Verify direct to Home page after clicking Continue button");

        const cartPage = new CartPage(page);
        const checkoutPage = new CheckoutPage(page);
        const paymentPage = new PaymentPage(page);
        const paymentDonePage = new PaymentDonePage(page);
        const homePage = new HomePage(page);
        
        await cartPage.navigateTo();
        await cartPage.clickProceedToCheckoutButton();
        const totalAmount = checkoutPage.calTotalAmount(preparedCartProducts);
        await checkoutPage.clickPlaceOrder();
        await paymentPage.fillPaymentForm(validPaymentDetails);
        await paymentPage.clickPayAndConfirmOrder()
        await paymentDonePage.verifyCurrentPage(totalAmount.value);

        await paymentDonePage.clickContinueButton();
        await homePage.verifyCurrentPage();
    });
});

test.describe('Verify Download Invoice Button', () => {
    test(`Should download file successfully with correct content`, async ({ page, preparedCartProducts, createdUser }) => {
        console.log(`[TEST] Verify download file successfully with correct content`);

        const cartPage = new CartPage(page);
        const checkoutPage = new CheckoutPage(page);
        const paymentPage = new PaymentPage(page);
        const paymentDonePage = new PaymentDonePage(page);

        await cartPage.navigateTo();
        await cartPage.clickProceedToCheckoutButton();
        const totalAmount = checkoutPage.calTotalAmount(preparedCartProducts);
        await checkoutPage.clickPlaceOrder();
        await paymentPage.fillPaymentForm(validPaymentDetails);
        await paymentPage.clickPayAndConfirmOrder();
        await paymentDonePage.verifyCurrentPage(totalAmount.value);

        const download = await paymentDonePage.clickDownloadInvoiceButton();
        const outputDir = process.env.TEST_OUTPUT_DIR
        if (!outputDir)
            throw new Error("TEST_OUTPUT_DIR is not defined.");
        const newFilePath = path.join(outputDir, 'download', 'invoice.txt' );
        await download.saveFileAs(newFilePath);
        await download.verifyDownload('invoice.txt');
        const downloadContent = `Hi ${createdUser.firstname} ${createdUser.lastname}, Your total purchase amount is ${totalAmount.value}. Thank you`
        await download.verifyDownloadContent(downloadContent);
    });
});