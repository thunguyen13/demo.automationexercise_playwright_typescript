import { BaseValidator } from "@core/assertion/BaseValidator";
import { test } from "@fixtures/api/product";
import { KnownIssue, knownIssueMeta } from "@utils/dataHelpers";
import { getDataFromJsonFile } from "@utils/fileHandling";
import {
  allProductsListSchema,
  brandListSchema,
} from "src/models/product.schema";

const successCode = 200;

test.describe("Product List API", () => {
  test("Should retrieve all products", async ({ productService }) => {
    const response = await productService.getAllProducts();
    await BaseValidator.validateStatusCode(response, successCode);
    await BaseValidator.validateSchema(response, allProductsListSchema);
    await BaseValidator.validateFieldValue(response, "responseCode", successCode);
    const productsLength = response.body.products.length;
    if (productsLength > 0) {
      const firstProduct = `products[0].{fields}`;
      await BaseValidator.validateFieldValueNotEmpty(
        response,
        firstProduct.replace("{fields}", "name")
      );
      await BaseValidator.validateFieldValueNotEmpty(
        response,
        firstProduct.replace("{fields}", "brand")
      );
      await BaseValidator.validateFieldValueNotEmpty(
        response,
        firstProduct.replace("{fields}", "category.usertype.usertype")
      );
      await BaseValidator.validateFieldValueNotEmpty(
        response,
        firstProduct.replace("{fields}", "category.category")
      );
      await BaseValidator.validateArrayHasNoDuplicateObjects(response, "products");
    }
  });

  test("Should retrieve not supported method error when using unsupported HTTP method: POST", async ({
    apiClient,
  }) => {
    const endpoint = "/productsList";
    const response = await apiClient.post(endpoint);
    await BaseValidator.validateStatusCode(response, successCode);
    await BaseValidator.validateFieldValue(response, "responseCode", 405);
    await BaseValidator.validateErrorResponse(
      response,
      "This request method is not supported."
    );
  });

  test("Should retrieve not supported method error when using unsupported HTTP method: PUT", async ({
    apiClient,
  }) => {
    const endpoint = "/productsList";
    const response = await apiClient.put(endpoint);
    await BaseValidator.validateStatusCode(response, successCode);
    await BaseValidator.validateFieldValue(response, "responseCode", 405);
    await BaseValidator.validateErrorResponse(
      response,
      "This request method is not supported."
    );
  });

  test("Should retrieve not supported method error when using unsupported HTTP method: DELETE", async ({
    apiClient,
  }) => {
    const endpoint = "/productsList";
    const response = await apiClient.delete(endpoint);
    await BaseValidator.validateStatusCode(response, successCode);
    await BaseValidator.validateFieldValue(response, "responseCode", 405);
    await BaseValidator.validateErrorResponse(
      response,
      "This request method is not supported."
    );
  });
});

test.describe("Brand List API", () => {
  test("Should retrieve all brands of products", async ({ productService }) => {
    const response = await productService.getAllBrands();
    await BaseValidator.validateStatusCode(response, successCode);
    await BaseValidator.validateSchema(response, brandListSchema);
    await BaseValidator.validateFieldValue(response, "responseCode", successCode);
    const brandsLength = response.body.brands.length;
    if (brandsLength > 0) {
      const firstBrand = `brands[0].{fields}`;
      await BaseValidator.validateFieldValueNotEmpty(
        response,
        firstBrand.replace("{fields}", "brand")
      );
      await BaseValidator.validateArrayHasNoDuplicateObjects(response, "brands");
    }
  });

  test("Should retrieve not supported method error when using unsupported HTTP method: POST", async ({ apiClient }) => {
    const endpoint = "/brandsList";
    const response = await apiClient.post(endpoint);
    await BaseValidator.validateStatusCode(response, successCode);
    await BaseValidator.validateFieldValue(response, "responseCode", 405);
    await BaseValidator.validateErrorResponse(response, "This request method is not supported.");
  });

  test("Should retrieve not supported method error when using unsupported HTTP method: PUT", async ({ apiClient }) => {
    const endpoint = "/brandsList";
    const response = await apiClient.put(endpoint);
    await BaseValidator.validateStatusCode(response, successCode);
    await BaseValidator.validateFieldValue(response, "responseCode", 405);
    await BaseValidator.validateErrorResponse(response, "This request method is not supported.");
  });

  test("Should retrieve not supported method error when using unsupported HTTP method: DELETE", async ({ apiClient }) => {
    const endpoint = "/brandsList";
    const response = await apiClient.delete(endpoint);
    await BaseValidator.validateStatusCode(response, successCode);
    await BaseValidator.validateFieldValue(response, "responseCode", 405);
    await BaseValidator.validateErrorResponse(response, "This request method is not supported.");
  });
});

