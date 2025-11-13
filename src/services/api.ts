import axios, { AxiosInstance, AxiosError } from 'axios';
import * as SecureStore from 'expo-secure-store';
import { API_BASE_URL, STORAGE_KEYS } from '../constants';
import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  User,
  Video,
  VideoFeedResponse,
  CreateVideoRequest,
  UploadSignature,
  Comment,
  CommentResponse,
  CreateCommentRequest,
  SearchResponse,
} from '../types';

class ApiService {
  private axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor để thêm token
    this.axiosInstance.interceptors.request.use(
      async (config) => {
        const token = await SecureStore.getItemAsync(STORAGE_KEYS.ACCESS_TOKEN);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor để xử lý lỗi 401
    this.axiosInstance.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config;
        
        // Nếu lỗi 401 và chưa retry
        if (error.response?.status === 401 && originalRequest && !(originalRequest as any)._retry) {
          (originalRequest as any)._retry = true;
          
          try {
            const refreshToken = await SecureStore.getItemAsync(STORAGE_KEYS.REFRESH_TOKEN);
            if (refreshToken) {
              const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
                refresh_token: refreshToken,
              });
              
              const { access_token } = response.data;
              await SecureStore.setItemAsync(STORAGE_KEYS.ACCESS_TOKEN, access_token);
              
              // Retry request với token mới
              originalRequest.headers.Authorization = `Bearer ${access_token}`;
              return this.axiosInstance(originalRequest);
            }
          } catch (refreshError) {
            // Refresh token hết hạn, xóa toàn bộ và đăng xuất
            await this.clearAuth();
            return Promise.reject(refreshError);
          }
        }
        
        return Promise.reject(error);
      }
    );
  }

  // Auth APIs
  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await this.axiosInstance.post<AuthResponse>('/auth/register', data);
    return response.data;
  }

  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await this.axiosInstance.post<AuthResponse>('/auth/login', data);
    return response.data;
  }

  async logout(): Promise<void> {
    await this.axiosInstance.post('/auth/logout');
    await this.clearAuth();
  }

  async clearAuth(): Promise<void> {
    await SecureStore.deleteItemAsync(STORAGE_KEYS.ACCESS_TOKEN);
    await SecureStore.deleteItemAsync(STORAGE_KEYS.REFRESH_TOKEN);
    await SecureStore.deleteItemAsync(STORAGE_KEYS.USER);
  }

  // User APIs
  async getCurrentUser(): Promise<User> {
    const response = await this.axiosInstance.get<User>('/users/me');
    return response.data;
  }

  async updateProfile(data: Partial<User>): Promise<User> {
    const response = await this.axiosInstance.put<User>('/users/me', data);
    return response.data;
  }

  async getUserProfile(userId: number): Promise<User> {
    const response = await this.axiosInstance.get<User>(`/users/${userId}`);
    return response.data;
  }

  async subscribeUser(userId: number): Promise<void> {
    await this.axiosInstance.post(`/users/${userId}/subscribe`);
  }

  async unsubscribeUser(userId: number): Promise<void> {
    await this.axiosInstance.delete(`/users/${userId}/subscribe`);
  }

  // Video APIs
  async getVideoFeed(page: number = 1, perPage: number = 10): Promise<VideoFeedResponse> {
    const response = await this.axiosInstance.get<VideoFeedResponse>('/videos/feed', {
      params: { page, per_page: perPage },
    });
    return response.data;
  }

  async getVideoDetail(videoId: number): Promise<Video> {
    const response = await this.axiosInstance.get<Video>(`/videos/${videoId}`);
    return response.data;
  }

  async getUploadSignature(): Promise<UploadSignature> {
    const response = await this.axiosInstance.post<UploadSignature>('/videos/upload');
    return response.data;
  }

  async createVideo(data: CreateVideoRequest): Promise<Video> {
    const response = await this.axiosInstance.post<Video>('/videos/create', data);
    return response.data;
  }

  async likeVideo(videoId: number): Promise<void> {
    await this.axiosInstance.post(`/videos/${videoId}/like`);
  }

  async dislikeVideo(videoId: number): Promise<void> {
    await this.axiosInstance.post(`/videos/${videoId}/dislike`);
  }

  // Comment APIs
  async getComments(videoId: number, page: number = 1, perPage: number = 20): Promise<CommentResponse> {
    const response = await this.axiosInstance.get<CommentResponse>(`/videos/${videoId}/comments`, {
      params: { page, per_page: perPage },
    });
    return response.data;
  }

  async createComment(videoId: number, data: CreateCommentRequest): Promise<Comment> {
    const response = await this.axiosInstance.post<Comment>(`/videos/${videoId}/comments`, data);
    return response.data;
  }

  // Discovery APIs
  async search(query: string, type?: 'videos' | 'users'): Promise<SearchResponse> {
    const response = await this.axiosInstance.get<SearchResponse>('/discovery/search', {
      params: { q: query, type },
    });
    return response.data;
  }

  async getTrendingVideos(): Promise<Video[]> {
    const response = await this.axiosInstance.get<Video[]>('/discovery/leaderboard/trending');
    return response.data;
  }

  async getCreatorLeaderboard(): Promise<User[]> {
    const response = await this.axiosInstance.get<User[]>('/discovery/leaderboard/creators');
    return response.data;
  }

  // Upload video lên Cloudinary
  async uploadToCloudinary(uploadUrl: string, uploadParams: any, videoUri: string, onProgress?: (progress: number) => void): Promise<any> {
    const formData = new FormData();
    
    // Thêm các params từ signature
    Object.keys(uploadParams).forEach(key => {
      formData.append(key, uploadParams[key]);
    });

    // Thêm file video
    const filename = videoUri.split('/').pop() || 'video.mp4';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `video/${match[1]}` : 'video/mp4';

    formData.append('file', {
      uri: videoUri,
      name: filename,
      type,
    } as any);

    const response = await axios.post(uploadUrl, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percentCompleted);
        }
      },
    });

    return response.data;
  }
}

export const apiService = new ApiService();