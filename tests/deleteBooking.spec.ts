import { expect, test } from '../fixtures/apiHandlerFixture';
import { createBooking } from '../helpers/createBooking';



// Group of tests covering successful deletion scenarios
test.describe('Happy Path Tests', () => {

    test('TC01 - Delete booking with valid ID', async ({ api }) => {

        // Create a new booking and retrieve its ID
        const { bookingid: bookingId } = await createBooking(api)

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
        const { bookingid: bookingId } = await createBooking(api)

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
        const { bookingid: bookingId } = await createBooking(api)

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