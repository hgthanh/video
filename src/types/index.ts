// User Types
export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  bio?: string;
  avatar_url?: string;
  subscriber_count: number;
  video_count: number;
  total_views: number;
  social_links?: {
    facebook?: string;
    twitter?: string;
    instagram?: string;
  };
  created_at: string;
}

// Auth Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  username: string;
  email: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: User;
}

// Video Types
export interface Video {
  id: number;
  title: string;
  description?: string;
  video_url: string;
  thumbnail_url?: string;
  cloudinary_public_id: string;
  duration: number;
  view_count: number;
  like_count: number;
  dislike_count: number;
  comment_count: number;
  user_id: number;
  user: User;
  tags?: string[];
  is_liked?: boolean;
  is_disliked?: boolean;
  created_at: string;
  updated_at: string;
}

export interface VideoFeedResponse {
  data: Video[];
  pagination: {
    current_page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
}

export interface CreateVideoRequest {
  cloudinary_url: string;
  cloudinary_public_id: string;
  title: string;
  description?: string;
  tags?: string[];
  duration: number;
}

export interface UploadSignature {
  upload_url: string;
  upload_params: {
    api_key: string;
    timestamp: string;
    signature: string;
    folder: string;
    public_id: string;
  };
}

// Comment Types
export interface Comment {
  id: number;
  comment_text: string;
  user_id: number;
  video_id: number;
  user: User;
  created_at: string;
  updated_at: string;
}

export interface CommentResponse {
  data: Comment[];
  pagination: {
    current_page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
}

export interface CreateCommentRequest {
  comment_text: string;
}

// Search Types
export interface SearchResponse {
  videos?: Video[];
  users?: User[];
}

// API Error Types
export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  status?: number;
}