test.describe("Search Product API", () => {
  type SearchProductRecord = {
    keyword: string;
    hasResult: boolean;
    knownIssue?: KnownIssue
  };
  const records: SearchProductRecord[] = getDataFromJsonFile<SearchProductRecord[]>("api/searchProduct.json");
  for (const record of records) {
    test(`Should retrieve searched products by name "${record.keyword}"`, knownIssueMeta(record.knownIssue), async ({ productService }) => {
      test.fail(!!record.knownIssue, `Know issue: ${record.knownIssue?.reason}`);

      const response = await productService.postSearchProducts({ search_product: record.keyword });
      await BaseValidator.validateStatusCode(response, successCode);
      await BaseValidator.validateFieldValue(response, "responseCode", successCode);
      if (!record.hasResult) {
        await BaseValidator.validateFieldValueIsEmptyArray(response, "products");
      } else {
        const productsLength = response.body.products.length;
        console.log(`==> Number of products retrieved for search keyword "${record.keyword}": ${productsLength}`);
        await BaseValidator.validateFieldValueIsNonEmptyArray(response, "products");
        await BaseValidator.validateArrayHasNoDuplicateObjects(response, "products");
        for(let i = 0; i < productsLength; i++) {
          const expected = record.keyword;
          await BaseValidator.validateFieldValueContainsText(response, `products[${i}].name`, expected, { soft: true });
        }
      }
    });
  }

  test("Should retrieve all products when search product name is empty", async ({ apiClient }) => {
    const endpoint = "/searchProduct";
    const payloadData = {
      form: {
        search_product: ""
      }
    };
    const response = await apiClient.post(endpoint, payloadData);
    await BaseValidator.validateStatusCode(response, successCode);
    await BaseValidator.validateFieldValue(response, "responseCode", 200);
    await BaseValidator.validateFieldValueIsNonEmptyArray(response, "products");
    await BaseValidator.validateArrayHasNoDuplicateObjects(response, "products");
  });

  test("Should retrieve error when lacking search product name", async ({ apiClient }) => {
    const endpoint = "/searchProduct";
    const payloadData = {
      form: {}
    };
    const response = await apiClient.post(endpoint, payloadData);
    await BaseValidator.validateStatusCode(response, successCode);
    await BaseValidator.validateFieldValue(response, "responseCode", 400);
    await BaseValidator.validateErrorResponse(response, "Bad request, search_product parameter is missing in POST request.");
  });

  test("Should retrieve error when there is no payload data in the request body", async ({ apiClient }) => {
    const endpoint = "/searchProduct";
    const response = await apiClient.post(endpoint);
    await BaseValidator.validateStatusCode(response, successCode);
    await BaseValidator.validateFieldValue(response, "responseCode", 400);
    await BaseValidator.validateErrorResponse(response, "Bad request, search_product parameter is missing in POST request.");
  });

  test("Should retrieve error when there is unsupported HTTP method: GET", async ({ apiClient }) => {
    const endpoint = "/searchProduct";
    const payloadData = {
      form: {
        search_product: "a",
      }
    };    const response = await apiClient.get(endpoint, payloadData);
    await BaseValidator.validateStatusCode(response, successCode);
    await BaseValidator.validateFieldValue(response, "responseCode", 405);
    await BaseValidator.validateErrorResponse(response, "This request method is not supported.");
  });

  test("Should retrieve error when there is unsupported HTTP method: PUT", async ({ apiClient }) => {
    const endpoint = "/searchProduct";
    const payloadData = {
      form: {
        search_product: "a",
      }
    };    const response = await apiClient.put(endpoint, payloadData);
    await BaseValidator.validateStatusCode(response, successCode);
    await BaseValidator.validateFieldValue(response, "responseCode", 405);
    await BaseValidator.validateErrorResponse(response, "This request method is not supported.");
  });

  test("Should retrieve error when there is unsupported HTTP method: DELETE", async ({ apiClient }) => {
    const endpoint = "/searchProduct";
    const payloadData = {
      form: {
        search_product: "a",
      }
    };    const response = await apiClient.delete(endpoint, payloadData);
    await BaseValidator.validateStatusCode(response, successCode);
    await BaseValidator.validateFieldValue(response, "responseCode", 405);
    await BaseValidator.validateErrorResponse(response, "This request method is not supported.");
  });
});