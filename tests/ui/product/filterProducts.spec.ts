import { BaseAssertion } from '@core/assertion/BaseAssertion';
import { filterBrand, filterCategory } from '../../../src/data/ui/product';
import { expect, test } from "@fixtures/ui/common";
import { ProductDetailsPage } from "@pages/ProductDetailsPage";
import { ProductPage } from "@pages/ProductPage";
import { knownIssueMeta } from '@utils/dataHelpers';
import { getRandomIndexList } from '@utils/helpers';


test.describe("Filter Products By Category", () => {
    for (const testCase of filterCategory) {
        test(testCase.name, async ({ page }) => {
            const productPage = new ProductPage(page);
            const listProduct = productPage.listProduct;
            const producDetailsPage = new ProductDetailsPage(page);
            const expectedHeader = `${testCase.mainCategory} - ${testCase.subCategory} Products`;
            // const expectedCategoryText = `Category: ${testCase.mainCategory} > ${testCase.subCategory}`;
            const expectedCategoryText = `${testCase.mainCategory} > ${testCase.subCategory}`;

            await productPage.navigateTo();
            await listProduct.filterByCategory(testCase.mainCategory, testCase.subCategory);
            await listProduct.verifyHeaderText(expectedHeader);
            
            const productCardCount = await listProduct.getProductCardCount();
            const loopCount = productCardCount > 3 ? 3 : productCardCount;
            const randomIndexes = getRandomIndexList(loopCount, loopCount);
            for (const index of randomIndexes) {
                await test.step(`Verifying product category for product at index ${index} is ${expectedCategoryText}`, async () => {
                    await listProduct.clickViewProductButton({index: index});
                    await producDetailsPage.verifyProductDescription({category: expectedCategoryText});
                    await producDetailsPage.goBack();
                });
            }
        })
    }    
}); 

test.describe("Filter Products By Brand", () => {
    for (const testCase of filterBrand) {
        test(testCase.name, async ({ page }) => {
            const productPage = new ProductPage(page);
            const listProduct = productPage.listProduct;
            const producDetailsPage = new ProductDetailsPage(page);
            const expectedHeader = `Brand - ${testCase.brand} Products`;
            // const expectedBrandText = `Brand: ${testCase.brand}`;
            const expectedBrandText = testCase.brand;

            await productPage.navigateTo();
            await listProduct.filterByBrand(testCase.brand);
            await listProduct.verifyHeaderText(expectedHeader);
            
            const productCardCount = await listProduct.getProductCardCount();
            const loopCount = productCardCount > 3 ? 3 : productCardCount;
            const randomIndexes = getRandomIndexList(loopCount, loopCount);
            for (const index of randomIndexes) {
                await test.step(`Verifying product brand for product at index ${index} is ${expectedBrandText}`, async () => {
                    await listProduct.clickViewProductButton({index: index});
                    await producDetailsPage.verifyProductDescription({brand: expectedBrandText});
                    await producDetailsPage.goBack();
                })
            }
        });
    }
});

test.describe("Filter Input Guard", {tag: ["@framework"]}, () => {
    test("Should throw immediately for a non-existing subcategory", async ({ page }) => {
        const productPage = new ProductPage(page);
        const listProduct = productPage.listProduct;
        const errorMessage = "Expected to throw an error for a non-existing subcategory";

        await productPage.navigateTo();
        await BaseAssertion.expectWithLog(
            async () => expect(listProduct.filterByCategory("Women", "NonExistingSubCategory"), errorMessage).rejects.toThrowError(/Invalid subcategory/i),
            errorMessage
        );
    });

    test("Should throw immediately for a non-existing brand", async ({ page }) => {
        const productPage = new ProductPage(page);
        const listProduct = productPage.listProduct;
        const errorMessage = "Expected to throw an error for a non-existing brand";

        await productPage.navigateTo();
        await BaseAssertion.expectWithLog(
            async () => expect(listProduct.filterByBrand("NonExistingBrand"), errorMessage).rejects.toThrowError(/Invalid brand/i),
            errorMessage
        );
    });
})

