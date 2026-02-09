import { HttpException, HttpStatusCode } from "../models/http-exception"
import { RegisterInput } from "../models/register-input.model"
import { RegisteredUser } from "../models/registered-user.model"
import prisma from "../utils/prisma-client"
import bcrypt from "bcrypt"
import { Response } from "express"
import jwt from 'jsonwebtoken'
import { LoginInputSchema } from "../schemas/auth.schema"
import { ACCESS_TOKEN_SECRET } from "../utils/token.utils"

/**
 * Validates that email and username are unique before user registration
 * @param email - User's email address
 * @param username - Desired username
 * @throws HttpException if email or username already exists
 */
const checkUniqueUser = async (email: string, username: string): Promise<void> => {
    const [existingUserByEmail, existingUserByUsername] = await Promise.all([
        prisma.users.findUnique({
            where: { email },
            select: { id: true }
        }),
        prisma.users.findUnique({
            where: { username },
            select: { id: true }
        })
    ])

    if (existingUserByEmail) {
        throw new HttpException(HttpStatusCode.UnprocessableEntity, "Email already exists")
    }

    if (existingUserByUsername) {
        throw new HttpException(HttpStatusCode.UnprocessableEntity, "Username already exists")
    }
}

/**
 * Creates a new user in the database
 * @param input - User registration data
 * @returns Created user object (without password)
 */
export const createUser = async (input: RegisterInput): Promise<RegisteredUser> => {
    const { email, username, name, password, avatar, bio } = input

    await checkUniqueUser(email, username)
    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await prisma.users.create({
        data: {
            email,
            username,
            name,
            password: hashedPassword,
            avatar: avatar ?? undefined,
            bio: bio ?? null,
            last_login: new Date(),
            created_at: new Date(),
            updated_at: new Date()
        },
        select: {
            id: true,
            email: true,
            username: true,
            bio: true,
            avatar: true,
            last_login: true
        }
    })

    return user
}

/**
 * Authenticates a user and returns user info with access token
 * @param input - Login credentials (username and password)
 * @returns User object without password
 * @throws HttpException for invalid credentials
 */
export const login = async (input: LoginInputSchema) => {
    const { username, password } = input

    const user = await prisma.users.findFirst({
        where: { username },
        select: {
            id: true,
            username: true,
            password: true,
            email: true,
            name: true,
            bio: true,
            avatar: true
        }
    })

    if (!user) {
        throw new HttpException(HttpStatusCode.UnprocessableEntity, "Invalid username or password")
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
        throw new HttpException(HttpStatusCode.UnprocessableEntity, "Invalid username or password")
    }

    // Update last_login asynchronously (non-blocking)
    prisma.users.update({
        where: { id: user.id },
        data: { last_login: new Date() }
    }).catch(() => {
        // Silent fail for non-critical update
    })

    return user
}

/**
 * Logs out user by clearing the refresh token cookie
 * @param res - Express response object
 */
export const logout = async (res: Response): Promise<void> => {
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
    const user = await prisma.users.findUnique({ where: { id: userId } });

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
