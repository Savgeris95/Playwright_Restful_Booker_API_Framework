import { expect, test } from '../fixtures/apiHandlerFixture';
import { RequestHandler } from '../utils/request-handler';
import { validate_Schema } from '../utils/schema-validator';
import { createBookingDataGenerator } from '../utils/data-generator';

// Helper function to create a new booking and return its data and ID
async function createBooking(api: RequestHandler) {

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

    // Return the generated booking data and the ID of the created booking
    return { bookingData, bookingId: responseJson.bookingid };
}

// Group of tests covering successful GET request scenarios
test.describe('Happy Path Tests', () => {

    test('TC01 - Get booking with valid ID', async ({ api }) => {

        // Create a new booking and retrieve its data and ID
        const { bookingData, bookingId } = await createBooking(api);

        // Send a GET request using the valid booking ID
        const response = await api
            .apiPath(String(bookingId))
            .getRequest(200);

        // Convert the API response into JSON format
        const responseJson = await response.json();

        // Validate the response body against the expected JSON schema
        await validate_Schema('GET_GetBooking', responseJson);

        // Verify that the returned booking details match the data used during creation
        expect(responseJson.firstname).toEqual(bookingData.firstname);
        expect(responseJson.lastname).toEqual(bookingData.lastname);
        expect(responseJson.totalprice).toEqual(bookingData.totalprice);
        expect(responseJson.depositpaid).toEqual(bookingData.depositpaid);
        expect(responseJson.bookingdates).toEqual(bookingData.bookingdates);
        expect(responseJson.additionalneeds).toEqual(bookingData.additionalneeds);
    });
});

// Group of tests covering unsuccessful GET request scenarios
test.describe('Negative Scenario Tests', () => {

    test('TC02 - Get booking with non-existing ID', async ({ api }) => {

        // Create a new booking and retrieve its ID
        const { bookingId } = await createBooking(api);

        // Delete the booking so that its ID no longer exists
        await api
            .apiPath(String(bookingId))
            .deleteRequest(201);

        // Attempt to retrieve the deleted booking and expect a 404 status code
        await api
            .apiPath(String(bookingId))
            .getRequest(404);
    });

    test('TC03 - Get booking with invalid ID format', async ({ api }) => {

        // Create a new booking to ensure the API is available before testing the invalid ID
        await createBooking(api);

        // Attempt to retrieve a booking using an invalid ID format and expect a 404 status code
        await api
            .apiPath('invalid-booking-id')
            .getRequest(404);
    });
});