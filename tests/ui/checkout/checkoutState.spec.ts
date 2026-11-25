import { CartProduct } from '@components/CartTable';
import { BaseValidator } from "@core/api/BaseValidator";
import { validAccInfo } from "@data/ui/account";
import { test } from "@fixtures/ui/common";
import { CartPage } from "@pages/CartPage";
import { AddressDetails, CheckoutPage } from "@pages/CheckoutPage";
import { LogInSignUpPage } from "@pages/LogInSignUpPage";
import { PaymentPage } from '@pages/PaymentPage';
import { ProductPage } from "@pages/ProductPage";
import { countryOptions, RequiredFields, requiredFields } from '@pages/SignUpInformationPage';
import { UserInfo } from '@services/AuthService';
import { buildData, generateUniqueEmailAndName } from '@utils/dataHelpers';
import { getRandomIndexList, getRandomInt } from '@utils/helpers';

test.describe("Address Details Verification - Full Infomation", () => {
    test.beforeEach(async ({ page, createdUser }) => {
        console.log("[BEFORE EACH HOOK] Logging in with test user for checkout tests: " + createdUser.email);

        const loginPage = new LogInSignUpPage(page);
        const header = loginPage.header;
        
        await loginPage.navigateTo();
        await loginPage.login(createdUser.email, createdUser.password);
        await header.verifyLoggedInAsText(createdUser.name);

        console.log("============================================================\n");
    });

    test("Verify address details when account has full information", async ({ page, preparedCartProducts, createdUser }) => {
        console.log("[TEST] Verify address details when account has full information for user: " + createdUser.email);

        const cartPage = new CartPage(page);
        const cartTable = cartPage.cartTable;
        const checkoutPage = new CheckoutPage(page);
        const addressDetails: AddressDetails = {
            title: createdUser.title,
            firstname: createdUser.firstname,
            lastname: createdUser.lastname,
            address1: createdUser.address1,
            address2: createdUser.address2 || "",
            company: createdUser.company,
            city: createdUser.city,
            state: createdUser.state,
            zipcode: createdUser.zipcode,
            country: typeof createdUser.country === "string" ? createdUser.country : countryOptions[createdUser.country],
            mobile_number: createdUser.mobile_number,
        };

        await cartPage.navigateTo();
        await cartTable.verifyProductsInCart(preparedCartProducts);
        await cartPage.clickProceedToCheckoutButton();
        
        await checkoutPage.verifyCurrentPage();
        await checkoutPage.verifyAddressDetails('billing', addressDetails);
        await checkoutPage.verifyAddressDetails('delivery', addressDetails);
    });
});

test.describe("Address Details Verification - Only Required Infomation", () => {
    const optionalFields = (Object.keys(validAccInfo) as Array<keyof UserInfo>).filter(key => !requiredFields.includes(key as RequiredFields));
    const userInfo = buildData(validAccInfo, {
        overrides: generateUniqueEmailAndName(),
        deleteFields: optionalFields
    }) as UserInfo;

    test.beforeEach(async ({ page, createUser, trackUserForCleanup }) => {
        console.log("[BEFORE EACH HOOK] Creating test user for login tests: " + userInfo.email);
        await createUser(userInfo);
        trackUserForCleanup({ email: userInfo.email, password: userInfo.password });

        console.log("[BEFORE EACH HOOK] Logging in with test user for checkout tests: " + userInfo.email);
        const loginPage = new LogInSignUpPage(page);
        const header = loginPage.header;
        
        await loginPage.navigateTo();
        await loginPage.login(userInfo.email, userInfo.password);
        await header.verifyLoggedInAsText(userInfo.name);

        console.log("============================================================\n");
    });

    test("Verify address details when account has required information", async ({ page, preparedCartProducts }) => {
        console.log("[TEST] Verify address details when account has only required information for user: " + userInfo.email);

        const cartPage = new CartPage(page);
        const cartTable = cartPage.cartTable;
        const checkoutPage = new CheckoutPage(page);
        const addressDetails: AddressDetails = {
            firstname: userInfo.firstname,
            lastname: userInfo.lastname,
            address1: userInfo.address1,
            city: userInfo.city,
            state: userInfo.state,
            zipcode: userInfo.zipcode,
            country: typeof userInfo.country === "string" ? userInfo.country : countryOptions[userInfo.country],
            mobile_number: userInfo.mobile_number,
        };

        await cartPage.navigateTo();
        await cartTable.verifyProductsInCart(preparedCartProducts);
        await cartPage.clickProceedToCheckoutButton();
        
        await checkoutPage.verifyCurrentPage();
        await checkoutPage.verifyAddressDetails('billing', addressDetails);
        await checkoutPage.verifyAddressDetails('delivery', addressDetails);
    });
});

