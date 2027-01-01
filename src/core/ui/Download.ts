import { Download as PlaywrightDownload, Locator, Page } from "@playwright/test";
import { step } from "@utils/logger";
import { BaseVerification} from "@core/assertion/BaseVerification";
import { AssertionOptions } from "@core/assertion/BaseAssertion";
import { readFile, stat } from "fs/promises";



export class Download {
    constructor(protected page: Page) {}

    private download?: PlaywrightDownload;

    @step(`Click to download`)
    async clickToDownload(locator: Locator): Promise<PlaywrightDownload> {
        const downloadPromise = this.page.waitForEvent("download");
        await locator.click();
        this.download = await downloadPromise;

        console.log(`Download path: ${await this.download.path()}`);
        console.log(`Downloaded file: ${this.download.suggestedFilename()}`);

        return this.download;
    }

    @step(`Save downloaded file as {0}`)
    async saveFileAs(filePath: string): Promise<void> {
        if (!this.download)
            throw new Error("No download available. Please click to download first.");

        await this.download.saveAs(filePath);
        
        console.log(`File ${this.download.suggestedFilename()} saved as ${filePath}`);
    }

    @step(`Verify download file successfully with name: {0}`)
    async verifyDownload(expectedFileName: string | RegExp, options: AssertionOptions = {}): Promise<void> {
        const expectFn = BaseVerification.getExpect(options.soft);
        if (!this.download)
            throw new Error("No download available. Please click to download first.");

        const failure = await this.download.failure();
        const failureErrorMsg = `Expected download to succeed without errors but got ${failure}`;
        await BaseVerification.expectWithLog(
            () => expectFn(failure, failureErrorMsg).toBeNull(),
            failureErrorMsg
        );

        const actualFileName = this.download.suggestedFilename();
        const fileNameErrorMsg = `Expected downloaded filename to match "${expectedFileName}" (actual: "${actualFileName}")`;
        await BaseVerification.expectWithLog(
            () => {
                if (typeof expectedFileName === "string") 
                    expectFn(actualFileName, fileNameErrorMsg).toBe(expectedFileName);
                else 
                    expectFn(actualFileName, fileNameErrorMsg).toMatch(expectedFileName);
            },
            fileNameErrorMsg
        );

        const filePath = await this.download.path();
        const pathErrorMsg = `Expected downloaded file path to exist`;
        await BaseVerification.expectWithLog(
            () => expectFn(filePath, pathErrorMsg).not.toBeNull(),
            pathErrorMsg
        );

        if (filePath) {
            const fileStat = await stat(filePath);
            const isFileErrorMsg = `Expected "${actualFileName}" to be a file`
            const sizeErrorMsg = `Expected downloaded file "${actualFileName}" to be non-empty, actual size: ${fileStat.size}`;
            await BaseVerification.expectWithLog(
                () => expectFn(fileStat.isFile(), isFileErrorMsg).toBeTruthy(),
                isFileErrorMsg
            )
            await BaseVerification.expectWithLog(
                () => expectFn(fileStat.size, sizeErrorMsg).toBeGreaterThan(0),
                sizeErrorMsg
            )
        }
    }

    @step(`Verify downloaded file has expected content: {0}`)
    async verifyDownloadContent(expectedContent: string|RegExp, options: AssertionOptions = {}): Promise<void> {
        if (!this.download)
            throw new Error("No download available. Please click to download first.");

        const filePath = await this.download.path();

        if(!filePath)
            throw new Error("Downloaded file path is unavailable.");

        const expectFn = BaseVerification.getExpect(options.soft);

        const actualContent = await readFile(filePath, "utf8");
        const contentErrorMsg = `Expected downloaded file content to match "${expectedContent}", actual: ${actualContent}`;
        await BaseVerification.expectWithLog(
            () => {
                if (typeof expectedContent === "string")
                    expectFn(actualContent, contentErrorMsg).toContain(expectedContent);
                else
                    expectFn(actualContent, contentErrorMsg).toMatch(expectedContent)
            },
            contentErrorMsg
        )
    }

}