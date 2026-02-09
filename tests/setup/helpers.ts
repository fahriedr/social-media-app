/**
 * Global Test Hooks
 * Sets up and tears down test environment for all test suites
 */

import prisma from "../../src/utils/prisma-client";
import { signAccessToken, signRefreshToken } from "../../src/utils/token.utils";

/**
 * Global test user data for authentication testing
 * Created once before all tests and cleaned up after
 */
export let testUser: {
  id: number;
  email: string;
  username: string;
  password: string;
} | null = null;

/**
 * Generate a valid JWT token for test user
 */
export const generateTestToken = (userId: number): string => {
  return signAccessToken(userId);
};

/**
 * Generate a valid refresh token for test user
 */
export const generateTestRefreshToken = (userId: number): string => {
  return signRefreshToken(userId);
};

/**
 * Create test user in database
 * Called before test suite runs
 */
export const createTestUser = async (): Promise<void> => {
  try {
    testUser = await prisma.user.create({
      data: {
        email: `testuser_${Date.now()}@example.com`,
        username: `testuser_${Date.now()}`,
        password: "hashedpassword123", // In real tests, use bcrypt
        full_name: "Test User",
      },
    });
  } catch (error) {
    console.error("Failed to create test user:", error);
    throw error;
  }
};

/**
 * Clean up test data
 * Deletes test user and related data after tests complete
 */
export const cleanupTestData = async (): Promise<void> => {
  try {
    // Delete in proper order due to foreign key constraints
    if (testUser?.id) {
      await prisma.comment.deleteMany({ where: { user_id: testUser.id } });
      await prisma.like.deleteMany({ where: { user_id: testUser.id } });
      await prisma.post.deleteMany({ where: { user_id: testUser.id } });
      await prisma.bookmark.deleteMany({ where: { user_id: testUser.id } });
      await prisma.user.delete({ where: { id: testUser.id } });
    }
  } catch (error) {
    console.error("Cleanup error (expected if no test data exists):", error);
  } finally {
    await prisma.$disconnect();
  }
};
