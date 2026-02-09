/**
 * Test Setup and Configuration
 * This file configures the test environment before running tests
 */

import * as dotenv from "dotenv";

// Load environment variables from .env.test or .env
dotenv.config({ path: ".env.test" });
dotenv.config(); // Also load from .env as fallback

// Set test environment variables if not already set
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret-key-for-testing-only";
process.env.JWT_SECRET_REFRESH = process.env.JWT_SECRET_REFRESH || "test-refresh-secret-key-for-testing-only";
process.env.PORT = process.env.PORT || "3001";

// Increase Mocha timeout for async operations
export const MOCHA_TIMEOUT = 10000;

// Supertest default timeout
export const REQUEST_TIMEOUT = 10000;

// Make environment variables available globally for tests
export const testEnv = {
  jwtSecret: process.env.JWT_SECRET,
  jwtRefreshSecret: process.env.JWT_SECRET_REFRESH,
  nodeEnv: process.env.NODE_ENV,
};
