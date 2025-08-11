import { FastifyInstance } from 'fastify';
import { Prisma } from '@prisma/client';
import { 
  prisma, 
  CreatePromptSchema,
  CreateBatchPromptSchema,
  CreatePromptDto,
  CreateBatchPromptDto,
  ApiResponse,
  PaginatedResponse,
  Prompt,
  BatchResponse,
  NotFoundError,
  DatabaseError,
  BadRequestError,
  BaseError
} from '@arrakis/shared';
import { queueService } from '../services/queue.service';
import { randomBytes } from 'crypto';

export async function promptRoutes(fastify: FastifyInstance) {
  // Create single prompt (existing)
  fastify.post<{ Body: CreatePromptDto }>('/prompts', async (request, reply) => {
    const validation = CreatePromptSchema.safeParse(request.body);
    
    if (!validation.success) {
      return reply.status(400).send({
        success: false,
        error: validation.error.format(),
        timestamp: new Date().toISOString(),
      });
    }

    const { query, metadata } = validation.data;

    try {
      const prompt = await prisma.prompt.create({
        data: {
          query,
          metadata: (metadata ?? {}) as Prisma.InputJsonValue,
          status: 'PENDING',
        },
      });

      await queueService.addPromptJob(prompt.id);
      
      const response: ApiResponse<Prompt> = {
        success: true,
        data: prompt,
        timestamp: new Date().toISOString(),
      };

      return reply.status(201).send(response);
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to create prompt',
        timestamp: new Date().toISOString(),
      });
    }
  });

  // NEW: Create batch of prompts
  fastify.post<{ Body: CreateBatchPromptDto }>('/prompts/batch', async (request, reply) => {
    const validation = CreateBatchPromptSchema.safeParse(request.body);
    
    if (!validation.success) {
      return reply.status(400).send({
        success: false,
        error: validation.error.format(),
        timestamp: new Date().toISOString(),
      });
    }

    const { queries, metadata } = validation.data;
    const batchId = `batch_${randomBytes(8).toString('hex')}`;

    try {
      fastify.log.info(`Creating batch ${batchId} with ${queries.length} prompts`);

      // Create all prompts with batch ID
      const prompts = await Promise.all(
        queries.map((query, index) => 
          prisma.prompt.create({
            data: {
              query,
              status: 'PENDING',
              metadata: ({
                ...metadata,
                batchId,
                batchIndex: index,
                batchTotal: queries.length,
              }) as Prisma.InputJsonValue,
            },
          })
        )
      );

      // Queue all jobs
      await Promise.all(
        prompts.map((prompt, index) => 
          queueService.addPromptJob(prompt.id, {
            delay: index * 1000, // Stagger by 1 second to avoid rate limits
          })
        )
      );

      fastify.log.info(`Batch ${batchId} created with ${prompts.length} prompts`);

      const response: ApiResponse<BatchResponse> = {
        success: true,
        data: {
          batchId,
          prompts,
          totalCount: prompts.length,
        },
        timestamp: new Date().toISOString(),
      };

      return reply.status(201).send(response);
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to create batch',
        timestamp: new Date().toISOString(),
      });
    }
  });

  // NEW: Get prompts by batch ID
  fastify.get<{ Params: { batchId: string } }>('/prompts/batch/:batchId', async (request, reply) => {
    const { batchId } = request.params;

    try {
      const prompts = await prisma.prompt.findMany({
        where: {
          metadata: {
            path: ['batchId'],
            equals: batchId,
          },
        },
        orderBy: {
          createdAt: 'asc',
        },
        include: {
          _count: {
            select: {
              searchResults: true,
              insights: true,
            },
          },
        },
      });

      if (prompts.length === 0) {
        return reply.status(404).send({
          success: false,
          error: 'Batch not found',
          timestamp: new Date().toISOString(),
        });
      }

      // Calculate batch statistics
      const stats = {
        total: prompts.length,
        pending: prompts.filter(p => p.status === 'PENDING').length,
        processing: prompts.filter(p => p.status === 'PROCESSING').length,
        completed: prompts.filter(p => p.status === 'COMPLETED').length,
        failed: prompts.filter(p => p.status === 'FAILED').length,
      };

      return reply.send({
        success: true,
        data: {
          batchId,
          prompts,
          stats,
        },
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to fetch batch',
        timestamp: new Date().toISOString(),
      });
    }
  });

  // Get all prompts (existing)
  fastify.get('/prompts', async (request: any, reply) => {
    const page = parseInt(request.query?.page || '1', 10);
    const limit = parseInt(request.query?.limit || '10', 10);
    const skip = (page - 1) * limit;

    const where = request.query?.status 
      ? { status: request.query.status }
      : {};

    try {
      const [prompts, total] = await Promise.all([
        prisma.prompt.findMany({
          where,
          skip,
          take: limit,
          orderBy: { createdAt: 'desc' },
          include: {
            _count: {
              select: {
                searchResults: true,
                insights: true,
              },
            },
          },
        }),
        prisma.prompt.count({ where }),
      ]);

      const response: ApiResponse<PaginatedResponse<any>> = {
        success: true,
        data: {
          items: prompts,
          total,
          page,
          limit,
          hasMore: skip + limit < total,
        },
        timestamp: new Date().toISOString(),
      };

      return reply.send(response);
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to fetch prompts',
        timestamp: new Date().toISOString(),
      });
    }
  });

  // Get single prompt (existing)
  fastify.get<{ Params: { id: string } }>('/prompts/:id', async (request, reply) => {
    const { id } = request.params;
    
    if (!id || id.length < 10) {
      throw new BadRequestError('Invalid prompt ID format');
    }

    try {
      const prompt = await prisma.prompt.findUnique({
        where: { id },
        include: {
          searchResults: {
            orderBy: { position: 'asc' },
          },
          insights: {
            orderBy: { importance: 'desc' },
          },
        },
      });

      if (!prompt) {
        throw new NotFoundError('Prompt', id);
      }

      return reply.send({
        success: true,
        data: prompt,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      // Re-throw our custom errors
      if (error instanceof BaseError) {
        throw error;
      }
      
      // Wrap database errors
      throw new DatabaseError('fetch prompt', error);
    }
  });

  // Delete prompt (existing)
  fastify.delete<{ Params: { id: string } }>('/prompts/:id', async (request, reply) => {
    try {
      await prisma.prompt.delete({
        where: { id: request.params.id },
      });

      return reply.send({
        success: true,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      if (error.code === 'P2025') {
        return reply.status(404).send({
          success: false,
          error: 'Prompt not found',
          timestamp: new Date().toISOString(),
        });
      }
      
      fastify.log.error(error);
      return reply.status(500).send({
        success: false,
        error: 'Failed to delete prompt',
        timestamp: new Date().toISOString(),
      });
    }
  });
}
