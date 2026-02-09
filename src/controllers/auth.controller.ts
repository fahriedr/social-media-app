import { NextFunction, Request, Response, Router } from "express";
import { createUser, login, logout, refreshToken } from "../services/auth.service";
import { RegisterInput } from "../models/register-input.model";
import { validate } from "../middleware/validate.middleware";
import { LoginInputSchema, loginSchema, registerSchema } from "../schemas/auth.schema";
import { AuthRequest, validateToken } from "../middleware/auth.middleware";
import { setRefreshCookie, signAccessToken, signRefreshToken } from "../utils/token.utils";
import { responseSuccess } from "../utils/helper";
import { HttpStatusCode } from "../models/http-exception";

/**
 * POST /auth/login
 * Authenticates user and returns access/refresh tokens
 */
async function loginController(req: Request<{}, {}, LoginInputSchema>, res: Response, next: NextFunction) {
    try {
        const user = await login(req.body);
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
async function registerController(req: Request<{}, {}, RegisterInput>, res: Response, next: NextFunction) {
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
async function refreshController(req: AuthRequest, res: Response, next: NextFunction) {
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
async function logoutController(req: AuthRequest, res: Response, next: NextFunction) {
    try {
        await logout(res)
        responseSuccess({
            res,
            message: "Logged out successfully"
        })
    } catch (error) {
        next(error)
    }
}

/**
 * Helper function to extract user ID from refresh token
 * @param refreshToken - The refresh token string
 * @returns User ID from token
 */
const refreshTokenService = async (refreshToken: string): Promise<{ id: number }> => {
    const jwt = await import('jsonwebtoken');
    const { REFRESH_TOKEN_SECRET } = await import('../utils/token.utils');
    const prisma = (await import('../utils/prisma-client')).default;

    const decoded = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET) as { user: { id: number } };
    const user = await prisma.users.findUnique({ where: { id: decoded.user.id } });

    if (!user) {
        throw new Error("User not found");
    }

    return { id: user.id };
}

export {
    loginController,
    registerController,
    refreshController,
    logoutController
}
