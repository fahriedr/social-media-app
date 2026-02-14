import { RegisterInput } from "@/types/register-input.model";
import { HttpException, HttpStatusCode } from "../types/http-exception";
import { User } from "../types/user.model";
import { UpdateUserInput } from "../schemas/user.schema";
import prisma from "../utils/prisma-client";
import { RegisteredUser } from "@/types/registered-user.model";
import bcrypt from "bcrypt";

/**
 * Gets user profile by ID
 * @param id - User ID
 * @returns User profile without sensitive data
 */
export const profile = async (id: number): Promise<User> => {
  const user = await prisma.user.findFirst({
    where: { id },
    select: {
      id: true,
      name: true,
      username: true,
      bio: true,
      email: true,
      avatar: true,
      _count: {
        select: {
          followers: true,
          following: true,
        },
      },
    },
  });

  if (!user) {
    throw new HttpException(HttpStatusCode.NotFound, "User not found");
  }

  return {
    ...user,
    bio: user.bio,
    avatar: user.avatar,
    following: user._count.following,
    follower: user._count.followers,
  };
};

/**
 * Updates user profile
 * @param userId - Current user ID
 * @param data - Profile data to update
 * @returns Updated user profile
 */
export const updateUser = async (
  userId: number,
  data: UpdateUserInput,
): Promise<User> => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new HttpException(HttpStatusCode.NotFound, "User not found");
  }

  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      name: data.name ?? user.name,
      avatar: data.avatar ?? user.avatar,
      bio: data.bio ?? user.bio,
    },
    omit: {
      password: true,
    },
    include: {
      _count: {
        select: {
          followers: true,
          following: true,
        },
      },
    },
  });

  return {
    ...updatedUser,
    follower: updatedUser._count.followers,
    following: updatedUser._count.following,
  };
};

/**
 * Searches users by keyword
 * @param keyword - Search keyword
 * @returns List of matching users
 */
export const searchUser = async (keyword: string) => {
  const user = await prisma.user.findMany({
    where: {
      OR: [
        { name: { contains: keyword } },
        { username: { contains: keyword } },
      ],
    },
    select: {
      id: true,
      name: true,
      username: true,
      avatar: true,
    },
  });

  return user;
};

/**
 * Follows a user
 * @param userId - Current user ID
 * @param followedUserId - User ID to follow
 */
export const followUser = async (
  userId: number,
  followedUserId: number,
): Promise<void> => {
  if (userId === followedUserId) {
    throw new HttpException(HttpStatusCode.UnprocessableEntity, "You cannot follow yourself");
  }

  const followedUser = await prisma.user.findFirst({
    where: { id: followedUserId },
    select: { id: true, username: true },
  });

  if (!followedUser) {
    throw new HttpException(HttpStatusCode.NotFound, "User not found");
  }

  const existingFollow = await prisma.follow.findFirst({
    where: {
      following_user_id: userId,
      followed_user_id: followedUser.id,
    },
  });

  if (existingFollow) {
    throw new HttpException(HttpStatusCode.UnprocessableEntity, "You already follow this user");
  }

  await prisma.follow.create({
    data: {
      following_user_id: userId,
      followed_user_id: followedUser.id,
      created_at: new Date(),
      updated_at: new Date(),
    },
  });
};

/**
 * Unfollows a user
 * @param userId - Current user ID
 * @param followedUserId - User ID to unfollow
 */
export const unfollowUser = async (userId: number, followedUserId: number): Promise<void> => {
  const followedUser = await prisma.user.findFirst({
    where: { id: followedUserId },
    select: { id: true },
  });

  if (!followedUser) {
    throw new HttpException(HttpStatusCode.NotFound, "User not found");
  }

  const existingFollow = await prisma.follow.findFirst({
    where: {
      following_user_id: userId,
      followed_user_id: followedUser.id,
    },
  });

  if (!existingFollow) {
    throw new HttpException(HttpStatusCode.UnprocessableEntity, "You are not following this user");
  }

  await prisma.follow.delete({
    where: { id: existingFollow.id },
  });
};

/**
 * Gets followers of a user
 * @param userId - User ID
 * @returns List of followers
 */
export const getFollowers = async (userId: number) => {
  const followers = await prisma.follow.findMany({
    where: { followed_user_id: userId },
    include: {
      following_user: {
        select: {
          id: true,
          username: true,
          avatar: true,
        },
      },
    },
  });

  return followers.map((follow) => follow.following_user);
};

/**
 * Gets users that a user is following
 * @param userId - User ID
 * @returns List of followed users
 */
export const getFollowed = async (userId: number) => {
  const following = await prisma.follow.findMany({
    where: { following_user_id: userId },
    include: {
      followed_user: {
        select: {
          id: true,
          username: true,
          avatar: true,
        },
      },
    },
  });

  return following.map((follow) => follow.followed_user);
};

/**
 * Gets suggested users to follow
 * @param userId - Current user ID
 * @param limit - Maximum number of suggestions
 * @returns List of suggested users
 */
export const getUserSuggestions = async (userId: number, limit: number) => {
  const users = await prisma.user.findMany({
    take: limit,
    select: {
      id: true,
      name: true,
      username: true,
      avatar: true,
    },
    where: {
      AND: [
        { id: { not: userId } },
        {
          NOT: {
            followers: {
              some: { following_user_id: userId },
            },
          },
        },
      ],
    },
  });

  return users;
};

/**
 * Gets user details by ID
 * @param userId - User ID to fetch
 * @param authUserId - Current authenticated user ID
 * @returns User details with follow status
 */
export const getUserById = async (userId: number, authUserId: number) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      username: true,
      avatar: true,
      followers: {
        where: { following_user_id: authUserId },
        select: { id: true },
      },
      _count: {
        select: {
          followers: true,
          following: true,
          posts: true,
        },
      },
    },
  });

  if (!user) {
    throw new HttpException(HttpStatusCode.NotFound, "User not found");
  }

  const { followers, ...rest } = user;

  return {
    ...rest,
    isFollowed: followers.length > 0,
  };
};


/**
 * Creates a new user in the database
 * @param input - User registration data
 * @returns Created user object (without password)
 */
export const createUser = async (input: any): Promise<RegisteredUser> => {
  const { email, username, name, password, avatar, bio } = input

  await checkUniqueUser(email, username)
  const hashedPassword = await bcrypt.hash(password, 10)

  const user = await prisma.user.create({
    data: {
      email,
      username,
      name,
      password: hashedPassword,
      avatar: avatar ?? undefined,
      bio: bio ?? null,
      last_login: new Date(),
      created_at: new Date(),
      updated_at: new Date()
    },
    select: {
      id: true,
      email: true,
      username: true,
      bio: true,
      avatar: true,
      last_login: true
    }
  })

  return user
}

/**
 * Validates that email and username are unique before user registration
 * @param email - User's email address
 * @param username - Desired username
 * @throws HttpException if email or username already exists
 */
export const checkUniqueUser = async (email: string, username: string): Promise<void> => {
  const [existingUserByEmail, existingUserByUsername] = await Promise.all([
    prisma.user.findUnique({
      where: { email },
      select: { id: true }
    }),
    prisma.user.findUnique({
      where: { username },
      select: { id: true }
    })
  ])

  if (existingUserByEmail) {
    throw new HttpException(HttpStatusCode.UnprocessableEntity, "Email already exists")
  }

  if (existingUserByUsername) {
    throw new HttpException(HttpStatusCode.UnprocessableEntity, "Username already exists")
  }
}