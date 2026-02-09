import { NextFunction, Response, Router, Request } from "express";
import { AuthRequest, validateToken } from "../middleware/auth.middleware";
import {
  followUser,
  getFollowed,
  getFollowers,
  getProfile,
  getUserById,
  getUserSuggestions,
  searchUser,
  unfollowUser,
  updateProfile,
} from "../services/user.service";
import { validate } from "../middleware/validate.middleware";
import { updateUserSchema } from "../schemas/user.schema";
import { responseSuccess, validateIdParam } from "../utils/helper";
import { HttpStatusCode } from "../models/http-exception";

const router = Router();

/**
 * GET /user/profile
 * Get current user's profile
 */
router.get(
  "/profile",
  validateToken,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const response = await getProfile(req.user_id as number);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Profile retrieved successfully",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * PUT /user/update
 * Update current user's profile
 */
router.put(
  "/update",
  validateToken,
  validate(updateUserSchema),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user_id as number;
      const response = await updateProfile(userId, req.body);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Profile updated successfully",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * GET /user/search
 * Search users by keyword
 */
router.get(
  "/search",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const keyword = req.query.keyword as string;
      const response = await searchUser(keyword);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Search results",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * POST /user/follow/:id
 * Follow a user
 */
router.post(
  "/follow/:id",
  validateToken,
  validateIdParam,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user_id as number;
      const followedUserId = Number(req.params.id);
      await followUser(userId, followedUserId);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Successfully followed user",
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * POST /user/unfollow/:id
 * Unfollow a user
 */
router.post(
  "/unfollow/:id",
  validateToken,
  validateIdParam,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user_id as number;
      const followedUserId = Number(req.params.id);
      await unfollowUser(userId, followedUserId);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Successfully unfollowed user",
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * GET /user/followers/:id
 * Get followers of a user
 */
router.get(
  "/followers/:id",
  validateToken,
  validateIdParam,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = Number(req.params.id);
      const response = await getFollowers(userId);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Followers retrieved successfully",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * GET /user/followed/:id
 * Get users that a user is following
 */
router.get(
  "/followed/:id",
  validateToken,
  validateIdParam,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = Number(req.params.id);
      const response = await getFollowed(userId);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Following retrieved successfully",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * GET /user/suggested
 * Get suggested users to follow
 */
router.get(
  "/suggested",
  validateToken,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user_id as number;
      const limit = parseInt(req.query.limit as string) || 5;
      const response = await getUserSuggestions(userId, limit);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Suggested users",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * GET /user/detail/:id
 * Get user details by ID
 */
router.get(
  "/detail/:id",
  validateToken,
  validateIdParam,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = Number(req.params.id);
      const response = await getUserById(userId, req.user_id as number);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "User details retrieved successfully",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  },
);

export default router;
