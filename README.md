# Restful Booker API Testing Framework

This repository contains a Playwright API testing framework for the public Restful Booker API. It was created mainly as a practice project for building a reusable API automation structure, rather than for complete testing of every endpoint and scenario.

There is still a lot of coverage to add. The framework is in a useful starting state, but many positive, negative, boundary, and validation cases remain for future work.

## Why This Project Exists

The goal was to build a framework that can:

- Send API requests without repeating Playwright boilerplate
- Generate authentication tokens for protected endpoints
- Reuse booking test data
- Validate response status codes and JSON schemas
- Keep tests readable and reasonably maintainable
- Produce Playwright reports and run in GitHub Actions

The framework currently demonstrates API testing for the Restful Booker booking service, including authentication, booking creation, retrieval, update, and deletion.

## Tech Stack

- Playwright Test for API requests and test execution
- TypeScript
- dotenv for local environment variables
- Faker for generated booking data
- AJV JSON schema validation through `playwright-ajv-schema-validator`
- GitHub Actions for scheduled and push/pull request runs

## Project Structure

```text
.github/workflows/    GitHub Actions workflow
fixtures/             Custom Playwright API fixture
helpers/              Booking and authentication helpers
request-objects/      Default request payload data
schemas/              JSON response schemas
tests/                Playwright API test specifications
utils/                Request handler, logging, data generation, and schema validation
playwright.config.ts  Playwright projects and reporting configuration
package.json          Project dependencies
.env                  Local environment variables (not committed)
```

## How the Framework Is Organized

### Custom API Fixture

`fixtures/apiHandlerFixture.ts` extends Playwright's test fixture. Each test receives an initialized `api` object that already contains:

- A Playwright API request context
- A valid authentication token
- The configured base URL
- A response logger

This keeps the test specs focused on the behavior being verified.

### Request Handler

`utils/request-handler.ts` provides a small fluent interface for:

- `GET`
- `POST`
- `PUT`
- `DELETE`
- Query parameters
- Paths
- Request bodies
- Custom URLs
- Expected status code validation
- Request and response logging

It also performs basic cleanup after a request, so configuration from one request is not accidentally reused by the next one.

### Authentication

`helpers/AuthToken.ts` requests a token from the authentication endpoint and validates the response with the token JSON schema. Protected `PUT` and `DELETE` requests use this token as a cookie.

### Test Data

`utils/data-generator.ts` uses Faker to create random first names, last names, prices, payment states, and additional needs.

The default booking payload and its booking dates are stored in `request-objects/Create_UpdateBooking_RequestBody.ts`.

### Schema Validation

The schemas in `schemas/` describe the expected response structures for authentication, booking creation, booking retrieval, and booking updates. `utils/schema-validator.ts` loads these JSON files and runs AJV validation.

## Environment Setup

Node.js and npm are required.

Install dependencies:

```bash
npm ci
```

Create a `.env` file in the project root:

```dotenv
USER_NAME=your_username
PASSWORD=your_password
AUTH_URL=https://your-restful-booker-host/auth
DEV_URL=https://your-restful-booker-host/booking
STAGE_URL=https://your-staging-restful-booker-host/booking
QA_URL=https://your-qa-restful-booker-host/booking
```

The `.env` file is ignored by Git and should not be committed.

For the Playwright `STAGING` project, `playwright.config.ts` currently expects `STAGING_URL` even though the GitHub Actions workflow defines `STAGE_URL`. The environment variables should be kept consistent when running or extending that project.

## Running the Tests

Run all tests against the DEV project:

```bash
npx playwright test --project=DEV
```

Run a single test file:

```bash
npx playwright test tests/createBooking.spec.ts --project=DEV
```

Run tests in Playwright UI mode:

```bash
npx playwright test --ui
```

Generate and open the HTML report:

```bash
npx playwright show-report
```

The HTML report is written to `playwright-report/`, and raw test results are written to `test-results/`. Both directories are ignored by Git.

## Playwright Configuration

The configuration currently defines three projects:

- `DEV`
- `STAGING`
- `QA`

Tests run with one worker locally and in CI. Retries are enabled only in CI, with two retries configured. HTML and list reporters are used.

## Current Test Coverage

### Authentication

- Generate a valid token
- Attempt authentication with invalid credentials

### Create Booking

- Create a booking with valid generated data
- Test empty first and last names
- Test invalid field value types

### Get Booking

- Retrieve an existing booking
- Retrieve a deleted booking
- Retrieve a booking with an invalid ID format

### Update Booking

- Update an existing booking
- Update a deleted booking
- Update with invalid authentication
- Update with invalid booking data

### Delete Booking

- Delete an existing booking
- Delete without authentication
- Delete a booking that no longer exists

### Smoke Test

`smoke.spec.ts` also checks the main booking lifecycle in one flow: create, get, update, and delete.

## GitHub Actions

The workflow in `.github/workflows/playwright.yml` runs the DEV suite:

- On pushes to `main` or `master`
- On pull requests targeting `main` or `master`
- Through manual workflow dispatch

It also includes Monday and Wednesday scheduled runs. Each run uploads a Playwright report as a workflow artifact.

The workflow requires the same secrets as the local environment:

- `USER_NAME`
- `PASSWORD`
- `AUTH_URL`
- `DEV_URL`
- `STAGE_URL`
- `QA_URL`

## Notes About the API

Some of the negative tests document behavior that differs from what might normally be considered correct REST behavior. For example, invalid create and update payload types are currently expected to return `500` in the tests, with comments noting that `400` would be the more appropriate response.

These checks are intentionally aligned with the behavior of the API being tested at the time the framework was written. They may need to be adjusted if the API returns more consistent status codes in the future.

## Future Improvements

The framework provides a good foundation, but it is not meant to represent complete API test coverage. Possible next steps include:

- Adding PATCH coverage
- Adding booking filtering and pagination tests
- Expanding authentication negative cases
- Adding more request validation and boundary tests
- Cleaning up test data after every test
- Improving invalid value handling in TypeScript
- Standardizing environment variable names across local setup and CI
- Adding dedicated setup and teardown helpers
- Increasing assertions on response headers and error bodies
- Running additional Playwright projects
- Adding clearer test tags and suites
- Reviewing and updating tests when the API behavior changes
