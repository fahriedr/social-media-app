import { NextFunction, Request, Response, Router } from "express";
import { authenticateUser, clearRefreshToken, refreshToken, refreshTokenService } from "../services/auth.service";
import { RegisterInput } from "../types/register-input.model";
import { validate } from "../middleware/validate.middleware";
import { LoginInputSchema, loginSchema, registerSchema } from "../schemas/auth.schema";
import { AuthRequest, validateToken } from "../middleware/auth.middleware";
import { setRefreshCookie, signAccessToken, signRefreshToken } from "../utils/token.utils";
import { responseSuccess } from "../utils/helper";
import { HttpStatusCode } from "../types/http-exception";
import { createUser } from "@/services/user.service";

/**
 * POST /auth/login
 * Authenticates user and returns access/refresh tokens
 */
async function login(req: Request<{}, {}, LoginInputSchema>, res: Response, next: NextFunction) {
    try {
        const user = await authenticateUser(req.body);
        const accessToken = signAccessToken(user.id);
        const refreshToken = signRefreshToken(user.id);
        setRefreshCookie(res, refreshToken);

        responseSuccess({
            res,
            statusCode: HttpStatusCode.OK,
            message: "Login successful",
            data: { ...user, accessToken }
        })
    } catch (error) {
        next(error)
    }
}

/**
 * POST /auth/register
 * Creates a new user account
 */
async function register(req: Request<{}, {}, RegisterInput>, res: Response, next: NextFunction) {
    try {
        const user = await createUser(req.body)
        const accessToken = signAccessToken(user.id);
        const refreshToken = signRefreshToken(user.id);
        setRefreshCookie(res, refreshToken);

        responseSuccess({
            res,
            statusCode: HttpStatusCode.Created,
            message: "Registration successful",
            data: { ...user, accessToken }
        })
    } catch (error) {
        next(error)
    }
}

/**
 * POST /auth/refresh
 * Refreshes access token using refresh token from cookies
 */
async function refresh(req: AuthRequest, res: Response, next: NextFunction) {
    try {
        const token = req.cookies?.refreshToken;

        if (!token) {
            return res.status(HttpStatusCode.Unauthorized).json({ message: "No refresh token provided" });
        }

        // Verify refresh token and get user
        const user = await refreshTokenService(token);
        const accessToken = signAccessToken(user.id);

        responseSuccess({
            res,
            message: "Token refreshed successfully",
            data: { accessToken }
        })
    } catch (error) {
        return res.status(HttpStatusCode.Unauthorized).json({ message: "Invalid or expired refresh token" });
    }
}

/**
 * POST /auth/logout
 * Logs out user by clearing refresh token cookie
 */
async function logout(req: AuthRequest, res: Response, next: NextFunction) {
    try {
        await clearRefreshToken(res)
        responseSuccess({
            res,
            message: "Logged out successfully"
        })
    } catch (error) {
        next(error)
    }
}

export default {
    login,
    register,
    refresh,
    logout
}
