import { NextFunction, Request, Response } from "express";
import { HttpException, HttpStatusCode } from "../types/http-exception";
import logger from "../utils/logger";

/**
 * Global error handler middleware
 * Catches all errors and sends consistent JSON response
 */
export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  if (err instanceof HttpException) {
    logger.warn(`HTTP Error: ${err.message}`, {
      statusCode: err.statusCode,
      message: err.message,
      details: err.details,
    });

    const response: { success: boolean; message: string; details?: Record<string, unknown> } = {
      success: false,
      message: err.message,
    };

    if (typeof err.details === "object" && err.details !== null) {
      response.details = err.details as Record<string, unknown>;
    }

    res.status(err.statusCode).json(response);
    return;
  }

  // Handle unknown errors
  logger.error("Unexpected error:", err);
  console.log('here')
  res.status(HttpStatusCode.InternalServerError).json({
    success: false,
    message: "Internal server error hehehe",
  });
};
