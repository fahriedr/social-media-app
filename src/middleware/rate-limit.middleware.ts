import rateLimit from "express-rate-limit";
import { HttpStatusCode } from "../types/http-exception";

const DEFAULT_LIMIT = 100;
const DEFAULT_WINDOW = 15 * 60 * 1000;

/**
 * Global API rate limiter
 * Applies to all /api routes: 100 requests per 15-minute window per IP
 */
export const globalLimiter = (limit: number = DEFAULT_LIMIT, window: number = DEFAULT_WINDOW) => {
    return rateLimit({
        windowMs: window,
        limit: limit,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        handler: (_req, res) => {
            res.status(HttpStatusCode.TooManyRequests).json({
                success: false,
                message: "Too many requests, please try again later",
            });
        },
    })
};
