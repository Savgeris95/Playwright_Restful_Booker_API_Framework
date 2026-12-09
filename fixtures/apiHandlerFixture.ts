
import { test as base } from '@playwright/test';
import { RequestHandler } from '../utils/request-handler';
import { AuthToken } from '../utils/AuthToken';
import { ApiLogger } from '../utils/api-logger';

// Define the custom fixture types used in the test setup
type MyFixtures = {
    // The api fixture provides an instance of RequestHandler to the tests
    api: RequestHandler;
};


// Extend Playwright's built-in test object with custom fixtures
export const test = base.extend<MyFixtures>({
    
    // Define the api fixture and access Playwright's built-in request fixture
    api: async ({ request }, use) => {
        
        // Get the authentication token required for authenticated API requests
        const getAuthToken = new AuthToken(request)
        const authToken = await getAuthToken.getAuthToken()

        // Create an instance of the logger to collect request and response information
        const apiLogger = new ApiLogger()
        
        // Create the RequestHandler instance and inject its required dependencies:
        // - request: Playwright APIRequestContext
        // - authToken: Authentication token
        // - errorInfoLogger: Logger instance
        const requestHandler = new RequestHandler(request,authToken,apiLogger)

        // Provide the RequestHandler instance to the test through the api fixture
        await use(requestHandler);

    }
});

// Re-export Playwright's expect function so tests can import both test and expect from this fixture
export { expect } from '@playwright/test';
