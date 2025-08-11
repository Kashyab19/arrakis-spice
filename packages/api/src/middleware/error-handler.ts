import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { BaseError } from '@arrakis/shared';

export function errorHandler(
  error: FastifyError | BaseError | Error,
  request: FastifyRequest,
  reply: FastifyReply
) {
  // Log error
  request.log.error({
    err: error,
    request: {
      method: request.method,
      url: request.url,
      params: request.params,
      query: request.query,
    },
  });

  // Handle our custom errors
  if (error instanceof BaseError) {
    return reply.status(error.statusCode).send({
      success: false,
      error: error.serialize(),
      timestamp: new Date().toISOString(),
    });
  }

  // Handle Prisma errors
  if ((error as any).code === 'P2025') {
    return reply.status(404).send({
      success: false,
      error: {
        message: 'Resource not found',
        code: 'NOT_FOUND',
      },
      timestamp: new Date().toISOString(),
    });
  }

  // Handle validation errors from Fastify
  if ((error as FastifyError).validation) {
    return reply.status(400).send({
      success: false,
      error: {
        message: 'Validation failed',
        code: 'VALIDATION_ERROR',
        details: (error as FastifyError).validation,
      },
      timestamp: new Date().toISOString(),
    });
  }

  // Default error
  const statusCode = (error as FastifyError).statusCode || 500;
  const message = process.env.NODE_ENV === 'production' 
    ? 'Internal server error'
    : error.message;

  return reply.status(statusCode).send({
    success: false,
    error: {
      message,
      code: 'INTERNAL_ERROR',
    },
    timestamp: new Date().toISOString(),
  });
}
