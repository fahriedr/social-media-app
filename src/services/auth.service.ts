import { HttpException, HttpStatusCode } from "../types/http-exception"
import { RegisterInput } from "../types/register-input.model"
import { RegisteredUser } from "../types/registered-user.model"
import prisma from "../lib/prisma"
import bcrypt from "bcrypt"
import { Response } from "express"
import jwt from 'jsonwebtoken'
import { LoginInputSchema } from "../schemas/auth.schema"
import { ACCESS_TOKEN_SECRET, REFRESH_TOKEN_SECRET } from "../utils/token.utils"
import { checkUniqueUser } from "./user.service"


/**
 * Helper function to extract user ID from refresh token
 * @param refreshToken - The refresh token string
 * @returns User ID from token
 */
export const refreshTokenService = async (refreshToken: string): Promise<{ id: number }> => {
    const decoded = jwt.verify(refreshToken, REFRESH_TOKEN_SECRET) as { user: { id: number } };
    const user = await prisma.user.findUnique({ where: { id: decoded.user.id } });

    if (!user) {
        throw new Error("User not found");
    }

    return { id: user.id };
}

/**
 * Authenticates a user and returns user info with access token
 * @param input - Login credentials (username and password)
 * @returns User object without password
 * @throws HttpException for invalid credentials
 */
export const authenticateUser = async (input: LoginInputSchema) => {
    const { username, password } = input

    const checkUser = await prisma.user.findFirst({
        where: { username },
        select: {
            id: true,
            username: true,
            password: true,
            email: true,
            bio: true,
            avatar: true,
            name: true,
        }
    })

    if (!checkUser) {
        throw new HttpException(HttpStatusCode.UnprocessableEntity, "Invalid username or password")
    }

    const isPasswordValid = await bcrypt.compare(password, checkUser.password)

    if (!isPasswordValid) {
        throw new HttpException(HttpStatusCode.UnprocessableEntity, "Invalid username or password")
    }

    // Update last_login asynchronously (non-blocking)
    prisma.user.update({
        where: { id: checkUser.id },
        data: { last_login: new Date() }
    }).catch(() => {
        // Silent fail for non-critical update
    })

    const { password: _, ...userWithoutPassword } = checkUser;

    const user = await prisma.user.findUnique({
        where: { id: checkUser.id },
        select: {
            id: true,
            email: true,
            username: true,
            bio: true,
            avatar: true,
            last_login: true
        }
    });

    return userWithoutPassword
}

/**
 * Logs out user by clearing the refresh token cookie
 * @param res - Express response object
 */
export const clearRefreshToken = async (res: Response): Promise<void> => {
    res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
    });
}

/**
 * Refreshes access token for a given user
 * @param userId - User's ID
 * @returns New access token
 * @throws HttpException if user not found
 */
export const refreshToken = async (userId: number): Promise<string> => {
    const user = await prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
        throw new HttpException(HttpStatusCode.NotFound, "User not found")
    }

    const accessToken = jwt.sign(
        { user: { id: userId } },
        ACCESS_TOKEN_SECRET,
        { expiresIn: "15m" }
    );

    return accessToken
}
