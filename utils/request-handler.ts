import { APIRequestContext } from "@playwright/test"
import { ApiLogger } from "./api-logger"

export class RequestHandler {

    // Store the query parameters that will be appended to the request URL
    private queryParams: Object = {}

    // Optional custom URL that can override the default base URL
    private url?: string

    // Store the request body that will be sent with POST or PUT requests
    private requestBody: object = {}

    // Store custom headers for the API request
    private headers: object = {}

    // Optional path that will be appended to the base URL
    private path?: string

    // Store the default API base URL from the Playwright configuration
    private baseUrl: string 

    // Playwright APIRequestContext used to send HTTP requests
    private request: APIRequestContext

    // Authentication token required for authenticated requests
    private authToken: string

    // Logger responsible for recording request and response information
    private apiLogger: ApiLogger

    // Initialize the RequestHandler with the required dependencies
    constructor(request: APIRequestContext, authToken: string, errorInfoLogger: ApiLogger, url: any) {
        this.request = request
        this.authToken = authToken
        this.apiLogger = errorInfoLogger
        this.baseUrl = url
    }

    // Set the request path and return the current instance to allow method chaining
    apiPath(path: string) {
        this.path = path
        return this
    }

    // Set the query parameters and return the current instance to allow method chaining
    apiQueryParams(queryParams: object) {
        this.queryParams = queryParams
        return this
    }

    // Set a custom base URL and return the current instance to allow method chaining
    apiUrl(url: string) {
        this.url = url
        return this
    }

    // Set the request body and return the current instance to allow method chaining
    apiBody(requestBody: object) {
        this.requestBody = requestBody
        return this
    }

    // Set custom request headers and return the current instance to allow method chaining
    apiHeaders(headers: Object) {
        this.headers = headers
        return this
    }

    // Send a GET request and validate the expected HTTP status code
    async getRequest(expectedStatusCode: number) {

        // Construct the final URL using the configured URL, path and query parameters
        const url = this.getUrl()

        // Log the request details before sending the request
        this.apiLogger.requestDetails('GET', url, this.requestBody, this.headers)

        // Send the GET request using Playwright
        const responseGetRequest = await this.request.get(url)

        // Extract the HTTP status code from the response
        const actualStatusCode = responseGetRequest.status()

        // Attempt to parse the response body as JSON and log it
        try {
            this.apiLogger.responseDetails(actualStatusCode, await responseGetRequest.json())
        }
        // If the response body is not valid JSON or cannot be parsed, log only the status code
        catch (err) {
            this.apiLogger.responseDetails(actualStatusCode)
        }

        // Verify that the actual status code matches the expected status code
        this.statusCodeValidator(actualStatusCode, expectedStatusCode, this.getRequest)

        // Reset the stored request data to prevent it from affecting the next request
        this.cleanUpFields()

        // Return the response so the test can access its body and other information
        return responseGetRequest
    }

    // Send a POST request and validate the expected HTTP status code
    async postRequest(expectedStatusCode: number) {

        // Construct the final request URL
        const url = this.getUrl()

        // Log the request details before sending the request
        this.apiLogger.requestDetails('POST', url, this.requestBody, this.headers)

        // Send the POST request with the configured request body
        const responsePostRequest = await this.request.post(url, {
            data: this.requestBody
        })

        // Extract the HTTP status code from the response
        const actualStatusCode = responsePostRequest.status()

        // Log the response status code and response body
        try {
            this.apiLogger.responseDetails(actualStatusCode, await responsePostRequest.json())
        } catch (error) {
            this.apiLogger.responseDetails(actualStatusCode)
        }

        // Verify that the actual status code matches the expected status code
        this.statusCodeValidator(actualStatusCode, expectedStatusCode, this.postRequest)

        // Reset the stored request data
        this.cleanUpFields()

        // Return the response for further assertions in the test
        return responsePostRequest
    }

