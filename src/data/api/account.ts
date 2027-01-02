import { UserInfo } from "@services/AuthService";
import { buildData, generateUniqueEmailAndName, KnownIssue } from "@utils/dataHelpers";
import { generateUniqueNumberString } from "@utils/helpers";

const randomString = generateUniqueNumberString(100, 999, true);

type TypeLogin = {
  case: string;
  payloadData: {
    email?: string;
    password?: string;
    username?: string;
    pass?: string;
  };
  message?: string;
  knownIssue?: KnownIssue;
};

type TypeUserInfo = {
  case: string;
  payloadData: Partial<UserInfo>;
  code?: number;
  message?: string;
  knownIssue?: KnownIssue;
};

type TypeGetUserDetail = {
  case: string;
  payloadData: { email?: string };
  code?: number;
  message?: string;
  knownIssue?: KnownIssue;
};

export const ISSUES: Record<string, KnownIssue> = {
  USER_INFO_FORMAT: {
    kind: "assumption",
    reason: 'Expects 400 + "Bad request. Invalid <field>."; not in site spec. See docs.md > API > Register > 2b',
  },
  USER_INFO_REQUIRED: {
    kind: "assumption",
    reason: 'Expects 400 + "Bad request. <field> parameter is missing in POST request."; not in site spec. See docs.md > API > Register > 2a',
  },
  GET_DETAIL_BAD_EMAIL: {
    kind: "assumption",
    reason: "Expects 404 + Not Found for blank email; not in site spec. See docs.md > API > Get > 2b",
  },
  GET_DETAIL_SHAPE: {
    kind: "assumption", 
    reason: "Expects user detail = user info + id, no password; shape not in site spec. See docs.md > API > Get > 1",
  },
};

export const validAccInfo: UserInfo = {
  email: `test_user_${randomString}@demo.abc`,
  password: "123456",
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
  country: "Test Country",
  zipcode: "12345",
  state: "Test State",
  city: "Test City",
  mobile_number: "0901234567",
};

export const badRequestData: Array<TypeLogin> = [
  {
    case: "Wrong name for email field",
    payloadData: {
      username: validAccInfo.email,
      password: validAccInfo.password,
    },
    message: "Bad request, email parameter is missing in {method} request.",
  },
  {
    case: "Wrong name for password field",
    payloadData: { email: validAccInfo.email, pass: validAccInfo.password },
    message: "Bad request, password parameter is missing in {method} request.",
  },
  {
    case: "Lack of password field",
    payloadData: { email: validAccInfo.email },
    message: "Bad request, password parameter is missing in {method} request.",
  },
  {
    case: "Lack of email field",
    payloadData: { password: validAccInfo.password },
    message: "Bad request, email parameter is missing in {method} request.",
  },
  {
    case: "Lack of email and password field",
    payloadData: {},
    message: "Bad request, email parameter is missing in {method} request.",
  },
  {
    case: "Email and password fields are unset",
    payloadData: { email: undefined, password: undefined },
    message: "Bad request, email parameter is missing in {method} request.",
  },
  {
    case: "Email field is unset",
    payloadData: { email: undefined, password: validAccInfo.password },
    message: "Bad request, email parameter is missing in {method} request.",
  },
  {
    case: "Password field is unset",
    payloadData: { email: validAccInfo.email, password: undefined },
    message: "Bad request, password parameter is missing in {method} request.",
  },
];

