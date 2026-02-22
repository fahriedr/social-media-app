import { Router } from "express";
import userRouter from "@routes/user";
import postRouter from "@routes/post";
import likeRouter from "@routes/like";
import commentRouter from "@routes/comment";
import authRouter from "@routes/auth";
import awsRouter from "@/routes/aws";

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
router.use("/user", userRouter);
router.use("/post", postRouter);
router.use("/like", likeRouter);
router.use("/comment", commentRouter);
router.use("/aws", awsRouter);

export default router;
