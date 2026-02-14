/**
 * Test Runner Entry Point (CommonJS)
 * Loads environment variables and runs all test files
 */

require("dotenv").config({ path: ".env.test" });

// Now load ts-node for TypeScript support
require("ts-node").register({
  project: "tsconfig.test.json",
});

const Mocha = require("mocha");
const path = require("path");
const glob = require("glob");

// Create Mocha instance
const mocha = new Mocha({
  timeout: 10000,
  reporter: "spec",
});

// Find all test files
const testPattern = "tests/**/*.test.ts";
const testFiles = glob.sync(testPattern);

// Add test files to Mocha
testFiles.forEach((file) => {
  mocha.addFile(path.resolve(file));
});

// Run tests
mocha.run((failures) => {
  process.exitCode = failures ? 1 : 0;
});
