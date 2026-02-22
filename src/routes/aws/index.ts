import { Router } from "express";
import awsController from "@/controllers/aws.controller";
import { validateToken } from "@/middleware/auth.middleware";

const router = Router();

router.post("/presigned-url", validateToken, awsController.handleGetPresignedUrl);

export default router;