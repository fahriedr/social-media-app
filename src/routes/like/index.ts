import { Router } from "express";
import {
    handleGetLikes,
    handleLikePost,
    handleUnlikePost,
} from "@controllers/like.controller";
import { validateToken } from "@/middleware/auth.middleware";
import { validateIdParam } from "@/utils/helper";

const router = Router();

router.get("/:id", validateToken, validateIdParam, handleGetLikes);
router.post("/:id", validateToken, validateIdParam, handleLikePost);
router.delete("/:postId", validateToken, handleUnlikePost);

export default router;
