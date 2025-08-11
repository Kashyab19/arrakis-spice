import { z } from 'zod';
import type { Prompt, SearchResult, Insight, PromptStatus, InsightType } from '@prisma/client';

// Re-export Prisma types
export type { 
  Prompt, 
  SearchResult, 
  Insight, 
  PromptStatus, 
  InsightType 
};

// API Request/Response schemas
export const CreatePromptSchema = z.object({
  query: z.string().min(1).max(500),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export type CreatePromptDto = z.infer<typeof CreatePromptSchema>;

// JSON Schema equivalent for Fastify validation
export const CreatePromptJsonSchema = {
  type: 'object',
  properties: {
    query: { type: 'string', minLength: 1, maxLength: 500 },
    metadata: {
      type: 'object',
      additionalProperties: true,
    },
  },
  required: ['query'],
  additionalProperties: false,
} as const;

// Job Queue Payloads
export const ProcessPromptJobSchema = z.object({
  promptId: z.string(),
});

export type ProcessPromptJob = z.infer<typeof ProcessPromptJobSchema>;

// API Responses
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

export const CreateBatchPromptSchema = z.object({
    queries: z.array(z.string().min(1).max(500)).min(1).max(10),
    metadata: z.record(z.any()).optional(),
  });
  
  export type CreateBatchPromptDto = z.infer<typeof CreateBatchPromptSchema>;
  
  export interface BatchResponse {
    batchId: string;
    prompts: Prompt[];
    totalCount: number;
  }