import { HttpException, HttpStatusCode } from "../models/http-exception";
import { PostRequest, PostUpdateRequest } from "../schemas/post.schema";
import prisma from "../utils/prisma-client";
import { PostDetailResponse, PostResponse, Posts } from "../models/post";
import { createSignedUrl, deleteImage } from "../utils/supabase";

/**
 * Type for raw post data from Prisma query
 */
interface RawPost {
  id: number;
  user_id: number;
  caption: string;
  unique_id: string | null;
  created_at: Date;
  updated_at: Date;
  media: { link_url: string }[];
  user: {
    id: number;
    username: string;
    avatar: string | null;
    followers: { id: number }[];
  };
  _count: {
    likes: number;
    comments: number;
    media: number;
  };
  likes: { id: number }[];
  bookmarks: { id: number }[];
}

/**
 * Transforms raw post data to API response format
 * @param post - Raw post data from database
 * @param userId - Current user ID for computing isLiked/isBookmarked
 * @returns Transformed post object
 */
const transformPost = (post: RawPost, _userId: number): Posts => {
  return {
    id: post.id,
    user_id: post.user_id,
    caption: post.caption,
    unique_id: post.unique_id,
    created_at: post.created_at,
    updated_at: post.updated_at,
    media: post.media.map(m => m.link_url),
    user: {
      id: post.user.id,
      username: post.user.username,
      avatar: post.user.avatar,
      isFollowed: post.user.followers.length > 0,
    },
    _count: {
      likes: post._count.likes,
      comments: post._count.comments,
    },
    isLiked: post.likes.length > 0,
    isBookmarked: post.bookmarks.length > 0,
  };
};

/**
 * Builds pagination metadata
 */
const buildPagination = (total: number, skip: number, limit: number) => {
  const page = Math.ceil(skip / limit) + 1;
  return {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
    hasNextPage: skip + limit < total,
    hasPrevPage: skip > 0
  };
};

/**
 * Gets home feed posts (from followed users and own posts)
 */
export const getHomePost = async (userId: number, skip: number = 0, limit: number = 10): Promise<PostResponse> => {
  const [posts, total] = await Promise.all([
    prisma.posts.findMany({
      where: {
        OR: [
          {
            user: {
              followers: {
                some: { following_user_id: userId }
              }
            }
          },
          { user_id: userId }
        ],
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
            followers: {
              where: { following_user_id: userId },
              select: { id: true }
            }
          }
        },
        media: true,
        _count: { select: { likes: true, comments: true, media: true } },
        likes: {
          where: { user_id: userId },
          select: { id: true }
        },
        bookmarks: {
          where: { user_id: userId },
          select: { id: true }
        }
      },
      orderBy: { created_at: 'desc' },
      take: limit,
      skip
    }),
    prisma.posts.count()
  ]);

  const postsWithFlags = posts.map((post) => transformPost(post as unknown as RawPost, userId));

  return {
    posts: postsWithFlags,
    pagination: buildPagination(total, skip, limit)
  };
};

/**
 * Gets posts by a specific user
 */
export const getUserPost = async (userId: number, skip: number = 0, limit: number = 10): Promise<PostResponse> => {
  const [posts, total] = await Promise.all([
    prisma.posts.findMany({
      where: { user_id: userId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
            followers: {
              where: { following_user_id: userId },
              select: { id: true }
            }
          }
        },
        media: true,
        _count: { select: { likes: true, comments: true, media: true } },
        likes: {
          where: { user_id: userId },
          select: { id: true }
        },
        bookmarks: {
          where: { user_id: userId },
          select: { id: true }
        }
      },
      orderBy: { created_at: 'desc' },
      take: limit,
      skip
    }),
    prisma.posts.count({ where: { user_id: userId } })
  ]);

  const postsWithFlags = posts.map((post) => transformPost(post as unknown as RawPost, userId));

  return {
    posts: postsWithFlags,
    pagination: buildPagination(total, skip, limit)
  };
};

