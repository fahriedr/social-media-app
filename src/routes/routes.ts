import { Router } from "express";
import userController from '../controllers/user.controller';
import postController from '../controllers/post.controller';
import likeController from '../controllers/like.controller';
import commentController from '../controllers/comment.controller';
import authRouter from './auth';

/**
 * Main API router
 * Organizes routes by resource type
 */
const router = Router();

// Health check endpoint
router.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

// Resource routes
router.use("/auth", authRouter);
router.use("/user", userController);
router.use("/post", postController);
router.use("/like", likeController);
router.use("/comment", commentController);

export default router;
