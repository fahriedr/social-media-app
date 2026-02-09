/**
 * Token Utilities Tests
 * Tests JWT token generation and validation
 */

import { expect } from "chai";
import jwt from "jsonwebtoken";

// Setup loaded via --require flag in .mocharc.json
import {
  signAccessToken,
  signRefreshToken,
  setRefreshCookie,
  TOKEN_CONFIG,
} from "../../src/utils/token.utils";

describe("Token Utilities", () => {
  describe("signAccessToken", () => {
    it("should generate a valid JWT access token", () => {
      const userId = 123;
      const token = signAccessToken(userId);

      expect(token).to.be.a("string");
      expect(token.split(".")).to.have.lengthOf(3); // JWT has 3 parts

      // Verify the token payload
      const decoded = jwt.verify(token, TOKEN_CONFIG.ACCESS_TOKEN_SECRET) as any;
      expect(decoded.user.id).to.equal(userId);
    });

    it("should include user object in token payload", () => {
      const userId = 456;
      const token = signAccessToken(userId);

      const decoded = jwt.verify(token, TOKEN_CONFIG.ACCESS_TOKEN_SECRET) as any;
      expect(decoded).to.have.property("user");
      expect(decoded.user).to.have.property("id", userId);
    });

    it("should generate different tokens for different users", () => {
      const token1 = signAccessToken(1);
      const token2 = signAccessToken(2);

      expect(token1).to.not.equal(token2);
    });

    it("should include expiration in token", () => {
      const token = signAccessToken(123);
      const decoded = jwt.decode(token) as any;

      expect(decoded).to.have.property("exp");
      expect(decoded.exp).to.be.a("number");
    });
  });

  describe("signRefreshToken", () => {
    it("should generate a valid JWT refresh token", () => {
      const userId = 123;
      const token = signRefreshToken(userId);

      expect(token).to.be.a("string");
      expect(token.split(".")).to.have.lengthOf(3);
    });

    it("should include type: refresh in payload", () => {
      const userId = 123;
      const token = signRefreshToken(userId);

      const decoded = jwt.verify(token, TOKEN_CONFIG.REFRESH_TOKEN_SECRET) as any;
      expect(decoded.type).to.equal("refresh");
    });

    it("should use refresh token secret", () => {
      const token = signRefreshToken(123);

      // This should not throw - using correct secret
      const decoded = jwt.verify(token, TOKEN_CONFIG.REFRESH_TOKEN_SECRET) as any;
      expect(decoded.user.id).to.equal(123);
    });

    it("should fail verification with access token secret", () => {
      const token = signRefreshToken(123);

      expect(() => {
        jwt.verify(token, TOKEN_CONFIG.ACCESS_TOKEN_SECRET);
      }).to.throw();
    });
  });

  describe("TOKEN_CONFIG", () => {
    it("should have access token secret defined", () => {
      expect(TOKEN_CONFIG.ACCESS_TOKEN_SECRET).to.be.a("string");
      expect(TOKEN_CONFIG.ACCESS_TOKEN_SECRET.length).to.be.greaterThan(0);
    });

    it("should have refresh token secret defined", () => {
      expect(TOKEN_CONFIG.REFRESH_TOKEN_SECRET).to.be.a("string");
      expect(TOKEN_CONFIG.REFRESH_TOKEN_SECRET.length).to.be.greaterThan(0);
    });

    it("should have access token expiry", () => {
      expect(TOKEN_CONFIG.ACCESS_TOKEN_EXPIRY).to.equal("15m");
    });

    it("should have refresh token expiry", () => {
      expect(TOKEN_CONFIG.REFRESH_TOKEN_EXPIRY).to.equal("7d");
    });

    it("should have cookie max age set", () => {
      expect(TOKEN_CONFIG.COOKIE_MAX_AGE).to.equal(7 * 24 * 60 * 60 * 1000);
    });
  });

  describe("Token Expiration", () => {
    it("should have shorter expiry for access token", () => {
      const accessToken = signAccessToken(123);
      const refreshToken = signRefreshToken(123);

      const accessDecoded = jwt.decode(accessToken) as any;
      const refreshDecoded = jwt.decode(refreshToken) as any;

      // Access token should expire sooner
      expect(accessDecoded.exp).to.be.lessThan(refreshDecoded.exp);
    });
  });
});
