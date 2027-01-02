import { CartProduct } from "@components/CartTable";
import { filterBrand, filterCategory, productData } from "@data/ui/product";
import { test } from "@fixtures/ui/common";
import { CartPage } from "@pages/CartPage";
import { HomePage } from "@pages/HomePage";
import { ProductDetailsPage } from "@pages/ProductDetailsPage";
import { ProductPage } from "@pages/ProductPage";
import { getRandomIndexList, getRandomInt } from '@utils/helpers';


test.describe("Add product to cart", () => {
    test("Verify add product to cart from home page", async ({ page }) => {
        console.log(`[TEST] Verify add product to cart from home page`);

        const homePage = new HomePage(page);
        const listProduct = homePage.listProduct;
        const cartModal = listProduct.cartModal;
        const cartPage = new CartPage(page);
        const cartTable = cartPage.cartTable;

        await homePage.navigateTo();
        const productCardCount = await listProduct.getProductCardCount();
        const randomIndex = getRandomInt(0, productCardCount - 1);
        const productInfo = await listProduct.getProductCardInfo({index: randomIndex});
        const addedProduct: CartProduct[] = [
            {
                ...productInfo,
                quantity: 1
            }
        ]
        await listProduct.clickAddToCartButton({index: randomIndex});
        await cartModal.clickViewCart();
        await cartTable.verifyProductsInCart(addedProduct);
    });

    test("Verify add product to cart from product page", {tag: "@smoke"}, async ({ page }) => {
        console.log(`[TEST] Verify add product to cart from product page`);

        const productPage = new ProductPage(page);
        const header = productPage.header;
        const listProduct = productPage.listProduct;
        const productDetailsPage = new ProductDetailsPage(page);
        const cartModal = productDetailsPage.cartModal;
        const cartPage = new CartPage(page);
        const cartTable = cartPage.cartTable;

        await productPage.navigateTo();
        const productCardCount = await listProduct.getProductCardCount();
        const randomIndex = getRandomInt(0, productCardCount - 1);
        const productInfo = await listProduct.getProductCardInfo({index: randomIndex});
        const addedProduct: CartProduct[] = [
            {
                ...productInfo,
                quantity: 1
            }
        ]
        await listProduct.clickAddToCartButton({index: randomIndex});
        await cartModal.clickViewCart();
        await header.clickMenuItem("cart");
        await cartTable.verifyProductsInCart(addedProduct);
    });

    test("Verify add product to cart from product details page", async ({ page }) => {
        console.log(`[TEST] Verify add product to cart from product details page`);

        const productPage = new ProductPage(page);
        const listProduct = productPage.listProduct;
        const productDetailsPage = new ProductDetailsPage(page);
        const cartModal = productDetailsPage.cartModal;
        const cartPage = new CartPage(page);
        const cartTable = cartPage.cartTable;

        await productPage.navigateTo();
        const productCardCount = await listProduct.getProductCardCount();
        const randomIndex = getRandomInt(0, productCardCount - 1);
        await listProduct.clickViewProductButton({index: randomIndex});
        const productDetails = await productDetailsPage.getProductDetails();
        const quantity = 2;
        const addedProduct: CartProduct[] = [
            {
                ...productDetails,
                quantity
            }
        ];
        await productDetailsPage.addProductToCart(quantity);
        await cartModal.clickViewCart();
        await cartTable.verifyProductsInCart(addedProduct);
    });

    test("Verify add product after search", async ({ page }) => {
        console.log(`[TEST] Verify add product after search`);

        const productPage = new ProductPage(page);
        const listProduct = productPage.listProduct;
        const productDetailsPage = new ProductDetailsPage(page);
        const cartModal = productDetailsPage.cartModal;
        const cartPage = new CartPage(page);
        const cartTable = cartPage.cartTable;

        await productPage.navigateTo();
        const searchedKeyword = "white";
        await productPage.searchProduct(searchedKeyword);
        const productCardCount = await listProduct.getProductCardCount();
        const randomIndex = getRandomInt(0, productCardCount - 1);
        const productInfo = await listProduct.getProductCardInfo({index: randomIndex});
        const addedProduct: CartProduct[] = [
            {
                ...productInfo,
                quantity: 1
            }
        ];
        await listProduct.clickAddToCartButton({index: randomIndex});
        await cartModal.clickViewCart();
        await cartTable.verifyProductsInCart(addedProduct);
    });

    test("Verify add product after filter by category", async ({ page }) => {
        console.log(`[TEST] Verify add product after filter by category`);

        const productPage = new ProductPage(page);
        const header = productPage.header;
        const listProduct = productPage.listProduct;
        const cartModal = listProduct.cartModal;
        const cartPage = new CartPage(page);
        const cartTable = cartPage.cartTable;

        await productPage.navigateTo();
        const randomIndexCategory = getRandomInt(0, filterCategory.length - 2);
        const mainCategory = filterCategory[randomIndexCategory].mainCategory;
        const subCategory = filterCategory[randomIndexCategory].subCategory;
        await listProduct.filterByCategory(mainCategory, subCategory);
        const productCardCount = await listProduct.getProductCardCount();
        const randomIndex = getRandomInt(0, productCardCount - 1);
        const productInfo = await listProduct.getProductCardInfo({index: randomIndex});
        const addedProduct: CartProduct[] = [
            {
                ...productInfo,
                category: `${mainCategory} > ${subCategory}`,
                quantity: 1
            }
        ];
        await listProduct.clickAddToCartButton({index: randomIndex});
        await cartModal.clickContinueShopping();
        await header.clickMenuItem("cart");
        await cartTable.verifyProductsInCart(addedProduct);
    });

    test("Verify add product after filter by brand", async ({ page }) => {
        console.log(`[TEST] Verify add product after filter by brand`);

        const productPage = new ProductPage(page);
        const header = productPage.header;
        const listProduct = productPage.listProduct;
        const cartModal = listProduct.cartModal;
        const cartPage = new CartPage(page);
        const cartTable = cartPage.cartTable;

        await productPage.navigateTo();
        const randomIndexBrand = getRandomInt(0, filterBrand.length - 2);
        const brand = filterBrand[randomIndexBrand].brand;
        await listProduct.filterByBrand(brand);
        const productCardCount = await listProduct.getProductCardCount();
        const randomIndex = getRandomInt(0, productCardCount - 1);
        const productInfo = await listProduct.getProductCardInfo({index: randomIndex});
        const addedProduct: CartProduct[] = [
            {
                ...productInfo,
                quantity: 1
            }
        ];
        await listProduct.clickAddToCartButton({index: randomIndex});
        await cartModal.clickContinueShopping();
        await header.clickMenuItem("cart");
        await cartTable.verifyProductsInCart(addedProduct);
    });
}); 