test.describe("Order Verification", () => {
    test.beforeEach(async ({ page, createdUser }) => {
        console.log("[BEFORE EACH HOOK] Logging in with test user for checkout tests: " + createdUser.email);

        const loginPage = new LogInSignUpPage(page);
        const header = loginPage.header;
        
        await loginPage.navigateTo();
        await loginPage.login(createdUser.email, createdUser.password);
        await header.verifyLoggedInAsText(createdUser.name);

        console.log("============================================================\n");
    });

    test("Verify order information matches cart and total amount is correct", async ({ page, preparedCartProducts }) => {
        console.log("[TEST] Verify order information matches cart and total amount is correct");

        const cartPage = new CartPage(page);
        const cartTableInCart = cartPage.cartTable;
        const checkoutPage = new CheckoutPage(page);
        const cartTableInCheckout = checkoutPage.cartTable;

        await cartPage.navigateTo();
        await cartTableInCart.verifyProductsInCart(preparedCartProducts);
        await cartPage.clickProceedToCheckoutButton();

        await checkoutPage.verifyCurrentPage();
        await cartTableInCheckout.verifyProductsInCart(preparedCartProducts);
        await checkoutPage.verifyTotalAmount(preparedCartProducts);
    });

    test("Verify order information matches cart after deleting a product and total amount is correct", async ({ page }) => {
        console.log("[TEST] Verify order information matches cart after deleting a product and total amount is correct");

        const productPage = new ProductPage(page);
        const listProduct = productPage.listProduct;
        const cartModal = listProduct.cartModal;
        const cartPage = new CartPage(page);
        const cartTableInCart = cartPage.cartTable;
        const checkoutPage = new CheckoutPage(page);
        const cartTableInCheckout = checkoutPage.cartTable;

        await productPage.navigateTo();
        const addedProducts: CartProduct[] = [];
        const productsCardCount = await listProduct.getProductCardCount();
        const randomIndexes = getRandomIndexList(productsCardCount, 3);
        for (const index of randomIndexes) {
            const productInfo = await listProduct.getProductCardInfo({ index });
            addedProducts.push({
                ...productInfo,
                quantity: 1
            });
            await listProduct.clickAddToCartButton({ index });
            await cartModal.clickContinueShopping();
        }

        await cartPage.navigateTo();
        await cartTableInCart.verifyProductsInCart(addedProducts);
        const deleteProduct = addedProducts.splice(getRandomInt(0, addedProducts.length - 1), 1)[0];
        await cartPage.deleteProducts([{
            name: deleteProduct.name,
            price: deleteProduct.price
        }]);
        await cartTableInCart.verifyProductsInCart(addedProducts);
        await cartPage.clickProceedToCheckoutButton();

        await checkoutPage.verifyCurrentPage();
        await cartTableInCheckout.verifyProductsInCart(addedProducts);
        await checkoutPage.verifyTotalAmount(addedProducts);
    });
});

test.describe("Enable to Leave A Comment", () => {
    test.beforeEach(async ({ page, createdUser }) => {
        console.log("[BEFORE EACH HOOK] Logging in with test user for checkout tests: " + createdUser.email);

        const loginPage = new LogInSignUpPage(page);
        const header = loginPage.header;
        
        await loginPage.navigateTo();
        await loginPage.login(createdUser.email, createdUser.password);
        await header.verifyLoggedInAsText(createdUser.name);

        console.log("============================================================\n");
    });

    test("Verify user can leave a comment", async ({ page, preparedCartProducts }) => {
        console.log("[TEST] Verify user can leave a comment");
        
        const cartPage = new CartPage(page);
        const checkoutPage = new CheckoutPage(page);
        const comment = "This is a test comment for the order.";

        await cartPage.navigateTo();
        await cartPage.clickProceedToCheckoutButton();

        await checkoutPage.verifyCurrentPage();
        await checkoutPage.verifyOrderMessageAreaDisplayed();
        await checkoutPage.addOrderMessage(comment);
        await checkoutPage.verifyOrderMessage(comment);
    });
});

