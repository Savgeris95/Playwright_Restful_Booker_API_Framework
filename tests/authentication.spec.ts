import { expect, test } from '../fixtures/apiHandlerFixture';
import { validate_Schema } from '../utils/schema-validator';

// TC01 – Generate authentication token
test('TC01 – Generate authentication token', async ({ api }) => {

    // Send a POST request to generate an authentication token using the credentials stored in the .env file
    const response = await api
        .apiUrl('https://restful-booker.herokuapp.com/auth')
        .apiBody({
            username: process.env.USER_NAME,
            password: process.env.PASSWORD
        })
        .postRequest(200);

    // Convert the API response into JSON format
    const responseBody = await response.json();

    // Validate the response body against the expected JSON schema
    await validate_Schema('POST_CreateToken', responseBody);

    // Verify that the response contains a valid authentication token
    expect(responseBody.token).toBeTruthy();
});

// TC02 – Generate token with invalid credentials
test('TC02 – Generate token with invalid credentials', async ({ api }) => {

    // Send a POST request using invalid username and password credentials
    const response = await api
        .apiUrl('https://restful-booker.herokuapp.com/auth')
        .apiBody({
            username: 'invalid-user',
            password: 'invalid-password'
        })
        .postRequest(200);

    // Convert the API response into JSON format
    const responseBody = await response.json();

    // Verify that the API returns the expected error message for invalid credentials
    expect(responseBody.reason).toBe('Bad credentials');
});