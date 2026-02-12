import { createApi, BaseQueryFn, FetchArgs } from '@reduxjs/toolkit/query/react';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Axios 实例
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截器
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  }
);

// API 服务
export const api = axiosInstance;

// Types
export interface Project {
  id: string;
  name: string;
  type: 'idea' | 'outline' | 'description';
  status: string;
  theme?: string;
  purpose?: string;
  audience?: string;
  duration?: number;
  pageRange?: string;
  outline: OutlineItem[];
  pages: Page[];
  exportConfig?: ExportConfig;
  createdAt: string;
  updatedAt: string;
}

export interface OutlineItem {
  page: number;
  title: string;
  coreInfo: string;
  points: string[];
  confirmed: boolean;
}

export interface Page {
  id: string;
  page: number;
  title: string;
  description: string;
  layout: string;
  style: string;
  imageSuggestion: string;
  script?: Script;
  materials: string[];
  status: string;
}

export interface Script {
  opening: string;
  content: string;
  pauses: string[];
  closing: string;
}

export interface ExportConfig {
  theme: string;
  includeScript: boolean;
  includeNotes: boolean;
}

export interface Material {
  id: string;
  type: string;
  url: string;
  filename?: string;
  size?: number;
  metadata?: Record<string, any>;
}

// API Service Functions
export const projectApi = {
  // 获取项目列表
  list: async (params?: { page?: number; limit?: number; status?: string }) => {
    const response = await api.get('/projects', { params });
    return response.data;
  },
  
  // 获取单个项目
  get: async (id: string) => {
    const response = await api.get(`/projects/${id}`);
    return response.data;
  },
  
  // 创建项目
  create: async (data: { name: string; type: string; theme?: string; purpose?: string; audience?: string }) => {
    const response = await api.post('/projects', data);
    return response.data;
  },
  
  // 更新项目
  update: async (id: string, data: Partial<Project>) => {
    const response = await api.put(`/projects/${id}`, data);
    return response.data;
  },
  
  // 删除项目
  delete: async (id: string) => {
    const response = await api.delete(`/projects/${id}`);
    return response.data;
  },
};

export const outlineApi = {
  // 生成大纲
  generate: async (projectId: string, data: {
    theme: string;
    purpose: string;
    audience: string;
    duration: number;
    pageRange: string;
  }) => {
    const response = await api.post(`/projects/${projectId}/outline/generate`, data);
    return response.data;
  },
  
  // 更新大纲
  update: async (projectId: string, outline: OutlineItem[]) => {
    const response = await api.put(`/projects/${projectId}/outline`, { outline });
    return response.data;
  },
  
  // 确认大纲
  confirm: async (projectId: string) => {
    const response = await api.post(`/projects/${projectId}/outline/confirm`);
    return response.data;
  },
  
  // 生成页面
  generatePages: async (projectId: string) => {
    const response = await api.post(`/projects/${projectId}/pages/generate`);
    return response.data;
  },
};

export const aiApi = {
  // 生成文本
  generateText: async (data: {
    prompt: string;
    type: string;
    context?: Record<string, any>;
  }) => {
    const response = await api.post('/ai/generate-text', data);
    return response.data;
  },
  
  // 生成大纲
  generateOutline: async (data: {
    theme: string;
    purpose: string;
    audience: string;
    duration: number;
    pageRange: string;
  }) => {
    const response = await api.post('/ai/generate-outline', data);
    return response.data;
  },
  
  // 教练问答
  coachQuestions: async (data: {
    theme: string;
    purpose: string;
    audience: string;
    outline: OutlineItem[];
  }) => {
    const response = await api.post('/ai/coach-questions', data);
    return response.data;
  },
  
  // Vibe 编辑
  vibeEdit: async (data: {
    instruction: string;
    target: { type: string; id: string; content: string };
  }) => {
    const response = await api.post('/ai/vibe-edit', data);
    return response.data;
  },
  
  // 生成逐字稿
  generateScript: async (data: {
    title: string;
    coreInfo: string;
    points: string[];
    style: string;
  }) => {
    const response = await api.post('/ai/generate-script', data);
    return response.data;
  },
  
  // 生成图片
  generateImage: async (prompt: string, options?: {
    size?: string;
    quality?: string;
  }) => {
    const response = await api.post('/ai/generate-image', { prompt, ...options });
    return response.data;
  },
  
  // 生成页面配图
  generatePageImage: async (data: {
    pageTitle: string;
    description: string;
    style: string;
    imageSuggestion?: string;
  }) => {
    const response = await api.post('/ai/generate-page-image', data);
    return response.data;
  },
};

export const materialApi = {
  // 上传素材
  upload: async (file: File, projectId?: string) => {
    const formData = new FormData();
    formData.append('file', file);
    if (projectId) {
      formData.append('projectId', projectId);
    }
    const response = await api.post('/materials/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
  
  // 获取素材列表
  list: async (params?: { page?: number; limit?: number; type?: string; projectId?: string }) => {
    const response = await api.get('/materials', { params });
    return response.data;
  },
  
  // 删除素材
  delete: async (id: string) => {
    const response = await api.delete(`/materials/${id}`);
    return response.data;
  },
};

export const fileApi = {
  // 解析文件
  parse: async (file: File, type?: string) => {
    const formData = new FormData();
    formData.append('file', file);
    if (type) {
      formData.append('type', type);
    }
    const response = await api.post('/files/parse', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
};

export const exportApi = {
  // 导出 PPT
  exportPPTX: async (projectId: string, data: {
    theme?: string;
    format?: string;
    options?: {
      includeScript?: boolean;
      includeNotes?: boolean;
      imageQuality?: string;
      aspectRatio?: string;
    };
  }) => {
    const response = await api.post(`/projects/${projectId}/export/pptx`, data);
    return response.data;
  },
  
  // 获取导出状态
  getStatus: async (projectId: string) => {
    const response = await api.get(`/projects/${projectId}/export/status`);
    return response.data;
  },
  
  // 获取主题列表
  getThemes: async () => {
    const response = await api.get('/export/themes');
    return response.data;
  },
};

export const authApi = {
  // 登录
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.data?.token) {
      localStorage.setItem('token', response.data.data.token);
    }
    return response.data;
  },
  
  // 注册
  register: async (email: string, password: string, name: string) => {
    const response = await api.post('/auth/register', { email, password, name });
    if (response.data.data?.token) {
      localStorage.setItem('token', response.data.data.token);
    }
    return response.data;
  },
  
  // 获取当前用户
  me: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
  
  // 退出
  logout: async () => {
    localStorage.removeItem('token');
    await api.post('/auth/logout');
  },
  
  // 刷新 Token
  refresh: async () => {
    const response = await api.post('/auth/refresh');
    if (response.data.data?.token) {
      localStorage.setItem('token', response.data.data.token);
    }
    return response.data;
  },
};

export default api;
