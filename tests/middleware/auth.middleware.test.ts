/**
 * Authentication Middleware Tests
 * Tests JWT token validation and authentication flow
 */

import request from "supertest";
import { expect } from "chai";
import express, { Application, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// Setup loaded via --require flag in .mocharc.json
import { validateToken, AuthRequest } from "../../src/middleware/auth.middleware";
import { ACCESS_TOKEN_SECRET } from "../../src/utils/token.utils";

describe("Auth Middleware", () => {
  let app: Application;

  /**
   * Create test app with auth middleware
   */
  const createAuthApp = () => {
    const testApp = express();
    testApp.use(express.json());

    // Protected route with auth middleware
    testApp.get(
      "/protected",
      validateToken,
      (req: AuthRequest, res: Response) => {
        res.json({ user_id: req.user_id, message: "Access granted" });
      },
    );

    // Public route
    testApp.get("/public", (_req, res) => {
      res.json({ message: "Public route" });
    });

    return testApp;
  };

  beforeEach(() => {
    app = createAuthApp();
  });

  describe("validateToken Middleware", () => {
    /**
     * Generate a valid JWT token for testing
     */
    const generateValidToken = (userId: number): string => {
      return jwt.sign(
        { user: { id: userId } },
        ACCESS_TOKEN_SECRET,
        { expiresIn: "15m" },
      );
    };

    /**
     * Generate an expired JWT token for testing
     */
    const generateExpiredToken = (userId: number): string => {
      return jwt.sign(
        { user: { id: userId } },
        ACCESS_TOKEN_SECRET,
        { expiresIn: "-1h" }, // Already expired
      );
    };

    it("should allow access with valid token", async () => {
      const token = generateValidToken(123);

      const response = await request(app)
        .get("/protected")
        .set("Authorization", `Bearer ${token}`)
        .expect(200);

      expect(response.body).to.have.property("user_id", 123);
      expect(response.body).to.have.property("message", "Access granted");
    });

    it("should reject request without authorization header", async () => {
      const response = await request(app)
        .get("/protected")
        .expect(401);

      expect(response.body).to.have.property("message", "Not authorized: No token provided");
    });

    it("should reject request with malformed authorization header", async () => {
      const response = await request(app)
        .get("/protected")
        .set("Authorization", "InvalidFormat token123")
        .expect(401);

      expect(response.body).to.have.property("message", "Not authorized: No token provided");
    });

    it("should reject request with invalid token", async () => {
      const response = await request(app)
        .get("/protected")
        .set("Authorization", "Bearer invalid.token.here")
        .expect(401);

      expect(response.body).to.have.property("message", "Not authorized: Invalid or expired token");
    });

    it("should reject request with expired token", async () => {
      const expiredToken = generateExpiredToken(123);

      const response = await request(app)
        .get("/protected")
        .set("Authorization", `Bearer ${expiredToken}`)
        .expect(401);

      expect(response.body).to.have.property("message", "Not authorized: Invalid or expired token");
    });

    it("should reject token with missing user payload", async () => {
      // Token without user property
      const invalidToken = jwt.sign(
        { wrongField: "value" },
        ACCESS_TOKEN_SECRET,
        { expiresIn: "15m" },
      );

      const response = await request(app)
        .get("/protected")
        .set("Authorization", `Bearer ${invalidToken}`)
        .expect(401);

      expect(response.body).to.have.property("message", "Not authorized: Invalid token payload");
    });

    it("should allow access to public routes without token", async () => {
      const response = await request(app)
        .get("/public")
        .expect(200);

      expect(response.body).to.have.property("message", "Public route");
    });
  });

  describe("Token Edge Cases", () => {
    it("should handle token signed with wrong secret", async () => {
      const wrongSecretToken = jwt.sign(
        { user: { id: 123 } },
        "wrong-secret-key",
        { expiresIn: "15m" },
      );

      const response = await request(app)
        .get("/protected")
        .set("Authorization", `Bearer ${wrongSecretToken}`)
        .expect(401);

      expect(response.body.message).to.include("Not authorized");
    });

    it("should handle empty token string", async () => {
      const response = await request(app)
        .get("/protected")
        .set("Authorization", "Bearer ")
        .expect(401);

      expect(response.body.message).to.include("Not authorized");
    });
  });
});
