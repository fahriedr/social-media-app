/**
 * Error Handling Middleware Tests
 * Tests the custom HttpException and error handler
 */

import request from "supertest";
import { expect } from "chai";
import express, { Application, NextFunction, Request, Response } from "express";

// Setup loaded via --require flag in .mocharc.json
import { errorHandler } from "../../src/middleware/error-handling.middleware";
import { errorLogger } from "../../src/middleware/error-logger.middleware";
import { HttpException, HttpStatusCode } from "../../src/models/http-exception";

describe("Error Handling Middleware", () => {
  let app: Application;

  /**
   * Set up Express app with error handling
   */
  beforeEach(() => {
    app = express();
    app.use(express.json());

    // Routes that trigger different error types
    app.get("/bad-request", (_req, _res, next) => {
      const error = new HttpException(HttpStatusCode.BadRequest, "Bad request");
      next(error);
    });

    app.get("/unauthorized", (_req, _res, next) => {
      const error = new HttpException(HttpStatusCode.Unauthorized, "Unauthorized");
      next(error);
    });

    app.get("/forbidden", (_req, _res, next) => {
      const error = new HttpException(HttpStatusCode.Forbidden, "Forbidden");
      next(error);
    });

    app.get("/not-found", (_req, _res, next) => {
      const error = new HttpException(HttpStatusCode.NotFound, "Not found");
      next(error);
    });

    app.get("/server-error", (_req, _res, next) => {
      const error = new HttpException(HttpStatusCode.InternalServerError, "Internal server error");
      next(error);
    });

    app.get("/validation-error", (_req, _res, next) => {
      const error = new HttpException(
        HttpStatusCode.BadRequest,
        "Validation failed",
        { field: "email", issue: "Invalid format" },
      );
      next(error);
    });

    app.get("/unexpected-error", (_req, _res, next) => {
      // Simulate unexpected error (not HttpException)
      next(new Error("Something went wrong"));
    });

    // Mount error handlers in correct order
    app.use(errorLogger);
    app.use(errorHandler);
  });

  describe("HttpException Handling", () => {
    it("should handle 400 Bad Request", async () => {
      const response = await request(app)
        .get("/bad-request")
        .expect(400);

      expect(response.body).to.have.property("success", false);
      expect(response.body).to.have.property("message", "Bad request");
    });

    it("should handle 401 Unauthorized", async () => {
      const response = await request(app)
        .get("/unauthorized")
        .expect(401);

      expect(response.body).to.have.property("success", false);
      expect(response.body.message).to.equal("Unauthorized");
    });

    it("should handle 403 Forbidden", async () => {
      const response = await request(app)
        .get("/forbidden")
        .expect(403);

      expect(response.body.success).to.be.false;
    });

    it("should handle 404 Not Found", async () => {
      const response = await request(app)
        .get("/not-found")
        .expect(404);

      expect(response.body.success).to.be.false;
    });

    it("should handle 500 Internal Server Error", async () => {
      const response = await request(app)
        .get("/server-error")
        .expect(500);

      expect(response.body).to.have.property("success", false);
      expect(response.body.message).to.equal("Internal server error");
    });
  });

  describe("Error Details", () => {
    it("should include error details when provided", async () => {
      const response = await request(app)
        .get("/validation-error")
        .expect(400);

      expect(response.body).to.have.property("success", false);
      expect(response.body).to.have.property("message", "Validation failed");
      expect(response.body).to.have.property("details");
      expect(response.body.details).to.have.property("field", "email");
      expect(response.body.details).to.have.property("issue", "Invalid format");
    });

    it("should not include details field when undefined", async () => {
      const response = await request(app)
        .get("/bad-request")
        .expect(400);

      expect(response.body).to.not.have.property("details");
    });
  });

  describe("Unexpected Errors", () => {
    it("should handle non-HttpException errors with 500", async () => {
      const response = await request(app)
        .get("/unexpected-error")
        .expect(500);

      expect(response.body).to.have.property("success", false);
      expect(response.body.message).to.equal("Internal server error");
    });

    it("should not expose error details in production", async () => {
      // Set production environment
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = "production";

      const response = await request(app)
        .get("/unexpected-error")
        .expect(500);

      expect(response.body.message).to.equal("Internal server error");
      expect(response.body).to.not.have.property("error");

      // Restore environment
      process.env.NODE_ENV = originalEnv;
    });
  });

  describe("Response Structure", () => {
    it("should always return JSON with success property", async () => {
      const endpoints = [
        "/bad-request",
        "/unauthorized",
        "/not-found",
        "/server-error",
      ];

      for (const endpoint of endpoints) {
        const response = await request(app).get(endpoint);

        expect(response.headers["content-type"]).to.include("application/json");
        expect(response.body).to.have.property("success");
        expect(typeof response.body.success).to.equal("boolean");
      }
    });
  });
});
