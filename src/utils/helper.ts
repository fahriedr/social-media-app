import { Response } from "express";
import { HttpStatusCode } from "../models/http-exception";

/**
 * Validates that the ID parameter is a valid number
 * @param req - Express Request
 * @param res - Express Response
 * @param next - NextFunction
 */
export const validateIdParam = async (
  req: { params: { id?: string } },
  res: Response,
  next: (err?: Error) => void,
) => {
  try {
    const { id } = req.params;

    if (!id || isNaN(Number(id))) {
      return res.status(HttpStatusCode.BadRequest).json({
        success: false,
        message: "Invalid or missing ID parameter"
      });
    }

    next();
  } catch (error) {
    return res.status(HttpStatusCode.UnprocessableEntity).json({
      success: false,
      message: "Invalid ID parameter"
    });
  }
};

/**
 * Standard success response helper
 * @param options - Response options
 */
interface ResponseSuccessOptions {
  res: Response;
  message?: string;
  statusCode?: HttpStatusCode;
  data?: unknown;
}

export const responseSuccess = ({
  res,
  message = "Success",
  statusCode = HttpStatusCode.OK,
  data = null,
}: ResponseSuccessOptions): Response => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Parses pagination parameters from query string
 * @param query - Express query object
 * @returns Object with skip and take values for database queries
 */
export const parsePagination = (query: { page?: string; limit?: string }) => {
  const page = parseInt(query.page as string) || 1;
  const limit = parseInt(query.limit as string) || 10;
  const skip = (page - 1) * limit;

  return {
    page,
    limit,
    skip,
    take: limit,
  };
};
