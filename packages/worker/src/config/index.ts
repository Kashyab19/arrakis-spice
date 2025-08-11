import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '../../../../.env') });

export const config = {
  env: process.env.NODE_ENV || 'development',
  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    model: process.env.LLM_MODEL || 'gpt-4o-mini',
    maxTokens: parseInt(process.env.LLM_MAX_TOKENS || '1000', 10),
    temperature: parseFloat(process.env.LLM_TEMPERATURE || '0.7'),
  },
  serper: {
    apiKey: process.env.SERPER_API_KEY || '',
  },
  worker: {
    concurrency: parseInt(process.env.WORKER_CONCURRENCY || '2', 10),
  },
} as const;

// Warn if API keys are missing
if (!config.openai.apiKey) {
  console.warn('⚠️  Warning: OPENAI_API_KEY not set - will use mock responses');
}
if (!config.serper.apiKey) {
  console.warn('⚠️  Warning: SERPER_API_KEY not set - will use mock search results');
}
