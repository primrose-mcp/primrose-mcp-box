/**
 * Error Handling Utilities
 *
 * Custom error classes and error handling helpers for Box API.
 */

/**
 * Base Box API error
 */
export class BoxApiError extends Error {
  public statusCode?: number;
  public code: string;
  public retryable: boolean;
  public requestId?: string;

  constructor(message: string, statusCode?: number, code?: string, retryable = false, requestId?: string) {
    super(message);
    this.name = 'BoxApiError';
    this.statusCode = statusCode;
    this.code = code || 'BOX_ERROR';
    this.retryable = retryable;
    this.requestId = requestId;
  }
}

/**
 * Rate limit exceeded error
 */
export class RateLimitError extends BoxApiError {
  public retryAfterSeconds: number;

  constructor(message: string, retryAfterSeconds: number, requestId?: string) {
    super(message, 429, 'RATE_LIMIT_EXCEEDED', true, requestId);
    this.name = 'RateLimitError';
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

/**
 * Authentication error
 */
export class AuthenticationError extends BoxApiError {
  constructor(message: string) {
    super(message, 401, 'AUTHENTICATION_FAILED', false);
    this.name = 'AuthenticationError';
  }
}

/**
 * Not found error
 */
export class NotFoundError extends BoxApiError {
  constructor(entityType: string, id: string) {
    super(`${entityType} with ID '${id}' not found`, 404, 'NOT_FOUND', false);
    this.name = 'NotFoundError';
  }
}

/**
 * Validation error
 */
export class ValidationError extends BoxApiError {
  public details: Record<string, string[]>;

  constructor(message: string, details: Record<string, string[]> = {}) {
    super(message, 400, 'VALIDATION_ERROR', false);
    this.name = 'ValidationError';
    this.details = details;
  }
}

/**
 * Conflict error (e.g., item already exists)
 */
export class ConflictError extends BoxApiError {
  public conflictingItemId?: string;

  constructor(message: string, conflictingItemId?: string) {
    super(message, 409, 'CONFLICT', false);
    this.name = 'ConflictError';
    this.conflictingItemId = conflictingItemId;
  }
}

/**
 * Forbidden error (insufficient permissions)
 */
export class ForbiddenError extends BoxApiError {
  constructor(message: string) {
    super(message, 403, 'FORBIDDEN', false);
    this.name = 'ForbiddenError';
  }
}

/**
 * Check if an error is retryable
 */
export function isRetryableError(error: unknown): boolean {
  if (error instanceof BoxApiError) {
    return error.retryable;
  }
  if (error instanceof Error) {
    // Network errors are typically retryable
    return (
      error.message.includes('network') ||
      error.message.includes('timeout') ||
      error.message.includes('ECONNRESET')
    );
  }
  return false;
}

/**
 * Format an error for logging
 */
export function formatErrorForLogging(error: unknown): Record<string, unknown> {
  if (error instanceof BoxApiError) {
    return {
      name: error.name,
      message: error.message,
      code: error.code,
      statusCode: error.statusCode,
      retryable: error.retryable,
      requestId: error.requestId,
      ...(error instanceof RateLimitError && { retryAfterSeconds: error.retryAfterSeconds }),
      ...(error instanceof ValidationError && { details: error.details }),
      ...(error instanceof ConflictError && { conflictingItemId: error.conflictingItemId }),
    };
  }
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }
  return { error: String(error) };
}
