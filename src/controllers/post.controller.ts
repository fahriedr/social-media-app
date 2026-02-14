import { NextFunction, Response, Router } from "express";
import { validate } from "../middleware/validate.middleware";
import { AuthRequest, validateToken } from "../middleware/auth.middleware";
import { PostCreateSchema, PostMediaSchema, PostUpdateSchema } from "../schemas/post.schema";
import {
  addImageToPost as addImageToPostService,
  bookmarkPost as bookmarkPostService,
  createPost as createPostService,
  deletePost as deletePostService,
  getBookmarkedPosts as getBookmarkedPostsService,
  getExplorePost as getExplorePostService,
  getHomePost as getHomePostService,
  getPostById as getPostByIdService,
  getUserPost as getUserPostService,
  unbookmarkPost as unbookmarkPostService,
  updatePost as updatePostService,
} from "../services/post.service";
import { validateIdParam, parsePagination, responseSuccess } from "../utils/helper";
import { HttpStatusCode } from "../types/http-exception";

/**
 * POST /post/create
 * Create a new post
 */
export const handleCreatePost = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user_id as number;
    const response = await createPostService(userId, req.body);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.Created,
      message: "Post created successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /post/update/:id
 * Update an existing post
 */
export const handleUpdatePost = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user_id as number;
    const postId = Number(req.params.id);
    const response = await updatePostService(userId, postId, req.body);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Post updated successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /post/user/:id
 * Get posts by a specific user
 */
export const handleGetUserPost = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = Number(req.params.id);
    const { skip, take } = parsePagination(req.query);
    const response = await getUserPostService(userId, skip, take);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "User posts retrieved successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /post/signed-url
 * Get a signed URL for uploading media to Supabase
 */
export const handleGetSignedUrl = async (req: AuthRequest, res: Response, next: NextFunction) => {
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
};

/**
 * GET /post/home
 * Get home feed (posts from followed users and own posts)
 */
export const handleGetHomePost = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user_id as number;
    const { skip, take } = parsePagination(req.query);
    const response = await getHomePostService(userId, skip, take);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Home feed retrieved successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /post/explorer
 * Get explore posts (all posts sorted by recency)
 */
export const handleGetExplorePost = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user_id as number;
    const { skip, take } = parsePagination(req.query);
    const response = await getExplorePostService(userId, skip, take);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Explore posts retrieved successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /post/detail/:id
 * Get a single post by ID
 */
export const handleGetPostById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const postId = Number(req.params.id);
    const userId = req.user_id as number;
    const response = await getPostByIdService(postId, userId);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Post retrieved successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /post/delete/:id
 * Delete a post
 */
export const handleDeletePost = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user_id as number;
    const postId = Number(req.params.id);
    await deletePostService(userId, postId);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Post deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /post/bookmark/:id
 * Bookmark a post
 */
export const handleBookmarkPost = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user_id as number;
    const postId = Number(req.params.id);
    await bookmarkPostService(userId, postId);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Post bookmarked successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /post/bookmark/:id
 * Remove a bookmark from a post
 */
export const handleUnbookmarkPost = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user_id as number;
    const postId = Number(req.params.id);
    await unbookmarkPostService(userId, postId);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Bookmark removed successfully",
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /post/bookmarks
 * Get all bookmarked posts for the current user
 */
export const handleGetBookmarkedPosts = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user_id as number;
    const { skip, take } = parsePagination(req.query);
    const response = await getBookmarkedPostsService(userId, skip, take);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Bookmarked posts retrieved successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /post/add-images
 * Add images to an existing post
 */
export const handleAddImageToPost = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { post_id, media_url } = req.body;
    const response = await addImageToPostService(post_id, media_url);
    responseSuccess({
      res,
      statusCode: HttpStatusCode.OK,
      message: "Images added successfully",
      data: response,
    });
  } catch (error) {
    next(error);
  }
};
