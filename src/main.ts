import express, { Request, Response } from "express";
import "dotenv/config";
import { fileURLToPath } from 'url';
import { dirname } from 'path';

import routes from "@routes/routes";
import bodyParser from "body-parser";
import cors from "cors";
import { errorHandler } from "@middleware/error-handling.middleware";
import { errorLogger } from "./middleware/error-logger.middleware";
import cookieParser from "cookie-parser";
import { globalLimiter } from "@middleware/rate-limit.middleware";

import "./listeners/user.listener";

import { connectDatabase, disconnectDatabase } from "./config/database";

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;

const FRONTEND_URL = process.env.FRONTEND_ORIGIN;

// Warm up database connection on startup
connectDatabase();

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

// Rate limiting (auth limiter is stricter, applied before global)
// app.use('/api/auth', globalLimiter());
// app.use('/api', globalLimiter());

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
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

// Graceful shutdown
const shutdown = async () => {
  await disconnectDatabase();
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