/**
 * Gets explore posts (all posts sorted by recency)
 */
export const getExplorePost = async (userId: number, skip: number = 0, limit: number = 10): Promise<PostResponse> => {
  const [posts, total] = await Promise.all([
    prisma.posts.findMany({
      include: {
        user: {
          select: {
            id: true,
            username: true,
            avatar: true,
            followers: {
              where: { following_user_id: userId },
              select: { id: true }
            }
          }
        },
        media: true,
        _count: { select: { likes: true, comments: true, media: true } },
        likes: {
          where: { user_id: userId },
          select: { id: true }
        },
        bookmarks: {
          where: { user_id: userId },
          select: { id: true }
        }
      },
      orderBy: { created_at: 'desc' },
      take: limit,
      skip
    }),
    prisma.posts.count()
  ]);

  const postsWithFlags = posts.map((post) => transformPost(post as unknown as RawPost, userId));

  return {
    posts: postsWithFlags,
    pagination: buildPagination(total, skip, limit)
  };
};

/**
 * Creates a new post
 */
export const createPost = async (userId: number, postData: PostRequest) => {
  const post = await prisma.posts.create({
    data: {
      user_id: userId,
      caption: postData.caption,
      unique_id: crypto.randomUUID(),
      created_at: new Date(),
      updated_at: new Date()
    }
  });

  let supabaseResponse: { path: string }[] = [];

  if (postData.media?.length) {
    for (const file of postData.media) {
      const isValid = await isValidExtension(file);
      if (isValid) {
        const res = await createSignedUrl(userId, post.unique_id!, file);
        supabaseResponse.push({ path: res.path });
      } else {
        await saveImageToDB(post.id, file);
      }
    }
  }

  const postWithMedia = await prisma.posts.findUnique({
    where: { id: post.id },
    include: { comments: true, _count: true }
  });

  return {
    ...postWithMedia,
    signedUrl: supabaseResponse
  };
};

/**
 * Updates an existing post
 */
export const updatePost = async (userId: number, postId: number, postData: PostUpdateRequest) => {
  const post = await prisma.posts.findUnique({
    where: { id: postId },
    include: { media: true, _count: true }
  });

  if (!post) {
    throw new HttpException(HttpStatusCode.NotFound, "Post not found");
  }

  if (post.user_id !== userId) {
    throw new HttpException(HttpStatusCode.Forbidden, "Access denied");
  }

  // Delete removed images
  if (postData.media?.length && postData.media.length < post._count.media) {
    const deletedImg = post.media
      .filter(data => !postData.media?.includes(data.link_url))
      .map(img => img.id);

    for (const id of deletedImg) {
      await deleteImage(id);
    }
  }

  let supabaseResponse: { path: string }[] = [];

  // Add new images
  if (postData.new_media?.length) {
    for (const file of postData.new_media) {
      const res = await createSignedUrl(userId, post.unique_id!, file);
      supabaseResponse.push({ path: res.path });
    }
  }

  // Save new images to DB
  if (supabaseResponse.length > 0) {
    const newImages = supabaseResponse.map(img => img.path);
    await addImageToPost(post.id, newImages, true);
  }

  const updatedPost = await prisma.posts.update({
    where: { id: post.id },
    data: { caption: postData.caption ?? post.caption },
    include: { media: true, comments: true, _count: true }
  });

  return {
    ...updatedPost,
    signedUrl: supabaseResponse
  };
};

/**
 * Gets a single post by ID
 */
export const getPostById = async (postId: number, userId: number): Promise<PostDetailResponse> => {
  const post = await prisma.posts.findUnique({
    where: { id: postId },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          avatar: true,
          followers: {
            where: { following_user_id: userId },
            select: { id: true }
          }
        }
      },
      media: true,
      _count: { select: { likes: true, comments: true, media: true } },
      likes: {
        where: { user_id: userId },
        select: { id: true }
      },
      bookmarks: {
        where: { user_id: userId },
        select: { id: true }
      }
    }
  });

  if (!post) {
    throw new HttpException(HttpStatusCode.NotFound, "Post not found");
  }

  const transformedPost = transformPost(post as unknown as RawPost, userId);

  return { post: transformedPost };
};

