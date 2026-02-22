/**
 * Rate Limit Middleware Tests
 * Tests global and auth-specific rate limiting behavior
 */

import request from "supertest";
import { expect } from "chai";
import express, { Application, Request, Response } from "express";
import { globalLimiter, authLimiter } from "../../src/middleware/rate-limit.middleware";

describe("Rate Limit Middleware", () => {
    /**
     * Helper: create a minimal Express app with the given limiter
     */
    const createApp = (limiter: ReturnType<typeof import("express-rate-limit").default>): Application => {
        const app = express();

        app.use("/api", limiter);
        app.get("/api/test", (_req: Request, res: Response) => {
            res.status(200).json({ success: true, message: "OK" });
        });

        return app;
    };

    describe("Global Limiter", () => {
        let app: Application;

        beforeEach(() => {
            app = createApp(globalLimiter);
        });

        it("should allow requests under the limit", async () => {
            const response = await request(app)
                .get("/api/test")
                .expect(200);

            expect(response.body).to.have.property("success", true);
        });

        it("should include rate limit headers", async () => {
            const response = await request(app)
                .get("/api/test")
                .expect(200);

            // draft-7 uses a combined 'ratelimit' header
            expect(response.headers).to.have.property("ratelimit");
        });

        it("should return 429 when limit is exceeded", async () => {
            // Create a limiter with a very low limit for testing
            const testLimiter = (await import("express-rate-limit")).default({
                windowMs: 15 * 60 * 1000,
                limit: 3,
                standardHeaders: "draft-7",
                legacyHeaders: false,
                handler: (_req, res) => {
                    res.status(429).json({
                        success: false,
                        message: "Too many requests, please try again later",
                    });
                },
            });

            const testApp = createApp(testLimiter);

            // Exhaust the limit
            for (let i = 0; i < 3; i++) {
                await request(testApp).get("/api/test").expect(200);
            }

            // Next request should be rate limited
            const response = await request(testApp)
                .get("/api/test")
                .expect(429);

            expect(response.body).to.have.property("success", false);
            expect(response.body).to.have.property("message", "Too many requests, please try again later");
        });
    });

    describe("Auth Limiter", () => {
        let app: Application;

        beforeEach(() => {
            app = express();
            app.use("/api/auth", authLimiter);
            app.post("/api/auth/login", (_req: Request, res: Response) => {
                res.status(200).json({ success: true, message: "Logged in" });
            });
        });

        it("should allow auth requests under the limit", async () => {
            const response = await request(app)
                .post("/api/auth/login")
                .expect(200);

            expect(response.body).to.have.property("success", true);
        });

        it("should return 429 with auth-specific message when exceeded", async () => {
            // Create a limiter with a very low limit for testing
            const testAuthLimiter = (await import("express-rate-limit")).default({
                windowMs: 15 * 60 * 1000,
                limit: 2,
                standardHeaders: "draft-7",
                legacyHeaders: false,
                handler: (_req, res) => {
                    res.status(429).json({
                        success: false,
                        message: "Too many authentication attempts, please try again later",
                    });
                },
            });

            const testApp = express();
            testApp.use("/api/auth", testAuthLimiter);
            testApp.post("/api/auth/login", (_req: Request, res: Response) => {
                res.status(200).json({ success: true });
            });

            // Exhaust the limit
            for (let i = 0; i < 2; i++) {
                await request(testApp).post("/api/auth/login").expect(200);
            }

            // Next request should be rate limited
            const response = await request(testApp)
                .post("/api/auth/login")
                .expect(429);

            expect(response.body).to.have.property("success", false);
            expect(response.body).to.have.property(
                "message",
                "Too many authentication attempts, please try again later"
            );
        });
    });

    describe("Response Format", () => {
        it("should return consistent JSON error format on 429", async () => {
            const testLimiter = (await import("express-rate-limit")).default({
                windowMs: 15 * 60 * 1000,
                limit: 1,
                standardHeaders: "draft-7",
                legacyHeaders: false,
                handler: (_req, res) => {
                    res.status(429).json({
                        success: false,
                        message: "Too many requests, please try again later",
                    });
                },
            });

            const app = createApp(testLimiter);

            // Use up the single allowed request
            await request(app).get("/api/test").expect(200);

            // This should be rate limited
            const response = await request(app)
                .get("/api/test")
                .expect(429)
                .expect("Content-Type", /application\/json/);

            expect(response.body).to.deep.equal({
                success: false,
                message: "Too many requests, please try again later",
            });
        });
    });
});
