import { create_UpdateBooking } from "../request-objects/Create_UpdateBooking_RequestBody";
import { faker } from '@faker-js/faker';

const additionalneed = ["Breakfast", "Lunch", "Dinner"]

// Function responsible for generating random booking data
export function createBookingDataGenerator(){

    

    // Create a copy of the default booking object to avoid modifying the original object
    const randomData = {...create_UpdateBooking}

    // Generate a random first name
    randomData.firstname = faker.person.firstName()

    // Generate a random last name
    randomData.lastname = faker.person.lastName()

    // Generate a random total price between 10 and 200
    randomData.totalprice = faker.number.int({ min: 10, max: 200 })

    // Generate a random additional need between "Breakfast", "Lunch", "Dinner" every time
    randomData.additionalneeds = additionalneed[Math.floor(Math.random() * 3)]

    // Generate a random boolean value for the deposit payment status
    randomData.depositpaid = faker.datatype.boolean()

    // Return the booking object containing the generated random data
    return randomData
}