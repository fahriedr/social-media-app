import { NextFunction, Response, Router } from "express"
import { AuthRequest, validateToken } from "../middleware/auth.middleware"
import { getLikes, likePost, unlikePost } from "../services/like.service"
import { validateIdParam, responseSuccess } from "../utils/helper"
import { HttpStatusCode } from "../models/http-exception"

const router = Router()

/**
 * GET /like/:id
 * Get all likes for a post
 */
router.get(
  "/:id",
  validateToken,
  validateIdParam,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const postId = Number(req.params.id);
      const response = await getLikes(postId);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Likes retrieved successfully",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * POST /like/:id
 * Like a post
 */
router.post(
  "/:id",
  validateToken,
  validateIdParam,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user_id as number;
      const postId = Number(req.params.id);
      await likePost(userId, postId);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Post liked successfully",
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * DELETE /like/:postId
 * Unlike a post
 */
router.delete(
  "/:postId",
  validateToken,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user_id as number;
      const postId = Number(req.params.postId);
      await unlikePost(userId, postId);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Post unliked successfully",
      });
    } catch (error) {
      next(error);
    }
  },
);

export default router
