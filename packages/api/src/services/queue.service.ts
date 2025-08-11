import { Queue } from 'bullmq';
import IORedis from 'ioredis';
import { config } from '../config';
import { ProcessPromptJob } from '@arrakis/shared';

const connection = new IORedis(config.redis.url, {
  maxRetriesPerRequest: null,
});

const QUEUE_NAME = 'prompt-processing';

export const promptQueue = new Queue<ProcessPromptJob>(
  QUEUE_NAME,
  {
    connection,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
      removeOnComplete: { count: 100 },
      removeOnFail: { count: 50 },
    },
  }
);

export const queueService = {
  async addPromptJob(promptId: string, options?: { delay?: number }) {
    return await promptQueue.add(
      'process-prompt', 
      { promptId },
      {
        delay: options?.delay || 0,
      }
    );
  },

  async getQueueStats() {
    const [waiting, active, completed, failed] = await Promise.all([
      promptQueue.getWaitingCount(),
      promptQueue.getActiveCount(),
      promptQueue.getCompletedCount(),
      promptQueue.getFailedCount(),
    ]);

    return { waiting, active, completed, failed };
  },
};
