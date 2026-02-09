import { NextFunction, Response, Router } from "express";
import { validate } from "../middleware/validate.middleware";
import { AuthRequest, validateToken } from "../middleware/auth.middleware";
import { PostCreateSchema, PostMediaSchema, PostUpdateSchema } from "../schemas/post.schema";
import {
  addImageToPost,
  bookmarkPost,
  createPost,
  deletePost,
  getBookmarkedPosts,
  getExplorePost,
  getHomePost,
  getPostById,
  getUserPost,
  unbookmarkPost,
  updatePost,
} from "../services/post.service";
import { validateIdParam, parsePagination, responseSuccess } from "../utils/helper";
import { HttpStatusCode } from "../models/http-exception";

const router = Router();

/**
 * POST /post/create
 * Create a new post
 */
router.post(
  "/create",
  validateToken,
  validate(PostCreateSchema),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user_id as number;
      const response = await createPost(userId, req.body);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.Created,
        message: "Post created successfully",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * PUT /post/update/:id
 * Update an existing post
 */
router.put(
  "/update/:id",
  validateToken,
  validate(PostUpdateSchema),
  validateIdParam,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user_id as number;
      const postId = Number(req.params.id);
      const response = await updatePost(userId, postId, req.body);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Post updated successfully",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * GET /post/user/:id
 * Get posts by a specific user
 */
router.get(
  "/user/:id",
  validateToken,
  validateIdParam,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = Number(req.params.id);
      const { skip, take } = parsePagination(req.query);
      const response = await getUserPost(userId, skip, take);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "User posts retrieved successfully",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * POST /post/signed-url
 * Get a signed URL for uploading media to Supabase
 */
router.post(
  "/signed-url",
  validateToken,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user_id as number;
      const { post_unique_id, file_ext } = req.body;
      // TODO: Implement signed URL generation
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Signed URL generated",
        data: { post_unique_id, file_ext },
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * GET /post/home
 * Get home feed (posts from followed users and own posts)
 */
router.get(
  "/home",
  validateToken,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user_id as number;
      const { skip, take } = parsePagination(req.query);
      const response = await getHomePost(userId, skip, take);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Home feed retrieved successfully",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * GET /post/explorer
 * Get explore posts (all posts sorted by recency)
 */
router.get(
  "/explorer",
  validateToken,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user_id as number;
      const { skip, take } = parsePagination(req.query);
      const response = await getExplorePost(userId, skip, take);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Explore posts retrieved successfully",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * GET /post/detail/:id
 * Get a single post by ID
 */
router.get(
  "/detail/:id",
  validateToken,
  validateIdParam,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const postId = Number(req.params.id);
      const userId = req.user_id as number;
      const response = await getPostById(postId, userId);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Post retrieved successfully",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * DELETE /post/delete/:id
 * Delete a post
 */
router.delete(
  "/delete/:id",
  validateIdParam,
  validateToken,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user_id as number;
      const postId = Number(req.params.id);
      await deletePost(userId, postId);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Post deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * POST /post/bookmark/:id
 * Bookmark a post
 */
router.post(
  "/bookmark/:id",
  validateToken,
  validateIdParam,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user_id as number;
      const postId = Number(req.params.id);
      await bookmarkPost(userId, postId);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Post bookmarked successfully",
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * DELETE /post/bookmark/:id
 * Remove a bookmark from a post
 */
router.delete(
  "/bookmark/:id",
  validateToken,
  validateIdParam,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user_id as number;
      const postId = Number(req.params.id);
      await unbookmarkPost(userId, postId);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Bookmark removed successfully",
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * GET /post/bookmarks
 * Get all bookmarked posts for the current user
 */
router.get(
  "/bookmarks",
  validateToken,
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user_id as number;
      const { skip, take } = parsePagination(req.query);
      const response = await getBookmarkedPosts(userId, skip, take);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Bookmarked posts retrieved successfully",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * POST /post/add-images
 * Add images to an existing post
 */
router.post(
  "/add-images",
  validateToken,
  validate(PostMediaSchema),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { post_id, media_url } = req.body;
      const response = await addImageToPost(post_id, media_url);
      responseSuccess({
        res,
        statusCode: HttpStatusCode.OK,
        message: "Images added successfully",
        data: response,
      });
    } catch (error) {
      next(error);
    }
  },
);

export default router;