export const notFoundData: Array<TypeLogin> = [
  {
    case: "Wrong password",
    payloadData: { email: validAccInfo.email, password: "wrongpassword123" },
  },
  {
    case: "Wrong email",
    payloadData: {
      email: "test_user_@demo.abc",
      password: validAccInfo.password,
    },
  },
  {
    case: "Email and password fields are empty",
    payloadData: { email: "", password: "" },
    message: "Bad request, email parameter is missing in {method} request.",
  },
  {
    case: "Email field is empty",
    payloadData: { email: "", password: validAccInfo.password },
    message: "Bad request, email parameter is missing in {method} request.",
  },
  {
    case: "Password field is empty",
    payloadData: { email: validAccInfo.email, password: "" },
    message: "Bad request, password parameter is missing in {method} request.",
  },
  {
    case: "Email and password fields are blank spaces",
    payloadData: { email: " ", password: " " },
  },
  {
    case: "Email field is blank space",
    payloadData: { email: " ", password: validAccInfo.password },
  },
  {
    case: "Password field is blank space",
    payloadData: { email: validAccInfo.email, password: " " },
  },
  {
    case: "Invalid email format - missing domain",
    payloadData: {
      email: validAccInfo.email.split("@")[0],
      password: validAccInfo.password,
    },
  },
  {
    case: "Invalid email format - missing username",
    payloadData: {
      email: `@${validAccInfo.email.split("@")[1]}`,
      password: validAccInfo.password,
    },
  },
];

export const validRegisterData: Array<TypeUserInfo> = [
  {
    case: "Valid user data - Full fields",
    payloadData: buildData(validAccInfo, {
      overrides: generateUniqueEmailAndName(),
    }),
  },
  {
    case: "Valid user data - Only required fields",
    payloadData: buildData(validAccInfo, {
      overrides: generateUniqueEmailAndName(),
      deleteFields: [
        "title",
        "birth_date",
        "birth_month",
        "birth_year",
        "company",
        "address2",
      ],
    }),
  },
  {
    case: "Valid user data - some optional fields are empty",
    payloadData: buildData(validAccInfo, {
      overrides: { ...generateUniqueEmailAndName(), company: "", address2: "" },
      deleteFields: ["birth_date"],
    }),
  },
];

export const missingFieldRegisterData: Array<TypeUserInfo> = [
  {
    case: "Missing required field - email",
    payloadData: buildData(validAccInfo, {
      overrides: generateUniqueEmailAndName(),
      deleteFields: ["email"],
    }),
    message: "Bad request, email parameter is missing in POST request.",
  },
  {
    case: "Missing required field - password",
    payloadData: buildData(validAccInfo, {
      overrides: generateUniqueEmailAndName(),
      deleteFields: ["password"],
    }),
    message: "Bad request, password parameter is missing in POST request.",
  },
  {
    case: "Missing required field - name",
    payloadData: buildData(validAccInfo, {
      overrides: generateUniqueEmailAndName(),
      deleteFields: ["name"],
    }),
    message: "Bad request, name parameter is missing in POST request.",
  },
  {
    case: "Missing required field - lastname",
    payloadData: buildData(validAccInfo, {
      overrides: generateUniqueEmailAndName(),
      deleteFields: ["lastname"],
    }),
    message: "Bad request, lastname parameter is missing in POST request.",
  },
  {
    case: "Missing required field - firstname",
    payloadData: buildData(validAccInfo, {
      overrides: generateUniqueEmailAndName(),
      deleteFields: ["firstname"],
    }),
    message: "Bad request, firstname parameter is missing in POST request.",
  },
  {
    case: "Missing required field - city",
    payloadData: buildData(validAccInfo, {
      overrides: generateUniqueEmailAndName(),
      deleteFields: ["city"],
    }),
    message: "Bad request, city parameter is missing in POST request.",
  },
  {
    case: "Missing required field - address1",
    payloadData: buildData(validAccInfo, {
      overrides: generateUniqueEmailAndName(),
      deleteFields: ["address1"],
    }),
    message: "Bad request, address1 parameter is missing in POST request.",
  },
  {
    case: "Missing required field - country",
    payloadData: buildData(validAccInfo, {
      overrides: { ...generateUniqueEmailAndName(), country: "" },
    }),
    message: "Bad request, country parameter is missing in POST request.",
    knownIssue: ISSUES.USER_INFO_REQUIRED
  },
  {
    case: "Missing required field - state",
    payloadData: buildData(validAccInfo, {
      overrides: { ...generateUniqueEmailAndName(), state: "" },
    }),
    message: "Bad request, state parameter is missing in POST request.",
    knownIssue: ISSUES.USER_INFO_REQUIRED
  },
  {
    case: "Missing required field - zipcode",
    payloadData: buildData(validAccInfo, {
      overrides: { ...generateUniqueEmailAndName(), zipcode: "" },
    }),
    message: "Bad request, zipcode parameter is missing in POST request.",
    knownIssue: ISSUES.USER_INFO_REQUIRED
  },
  {
    case: "Missing required field - mobile_number",
    payloadData: buildData(validAccInfo, {
      overrides: generateUniqueEmailAndName(),
      deleteFields: ["mobile_number"],
    }),
    message: "Bad request, mobile_number parameter is missing in POST request.",
  },
];

