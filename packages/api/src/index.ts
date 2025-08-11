import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import { config } from './config';
import { promptRoutes } from './routes/prompts.routes';
import { healthRoutes } from './routes/health.routes';

const server = Fastify({
  logger: {
    level: config.env === 'development' ? 'info' : 'warn',
    transport: config.env === 'development'
      ? { target: 'pino-pretty' }
      : undefined,
  },
});

async function start() {
  // Plugins
  await server.register(helmet);
  // await server.register(import('@fastify/rate-limit'), {
  //   max: 10,
  //   timeWindow: '2 minutes'
  // });
  await server.register(cors, {
    origin: config.cors.origin,
    credentials: true,
  });

  // Routes
  await server.register(healthRoutes, { prefix: '/api' });
  await server.register(promptRoutes, { prefix: '/api' });

  // Start
  await server.listen({
    port: config.api.port,
    host: config.api.host,
  });

  console.log(`🚀 API running at http://localhost:${config.api.port}`);
}

start().catch(console.error);