    // Send a PUT request and validate the expected HTTP status code
    async putRequest(expectedStatusCode: number) {

        // Construct the final request URL
        const url = this.getUrl()

        // Log the request details before sending the request
        this.apiLogger.requestDetails('PUT', url, this.requestBody, this.headers)

        // Send the PUT request with the configured body and authentication cookie
        const responsePutRequest = await this.request.put(url, {
            data: this.requestBody,
            headers: {
                Cookie: `token=${this.authToken}`
            }
        })

        // Extract the HTTP status code from the response
        const actualStatusCode = responsePutRequest.status()

        // Log the response status code and response body
        try {
            this.apiLogger.responseDetails(actualStatusCode, await responsePutRequest.json())
        } catch (error) {
            this.apiLogger.responseDetails(actualStatusCode)
        }

        // Verify that the actual status code matches the expected status code
        this.statusCodeValidator(actualStatusCode, expectedStatusCode, this.getRequest)

        // Reset the stored request data
        this.cleanUpFields()

        // Return the response for further assertions in the test
        return responsePutRequest
    }

    // Send a DELETE request and validate the expected HTTP status code
    async deleteRequest(expectedStatusCode: number, authenticated = true) {

        // Construct the final request URL
        const url = this.getUrl()

        // Log the request details before sending the request
        this.apiLogger.requestDetails('DELETE', url, this.requestBody, this.headers)

        // Send the DELETE request with a valid authentication token or an invalid token, depending on the authenticated parameter
        const responseDeleteRequest = await this.request.delete(url, {
            headers: authenticated ? {
                Cookie: `token=${this.authToken}`
            } : {
                Cookie: `token=Invalid Token`
            }
        })

        // Extract the HTTP status code from the response
        const actualStatusCode = responseDeleteRequest.status()

        // Log the response status code and response body
        this.apiLogger.responseDetails(actualStatusCode)

        // Verify that the actual status code matches the expected status code
        this.statusCodeValidator(actualStatusCode, expectedStatusCode, this.getRequest)

        // Reset the stored request data
        this.cleanUpFields()

        // Return the response for further assertions in the test
        return responseDeleteRequest
    }

    // Construct the final URL by combining the base URL, optional path and query parameters
    private getUrl() {

        // Use the custom URL if provided; otherwise, use the base URL from the Playwright configuration
        // Append the path if it exists
        const url = new URL(`${this.url || this.baseUrl}/${this.path || ''}`)

        // Iterate through all query parameters and append them to the URL
        for (const [key, value] of Object.entries(this.queryParams)) {
            url.searchParams.append(key, value)
        }

        // Return the final URL as a string
        return url.toString()
    }

    // Validate the actual HTTP status code against the expected status code
    statusCodeValidator(actualStatusCode: number, expectedStatusCode: number, callingFunction: Function) {

        // Check whether the actual status code differs from the expected status code
        if (actualStatusCode != expectedStatusCode) {

            // Display the most recent request and response logs to provide debugging information
            this.apiLogger.getRecentLogs()

            // Create a custom error message displaying both status codes
            // ANSI escape codes are used to apply colors to the terminal output:
            // Green for the expected status code and red for the actual status code
            const error = new Error(`Expected status code:\x1b[32m {${expectedStatusCode}}\x1b[37m but received status code:\x1b[31m {${actualStatusCode}}`);

            // Remove the current validator function from the stack trace
            // so that the error points to the function that called the validator
            (Error as any).captureStackTrace(error, callingFunction)

            // Throw the custom error to stop execution and report the status code mismatch
            throw error
        }
    }

    // Reset the stored request configuration after each API call
    cleanUpFields() {

        // Clear query parameters
        this.queryParams = {}

        // Clear the request body
        this.requestBody = {}

        // Clear custom headers
        this.headers = {}

        // Clear path
        this.path = ''

        // Clear custom URL
        this.url = ''
    }
}