/**
 * Deletes a post
 */
export const deletePost = async (userId: number, postId: number): Promise<void> => {
  const post = await prisma.posts.findUnique({
    where: { id: postId },
    include: { media: true }
  });

  if (!post) {
    throw new HttpException(HttpStatusCode.NotFound, "Post not found");
  }

  if (post.user_id !== userId) {
    throw new HttpException(HttpStatusCode.Forbidden, "Access denied");
  }

  await prisma.posts.delete({
    where: { id: post.id }
  });
};

/**
 * Bookmarks a post
 */
export const bookmarkPost = async (userId: number, postId: number): Promise<void> => {
  const post = await prisma.posts.findUnique({
    where: { id: postId }
  });

  if (!post) {
    throw new HttpException(HttpStatusCode.NotFound, "Post not found");
  }

  await prisma.post_bookmarks.create({
    data: {
      user_id: userId,
      post_id: postId,
      created_at: new Date(),
      updated_at: new Date()
    }
  });
};

/**
 * Removes a bookmark from a post
 */
export const unbookmarkPost = async (userId: number, postId: number): Promise<void> => {
  const post = await prisma.posts.findUnique({
    where: { id: postId }
  });

  if (!post) {
    throw new HttpException(HttpStatusCode.NotFound, "Post not found");
  }

  const bookmark = await prisma.post_bookmarks.findFirst({
    where: { user_id: userId, post_id: postId }
  });

  if (!bookmark) {
    throw new HttpException(HttpStatusCode.UnprocessableEntity, "Post not bookmarked");
  }

  await prisma.post_bookmarks.delete({
    where: { id: bookmark.id }
  });
};

/**
 * Adds images to a post
 */
export const addImageToPost = async (postId: number, media: string[], isNew: boolean = true) => {
  const prefixPath = `${process.env.SUPABASE_URL}${process.env.SUPABASE_PREFIX_PATH}${process.env.SUPABASE_BUCKET_NAME}`;

  return prisma.post_media.createMany({
    data: media.map((url) => ({
      post_id: postId,
      link_url: isNew ? prefixPath + url : url,
      created_at: new Date(),
      updated_at: new Date()
    }))
  });
};

/**
 * Gets bookmarked posts for a user
 */
export const getBookmarkedPosts = async (userId: number, skip: number = 0, limit: number = 10): Promise<PostResponse> => {
  const [posts, total] = await Promise.all([
    prisma.post_bookmarks.findMany({
      where: { user_id: userId },
      include: {
        post: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                avatar: true,
                followers: {
                  where: { following_user_id: userId },
                  select: { id: true }
                }
              }
            },
            media: true,
            _count: { select: { likes: true, comments: true, media: true } },
            likes: {
              where: { user_id: userId },
              select: { id: true }
            },
            bookmarks: {
              where: { user_id: userId },
              select: { id: true }
            }
          }
        }
      },
      orderBy: { created_at: 'desc' },
      take: limit,
      skip
    }),
    prisma.post_bookmarks.count({ where: { user_id: userId } })
  ]);

  const postsWithFlags = posts.map(({ post }) =>
    transformPost(post as unknown as RawPost, userId)
  );

  return {
    posts: postsWithFlags,
    pagination: buildPagination(total, skip, limit)
  };
};

/**
 * Validates file extension
 */
const isValidExtension = async (fileName: string): Promise<boolean> => {
  const extensions = ['jpg', 'jpeg', 'png', 'gif'];
  return extensions.some(ext => fileName.toLowerCase().endsWith(ext));
};

/**
 * Saves image URL to database
 */
const saveImageToDB = async (postId: number, imageUrl: string) => {
  return prisma.post_media.create({
    data: {
      post_id: postId,
      link_url: imageUrl,
      created_at: new Date(),
      updated_at: new Date()
    }
  });
};
