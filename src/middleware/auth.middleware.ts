import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { ACCESS_TOKEN_SECRET } from "../utils/token.utils";

/**
 * Extended Express Request with user ID
 */
export interface AuthRequest extends Request {
  user_id?: number;
}

/**
 * Validates JWT access token and attaches user ID to request
 * Note: Does not verify user existence in DB for performance
 * (DB verification should be done in service layer when needed)
 */
export const validateToken = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ message: "Not authorized: No token provided" });
    return;
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, ACCESS_TOKEN_SECRET) as JwtPayload & { user: { id: number } };

    if (!decoded.user?.id) {
      res.status(401).json({ message: "Not authorized: Invalid token payload" });
      return;
    }

    req.user_id = decoded.user.id as number;
    next();
  } catch {
    res.status(401).json({ message: "Not authorized: Invalid or expired token" });
  }
};
