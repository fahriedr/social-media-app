import { Router } from "express";
import {
    handleGetProfile,
    handleUpdateProfile,
    handleFollowUser,
    handleUnfollowUser,
    handleGetFollowers,
    handleGetFollowed,
    handleSearchUser,
    handleGetUserSuggestions,
    handleGetUserById,
} from "@controllers/user.controller";
import { validateToken } from "@/middleware/auth.middleware";
import { validateIdParam } from "@/utils/helper";

const router = Router();

router.get("/profile", validateToken, handleGetProfile);
router.put("/profile", validateToken, handleUpdateProfile);
router.get("/search", validateToken, handleSearchUser);
router.post("/follow/:id", validateToken, validateIdParam, handleFollowUser);
router.post("/unfollow/:id", validateToken, validateIdParam, handleUnfollowUser);
router.get("/followers/:id", validateToken, validateIdParam, handleGetFollowers);
router.get("/followed/:id", validateToken, validateIdParam, handleGetFollowed);
router.get("/suggestions", validateToken, handleGetUserSuggestions);
router.get("/detail/:id", validateToken, validateIdParam, handleGetUserById);

export default router;