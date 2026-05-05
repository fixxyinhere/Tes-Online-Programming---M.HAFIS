import axios from 'axios';

// ── Axios instance ──────────────────────────────────────────────────────────
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  withCredentials: false,
});

// ── Request interceptor: tambahkan Bearer token dari cookie ─────────────────
api.interceptors.request.use((config) => {
  // Ambil token dari cookie (sisi client)
  if (typeof document !== 'undefined') {
    const token = getCookie('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// ── Response interceptor: handle 401 global ────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Hapus token dan redirect ke login
      if (typeof document !== 'undefined') {
        deleteCookie('auth_token');
        deleteCookie('user_data');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ── Cookie helpers ──────────────────────────────────────────────────────────

/** Ambil nilai cookie berdasarkan nama */
export function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    return parts.pop()?.split(';').shift() || null;
  }
  return null;
}

/** Simpan cookie */
export function setCookie(name: string, value: string, days = 7): void {
  if (typeof document === 'undefined') return;
  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
}

/** Hapus cookie */
export function deleteCookie(name: string): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
}

// ── Types ───────────────────────────────────────────────────────────────────

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface Post {
  id: number;
  user_id: number;
  title: string;
  content: string;
  created_at: string;
  updated_at: string;
  user?: User;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number | null;
  to: number | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: PaginationMeta;
}

// ── Auth API ────────────────────────────────────────────────────────────────

export const authApi = {
  register: (data: { name: string; email: string; password: string; password_confirmation: string }) =>
    api.post<ApiResponse<{ user: User; token: string }>>('/api/register', data),

  login: (data: { email: string; password: string }) =>
    api.post<ApiResponse<{ user: User; token: string }>>('/api/login', data),

  logout: () => api.post('/api/logout'),

  me: () => api.get<ApiResponse<User>>('/api/me'),
};

// ── Posts API ───────────────────────────────────────────────────────────────

export const postsApi = {
  getAll: (page = 1, perPage = 5) =>
    api.get<PaginatedResponse<Post>>(`/api/posts?page=${page}&per_page=${perPage}`),

  getOne: (id: number) =>
    api.get<ApiResponse<Post>>(`/api/posts/${id}`),

  create: (data: { title: string; content: string }) =>
    api.post<ApiResponse<Post>>('/api/posts', data),

  update: (id: number, data: { title: string; content: string }) =>
    api.put<ApiResponse<Post>>(`/api/posts/${id}`, data),

  delete: (id: number) =>
    api.delete(`/api/posts/${id}`),
};

export default api;
