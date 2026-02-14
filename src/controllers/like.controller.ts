import { NextFunction, Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import {
  getLikes as getLikesService,
  likePost as likePostService,
  unlikePost as unlikePostService
} from "../services/like.service";
import { responseSuccess } from "../utils/helper";
import { HttpStatusCode } from "../types/http-exception";

/**
 * GET /like/:id
 * Get all likes for a post
 */
export const handleGetLikes = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const postId = Number(req.params.id);
    const response = await getLikesService(postId);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Likes retrieved successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /like/:id
 * Like a post
 */
export const handleLikePost = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user_id as number;
    const postId = Number(req.params.id);
    await likePostService(userId, postId);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Post liked successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /like/:postId
 * Unlike a post
 */
export const handleUnlikePost = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user_id as number;
    const postId = Number(req.params.postId);
    await unlikePostService(userId, postId);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Post unliked successfully",
    });
  } catch (error) {
    next(error);
  }
};
