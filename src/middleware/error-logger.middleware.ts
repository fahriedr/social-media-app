import { Request, Response, NextFunction } from "express";
import logger from "../utils/logger";

/**
 * Error logger middleware
 * Logs all errors before passing to error handler
 */
export const errorLogger = (
  err: Error,
  _req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  logger.error("Error occurred:", {
    message: err.message,
    stack: err.stack,
    name: err.name,
  });
  next(err);
};