test.describe("Add multiple products to cart", () => {
    test("Verify add multiple products to cart from product page", async ({ page }) => {
        console.log(`[TEST] Verify add multiple products to cart from product page`);

        const productPage = new ProductPage(page);
        const header = productPage.header;
        const listProduct = productPage.listProduct;
        const productDetailsPage = new ProductDetailsPage(page);
        const cartModal = productDetailsPage.cartModal;
        const cartPage = new CartPage(page);
        const cartTable = cartPage.cartTable;

        await productPage.navigateTo();
        for (const product of productData) {
            await listProduct.clickAddToCartButton({name: product.name});
            await cartModal.clickContinueShopping();
        }
        const productInfo = productData.map((product) => {
                return {
                        ...product,
                        quantity: 1
                    }
                });
        await header.clickMenuItem("cart");
        await cartTable.verifyProductsInCart(productInfo);
    });

    test("Verify add multiple products to cart from product details page", async ({ page }) => {
        console.log(`[TEST] Verify add multiple products to cart from product details page`);
        
        const productPage = new ProductPage(page);
        const header = productPage.header;
        const listProduct = productPage.listProduct;
        const productDetailsPage = new ProductDetailsPage(page);
        const cartModal = productDetailsPage.cartModal;
        const cartPage = new CartPage(page);
        const cartTable = cartPage.cartTable;

        await productPage.navigateTo();
        const productCardCount = await listProduct.getProductCardCount();
        const randomIndexes = getRandomIndexList(productCardCount, 2);
        const productInfo = [];
        for (const index of randomIndexes) {
            await listProduct.clickViewProductButton({index});
            const productDetails = await productDetailsPage.getProductDetails();
            const quantity = getRandomInt(1, 5);
            await productDetailsPage.addProductToCart(quantity);
            productInfo.push({
                ...productDetails,
                quantity
            });
            await cartModal.clickContinueShopping();
            await productDetailsPage.goBack();
        }
        await header.clickMenuItem("cart");
        await cartTable.verifyProductsInCart(productInfo);
    });
});

