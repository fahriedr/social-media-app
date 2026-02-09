import { NextFunction, Response, Router } from "express";
import { validate } from "../middleware/validate.middleware";
import { AuthRequest, validateToken } from "../middleware/auth.middleware";
import { CommentCreateSchema } from "../schemas/comment.schema";
import { addComment, getComments } from "../services/comment.service";
import { responseSuccess } from "../utils/helper";
import { HttpStatusCode } from "../models/http-exception";

const router = Router();

/**
 * GET /comment/:postId
 * Get all comments for a post
 */
router.get(
  "/:postId",
  validateToken,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const postId = Number(req.params.postId);
      const response = await getComments(postId);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Comments retrieved successfully",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * POST /comment/create
 * Create a new comment
 */
router.post(
  "/create",
  validateToken,
  validate(CommentCreateSchema),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user_id as number;
      const response = await addComment(userId, req.body);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.Created,
        message: "Comment created successfully",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  },
);

export default router;
