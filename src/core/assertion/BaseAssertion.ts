import test, { expect } from "@playwright/test";

export type AssertionOptions = {
    timeout?: number;
    soft?: boolean;
};


export class BaseAssertion {

    static getExpect(soft: boolean = false) {
        return soft ? expect.soft : expect;
    }

    static async expectWithLog(
        expectation: () => Promise<void> | void,
        message: string,
    ): Promise<void> {
        const hasError = test.info().errors.length;
        await expectation();
        const hasNewError = test.info().errors.length > hasError;
        console.log(`[VERIFICATION] => ${hasNewError ? 'FAILED' : 'PASSED' }: ${message}`);
    }
}