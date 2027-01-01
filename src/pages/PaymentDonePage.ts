import { BasePage } from "@core/ui/BasePage";
import { BaseVerification} from "@core/assertion/BaseVerification";
import { AssertionOptions } from "@core/assertion/BaseAssertion";
import { Download } from "@core/ui/Download";
import { Page } from "@playwright/test";
import { step } from "@utils/logger";

export class PaymentDonePage extends BasePage {
    constructor(page: Page) {
        super(page);
    }

    /* ** SELECTORS ** */
    private readonly container = this.page.locator("section#form div.container");
    private readonly heading = this.container.getByTestId("order-placed");
    private readonly message = this.heading.locator("xpath=following-sibling::p");
    private readonly downloadInvoiceButton = this.container.getByRole("link", { name: "Download Invoice" });
    private readonly continueButton = this.container.getByTestId("continue-button");

    /* ** CONSTANTS ** */
    public readonly PAGE_URL = "/payment_done";
    public readonly PAGE_TITLE = "Automation Exercise - Order Placed";
    public readonly HEADING_TEXT = "Order Placed!";
    public readonly MESSAGE_TEXT = "Congratulations! Your order has been confirmed!";

    /* ** ACTION METHODS ** */
    @step("Clicking 'Continue' button")
    async clickContinueButton() {
        await this.continueButton.click();
        await this.waitForPageLoad();
    }

    async clickDownloadInvoiceButton(): Promise<Download> {
        const download = new Download(this.page);
        await download.clickToDownload(this.downloadInvoiceButton);
        return download;
    }

    /* ** VERIFICATION METHODS ** */
    @step("Verify current page is Payment page")
    async verifyCurrentPage(amountTotal: number, options: AssertionOptions = {}) {
        const expectedUrl = new RegExp(`${this.PAGE_URL}/${amountTotal}$`);
        await BaseVerification.verifyCurrentUrl(this.page, expectedUrl, options);
        await BaseVerification.verifyPageTitle(this.page, this.PAGE_TITLE, options);
        await BaseVerification.verifyText(this.heading, this.HEADING_TEXT, options);
        await BaseVerification.verifyText(this.message, this.MESSAGE_TEXT, options);
        await BaseVerification.verifyElementIsVisible(this.container, options);
    }

    

}