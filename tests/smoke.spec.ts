
import { expect, test } from '../fixtures/apiHandlerFixture';
import { validate_Schema } from '../utils/schema-validator';
import { createBookingDataGenerator } from '../utils/data-generator';


test('Create, Get, Update and Delete a booking', async ({ api }) => {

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

  // Send a GET request to retrieve the newly created booking using its ID
  const getCreatedBooking = await api
    .apiPath(`${createdNewBookingId}`)
    .getRequest(200)

  // Parse the GET response body into a JavaScript object
  const getCreatedBookingJSON = await getCreatedBooking.json()

  // Validate the response structure against the GET_GetBooking JSON schema
  await validate_Schema('GET_GetBooking', getCreatedBookingJSON)

  // Verify that the retrieved booking data matches the originally submitted values
  expect(getCreatedBookingJSON.firstname).toEqual(createBookingRandomData.firstname)
  expect(getCreatedBookingJSON.lastname).toEqual(createBookingRandomData.lastname)
  expect(getCreatedBookingJSON.totalprice).toEqual(createBookingRandomData.totalprice)
  expect(getCreatedBookingJSON.additionalneeds).toEqual(createBookingRandomData.additionalneeds)
  expect(getCreatedBookingJSON.depositpaid).toEqual(createBookingRandomData.depositpaid)

  
  // Generate new random booking data using the booking data generator function
  const createBookingRandomDataUpdated = createBookingDataGenerator()

  // Send a PUT request to update the existing booking using its ID
  const updateCreatedBooking = await api
    .apiPath(`${createdNewBookingId}`)
    .apiBody(createBookingRandomDataUpdated)
    .putRequest(200)

  // Parse the PUT response body into a JavaScript object
  const updateCreatedBookingJSON = await updateCreatedBooking.json()

  // Validate the response structure against the UPDATE_UpdateBooking JSON schema
  await validate_Schema('UPDATE_UpdateBooking', updateCreatedBookingJSON)

  // Verify that the updated booking data matches the newly submitted values
  expect(updateCreatedBookingJSON.firstname).toEqual(createBookingRandomDataUpdated.firstname)
  expect(updateCreatedBookingJSON.lastname).toEqual(createBookingRandomDataUpdated.lastname)
  expect(updateCreatedBookingJSON.totalprice).toEqual(createBookingRandomDataUpdated.totalprice)
  expect(updateCreatedBookingJSON.additionalneeds).toEqual(createBookingRandomDataUpdated.additionalneeds)
  expect(updateCreatedBookingJSON.depositpaid).toEqual(createBookingRandomDataUpdated.depositpaid)


  // Send a DELETE request to remove the existing booking
  const deleteCreatedBooking = await api
    .apiPath(`${createdNewBookingId}`)
    .deleteRequest(201)

  // Verify that the deleted booking can no longer be retrieved
  // A GET request for a deleted booking should return a 404 Not Found status code
  const getDeletedBooking = await api
    .apiPath(`${createdNewBookingId}`)
    .getRequest(404)

});
