import { HttpException, HttpStatusCode } from "../models/http-exception"
import { CommentRequest } from "../schemas/comment.schema"
import prisma from "../utils/prisma-client"

/**
 * Gets all comments for a post
 * @param postId - Post ID
 * @returns List of comments
 */
export const getComments = async (postId: number) => {
  const post = await prisma.posts.findUnique({
    where: { id: postId }
  })

  if (!post) {
    throw new HttpException(HttpStatusCode.NotFound, "Post not found")
  }

  return prisma.comments.findMany({
    where: { post_id: postId },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          avatar: true
        }
      }
    },
    orderBy: { created_at: "desc" }
  })
}

/**
 * Adds a comment to a post
 * @param userId - User ID
 * @param data - Comment data
 * @returns Created comment
 */
export const addComment = async (userId: number, data: CommentRequest) => {
  const post = await prisma.posts.findUnique({
    where: { id: data.post_id }
  })

  if (!post) {
    throw new HttpException(HttpStatusCode.NotFound, "Post not found")
  }

  return prisma.comments.create({
    data: {
      post_id: post.id,
      content: data.content,
      created_at: new Date(),
      updated_at: new Date(),
      user_id: userId
    },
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
