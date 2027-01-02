import { search } from './../../../src/data/ui/product';
import { test } from "@fixtures/ui/common";
import { ProductPage } from "@pages/ProductPage";
import { knownIssueMeta } from '@utils/dataHelpers';


test.describe("Search Products", () => {
    for (const testCase of search) {
        test(testCase.name,
            {
                ...knownIssueMeta(testCase.knownIssue),
                ...(testCase.smoke ? {tag: "@smoke"} : {})
            } , async ({ page }) => {
                test.fail(!!testCase.knownIssue, testCase.knownIssue?.reason);

                const productPage = new ProductPage(page);
                const listProduct = productPage.listProduct;
                const header = testCase.keyword.trim() ? listProduct.HEADER.SEARCHED : listProduct.HEADER.ALL;

                await productPage.navigateTo();
                await productPage.searchProduct(testCase.keyword);
                await listProduct.verifyHeaderText(header);
                await productPage.verifySearchResults(testCase.keyword, testCase.hasResult, {soft: true});
            }
        );
    }    
}); 
