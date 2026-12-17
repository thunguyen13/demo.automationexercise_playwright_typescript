import { BasePage } from "@core/ui/BasePage";
import { BaseVerification} from "@core/assertion/BaseVerification";
import { AssertionOptions } from "@core/assertion/BaseAssertion";
import { Locator, Page } from "@playwright/test";
import { step } from "@utils/logger";

export type PaymentDetails = {
    nameOnCard: string;
    cardNumber: string;
    cvc: string;
    expiryMonth: string;
    expiryYear: string;
}

export class PaymentPage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    /* ** SELECTORS ** */
    private readonly container = this.page.locator("div.payment-information");
    private readonly formFields: Record<keyof PaymentDetails, Locator>  = {
        nameOnCard: this.container.getByTestId("name-on-card"),
        cardNumber: this.container.getByTestId("card-number"),
        cvc: this.container.getByTestId("cvc"),
        expiryMonth: this.container.getByTestId("expiry-month"),
        expiryYear: this.container.getByTestId("expiry-year"),
    }
    private readonly successMessage = this.page.locator("div#success_message");
    private readonly errorMessage = this.page.locator("div#error_message");
    private readonly payAndConfirmOrderBtn = this.container.getByTestId("pay-button");
    private readonly heading = this.page.locator('h2[class="heading"]');
    private readonly breadcrumb = this.page.locator('ol[class="breadcrumb"] li[class="active"]');

    /* ** CONSTANTS ** */
    public readonly PAGE_URL = "/payment";
    public readonly PAGE_TITLE = "Automation Exercise - Payment";
    public readonly PAGE_BREADCRUMB = "Payment";
    public readonly HEADING_TEXT = "Payment";
    public readonly SUCCESS_MESSAGE_TEXT = "Your order has been placed successfully!";

    /* ** ACTION METHODS ** */
    @step("Filling payment form with details: {0}")
    async fillPaymentForm(details: Partial<PaymentDetails>) {
        for (const [field, value] of Object.entries(details)) {
            const fieldLocator = this.formFields[field as keyof PaymentDetails];
            await fieldLocator.fill(value);
        }
    }

    @step("Clicking 'Pay and Confirm Order' button")
    async clickPayAndConfirmOrder() {
        await this.payAndConfirmOrderBtn.click();
    }

    /* ** VERIFICATION METHODS ** */
    @step("Verify current page is Payment page")
    async verifyCurrentPage(options: AssertionOptions = {}) {
        const expectedUrl = new RegExp(`${this.PAGE_URL}$`);
        await BaseVerification.verifyCurrentUrl(this.page, expectedUrl, options);
        await BaseVerification.verifyPageTitle(this.page, this.PAGE_TITLE, options);
        await BaseVerification.verifyText(this.breadcrumb, this.PAGE_BREADCRUMB, options);
        await BaseVerification.verifyText(this.heading, this.HEADING_TEXT, options);
        await BaseVerification.verifyElementIsVisible(this.container, options);
    }

    @step("Verify success message is displayed")
    async verifySucessMessageDisplayed(options: AssertionOptions = {}) {
        const expectFn = BaseVerification.getExpect(options.soft);
        const timeout = options.timeout || 10000;
        const result = await this.successMessage.evaluate(
            (element, {timeout, expectedText}) => {
                return new Promise((resolve) => {
                    // const element = document.querySelector('#success_message');
                    // if (!element) {
                    //     console.error('Success message element not found');
                    //     resolve(false);
                    //     return;
                    // }

                    const isMessageDisplayed = () => {
                        const isVisible = !element.classList.contains('hide');
                        const text = element.textContent?.replace(/\s+/g, ' ').trim();
                        console.log({
                            isVisible,
                            className: element.className,
                            text,
                        });
                        return isVisible && text === expectedText;
                    }

                    let timeoutId = setTimeout(() => {
                        observer.disconnect();
                        resolve(false);
                    }, timeout);

                    const checkMessage = () => {
                        if (!isMessageDisplayed()) return;
                        observer.disconnect();
                        clearTimeout(timeoutId);
                        resolve(true);
                    };

                    const observer = new MutationObserver(() => {
                        checkMessage();
                    });

                    observer.observe(element, { 
                        attributes: true, 
                        attributeFilter: ['class'] 
                    });

                    checkMessage(); // Initial check in case the message is already displayed
                });
            }, {
                timeout,
                expectedText: this.SUCCESS_MESSAGE_TEXT
            }
        );

        await BaseVerification.expectWithLog(
            () => {
                expectFn(result).toBe(true);
            },
            `Expected success message to be displayed within ${timeout}ms`
        );
    }


    @step("Verify error message is displayed: {0}")
    async verifyErrorMessageDisplayed(expectedErrorMessage: string, options: AssertionOptions = {}) {
        await BaseVerification.verifyText(this.errorMessage, expectedErrorMessage, options);
    }

    @step("Verify form field '{0}' is invalid")
    async verifyFormFieldIsInvalid(fieldName: string, options: AssertionOptions = {}) {
        const fieldLocator = this.formFields[fieldName as keyof PaymentDetails];
        if (!fieldLocator) {
            throw new Error(`Field "${fieldName}" does not exist in the payment form.`);
        }
        await BaseVerification.verifyFieldIsInvalid(fieldLocator, options);
    }

}