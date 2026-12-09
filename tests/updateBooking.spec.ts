import { expect, test } from '../fixtures/apiHandlerFixture';
import { RequestHandler } from '../utils/request-handler';
import { validate_Schema } from '../utils/schema-validator';
import { createBookingDataGenerator } from '../utils/data-generator';

// Helper function to create a new booking and return its ID
async function createBooking(api: RequestHandler): Promise<number> {

    // Generate random booking data
    const bookingData = createBookingDataGenerator();

    // Send a POST request to create a new booking
    const response = await api
        .apiBody(bookingData)
        .postRequest(200);

    // Convert the API response into JSON format
    const responseJson = await response.json();

    // Validate the response body against the expected JSON schema
    await validate_Schema('POST_CreateBooking', responseJson);

    // Return the ID of the newly created booking
    return responseJson.bookingid;
}

// Group of tests covering successful PUT request scenarios
test.describe('Happy Path Tests', () => {

    test('TC01 - Update booking with valid data', async ({ api }) => {

        // Create a new booking and retrieve its ID
        const bookingId = await createBooking(api);

        // Generate new random data to update the existing booking
        const updatedBookingData = createBookingDataGenerator();

        // Send a PUT request with the updated booking data
        const response = await api
            .apiPath(String(bookingId))
            .apiBody(updatedBookingData)
            .putRequest(200);

        // Convert the API response into JSON format
        const responseJson = await response.json();

        // Validate the response body against the expected JSON schema
        await validate_Schema('UPDATE_UpdateBooking', responseJson);

        // Verify that all booking details match the updated data
        expect(responseJson.firstname).toEqual(updatedBookingData.firstname);
        expect(responseJson.lastname).toEqual(updatedBookingData.lastname);
        expect(responseJson.totalprice).toEqual(updatedBookingData.totalprice);
        expect(responseJson.depositpaid).toEqual(updatedBookingData.depositpaid);
        expect(responseJson.bookingdates).toEqual(updatedBookingData.bookingdates);
        expect(responseJson.additionalneeds).toEqual(updatedBookingData.additionalneeds);
    });
});

// Group of tests covering unsuccessful PUT request scenarios
test.describe('Negative Scenario Tests', () => {

    test('TC02 - Update non-existing booking', async ({ api }) => {

        // Create a new booking and retrieve its ID
        const bookingId = await createBooking(api);

        // Delete the booking so that it no longer exists
        await api
            .apiPath(String(bookingId))
            .deleteRequest(201);

        // Attempt to update the deleted booking and expect a 405 status code
        await api
            .apiPath(String(bookingId))
            .apiBody(createBookingDataGenerator())
            .putRequest(405);
    });

    test('TC03 - Update booking with invalid authentication', async ({ api }) => {

        // Create a new booking and retrieve its ID
        const bookingId = await createBooking(api);

        // Replace the valid authentication token with an invalid token
        Object.defineProperty(api, 'authToken', { value: 'invalid-token' });

        // Attempt to update the booking with invalid authentication and expect a 403 status code
        await api
            .apiPath(String(bookingId))
            .apiBody(createBookingDataGenerator())
            .putRequest(403);
    });

    test('TC04 - Update booking with invalid data', async ({ api }) => {

        // Create a new booking and retrieve its ID
        const bookingId = await createBooking(api);

        // Generate booking data to use in the update request
        const generatedBookingData = createBookingDataGenerator();

        // Create a copy of the generated data and set firstname to an invalid number
        const invalidBookingData = {
            ...generatedBookingData,
            firstname: 15
        };

        // Attempt to update the booking with invalid data and expect a 500 status code
        await api
            .apiPath(String(bookingId))
            .apiBody(invalidBookingData)
            .putRequest(500);
    });
});