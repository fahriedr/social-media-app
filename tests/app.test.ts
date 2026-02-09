/**
 * Application Integration Tests
 * Tests the complete Express application setup and core functionality
 */

import request from "supertest";
import { expect } from "chai";
import express, { Application, Request, Response, NextFunction } from "express";

// Setup loaded via require in run-tests.js

// Import app components for testing
import { errorHandler } from "../src/middleware/error-handling.middleware";
import { errorLogger } from "../src/middleware/error-logger.middleware";
import { HttpException, HttpStatusCode } from "../src/models/http-exception";

describe("Application Core", () => {
  let app: Application;

  /**
   * Create a fresh Express app with routes and error handlers
   */
  const createApp = () => {
    const testApp = express();
    testApp.use(express.json());
    testApp.use(express.urlencoded({ extended: true }));

    // Add health check endpoint FIRST
    testApp.get("/health", (_req: Request, res: Response) => {
      res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
    });

    // Add routes that throw errors
    testApp.get("/test-error", (_req: Request, _res: Response, next: NextFunction) => {
      const error = new HttpException(HttpStatusCode.BadRequest, "Test error message");
      next(error);
    });

    testApp.get("/server-error", (_req: Request, _res: Response, next: NextFunction) => {
      next(new Error("Unexpected server error"));
    });

    // 404 handler
    testApp.use((_req: Request, res: Response) => {
      res.status(404).json({ success: false, message: "Not found" });
    });

    // Mount error handlers LAST (order matters!)
    testApp.use(errorLogger);
    testApp.use(errorHandler);

    return testApp;
  };

  beforeEach(() => {
    app = createApp();
  });

  describe("Health Check Endpoint", () => {
    it("should return 200 OK for health check", async () => {
      const response = await request(app)
        .get("/health")
        .expect(200);

      expect(response.body).to.have.property("status", "ok");
      expect(response.body).to.have.property("timestamp");
    });

    it("should return JSON content type", async () => {
      const response = await request(app)
        .get("/health")
        .expect("Content-Type", /application\/json/);
    });
  });

  describe("404 Not Found Handler", () => {
    it("should return 404 for unknown routes", async () => {
      const response = await request(app)
        .get("/unknown-route")
        .expect(404);

      expect(response.body).to.have.property("success", false);
    });
  });

  describe("Error Handler Middleware", () => {
    it("should handle custom HttpException errors", async () => {
      const response = await request(app)
        .get("/test-error")
        .expect(400);

      expect(response.body).to.have.property("success", false);
      expect(response.body).to.have.property("message", "Test error message");
    });

    it("should handle unexpected errors with 500 status", async () => {
      const response = await request(app)
        .get("/server-error")
        .expect(500);

      expect(response.body).to.have.property("success", false);
      expect(response.body).to.have.property("message", "Internal server error");
    });
  });

  describe("Request Parsing", () => {
    it("should parse JSON request bodies", async () => {
      // Create a new app for this test
      const testApp = express();
      testApp.use(express.json());
      testApp.post("/test-json", (req: Request, res: Response) => {
        res.json({ received: req.body });
      });
      testApp.use((_req: Request, res: Response) => {
        res.status(404).json({ success: false });
      });
      testApp.use(errorLogger);
      testApp.use(errorHandler);

      const testData = { name: "Test User", age: 25 };
      const response = await request(testApp)
        .post("/test-json")
        .send(testData)
        .expect(200);

      expect(response.body.received).to.deep.equal(testData);
    });

    it("should handle empty JSON bodies", async () => {
      // Create a new app for this test
      const testApp = express();
      testApp.use(express.json());
      testApp.post("/test-empty-json", (req: Request, res: Response) => {
        res.json({ received: req.body, isEmpty: Object.keys(req.body).length === 0 });
      });
      testApp.use((_req: Request, res: Response) => {
        res.status(404).json({ success: false });
      });
      testApp.use(errorLogger);
      testApp.use(errorHandler);

      const response = await request(testApp)
        .post("/test-empty-json")
        .set("Content-Type", "application/json")
        .send("")
        .expect(200);

      expect(response.body.isEmpty).to.be.true;
    });
  });
});
