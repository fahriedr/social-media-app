/**
 * HTTP Status Code constants for consistent error handling
 */
export enum HttpStatusCode {
  OK = 200,
  Created = 201,
  Accepted = 202,
  NoContent = 204,
  BadRequest = 400,
  Unauthorized = 401,
  Forbidden = 403,
  NotFound = 404,
  MethodNotAllowed = 405,
  UnprocessableEntity = 422,
  TooManyRequests = 429,
  InternalServerError = 500,
  ServiceUnavailable = 503,
}

/**
 * Custom HTTP Exception for consistent error responses
 */
export class HttpException extends Error {
  statusCode: HttpStatusCode;
  success: boolean;
  details?: unknown;

  constructor(statusCode: HttpStatusCode, message: string, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.success = false;
    this.details = details;
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this);
  }
}