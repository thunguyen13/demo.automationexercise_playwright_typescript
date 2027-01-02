import { getEnv } from "@config/env.config";
import { requiredFields } from "@pages/SignUpInformationPage";
import { UserInfo } from "@services/AuthService";
import { buildData, generateUniqueEmailAndName, KnownIssue } from "@utils/dataHelpers";
import { generateUniqueNumberString } from "@utils/helpers";

type Case = {
  name: string;
  screen: number;
  expectedFieldError: keyof UserInfo | "";
  errorMessage: string;
  data: Partial<UserInfo>;
  knownIssue?: KnownIssue;
  smoke?: boolean;
};

const randomString = generateUniqueNumberString(100, 999, true);

export const ISSUES: Record<string, KnownIssue> = {
  EMAIL_SINGLE_LABEL_DOMAIN: {
    kind: "assumption",
    reason: "Expects browser to flag single-label domain (user@domain) as invalid; not in site spec. See docs.md > UI > Register/Login"
  },
  REGISTER_FIELD_INVALIDATION: {
    kind: "assumption",
    reason: "Expects error message under the invalid field; not in site spec. See docs.md > UI > Register (Sign up information)"
  },
}

export const validAccInfo: UserInfo = {
  email: `testUser_${randomString}@demo.abc`,
  password: getEnv("PASSWORD"),
  name: `Test User - ${randomString}`,
  title: "Mr",
  birth_date: "1",
  birth_month: "January",
  birth_year: "1990",
  firstname: "Test",
  lastname: "User",
  company: "Test Company",
  address1: "123 Test Street",
  address2: "Suite 100",
  country: "Canada",
  zipcode: "12345",
  state: "Test State",
  city: "Test City",
  mobile_number: "0912345678",
  newsLetter: true,
  offers: true,
};

export const invalidRegisterData_missingFieldData: Array<Case> = [
  {
    name: "Email field is empty",
    screen: 1,
    expectedFieldError: "email",
    errorMessage: "",
    data: buildData(validAccInfo, { deleteFields: ["email"] }),
  },
  {
    name: "Name field is empty",
    screen: 1,
    expectedFieldError: "name",
    errorMessage: "",
    data: buildData(validAccInfo, { deleteFields: ["name"] }),
  },
  ...requiredFields
    .filter(
      (field) => field !== "email" && field !== "name" && field !== "country"
    )
    .map((field) => {
      return {
        name: `Missing required field: ${field}`,
        screen: 2,
        expectedFieldError: field,
        errorMessage: "",
        data: buildData(validAccInfo, {
          overrides: generateUniqueEmailAndName(),
          deleteFields: [field],
        }),
      };
    }),
];

export const invalidRegisterData_invalidFormatField: Array<Case> = [
  {
    name: "Invalid email - missing @",
    screen: 1,
    expectedFieldError: "email",
    errorMessage: "",
    data: buildData(validAccInfo, {
      overrides: {
        ...generateUniqueEmailAndName(),
        email: "invalidEmail",
      },
    }),
  },
  {
    name: "Invalid email - missing domain",
    screen: 1,
    expectedFieldError: "email",
    errorMessage: "",
    data: buildData(validAccInfo, {
      overrides: {
        ...generateUniqueEmailAndName(),
        email: "invalidEmail@",
      },
    }),
  },
  {
    name: "Invalid email - missing top-level domain",
    screen: 1,
    expectedFieldError: "email",
    errorMessage: "",
    data: buildData(validAccInfo, {
      overrides: {
        ...generateUniqueEmailAndName(),
        email: "invalidEmail@demo",
      },
    }),
    knownIssue: ISSUES.EMAIL_SINGLE_LABEL_DOMAIN
  },
  {
    name: "Password less than 6 characters",
    screen: 2,
    expectedFieldError: "password",
    errorMessage: "Password must be at least 6 characters!",
    data: buildData(validAccInfo, {
      overrides: { ...generateUniqueEmailAndName(), password: "123" },
    }),
    knownIssue: ISSUES.REGISTER_FIELD_INVALIDATION
  },
  {
    name: "Password more than 20 characters",
    screen: 2,
    expectedFieldError: "password",
    errorMessage: "Password must be at most 20 characters!",
    data: buildData(validAccInfo, {
      overrides: { ...generateUniqueEmailAndName(), password: "1".repeat(21) },
    }),
    knownIssue: ISSUES.REGISTER_FIELD_INVALIDATION
  },
  {
    name: "Invalid mobile number format",
    screen: 2,
    expectedFieldError: "mobile_number",
    errorMessage: "Mobile number is not valid!",
    data: buildData(validAccInfo, {
      overrides: {
        ...generateUniqueEmailAndName(),
        mobile_number: "invalidNumber",
      },
    }),
    knownIssue: ISSUES.REGISTER_FIELD_INVALIDATION
  },
  {
    name: "Invalid zip code format",
    screen: 2,
    expectedFieldError: "zipcode",
    errorMessage: "Zip code is not valid!",
    data: buildData(validAccInfo, {
      overrides: { ...generateUniqueEmailAndName(), zipcode: "12345!" },
    }),
    knownIssue: ISSUES.REGISTER_FIELD_INVALIDATION
  },
];

