import { BaseValidator } from "@core/assertion/BaseValidator";
import { test } from "@fixtures/api/account";
import { UserInfo } from "@services/AuthService";
import { validAccInfo, failureGetUserDetailData, ISSUES } from "@data/api/account";
import { userDetailSchema } from "src/models/account.schema";
import { knownIssueMeta } from "@utils/dataHelpers";

const endpoint = "/getUserDetailByEmail";
const testUser: UserInfo = validAccInfo;
const successCode = 200;
const defaultErrorCode = 404;
const defaultErrorMsg = "Account not found with this email, try another email!";
const unsupportedMethodCode = 405;
const unsupportedMethodMsg = "This request method is not supported.";

test.describe.configure({ "mode": "parallel" });

test.beforeAll(async ({ createUser }, testInfo) => {
    console.log(`[BEFORE ALL HOOK] Creating test user. Worker index: ${testInfo.workerIndex}`);
    await createUser(testUser);
});

test.beforeEach(async ({}, testInfo) => {
    console.log(`[DATA TEST] Worker index: ${testInfo.workerIndex}. Created user: ${JSON.stringify(testUser)}`);
    console.log(`============================================================\n`);
})

test.describe("Success Get User Detail By Email API", () => {
    test("Should get user detail by email successfully", 
        knownIssueMeta(ISSUES.GET_DETAIL_SHAPE), 
        async ({ authService }) => {
            test.fail(true, ISSUES.GET_DETAIL_SHAPE.reason);
            
            const email = testUser.email;
            const userDetail: Partial<UserInfo>= { ...testUser };
            delete userDetail.password;
            console.log(`TESTING GET USER DETAILS by email: ${email}`);
            const response = await authService.getUserDetailByEmail({ email });
            await BaseValidator.validateStatusCode(response, successCode);
            await BaseValidator.validateSchema(response, userDetailSchema, { soft: true });
            await BaseValidator.validateFieldValue(response, "responseCode", successCode);
            await BaseValidator.validateObjectContains(response, "user", userDetail);
        }
    );
});

test.describe("Failed Get User Detail By Email API", () => {
    for (const data of failureGetUserDetailData) {
        test(`Should failed and retrieve error message for: ${data.case}`,
            knownIssueMeta(data.knownIssue),
            async ({ apiClient }) => {
                test.fail(!!data.knownIssue, data.knownIssue?.reason);
                
                const payloadData = {
                    params: data.payloadData
                };
                console.log(`TESTING GET USER DETAILS with payload: ${JSON.stringify(payloadData.params)}`);
                const response = await apiClient.get(endpoint, payloadData);
                await BaseValidator.validateStatusCode(response, successCode);
                await BaseValidator.validateFieldValue(response, "responseCode", data.code || defaultErrorCode);
                await BaseValidator.validateErrorResponse(response, data.message || defaultErrorMsg);
            }
        );
    }
});

test.describe("Verify API Get User Detail retrieves error message for unsupported HTTP method", () => {
    const payloadData = {
        params: {
            email: testUser.email
        }
    };
    test("Should retrieve error message for unsupported HTTP method: POST", async ({ apiClient }) => {
        console.log(`TESTING POST USER DETAILS with unsupported HTTP method: POST and payload: ${JSON.stringify(payloadData.params)}`);
        const response = await apiClient.post(endpoint, payloadData);
        await BaseValidator.validateStatusCode(response, successCode);
        await BaseValidator.validateFieldValue(response, "responseCode", unsupportedMethodCode);
        await BaseValidator.validateErrorResponse(response, unsupportedMethodMsg);
    });
    test("Should retrieve error message for unsupported HTTP method: PUT", async ({ apiClient }) => {
        console.log(`TESTING PUT USER DETAILS with unsupported HTTP method: PUT and payload: ${JSON.stringify(payloadData.params)}`);
        const response = await apiClient.put(endpoint, payloadData);
        await BaseValidator.validateStatusCode(response, successCode);
        await BaseValidator.validateFieldValue(response, "responseCode", unsupportedMethodCode);
        await BaseValidator.validateErrorResponse(response, unsupportedMethodMsg);
    });
    test("Should retrieve error message for unsupported HTTP method: DELETE", async ({ apiClient }) => {
        console.log(`TESTING DELETE USER DETAILS with unsupported HTTP method: DELETE and payload: ${JSON.stringify(payloadData.params)}`);
        const response = await apiClient.delete(endpoint, payloadData);
        await BaseValidator.validateStatusCode(response, successCode);
        await BaseValidator.validateFieldValue(response, "responseCode", unsupportedMethodCode);
        await BaseValidator.validateErrorResponse(response, unsupportedMethodMsg);
    });
});

test.afterAll(async ({ trackUserForCleanup }) => {
    console.log(`\n============================================================`);
    console.log(`[AFTER ALL HOOK] Deleting test user account.`);
    trackUserForCleanup({ email: testUser.email, password: testUser.password });
});