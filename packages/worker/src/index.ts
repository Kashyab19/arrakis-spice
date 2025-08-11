import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import { config } from './config';
import { ProcessPromptJob } from '@arrakis/shared';
import { PromptProcessor } from './processors/prompt.processor';

const connection = new IORedis(config.redis.url, {
  maxRetriesPerRequest: null,
});

const processor = new PromptProcessor();

const worker = new Worker<ProcessPromptJob>(
  'prompt-processing', // Must match the queue name
  async (job) => {
    console.log(`🎯 Starting job ${job.id} for prompt ${job.data.promptId}`);
    await processor.process(job);
  },
  {
    connection,
    concurrency: config.worker.concurrency,
    autorun: true,
  }
);

// Event handlers
worker.on('completed', (job) => {
  console.log(`✅ Job ${job.id} completed successfully`);
});

worker.on('failed', (job, err) => {
  console.error(`❌ Job ${job?.id} failed:`, err);
});

worker.on('error', (err) => {
  console.error('Worker error:', err);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('📛 SIGTERM received, closing worker...');
  await worker.close();
  process.exit(0);
});

console.log(`🚀 Worker started with concurrency: ${config.worker.concurrency}`);
console.log(`📊 Processing queue: prompt-processing`);
console.log(`${config.openai.apiKey ? '✅' : '⚠️ '} OpenAI API ${config.openai.apiKey ? 'configured' : '(using mock)'}`);
console.log(`${config.serper.apiKey ? '✅' : '⚠️ '} Serper API ${config.serper.apiKey ? 'configured' : '(using mock)'}`);
