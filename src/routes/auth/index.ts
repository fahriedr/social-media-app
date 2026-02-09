import { Router } from "express";

import { loginController, registerController, refreshController, logoutController } from "../../controllers/auth.controller";
import { loginSchema, registerSchema } from "../../schemas/auth.schema";
import { validate } from "../../middleware/validate.middleware";
import { validateToken } from "../../middleware/auth.middleware";

const router = Router();

router.post("/login", validate(loginSchema), loginController)
router.post("/register", validate(registerSchema), registerController)
router.post("/refresh", refreshController)
router.post("/logout", validateToken, logoutController)

export default router