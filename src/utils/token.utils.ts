import { Response } from 'express';
import jwt from 'jsonwebtoken';

// Environment variable types (ensure these are set in .env)
const ACCESS_TOKEN_SECRET_KEY = process.env.JWT_SECRET;
const REFRESH_TOKEN_SECRET_KEY = process.env.JWT_SECRET_REFRESH;

/**
 * Token configuration constants
 */
export const TOKEN_CONFIG = {
  ACCESS_TOKEN_SECRET: ACCESS_TOKEN_SECRET_KEY as string,
  REFRESH_TOKEN_SECRET: REFRESH_TOKEN_SECRET_KEY as string,
  ACCESS_TOKEN_EXPIRY: "15m",
  REFRESH_TOKEN_EXPIRY: "7d",
  COOKIE_MAX_AGE: 7 * 24 * 60 * 60 * 1000, // 7 days in milliseconds
} as const;

// Export for backward compatibility
export const ACCESS_TOKEN_SECRET = TOKEN_CONFIG.ACCESS_TOKEN_SECRET;
export const REFRESH_TOKEN_SECRET = TOKEN_CONFIG.REFRESH_TOKEN_SECRET;

/**
 * Generates a JWT access token for the given user ID
 * @param userId - User's database ID
 * @returns Signed JWT access token
 */
export const signAccessToken = (userId: number): string => {
  return jwt.sign(
    { user: { id: userId } },
    TOKEN_CONFIG.ACCESS_TOKEN_SECRET,
    { expiresIn: TOKEN_CONFIG.ACCESS_TOKEN_EXPIRY }
  );
}

/**
 * Generates a JWT refresh token for the given user ID
 * @param userId - User's database ID
 * @returns Signed JWT refresh token
 */
export const signRefreshToken = (userId: number): string => {
  return jwt.sign(
    { user: { id: userId }, type: "refresh" },
    TOKEN_CONFIG.REFRESH_TOKEN_SECRET,
    { expiresIn: TOKEN_CONFIG.REFRESH_TOKEN_EXPIRY }
  );
}
/**
 * Sets the refresh token as an HTTP-only cookie
 * @param res - Express response object
 * @param token - Refresh token string
 * @returns Response with cookie set
 */
export const setRefreshCookie = (res: Response, token: string): Response => {
  return res.cookie("refreshToken", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: TOKEN_CONFIG.COOKIE_MAX_AGE,
    path: "/",
  });
};
