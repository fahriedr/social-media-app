/**
 * API Routes Integration Tests
 * Tests complete API endpoint functionality
 */

import request from "supertest";
import { expect } from "chai";
import express, { Application, Router } from "express";

// Setup loaded via --require flag in .mocharc.json

/**
 * Mock route setup for testing
 * In real tests, you would import actual routes from src/routes
 */
describe("API Routes", () => {
  let app: Application;

  /**
   * Create a mock Express app with routes similar to your actual app
   */
  beforeEach(() => {
    app = express();
    app.use(express.json());

    // Health check (mirrors your main.ts)
    app.get("/health", (_req, res) => {
      res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
    });

    // Mount API routes (mock version for testing)
    const apiRouter = Router();

    // Health check within API
    apiRouter.get("/health", (_req, res) => {
      res.status(200).json({ status: "ok", api: true });
    });

    // Mock user routes
    apiRouter.get("/user", (req, res) => {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      res.json({
        data: [{ id: 1, name: "User 1" }, { id: 2, name: "User 2" }],
        pagination: { page, limit, total: 2 },
      });
    });

    apiRouter.get("/user/:id", (req, res) => {
      const id = parseInt(req.params.id);
      if (id === 404) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ id, name: `User ${id}` });
    });

    apiRouter.post("/user", (req, res) => {
      const { name, email } = req.body;
      if (!name || !email) {
        return res.status(400).json({ message: "Name and email are required" });
      }
      res.status(201).json({ id: 3, name, email });
    });

    apiRouter.put("/user/:id", (req, res) => {
      const id = parseInt(req.params.id);
      const { name } = req.body;
      res.json({ id, name: name || `Updated User ${id}` });
    });

    apiRouter.delete("/user/:id", (req, res) => {
      const id = parseInt(req.params.id);
      res.status(200).json({ message: `User ${id} deleted` });
    });

    // Mount router
    app.use("/api", apiRouter);
  });

  describe("GET /health", () => {
    it("should return health status", async () => {
      const response = await request(app)
        .get("/health")
        .expect(200);

      expect(response.body).to.have.property("status", "ok");
      expect(response.body).to.have.property("timestamp");
    });
  });

  describe("GET /api/health", () => {
    it("should return API health status", async () => {
      const response = await request(app)
        .get("/api/health")
        .expect(200);

      expect(response.body).to.have.property("status", "ok");
      expect(response.body).to.have.property("api", true);
    });
  });

  describe("GET /api/user", () => {
    it("should return list of users with pagination", async () => {
      const response = await request(app)
        .get("/api/user")
        .expect(200);

      expect(response.body).to.have.property("data");
      expect(response.body).to.have.property("pagination");
      expect(response.body.data).to.be.an("array");
      expect(response.body.pagination).to.have.property("page", 1);
    });

    it("should accept pagination parameters", async () => {
      const response = await request(app)
        .get("/api/user?page=2&limit=5")
        .expect(200);

      expect(response.body.pagination.page).to.equal(2);
      expect(response.body.pagination.limit).to.equal(5);
    });

    it("should return correct Content-Type", async () => {
      const response = await request(app)
        .get("/api/user")
        .expect("Content-Type", /application\/json/);
    });
  });

  describe("GET /api/user/:id", () => {
    it("should return user by ID", async () => {
      const response = await request(app)
        .get("/api/user/1")
        .expect(200);

      expect(response.body).to.have.property("id", 1);
      expect(response.body).to.have.property("name", "User 1");
    });

    it("should return 404 for non-existent user", async () => {
      const response = await request(app)
        .get("/api/user/404")
        .expect(404);

      expect(response.body).to.have.property("message", "User not found");
    });
  });

  describe("POST /api/user", () => {
    it("should create a new user with valid data", async () => {
      const userData = { name: "John Doe", email: "john@example.com" };

      const response = await request(app)
        .post("/api/user")
        .send(userData)
        .expect(201);

      expect(response.body).to.have.property("id");
      expect(response.body).to.have.property("name", userData.name);
      expect(response.body).to.have.property("email", userData.email);
    });

    it("should return 400 for missing name", async () => {
      const response = await request(app)
        .post("/api/user")
        .send({ email: "john@example.com" })
        .expect(400);

      expect(response.body).to.have.property("message", "Name and email are required");
    });

    it("should return 400 for missing email", async () => {
      const response = await request(app)
        .post("/api/user")
        .send({ name: "John Doe" })
        .expect(400);

      expect(response.body.message).to.equal("Name and email are required");
    });

    it("should return 400 for empty body", async () => {
      const response = await request(app)
        .post("/api/user")
        .send({})
        .expect(400);

      expect(response.body.message).to.equal("Name and email are required");
    });
  });

  describe("PUT /api/user/:id", () => {
    it("should update user name", async () => {
      const response = await request(app)
        .put("/api/user/1")
        .send({ name: "Updated Name" })
        .expect(200);

      expect(response.body).to.have.property("id", 1);
      expect(response.body).to.have.property("name", "Updated Name");
    });

    it("should update with partial data", async () => {
      const response = await request(app)
        .put("/api/user/1")
        .send({ name: "Partial Update" })
        .expect(200);

      expect(response.body.name).to.equal("Partial Update");
    });
  });

  describe("DELETE /api/user/:id", () => {
    it("should delete user by ID", async () => {
      const response = await request(app)
        .delete("/api/user/1")
        .expect(200);

      expect(response.body).to.have.property("message", "User 1 deleted");
    });

    it("should return 200 on successful deletion", async () => {
      const response = await request(app)
        .delete("/api/user/999")
        .expect(200);

      expect(response.status).to.equal(200);
    });
  });
});
