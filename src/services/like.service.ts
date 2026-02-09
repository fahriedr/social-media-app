import { HttpException, HttpStatusCode } from "../models/http-exception"
import prisma from "../utils/prisma-client"

/**
 * Likes a post
 * @param userId - User ID
 * @param postId - Post ID to like
 */
export const likePost = async (userId: number, postId: number): Promise<void> => {
  const post = await prisma.posts.findUnique({
    where: { id: postId },
  })

  if (!post) {
    throw new HttpException(HttpStatusCode.NotFound, "Post not found")
  }

  const existingLike = await prisma.likes.findFirst({
    where: {
      post_id: postId,
      user_id: userId
    }
  })

  if (existingLike) {
    throw new HttpException(HttpStatusCode.UnprocessableEntity, "You already liked this post")
  }

  await prisma.likes.create({
    data: {
      user_id: userId,
      post_id: postId,
      created_at: new Date(),
      updated_at: new Date(),
    }
  })
}

/**
 * Unlikes a post
 * @param userId - User ID
 * @param postId - Post ID to unlike
 */
export const unlikePost = async (userId: number, postId: number): Promise<void> => {
  const post = await prisma.posts.findUnique({
    where: { id: postId },
  })

  if (!post) {
    throw new HttpException(HttpStatusCode.NotFound, "Post not found")
  }

  const existingLike = await prisma.likes.findFirst({
    where: {
      post_id: postId,
      user_id: userId
    }
  })

  if (!existingLike) {
    throw new HttpException(HttpStatusCode.UnprocessableEntity, "You have not liked this post")
  }

  await prisma.likes.delete({
    where: { id: existingLike.id }
  })
}

/**
 * Gets all likes for a post
 * @param postId - Post ID
 * @returns List of users who liked the post
 */
export const getLikes = async (postId: number) => {
  return prisma.likes.findMany({
    where: { post_id: postId },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          avatar: true
        }
      }
    }
  })
}
