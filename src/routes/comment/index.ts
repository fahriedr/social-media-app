import { Router } from "express";
import {
    handleGetComments,
    handleAddComment,
} from "@controllers/comment.controller";
import { validateToken } from "@/middleware/auth.middleware";
import { validate } from "@/middleware/validate.middleware";
import { CommentCreateSchema } from "@/schemas/comment.schema";

const router = Router();

router.get("/:postId", validateToken, handleGetComments);
router.post("/create", validateToken, validate(CommentCreateSchema), handleAddComment);

export default router;
