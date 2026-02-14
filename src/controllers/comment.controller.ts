import { NextFunction, Response } from "express";
import { AuthRequest } from "../middleware/auth.middleware";
import {
  addComment as addCommentService,
  getComments as getCommentsService
} from "../services/comment.service";
import { responseSuccess } from "../utils/helper";
import { HttpStatusCode } from "../types/http-exception";

/**
 * GET /comment/:postId
 * Get all comments for a post
 */
export const handleGetComments = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const postId = Number(req.params.postId);
    const response = await getCommentsService(postId);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Comments retrieved successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /comment/create
 * Create a new comment
 */
export const handleAddComment = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user_id as number;
    const response = await addCommentService(userId, req.body);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.Created,
      message: "Comment created successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
};