export const invalidRegisterData_duplicateEmail: Case = {
  name: "Email already exist",
  screen: 1,
  expectedFieldError: "",
  errorMessage: "Email Address already exist!",
  data: buildData(validAccInfo, {
    overrides: generateUniqueEmailAndName(),
  }),
};

export const invalidLoginData: Array<Case> = [
  {
    name: "Missing email",
    screen: 1,
    expectedFieldError: "email",
    errorMessage: "",
    data: {
      email: "",
      password: validAccInfo.password,
    },
  },
  {
    name: "Missing password",
    screen: 1,
    expectedFieldError: "password",
    errorMessage: "",
    data: {
      email: validAccInfo.email,
      password: "",
    },
  },
  {
    name: "Missing email and password",
    screen: 1,
    expectedFieldError: "email",
    errorMessage: "",
    data: {
      email: "",
      password: "",
    },
  },
  {
    name: "Invalid email format - Missing @",
    screen: 1,
    expectedFieldError: "email",
    errorMessage: "",
    data: {
      email: validAccInfo.email.replace("@", ""),
      password: validAccInfo.password,
    }
  },
  {
    name: "Invalid email format - Missing username",
    screen: 1,
    expectedFieldError: "email",
    errorMessage: "",
    data: {
      email: `@${validAccInfo.email.split("@")[1]}`,
      password: validAccInfo.password,
    }
  },
  {
    name: "Invalid email format - Missing domain",
    screen: 1,
    expectedFieldError: "email",
    errorMessage: "",
    data: {
      email: `${validAccInfo.email.split("@")[0]}@`,
      password: validAccInfo.password,
    }
  },
  {
    name: "Invalid email format - Missing top-level domain",
    screen: 1,
    expectedFieldError: "email",
    errorMessage: "",
    data: {
      email: `${validAccInfo.email.split("@")[0]}@demo`,
      password: validAccInfo.password,
    },
    knownIssue: ISSUES.EMAIL_SINGLE_LABEL_DOMAIN
  },
  {
    name: "Blank email",
    screen: 1,
    expectedFieldError: "email",
    errorMessage: "",
    data: {
      email: "   ",
      password: validAccInfo.password,
    },
  },
  {
    name: "Invalid email - Email does not exist",
    screen: 1,
    expectedFieldError: "",
    errorMessage: "Your email or password is incorrect!",
    data: {
      email: `nonexistent_${validAccInfo.email}`,
      password: validAccInfo.password,
    }
  },
  {
    name: "Blank password",
    screen: 1,
    expectedFieldError: "",
    errorMessage: "Your email or password is incorrect!",
    data: {
      email: validAccInfo.email,
      password: "   ",
    },
  },
  {
    name: "Invalid password - Password does not match",
    screen: 1,
    expectedFieldError: "",
    errorMessage: "Your email or password is incorrect!",
    data: {
      email: validAccInfo.email,
      password: "wrongPassword",
    },
    smoke: true
  }
];
