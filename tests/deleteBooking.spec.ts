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

// Group of tests covering successful deletion scenarios
test.describe('Happy Path Tests', () => {

    test('TC01 - Delete booking with valid ID', async ({ api }) => {

        // Create a new booking and retrieve its ID
        const bookingId = await createBooking(api);

        // Send a DELETE request using the valid booking ID
        const response = await api
            .apiPath(String(bookingId))
            .deleteRequest(201);

        // Verify that the API returns the expected response message
        expect(await response.text()).toBe('Created');
    });
});

// Group of tests covering negative scenarios
test.describe('Negative Scenario Tests', () => {

    test('TC02 - Delete booking without authentication', async ({ api }) => {

        // Create a new booking and retrieve its ID
        const bookingId = await createBooking(api);

        // Attempt to delete the booking without authentication and expect a 403 status code
        await api
            .apiPath(String(bookingId))
            .deleteRequest(403,false);

        // Delete the same booking using authentication to clean up the test data
        await api
            .apiPath(String(bookingId))
            .deleteRequest(201);
    });

    test('TC03 - Delete non-existing booking', async ({ api }) => {

        // Create a new booking and retrieve its ID
        const bookingId = await createBooking(api);

        // Delete the booking to make it non-existing
        await api
            .apiPath(String(bookingId))
            .deleteRequest(201);

        // Attempt to delete the same booking again and expect a 405 status code
        await api
            .apiPath(String(bookingId))
            .deleteRequest(405);
    });
});