/*
  Warnings:

  - You are about to drop the `comments` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `follows` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `likes` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `post_bookmarks` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `post_media` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `posts` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `users` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."comments" DROP CONSTRAINT "comments_post_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."comments" DROP CONSTRAINT "comments_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."follows" DROP CONSTRAINT "follows_followed_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."follows" DROP CONSTRAINT "follows_following_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."likes" DROP CONSTRAINT "likes_post_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."likes" DROP CONSTRAINT "likes_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."post_bookmarks" DROP CONSTRAINT "post_bookmarks_post_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."post_bookmarks" DROP CONSTRAINT "post_bookmarks_user_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."post_media" DROP CONSTRAINT "post_media_post_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."posts" DROP CONSTRAINT "posts_user_id_fkey";

-- DropTable
DROP TABLE "public"."comments";

-- DropTable
DROP TABLE "public"."follows";

-- DropTable
DROP TABLE "public"."likes";

-- DropTable
DROP TABLE "public"."post_bookmarks";

-- DropTable
DROP TABLE "public"."post_media";

-- DropTable
DROP TABLE "public"."posts";

-- DropTable
DROP TABLE "public"."users";
