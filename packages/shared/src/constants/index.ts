export const QUEUE_NAMES = {
  PROMPT_PROCESSING: 'prompt-processing',  // Changed from 'prompt:processing'
} as const;

export const LIMITS = {
  MAX_SEARCH_RESULTS: 10,
  MAX_PROMPT_LENGTH: 500,
  MAX_RETRIES: 3,
} as const;

export const ERROR_CODES = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  NOT_FOUND: 'NOT_FOUND',
  EXTERNAL_API_ERROR: 'EXTERNAL_API_ERROR',
  DATABASE_ERROR: 'DATABASE_ERROR',
  QUEUE_ERROR: 'QUEUE_ERROR',
} as const;