export const duplicateEmailRegisterData: TypeUserInfo = {
  case: "Duplicate email registration",
  payloadData: buildData(validAccInfo, {
    overrides: { email: validAccInfo.email },
  }),
  message: "Email already exists!",
};

export const invalidRegisterData: Array<TypeUserInfo> = [
  {
    case: "Invalid email format - string missing domain",
    payloadData: buildData(validAccInfo, {
      overrides: {
        email: `est_user_${randomString}@`,
      },
    }),
    message: "Bad request, invalid email format.",
    knownIssue: ISSUES.USER_INFO_FORMAT,
  },
  {
    case: "Invalid email format - missing username",
    payloadData: buildData(validAccInfo, {
      overrides: { email: `@demo.abc` },
    }),
    message: "Bad request, invalid email format.",
    knownIssue: ISSUES.USER_INFO_FORMAT,
  },
  {
    case: "Invalid email format - blank email, just spaces",
    payloadData: buildData(validAccInfo, { overrides: { email: "   " } }),
    message: "Bad request, invalid email format.",
    knownIssue: ISSUES.USER_INFO_FORMAT,
  },
  {
    case: "Invalid mobile number format",
    payloadData: buildData(validAccInfo, {
      overrides: {
        mobile_number: "invalid_mobile",
      },
    }),
    message: "Bad request, invalid mobile number format.",
    knownIssue: ISSUES.USER_INFO_FORMAT,
  },
  {
    case: "Invalid password format - too short",
    payloadData: buildData(validAccInfo, {
      overrides: { password: "pass" },
    }),
    message: "Bad request, invalid password format - too short.",
    knownIssue: ISSUES.USER_INFO_FORMAT,
  },
  {
    case: "Invalid password format - too long",
    payloadData: buildData(validAccInfo, {
      overrides: { password: "p".repeat(21) },
    }),
    message: "Bad request, invalid password format - too long.",
    knownIssue: ISSUES.USER_INFO_FORMAT,
  },
  {
    case: "Invalid zipcode format",
    payloadData: buildData(validAccInfo, {
      overrides: { zipcode: "invalid_zipcode" },
    }),
    message: "Bad request, invalid zipcode format.",
    knownIssue: ISSUES.USER_INFO_FORMAT,
  },
];

export const failureGetUserDetailData: Array<TypeGetUserDetail> = [
  {
    case: `Missing parameter - email`,
    payloadData: {},
    code: 400,
    message: "Bad request, email parameter is missing in GET request.",
  },
  {
    case: `Non-existent email`,
    payloadData: { email: `no_exist_email_${randomString}@gmail.test` },
    code: 404,
    message: "Account not found with this email, try another email!",
  },
  {
    case: `Invalid email format - blank email`,
    payloadData: { email: "" },
    code: 404,
    message: "Account not found with this email, try another email!",
    knownIssue: ISSUES.GET_DETAIL_BAD_EMAIL,
  },
  {
    case: `Invalid email format - missing domain`,
    payloadData: { email: validAccInfo.email.split("@")[0] },
    code: 404,
    message: "Account not found with this email, try another email!",
  },
  {
    case: `Invalid email format - missing username`,
    payloadData: { email: `@${validAccInfo.email.split("@")[1]}` },
    code: 404,
    message: "Account not found with this email, try another email!",
  },
];

