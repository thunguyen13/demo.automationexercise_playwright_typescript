import { CartProduct } from "@components/CartTable";
import { test } from "@fixtures/ui/common";
import { CartPage } from "@pages/CartPage";
import { ProductDetailsPage } from "@pages/ProductDetailsPage";
import { ProductPage } from "@pages/ProductPage";
import { getRandomIndexList, getRandomInt } from '@utils/helpers';

test.describe("Remove From Cart", () => {
    test("Should remove the only product from cart", {tag: "@smoke"}, async ({ page }) => {
        const productPage = new ProductPage(page);
        const listProduct = productPage.listProduct;
        const cartModal = listProduct.cartModal;
        const cartPage = new CartPage(page);
    
        await productPage.navigateTo();
        const productCardCount = await listProduct.getProductCardCount();
        const randomIndex = getRandomInt(0, productCardCount - 1);
        const productInfo = await listProduct.getProductCardInfo({ index: randomIndex });
        const addedProduct: CartProduct[] = [
            {
                ...productInfo,
                quantity: 1
            }
        ]
        await listProduct.clickAddToCartButton({ index: randomIndex });
        await cartModal.clickViewCart();
        await cartPage.deleteProducts(addedProduct);
        await cartPage.verifyCartIsEmpty();
    });
    
    test("Should remove a product and keep other products", async ({ page }) => {
        const productPage = new ProductPage(page);
        const header = productPage.header;
        const listProduct = productPage.listProduct;
        const cartModal = listProduct.cartModal;
        const cartPage = new CartPage(page);
        const cartTable = cartPage.cartTable;
    
        await productPage.navigateTo();
        const productCardCount = await listProduct.getProductCardCount();
        const randomIndexes = getRandomIndexList(productCardCount, 3);
        const addedProduct: CartProduct[] = [];
        for (const index of randomIndexes) {
            const productInfo = await listProduct.getProductCardInfo({ index });
            await listProduct.clickAddToCartButton({ index });
            addedProduct.push({
                ...productInfo,
                quantity: 1
            });
            await cartModal.clickContinueShopping();
        }
        await header.clickMenuItem("cart");
        await cartPage.deleteProducts([addedProduct[1]]);
        await cartTable.verifyProductsInCart([addedProduct[0], addedProduct[2]]);
        await cartPage.deleteProducts([addedProduct[0]]);
        await cartTable.verifyProductsInCart([addedProduct[2]]);
    });
    
    test("Should remove product with multiple quantities", async ({ page }) => {
        const productPage = new ProductPage(page);
        const listProduct = productPage.listProduct;
        const productDetailsPage = new ProductDetailsPage(page);
        const cartModal = productDetailsPage.cartModal;
        const cartPage = new CartPage(page);
        const cartTable = cartPage.cartTable;
    
        await productPage.navigateTo();
        const productCardCount = await listProduct.getProductCardCount();
        const randomIndex = getRandomInt(0, productCardCount - 1);
        await listProduct.clickViewProductButton({ index: randomIndex });
        const productInfo = await productDetailsPage.getProductDetails();
        const quantity = getRandomInt(2, 4);
        await productDetailsPage.addProductToCart(quantity);
        const addedProduct: CartProduct[] = [
            {
                ...productInfo,
                quantity
            }
        ]
        await cartModal.clickViewCart();
        await cartTable.verifyProductsInCart(addedProduct);
        await cartPage.deleteProducts(addedProduct);
        await cartPage.verifyCartIsEmpty();
    });
    
    test("Should remove all products", async ({ page, }) => {
        const productPage = new ProductPage(page);
        const header = productPage.header;
        const listProduct = productPage.listProduct;
        const productDetailsPage = new ProductDetailsPage(page);
        const cartModal = productDetailsPage.cartModal;
        const cartPage = new CartPage(page);
    
        await productPage.navigateTo();
        const productCardCount = await listProduct.getProductCardCount();
        const randomIndexes = getRandomIndexList(productCardCount, 2);
        const addedProduct: CartProduct[] = [];
        for (const index of randomIndexes) {
            await listProduct.clickViewProductButton({ index });
            const quantity = getRandomInt(2, 4);
            const productInfo = await productDetailsPage.getProductDetails();
            await productDetailsPage.addProductToCart(quantity);
            addedProduct.push({
                ...productInfo,
                quantity: quantity
            });
            await cartModal.clickContinueShopping();
            await productDetailsPage.goBack();
        }
        await header.clickMenuItem("cart");
        await cartPage.deleteProducts(addedProduct);
        await cartPage.verifyCartIsEmpty();
    });    
})
