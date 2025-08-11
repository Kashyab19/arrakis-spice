import axios from 'axios';
import type { 
  ApiResponse, 
  PaginatedResponse, 
  Prompt, 
  CreatePromptDto,
  CreateBatchPromptDto,
  BatchResponse
} from '@arrakis/shared';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const promptsApi = {
  create: async (data: CreatePromptDto) => {
    const response = await api.post<ApiResponse<Prompt>>('/prompts', data);
    return response.data;
  },

  createBatch: async (queries: string[]) => {
    const response = await api.post<ApiResponse<BatchResponse>>('/prompts/batch', { queries });
    return response.data;
  },

  getBatch: async (batchId: string) => {
    const response = await api.get<ApiResponse<any>>(`/prompts/batch/${batchId}`);
    return response.data;
  },

  list: async (page = 1, limit = 10) => {
    const response = await api.get<ApiResponse<PaginatedResponse<Prompt>>>('/prompts', {
      params: { page, limit },
    });
    return response.data;
  },

  get: async (id: string) => {
    const response = await api.get<ApiResponse<any>>(`/prompts/${id}`);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete<ApiResponse<void>>(`/prompts/${id}`);
    return response.data;
  },
};

export const healthApi = {
  check: async () => {
    const response = await api.get('/health/detailed');
    return response.data;
  },
};
