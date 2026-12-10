import { createBookingDataGenerator } from "../utils/data-generator";
import { RequestHandler } from "../utils/request-handler";
import { validate_Schema } from "../utils/schema-validator";

// Helper function to create a new booking and return its ID
export async function createBooking(api: RequestHandler) {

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
    
    // Return the object of the newly created booking
    return responseJson
}