test.describe("Place Order Button", () => {
    test.beforeEach(async ({ page, createdUser }) => {
        console.log("[BEFORE EACH HOOK] Logging in with test user for checkout tests: " + createdUser.email);

        const loginPage = new LogInSignUpPage(page);
        const header = loginPage.header;
        
        await loginPage.navigateTo();
        await loginPage.login(createdUser.email, createdUser.password);
        await header.verifyLoggedInAsText(createdUser.name);

        console.log("============================================================\n");
    });

    test("Verify place order button is clickable and redirects to payment page", async ({ page, preparedCartProducts }) => {
        console.log("[TEST] Verify place order button is clickable and redirects to payment page");

        const cartPage = new CartPage(page);
        const checkoutPage = new CheckoutPage(page);
        const paymentPage = new PaymentPage(page);

        await cartPage.navigateTo();
        await cartPage.cartTable.verifyProductsInCart(preparedCartProducts);
        await cartPage.clickProceedToCheckoutButton();

        await checkoutPage.verifyCurrentPage();
        await checkoutPage.clickPlaceOrder();
        
        await paymentPage.verifyCurrentPage();
    });

    test("Verify checkout state keep when user navigate back to checkout page after clicking place order button", async ({ page, createdUser, preparedCartProducts }) => {
        console.log("[TEST] Verify checkout state keep when user navigate back to checkout page after clicking place order button");

        const cartPage = new CartPage(page);
        const checkoutPage = new CheckoutPage(page);
        const paymentPage = new PaymentPage(page);

        await cartPage.navigateTo();
        await cartPage.cartTable.verifyProductsInCart(preparedCartProducts);
        await cartPage.clickProceedToCheckoutButton();

        await checkoutPage.verifyCurrentPage();
        await checkoutPage.clickPlaceOrder();
        
        await paymentPage.verifyCurrentPage();
        await paymentPage.goBack();

        await checkoutPage.verifyCurrentPage();
        const addressDetails: AddressDetails = {
            title: createdUser.title,
            firstname: createdUser.firstname,
            lastname: createdUser.lastname,
            address1: createdUser.address1,
            address2: createdUser.address2 || "",
            company: createdUser.company,
            city: createdUser.city,
            state: createdUser.state,
            zipcode: createdUser.zipcode,
            country: typeof createdUser.country === "string" ? createdUser.country : countryOptions[createdUser.country],
            mobile_number: createdUser.mobile_number,
        };
        await checkoutPage.verifyAddressDetails('billing', addressDetails);
        await checkoutPage.verifyAddressDetails('delivery', addressDetails);
        await checkoutPage.cartTable.verifyProductsInCart(preparedCartProducts);
        await checkoutPage.verifyTotalAmount(preparedCartProducts);

        await checkoutPage.refresh();

        await checkoutPage.verifyAddressDetails('billing', addressDetails);
        await checkoutPage.verifyAddressDetails('delivery', addressDetails);
        await checkoutPage.cartTable.verifyProductsInCart(preparedCartProducts);
        await checkoutPage.verifyTotalAmount(preparedCartProducts);
    });

    test("Verify cart state keep after clicking place order button", async ({ page, preparedCartProducts }) => {
        console.log("[TEST] Verify cart state keep after clicking place order button");

        const cartPage = new CartPage(page);
        const checkoutPage = new CheckoutPage(page);
        const paymentPage = new PaymentPage(page);
        const header = cartPage.header;

        await cartPage.navigateTo();
        await cartPage.cartTable.verifyProductsInCart(preparedCartProducts);
        await cartPage.clickProceedToCheckoutButton();

        await checkoutPage.verifyCurrentPage();
        await checkoutPage.clickPlaceOrder();
        
        await paymentPage.verifyCurrentPage();
        await header.clickMenuItem("cart");

        await cartPage.cartTable.verifyProductsInCart(preparedCartProducts);
    });
});