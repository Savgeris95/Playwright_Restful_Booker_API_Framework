import { defineConfig } from '@playwright/test';

import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(__dirname, '.env') });



/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: false,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : 1,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [['html'], ['list']],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    // baseURL: 'http://localhost:3000',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
    // httpCredentials:{
    //       username: 'admin',
    //       password: 'password123'
    //     }

  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'DEV',
      use: {
        baseURL: process.env.DEV_URL
      },
    },
    {
      name: 'STAGING',
      use: {
        baseURL: process.env.STAGING_URL
      },
    },
    {
      name: 'QA',
      use: {
        baseURL: process.env.QA_URL
      },
    },


  ],


});
