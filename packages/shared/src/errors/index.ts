export enum ErrorCode {
  // Client errors
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  NOT_FOUND = 'NOT_FOUND',
  BAD_REQUEST = 'BAD_REQUEST',
  UNAUTHORIZED = 'UNAUTHORIZED',
  RATE_LIMITED = 'RATE_LIMITED',
  
  // Server errors
  INTERNAL_ERROR = 'INTERNAL_ERROR',
  DATABASE_ERROR = 'DATABASE_ERROR',
  EXTERNAL_API_ERROR = 'EXTERNAL_API_ERROR',
  QUEUE_ERROR = 'QUEUE_ERROR',
}

export abstract class BaseError extends Error {
  abstract statusCode: number;
  abstract code: ErrorCode;
  abstract serialize(): { message: string; code: string; details?: any };

  constructor(message: string) {
    super(message);
    Object.setPrototypeOf(this, BaseError.prototype);
  }
}

export class ValidationError extends BaseError {
  statusCode = 400;
  code = ErrorCode.VALIDATION_ERROR;

  constructor(public details: any) {
    super('Validation failed');
    Object.setPrototypeOf(this, ValidationError.prototype);
  }

  serialize() {
    return {
      message: this.message,
      code: this.code,
      details: this.details,
    };
  }
}

export class NotFoundError extends BaseError {
  statusCode = 404;
  code = ErrorCode.NOT_FOUND;

  constructor(public resource: string, public id?: string) {
    super(`${resource} not found`);
    Object.setPrototypeOf(this, NotFoundError.prototype);
  }

  serialize() {
    return {
      message: this.message,
      code: this.code,
      details: { resource: this.resource, id: this.id },
    };
  }
}

export class BadRequestError extends BaseError {
  statusCode = 400;
  code = ErrorCode.BAD_REQUEST;

  constructor(message: string, public details?: any) {
    super(message);
    Object.setPrototypeOf(this, BadRequestError.prototype);
  }

  serialize() {
    return {
      message: this.message,
      code: this.code,
      details: this.details,
    };
  }
}

export class ExternalAPIError extends BaseError {
  statusCode = 503;
  code = ErrorCode.EXTERNAL_API_ERROR;

  constructor(public service: string, public originalError?: any) {
    super(`External service error: ${service}`);
    Object.setPrototypeOf(this, ExternalAPIError.prototype);
  }

  serialize() {
    return {
      message: this.message,
      code: this.code,
      details: { 
        service: this.service,
        error: this.originalError?.message || 'Service unavailable'
      },
    };
  }
}

export class DatabaseError extends BaseError {
  statusCode = 500;
  code = ErrorCode.DATABASE_ERROR;

  constructor(public operation: string, public originalError?: any) {
    super(`Database operation failed: ${operation}`);
    Object.setPrototypeOf(this, DatabaseError.prototype);
  }

  serialize() {
    return {
      message: 'Database operation failed',
      code: this.code,
      details: process.env.NODE_ENV === 'development' 
        ? { operation: this.operation, error: this.originalError?.message }
        : undefined,
    };
  }
}
