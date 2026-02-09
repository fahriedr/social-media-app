/**
 * Mocha Hooks Demonstration
 * Shows proper use of before, after, beforeEach, afterEach hooks
 */

import { expect } from "chai";

/**
 * This file demonstrates the proper use of Mocha hooks
 * for setting up and tearing down test data
 *
 * In real tests, these would be connected to database operations
 */
describe("Mocha Hooks Demonstration", () => {
  /**
   * before() - Runs once before all tests in this describe block
   * Use for: Database setup, test data creation, server startup
   */
  before(() => {
    // console.log("before() hook - runs once before all tests");
  });

  /**
   * after() - Runs once after all tests in this describe block
   * Use for: Cleanup, server shutdown, database disconnection
   */
  after(() => {
    // console.log("after() hook - runs once after all tests");
  });

  /**
   * beforeEach() - Runs before each test
   * Use for: Resetting state, creating fresh test data per test
   */
  beforeEach(() => {
    // console.log("beforeEach() hook - runs before each test");
  });

  /**
   * afterEach() - Runs after each test
   * Use for: Cleaning up after each test, resetting mocks
   */
  afterEach(() => {
    // console.log("afterEach() hook - runs after each test");
  });

  // Example test with hooks
  describe("Hooks Example", () => {
    let testData: { id: number; name: string };

    beforeEach(() => {
      // Setup: Initialize test data before each test
      testData = { id: 1, name: "Test Item" };
    });

    afterEach(() => {
      // Teardown: Clean up after each test
      testData = null as any;
    });

    it("should have fresh data on each test", () => {
      // This test gets fresh testData from beforeEach
      expect(testData).to.have.property("id", 1);
      expect(testData).to.have.property("name", "Test Item");
    });

    it("should not share state between tests", () => {
      // Modify testData - this won't affect other tests
      testData.name = "Modified";

      // The other test will still see original value
      expect(testData.name).to.equal("Modified");
    });

    it("should reset data for each test", () => {
      // This will see fresh testData from beforeEach
      expect(testData.name).to.equal("Test Item");
    });
  });

  /**
   * Nested describe blocks with their own hooks
   * Demonstrates how beforeEach runs at each nesting level
   */
  describe("Nested Hooks", () => {
    let outerValue: number;

    beforeEach(() => {
      // Runs before each test in this block (and nested blocks)
      // Note: Each nesting level's beforeEach runs in order from outer to inner
      outerValue = 100;
    });

    describe("First Level Tests", () => {
      beforeEach(() => {
        // This runs after the parent beforeEach
        outerValue += 1;
      });

      it("should have outerValue after first beforeEach", () => {
        // 100 + 1 = 101
        expect(outerValue).to.equal(101);
      });
    });

    describe("Second Level Tests", () => {
      beforeEach(() => {
        // This runs after the parent beforeEach
        outerValue += 2;
      });

      it("should have outerValue after second beforeEach", () => {
        // 100 + 2 = 102
        expect(outerValue).to.equal(102);
      });
    });

    describe("Further Nested", () => {
      let nestedValue: number;

      beforeEach(() => {
        // This runs after all parent beforeEach hooks
        // outerValue is reset to 100 by the outermost beforeEach
        nestedValue = outerValue * 2;
      });

      it("should apply nested beforeEach correctly", () => {
        // outerValue is reset to 100, then 100 * 2 = 200
        expect(nestedValue).to.equal(200);
      });

      it("should reset nestedValue for each test", () => {
        // Should still get outerValue * 2 (100 * 2 = 200)
        expect(nestedValue).to.equal(200);
      });
    });
  });
});
