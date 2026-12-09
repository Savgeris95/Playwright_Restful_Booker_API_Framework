
import { expect, test } from '../fixtures/apiHandlerFixture';
import { validate_Schema } from '../utils/schema-validator';
import { createBookingDataGenerator } from '../utils/data-generator';


test.describe('Happy Path Tests', () => {

    test('TC01 – Create booking with valid data', async ({ api }) => {

        // Generate random booking data using the booking data generator function
        const createBookingRandomData = createBookingDataGenerator()


        // Send a POST request to create a new booking
        const createNewBookingResponse = await api
            .apiBody(createBookingRandomData)
            .postRequest(200)

        // Parse the response body into a JavaScript object
        const createNewBookingResponseJSON = await createNewBookingResponse.json()

        // Validate the response structure against the POST_CreateBooking JSON schema
        await validate_Schema('POST_CreateBooking', createNewBookingResponseJSON)

        // Extract the newly created booking ID from the response
        const createdNewBookingId = createNewBookingResponseJSON.bookingid

        // Verify that the returned booking data matches the values sent in the POST request
        expect(createNewBookingResponseJSON.booking.firstname).toEqual(createBookingRandomData.firstname)
        expect(createNewBookingResponseJSON.booking.lastname).toEqual(createBookingRandomData.lastname)
        expect(createNewBookingResponseJSON.booking.totalprice).toEqual(createBookingRandomData.totalprice)
        expect(createNewBookingResponseJSON.booking.additionalneeds).toEqual(createBookingRandomData.additionalneeds)
        expect(createNewBookingResponseJSON.booking.depositpaid).toEqual(createBookingRandomData.depositpaid)

    });

});

test.describe('Negative Scenario Tests', () => {

    test('TC02 - Create booking with empty first name', async ({ api }) => {
        // Generate random booking data using the booking data generator function
        const createBookingRandomData = createBookingDataGenerator()

        createBookingRandomData.firstname = ''

        // Send a POST request to create a new booking with empty mandatory fields and expect status code 400
        const createNewBookingResponse = await api
            .apiBody(createBookingRandomData)
            .postRequest(400)

    });

    test('TC03 - Create booking with empty last name', async ({ api }) => {
        // Generate random booking data using the booking data generator function
        const createBookingRandomData = createBookingDataGenerator()

        createBookingRandomData.lastname = ''

        // Send a POST request to create a new booking with empty mandatory fields and expect status code 400
        const createNewBookingResponse = await api
            .apiBody(createBookingRandomData)
            .postRequest(400)

    });

    test('TC04 - Create booking with invalid first name value type', async ({ api }) => {
        // Generate random booking data using the booking data generator function
        const createBookingRandomData = createBookingDataGenerator()

        createBookingRandomData.firstname = 15 as any

        // Send a POST request to create a new booking with invalid fields and expect status code 500 (Wrong code is coming from the API. Correct code should be 400)
        const createNewBookingResponse = await api
            .apiBody(createBookingRandomData)
            .postRequest(500)

    });

    test('TC05 - Create booking with invalid last name value type', async ({ api }) => {
        // Generate random booking data using the booking data generator function
        const createBookingRandomData = createBookingDataGenerator()

        createBookingRandomData.lastname = 15 as any

        // Send a POST request to create a new booking with invalid fields and expect status code 500 (Wrong code is coming from the API. Correct code should be 400)
        const createNewBookingResponse = await api
            .apiBody(createBookingRandomData)
            .postRequest(500)

    });

    test('TC06 - Create booking with invalid total Price value type', async ({ api }) => {
        // Generate random booking data using the booking data generator function
        const createBookingRandomData = createBookingDataGenerator()

        createBookingRandomData.totalprice = 'string value' as any

        // Send a POST request to create a new booking with invalid fields and expect status code 500 (Wrong code is coming from the API. Correct code should be 400)
        const createNewBookingResponse = await api
            .apiBody(createBookingRandomData)
            .postRequest(500)

    });

});

