import { NextFunction, Response, Router, Request } from "express";
import { AuthRequest, validateToken } from "../middleware/auth.middleware";
import {
  followUser as followUserService,
  getFollowed as getFollowedService,
  getFollowers as getFollowersService,
  profile as userProfileService,
  getUserById as getUserByIdService,
  getUserSuggestions as getUserSuggestionsService,
  searchUser as searchUserService,
  unfollowUser as unfollowUserService,
  updateUser as updateUserService,
} from "../services/user.service";
import { responseSuccess } from "../utils/helper";
import { HttpStatusCode } from "../types/http-exception";

/**
 * GET /user/profile
 * Get current user's profile
 */
export const handleGetProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const response = await userProfileService(req.user_id as number);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Profile retrieved successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /user/update
 * Update current user's profile
 */
export const handleUpdateProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user_id as number;
    const response = await updateUserService(userId, req.body);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Profile updated successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /user/search
 * Search users by keyword
 */
export const handleSearchUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const keyword = req.query.keyword as string;
    const response = await searchUserService(keyword);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Search results",
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /user/follow/:id
 * Follow a user
 */
export const handleFollowUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user_id as number;
    const followedUserId = Number(req.params.id);
    await followUserService(userId, followedUserId);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Successfully followed user",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /user/unfollow/:id
 * Unfollow a user
 */
export const handleUnfollowUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user_id as number;
    const followedUserId = Number(req.params.id);
    await unfollowUserService(userId, followedUserId);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Successfully unfollowed user",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /user/followers/:id
 * Get followers of a user
 */
export const handleGetFollowers = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = Number(req.params.id);
    const response = await getFollowersService(userId);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Followers retrieved successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /user/followed/:id
 * Get users that a user is following
 */
export const handleGetFollowed = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = Number(req.params.id);
    const response = await getFollowedService(userId);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Following retrieved successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /user/suggested
 * Get suggested users to follow
 */
export const handleGetUserSuggestions = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user_id as number;
    const limit = parseInt(req.query.limit as string) || 5;
    const response = await getUserSuggestionsService(userId, limit);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Suggested users",
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /user/detail/:id
 * Get user details by ID
 */
export const handleGetUserById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = Number(req.params.id);
    const response = await getUserByIdService(userId, req.user_id as number);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "User details retrieved successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
};