/**
 * Post model types for API responses
 */

/**
 * Represents a user in post context
 */
export interface PostUser {
  id: number;
  username: string;
  avatar: string | null;
  isFollowed?: boolean;
}

/**
 * Represents post counts
 */
export interface PostCount {
  likes: number;
  comments: number;
}

/**
 * Represents a post for API responses
 */
export interface Posts {
  id: number;
  user_id: number;
  caption: string;
  unique_id: string | null;
  created_at: Date;
  updated_at: Date;
  media: string[];
  user: PostUser;
  _count: PostCount;
  isLiked?: boolean;
  isBookmarked?: boolean;
}

/**
 * Pagination metadata
 */
export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

/**
 * Response for paginated posts
 */
export interface PostResponse {
  posts: Posts[];
  pagination: Pagination;
}

/**
 * Response for single post detail
 */
export interface PostDetailResponse {
  post: Posts;
}

/**
 * Supabase upload response
 */
export interface SupabaseResponse {
  signedUrl: string;
  path: string;
}
