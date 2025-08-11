import { FastifyInstance } from 'fastify';
import { prisma } from '@arrakis/shared';
import { queueService } from '../services/queue.service';

export async function healthRoutes(fastify: FastifyInstance) {
  fastify.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  fastify.get('/health/detailed', async () => {
    const [dbHealth, queueStats] = await Promise.all([
      prisma.$queryRaw`SELECT 1`.then(() => 'healthy').catch(() => 'unhealthy'),
      queueService.getQueueStats(),
    ]);

    return {
      status: 'ok',
      services: {
        database: dbHealth,
        queue: queueStats,
      },
      timestamp: new Date().toISOString(),
    };
  });
}
