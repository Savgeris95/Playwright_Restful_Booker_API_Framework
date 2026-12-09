
import { APIRequestContext } from "@playwright/test";
import { validate_Schema } from "./schema-validator";

export class AuthToken{

    // Store the API request context used to send HTTP requests
    private request: APIRequestContext

    // Initialize the API request context through the constructor
    constructor(request: APIRequestContext){
        this.request = request
    }

    async getAuthToken(){

        // Send a POST request to the authentication endpoint with the username and password
        const responseGetAuthToken = await this.request.post('https://restful-booker.herokuapp.com/auth', {
            data: {
                "username": process.env.USER_NAME,
                "password": process.env.PASSWORD
            }
        })

        // Parse the response body into a JavaScript object
        const responseGetAuthTokenJSON = await responseGetAuthToken.json()

        // Validate the API response against the POST_CreateToken JSON schema
        await validate_Schema('POST_CreateToken',responseGetAuthTokenJSON)
        
        // Extract the authentication token from the response body
        const authToken = responseGetAuthTokenJSON.token

        // Return the extracted authentication token
        return authToken
    }
}
