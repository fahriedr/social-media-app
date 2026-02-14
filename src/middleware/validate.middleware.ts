import { ZodType, ZodError, ZodIssue } from "zod";
import { Request, Response, NextFunction } from "express";
import { HttpException, HttpStatusCode } from "../types/http-exception";

/**
 * Validates request body against a Zod schema
 * @param schema - Zod schema to validate against
 */
export const validate =
  (schema: ZodType<unknown>) =>
    (req: Request, _res: Response, next: NextFunction): void => {
      try {
        const validatedData = schema.parse(req.body);
        req.body = validatedData;
        next();
      } catch (err) {
        if (err instanceof ZodError) {
          const issues = err.issues.map((issue: ZodIssue) => ({
            field: issue.path.join("."),
            message: issue.message,
          }));

          next(
            new HttpException(
              HttpStatusCode.UnprocessableEntity,
              "Validation failed",
              issues,
            ),
          );
          return;
        }
        next(err);
      }
    };
