import { PaymentDetails } from "@pages/PaymentPage";
import { buildData, KnownIssue } from "@utils/dataHelpers";

type Case = {
  name: string;
  expectedFieldError: keyof PaymentDetails | "";
  errorMessage: string;
  data: Partial<PaymentDetails>;
  knownIssue?: KnownIssue;
  smoke?: boolean;
};

export const ISSUES: Record<string, KnownIssue> = {
  PAYMENT_FE_FORMAT: {
    kind: "assumption",
    reason: "Expects browser validation to flag the field invalid; not in site spec. See docs.md > UI > Payment details"
  },
  PAYMENT_BE_VALIDATION: {
    kind: "assumption",
    reason: "Expects backend to reject and show an error message; not in site spec. See docs.md > UI > Payment details"
  },
}

export const validPaymentDetails: PaymentDetails = {
  nameOnCard: `Test User`,
  cardNumber: "4111111111111111",
  cvc: "123",
  expiryMonth: "12",
  expiryYear: new Date().getFullYear() + 2 + "", // Two years in the future
};

export const invalidPaymentDetails_missingFieldData: Array<Case> = [
  {
    name: "Missing all fields",
    expectedFieldError: "nameOnCard",
    errorMessage: "",
    data: {},
    smoke: true
  },
  ...Object.keys(validPaymentDetails).map((field) => ({
    name: `Missing ${field}`,
    expectedFieldError: field as keyof PaymentDetails,
    errorMessage: "",
    data: buildData(validPaymentDetails, {
      deleteFields: [field as keyof PaymentDetails]
    }),
  })),
];

export const invalidPaymentDetails_invalidFormatField: Array<Case> = [
  {
    name: "Invalid card number format - contains letters",
    expectedFieldError: "cardNumber",
    errorMessage: "",
    data: buildData(validPaymentDetails, {
      overrides: { 
        cardNumber: "1234abcd5678efgh", // Invalid card number format
      }
    }),
    knownIssue: ISSUES.PAYMENT_FE_FORMAT
  },
  {
    name: "Invalid CVC format - contains letters",
    expectedFieldError: "cvc",
    errorMessage: "",
    data: buildData(validPaymentDetails, {
      overrides: { 
        cvc: "12a", // Invalid CVC format (contains letters)
      }
    }),
    knownIssue: ISSUES.PAYMENT_FE_FORMAT
  },
  {
    name: "Invalid CVC format - too long",
    expectedFieldError: "cvc",
    errorMessage: "",
    data: buildData(validPaymentDetails, {
      overrides: { 
        cvc: "12345", // Invalid CVC format (too long)
      }
    }),
    knownIssue: ISSUES.PAYMENT_FE_FORMAT
  },
  {
    name: "Invalid CVC format - too short",
    expectedFieldError: "cvc",
    errorMessage: "",
    data: buildData(validPaymentDetails, {
      overrides: { 
        cvc: "12", // Invalid CVC format (too short)
      }
    }),
    knownIssue: ISSUES.PAYMENT_FE_FORMAT
  },
  {
    name: "Invalid expiry month format - out of range (00)",
    expectedFieldError: "expiryMonth",
    errorMessage: "",
    data: buildData(validPaymentDetails, {
      overrides: { 
        expiryMonth: "00", // Invalid month (should be 01-12)
      }
    }),
    knownIssue: ISSUES.PAYMENT_FE_FORMAT
  },
  {
    name: "Invalid expiry month format - out of range (13)",
    expectedFieldError: "expiryMonth",
    errorMessage: "",
    data: buildData(validPaymentDetails, {
      overrides: { 
        expiryMonth: "13", // Invalid month (should be 01-12)
      }
    }),
    knownIssue: ISSUES.PAYMENT_FE_FORMAT
  },
  {
    name: "Invalid expiry month format - single digit (1)",
    expectedFieldError: "expiryMonth",
    errorMessage: "",
    data: buildData(validPaymentDetails, {
      overrides: { 
        expiryMonth: "1", // Invalid month format (should be 2 digits)
      }
    }),
    knownIssue: ISSUES.PAYMENT_FE_FORMAT
  },
  {
    name: "Invalid expiry year format - contains letters",
    expectedFieldError: "expiryYear",
    errorMessage: "",
    data: buildData(validPaymentDetails, {
      overrides: { 
        expiryYear: "20a0", // Invalid year format (contains letters)
      }
    }),
    knownIssue: ISSUES.PAYMENT_FE_FORMAT
  },
  {
    name: "Invalid expiry year format - too short",
    expectedFieldError: "expiryYear",
    errorMessage: "",
    data: buildData(validPaymentDetails, {
      overrides: { 
        expiryYear: "20", // Invalid year format (too short)
      }
    }),
    knownIssue: ISSUES.PAYMENT_FE_FORMAT
  },
  {
    name: "Invalid expiry year format - too long",
    expectedFieldError: "expiryYear",
    errorMessage: "",
    data: buildData(validPaymentDetails, {
      overrides: { 
        expiryYear: "20200", // Invalid year format (too long)
      }
    }),
    knownIssue: ISSUES.PAYMENT_FE_FORMAT
  }
];

export const invalidPaymentDetails_invalidFieldValue: Array<Case> = [
  {
    name: "Invalid card number value - fails Luhn check",
    expectedFieldError: "",
    errorMessage: "Card number is invalid.",
    data: buildData(validPaymentDetails, {
      overrides: { 
        cardNumber: "1234567890123456", // Invalid card number (fails Luhn check)
      }
    }),
    knownIssue: ISSUES.PAYMENT_BE_VALIDATION
  },
  {
    name: "Invalid expiry date - past date",
    expectedFieldError: "",
    errorMessage: "Expiry date is invalid.",
    data: buildData(validPaymentDetails, {
      overrides: { 
        expiryMonth: "01",
        expiryYear: new Date().getFullYear() - 1 + "", // Last year (past date)
      }
    }),
    knownIssue: ISSUES.PAYMENT_BE_VALIDATION
  },
  {
    name: "Invalid card",
    expectedFieldError: "",
    errorMessage: "Your card was declined. Please check your card details or try a different card.",
    data: buildData(validPaymentDetails, {
      overrides: { 
        cardNumber: "4000000000000002", // Simulated declined card number
        cvc: "111", // invalid CVC
      }
    }),
    knownIssue: ISSUES.PAYMENT_BE_VALIDATION
  }
];

