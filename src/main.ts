import express, { Request, Response } from "express";
import "dotenv/config";
import routes from "./routes/routes";
import bodyParser from "body-parser";
import cors from "cors";
import { errorHandler } from "./middleware/error-handling.middleware";
import { errorLogger } from "./middleware/error-logger.middleware";
import cookieParser from "cookie-parser";

import "./listeners/user.listener";
import prisma from "./utils/prisma-client";

const app = express();
const port = process.env.PORT || 3000;

const FRONTEND_URL = process.env.FRONTEND_ORIGIN;

// Warm up database connection on startup
prisma.$connect().then(() => {
  console.log("Database connection established");
}).catch((err) => {
  console.error("Failed to connect to database:", err);
});

// Security: CORS configuration
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  }),
);

// Security: Parse JSON bodies with size limit
app.use(bodyParser.json({ limit: "10mb" }));
app.use(bodyParser.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// Serve static assets
app.use(express.static(__dirname + "/assets"));

// API routes
app.use('/api', routes);

// Root health check endpoint
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

// Error handling middleware (order matters: logger first, then handler)
app.use(errorLogger);
app.use(errorHandler);

// Start server
const server = app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

// Graceful shutdown
const shutdown = async () => {
  console.log("Shutting down gracefully...");
  await prisma.$disconnect();
  server.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