export const successUpdateData: Array<TypeUserInfo> = [
  {
    case: "Correct email + password: Full valid fields",
    payloadData: buildData(validAccInfo, {
      overrides: {
        email: validAccInfo.email,
        password: validAccInfo.password,
      },
    }),
  },
  {
    case: "Correct email + password: Valid required fields",
    payloadData: buildData(validAccInfo, {
      overrides: {
        email: validAccInfo.email,
        password: validAccInfo.password,
        name: "Updated Name",
        firstname: "Updated First",
        lastname: "Updated Lastname",
        mobile_number: "0904443456",
        zipcode: "3456",
        country: "Updated Country",
        city: "Updated City",
        state: "Updated State",
      },
      deleteRemainingFields: true,
    }),
  },
  {
    case: "Correct email + password: Some valid required fields + optional fields 1",
    payloadData: buildData(validAccInfo, {
      overrides: {
        email: validAccInfo.email,
        password: validAccInfo.password,
        mobile_number: "0904443456",
        lastname: "Updated Lastname",
        title: "ABC",
        birth_date: "40",
      },
      deleteRemainingFields: true,
    }),
  },
  {
    case: "Correct email + password: Some valid required fields + optional fields 2",
    payloadData: buildData(validAccInfo, {
      overrides: {
        email: validAccInfo.email,
        password: validAccInfo.password,
        mobile_number: "0904443456",
        firstname: "Updated First",
        company: "Updated Company",
        birth_month: "13",
      },
      deleteRemainingFields: true,
    }),
  },
];

export const badRequestUpdateData: Array<TypeUserInfo> = [
  {
    case: `Missing field - email`,
    payloadData: buildData(validAccInfo, { deleteFields: ["email"] }),
    code: 400,
    message: "Bad request, email parameter is missing in PUT request.",
  },
  {
    case: `Missing field - password`,
    payloadData: buildData(validAccInfo, { deleteFields: ["password"] }),
    code: 400,
    message: "Bad request, password parameter is missing in PUT request.",
  },
  {
    case: `Missing field - email + password`,
    payloadData: buildData(validAccInfo, {
      deleteFields: ["email", "password"],
    }),
    code: 400,
    message: "Bad request, email parameter is missing in PUT request.",
  },
];

export const notFoundUpdateData: Array<TypeUserInfo> = [
  {
    case: `Non-existent email`,
    payloadData: buildData(validAccInfo, {
      overrides: {
        email: `no_exist_email_${randomString}@gmail.test`,
      },
    }),
    code: 404,
    message: "Account not found!",
  },
  {
    case: `Wrong password`,
    payloadData: buildData(validAccInfo, {
      overrides: {
        email: validAccInfo.email,
        password: "wrongpassword123",
      },
    }),
    code: 404,
    message: "Account not found!",
  },
  {
    case: `Wrong email - missing domain`,
    payloadData: buildData(validAccInfo, {
      overrides: {
        email: validAccInfo.email.split("@")[0],
      },
    }),
    code: 404,
    message: "Account not found!",
  },
  {
    case: `Wrong email - missing username`,
    payloadData: buildData(validAccInfo, {
      overrides: {
        email: `@${validAccInfo.email.split("@")[1]}`,
      },
    }),
    code: 404,
    message: "Account not found!",
  },
];

export const invalidUpdateData: Array<TypeUserInfo> = [
  {
    case: `Invalid mobile number format`,
    payloadData: buildData(validAccInfo, {
      overrides: {
        mobile_number: "invalid_mobile",
      },
    }),
    code: 400,
    message: "Bad request, invalid mobile number.",
    knownIssue: ISSUES.USER_INFO_FORMAT,
  },
  {
    case: `Invalid zipcode format`,
    payloadData: buildData(validAccInfo, {
      overrides: { zipcode: "invalid_zipcode" },
    }),
    code: 400,
    message: "Bad request, invalid zipcode.",
    knownIssue: ISSUES.USER_INFO_FORMAT,
  },
];
