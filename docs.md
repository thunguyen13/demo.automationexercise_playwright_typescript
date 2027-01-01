# API
## Product
### Get all products
1. Success: Get
2. Failure: unsupported HTTP methods
### Get all brands
1. Success: Get
2. Failure: unsupported HTTP methods
### Search products
1. Success: has param and keyword has:
    a. blank space => all result
    b. upper case
        - Observed: "TOP" returns products whose name lacks the keyword but whose category contains it (e.g. Kids > Tops & Shirts); the response exposes `category`
        => assumption: every product name contains the keyword
    c. matching - in a case-insensitive manner
2. Failure:
    a. missing parameter
    b. has param and keyword has:
        - multiple blank space
        - no matching - normal word
    c. unsupported HTTP methods
## Login
1. Success: with valid registered account
2. Failure:
    a. missing fields
        - email
        - password
    b. wrong data
        - Non-existent email
        - exist email + wrong password
        - invalid email
            + blank
            + lack of username/domain    => case not mentioned in docs => assumption result is in Not Found case
    c. unsupported HTTP methods
        - get
        - put
        - delete
## Register
1. Success: 
    a. has valid + required data + no optional data: [required: email, password, name, lastname, firstname, city, address1, country, state, zipcode, mobile_number]
    b. has valid + full data
    c. has valid + required data + some optional data: [required: email, password, name, lastname, firstname, city, address1, country, state, zipcode, mobile_number, (title, birth, company, address2)]
2. Failure:
    a. Lack of required data => not mentioned => assumption required all, result is 400 + Bad request
        - email
        - password
        - name
        - lastname
        - firstname
        - city
        - address1
        - country
        - state
        - zipcode
        - mobile_number
    b. Invalid format
        - email [spaces, lack of domain, lack of username]    => not mentioned => assumption result is 400 + "Bad request. Invalid email."
        - mobile number      => not mentioned => assumption result is 400 + "Bad request. Invalid mobile number."
        - zipcode   => not mentioned => assumption result is 400 + "Bad request. Invalid zipcode."
        - password [too short, too long]      => not mentioned => assumption result is 400 + "Bad request. Invalid password."
    c. Duplicate email      => Error: "Email already exists!"
    d. unsupported method   => not mentioned => assumption result is status code be 405
        - get
        - put
        - delete
## Delete
1. Success: Correct email + password
2. Failure:
    a. missing fields:
        - email
        - password
    b. wrong data:
        - Non-existent email
        - exist email + wrong password
        - invalid email
            + blank
            + lack of username/domain
    c. unsupported method   => not mentioned => assumption result is status code be 405
        - get
        - post
        - put
## Update
1. Success: correct email + password
    a. valid data in required field (check valid data)
        - mobile number
        - zipcode
    b. data in other field 
        - required (no check valid data)
        - optional
2. Failure:
    a. lack of email + password field
        - email
        - password
    b. wrong data email + password
        - Non-existent email
        - exist email + wrong password
        - invalid email [lack of username/domain]
    c. invalid data in required field (check valid data)
        - mobile number      => not mentioned => assumption result is 400 + "Bad request. Invalid mobile number."
        - zipcode   => not mentioned => assumption result is 400 + "Bad request. Invalid zipcode."
## Get
1. Success: Exist email     => User Detail is assumed has the same type as User Info but has adding id field, no password field
2. Failure:
    a. Non-existent email
    b. Invalid email
        - blank
        - lack of username/domain   => assumption check email format strictly in register API => result Not Found
    c. Unsupported method
        - post
        - put
        - delete
## Note:
1. in get/delete/verify api: case field = "" following behaviour of server -> not return Bad request response
2. in register api: assumption case field = "" for required fields will return Bad request response
3. Assumption: email must use a public domain (e.g., user@example.com).

# UI
## Register
- Screen Sign up
    - FE check format email => check valid check by browser => assumption: not allow email addresses with single-label domains
    - BE check existed email => error message
- Screen Sign up information
    - BE check valid field [email, password, mobile_number, zipcode] => assumption: display error message under field when the field is invalid
## Login
- Screen Login
    - FE check format email => check valid check by browser => assumption: not allow email addresses with single-label domains
    - BE check existed email & matching password => error message
## Payment details
- All field are required => assumption: FE check valid by browser
- Card number => assumption:
    - FE check numeric => check valid by browser
    - BE check validation
- CVC => assumption: FE check numeric with 3 or 4 digits => check by browser
- Expiry:
    - Expiry month => assumption: FE check in range [01,12] => check by browser
    - Expiry year => assumption: FE check numeric with length = 4 => check by browser
    - Expiry date => assumption: BE check must not be in the past
- Backend validation and payment failures are displayed in place of the success message.
## Products: like API
