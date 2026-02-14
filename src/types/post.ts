export interface PostUser {
  id: number;
  username: string;
  avatar: string | null;
  isFollowed?: boolean;
}

export interface PostCount {
  likes: number;
  comments: number;
}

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

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PostResponse {
  posts: Posts[];
  pagination: Pagination;
}

export interface PostDetailResponse {
  post: Posts;
}

export interface SupabaseResponse {
  signedUrl: string;
  path: string;
}
