import { Router } from "express";

import authController from "@controllers/auth.controller";
import { loginSchema, registerSchema } from "@schemas/auth.schema";
import { validate } from "@middleware/validate.middleware";
import { validateToken } from "@middleware/auth.middleware";

const router = Router();

router.post("/login", validate(loginSchema), authController.login);
router.post("/register", validate(registerSchema), authController.register);
router.post("/refresh", authController.refresh);
router.post("/logout", validateToken, authController.logout);

export default router;