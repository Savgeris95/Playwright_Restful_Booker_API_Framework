
export class ApiLogger {

    // Store the most recent request and response logs
    recentLogs: any [] = []

    // Collect and store information about an outgoing API request
    requestDetails(requestType: string, url: string, requestBody: object, requestHeaders: object) {

        // Create an object containing the request details
        const logs = { type: 'Request Details', data: {requestType, url, requestBody, requestHeaders } }

        // Convert the log object into a formatted JSON string and store it in recentLogs
        this.recentLogs.push(logs)
    }

    // Collect and store information about an API response
    // responseBody is optional because some API responses may not contain a response body
    responseDetails(responseStatus: number, responseBody?: object) {

        // Create an object containing the response status and response body
        const logs = { type: 'Response Details', data: { responseStatus, responseBody } }

        // Convert the log object into a formatted JSON string and store it in recentLogs
        this.recentLogs.push(logs)
    }

    // Display all stored request and response logs in the console
    getRecentLogs() {

        // Iterate through the stored logs and print each one
        this.recentLogs.map(log => {
            console.log(`---${log.type}---\n\n  ${JSON.stringify(log.data,null,4)} \n\n`)
        })
    }
}
