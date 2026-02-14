import { Router } from "express";
import {
    handleCreatePost,
    handleUpdatePost,
    handleGetUserPost,
    handleGetSignedUrl,
    handleGetHomePost,
    handleGetExplorePost,
    handleGetPostById,
    handleDeletePost,
    handleBookmarkPost,
    handleUnbookmarkPost,
    handleGetBookmarkedPosts,
    handleAddImageToPost,
} from "@controllers/post.controller";
import { validateToken } from "@/middleware/auth.middleware";
import { validateIdParam } from "@/utils/helper";
import { validate } from "@/middleware/validate.middleware";
import { PostCreateSchema, PostMediaSchema, PostUpdateSchema } from "@/schemas/post.schema";

const router = Router();

router.post("/create", validateToken, validate(PostCreateSchema), handleCreatePost);
router.put("/update/:id", validateToken, validate(PostUpdateSchema), validateIdParam, handleUpdatePost);
router.get("/user/:id", validateToken, validateIdParam, handleGetUserPost);
router.post("/signed-url", validateToken, handleGetSignedUrl);
router.get("/home", validateToken, handleGetHomePost);
router.get("/explorer", validateToken, handleGetExplorePost);
router.get("/detail/:id", validateToken, validateIdParam, handleGetPostById);
router.delete("/delete/:id", validateIdParam, validateToken, handleDeletePost);
router.post("/bookmark/:id", validateToken, validateIdParam, handleBookmarkPost);
router.delete("/bookmark/:id", validateToken, validateIdParam, handleUnbookmarkPost);
router.get("/bookmarks", validateToken, handleGetBookmarkedPosts);
router.post("/add-images", validateToken, validate(PostMediaSchema), handleAddImageToPost);

export default router;
