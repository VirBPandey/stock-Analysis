/**
 * Error Handling Utilities
 * 
 * Centralized error handling for consistent error management across the app.
 * Provides helper functions to classify, format, and handle different error types.
 */

/**
 * Application error types
 */
export enum ErrorType {
  VALIDATION = 'VALIDATION',
  API = 'API',
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  NOT_FOUND = 'NOT_FOUND',
  NETWORK = 'NETWORK',
  UNKNOWN = 'UNKNOWN',
}

/**
 * Custom application error class
 */
export class AppError extends Error {
  constructor(
    public message: string,
    public type: ErrorType = ErrorType.UNKNOWN,
    public code?: string,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
  }

  /**
   * Check if error is of specific type
   */
  isType(type: ErrorType): boolean {
    return this.type === type;
  }

  /**
   * Convert to user-friendly message
   */
  toUserMessage(): string {
    const messages: Record<ErrorType, string> = {
      [ErrorType.VALIDATION]: 'Please check your input and try again',
      [ErrorType.API]: 'Something went wrong. Please try again later',
      [ErrorType.AUTHENTICATION]: 'Please login to continue',
      [ErrorType.AUTHORIZATION]: 'You do not have permission to perform this action',
      [ErrorType.NOT_FOUND]: 'The requested item was not found',
      [ErrorType.NETWORK]: 'Network connection error. Please check your internet',
      [ErrorType.UNKNOWN]: 'An unexpected error occurred',
    };
    return messages[this.type];
  }
}

/**
 * Parse API error response and create AppError
 * 
 * @example
 * try {
 *   await api.post('/stocks', data);
 * } catch (error) {
 *   const appError = parseApiError(error);
 *   console.error(appError.toUserMessage());
 * }
 */
export const parseApiError = (error: any): AppError => {
  // Handle axios errors
  if (error.response) {
    const { status, data } = error.response;
    
    switch (status) {
      case 400:
        return new AppError(
          data.message || 'Invalid input',
          ErrorType.VALIDATION,
          'BAD_REQUEST',
          data
        );
      case 401:
        return new AppError(
          'Unauthorized access',
          ErrorType.AUTHENTICATION,
          'UNAUTHORIZED'
        );
      case 403:
        return new AppError(
          'Access forbidden',
          ErrorType.AUTHORIZATION,
          'FORBIDDEN'
        );
      case 404:
        return new AppError(
          'Resource not found',
          ErrorType.NOT_FOUND,
          'NOT_FOUND'
        );
      default:
        return new AppError(
          data.message || 'Server error',
          ErrorType.API,
          status.toString()
        );
    }
  }

  // Handle network errors
  if (error.message === 'Network Error' || !error.response) {
    return new AppError(
      'Network connection failed',
      ErrorType.NETWORK,
      'NETWORK_ERROR'
    );
  }

  // Handle unknown errors
  return new AppError(
    error.message || 'An unknown error occurred',
    ErrorType.UNKNOWN
  );
};

/**
 * Safe error logging with context
 * 
 * @example
 * logError('Failed to load stocks', error, { feature: 'stock-list' });
 */
export const logError = (
  message: string,
  error: any,
  context?: Record<string, any>
): void => {
  const errorInfo = {
    message,
    error: error instanceof AppError ? 
      {
        type: error.type,
        message: error.message,
        code: error.code,
      } : 
      { message: String(error) },
    context,
    timestamp: new Date().toISOString(),
  };

  console.error('[AppError]', errorInfo);

  // TODO: Send to error tracking service (Sentry, etc.)
};

/**
 * Retry logic for failed operations
 * 
 * @example
 * const result = await retryAsync(
 *   () => api.get('/stocks'),
 *   3,
 *   1000
 * );
 */
export const retryAsync = async <T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  delayMs: number = 1000
): Promise<T> => {
  let lastError: Error | undefined;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      
      if (attempt < maxRetries - 1) {
        // Wait before retrying with exponential backoff
        await new Promise(resolve => 
          setTimeout(resolve, delayMs * Math.pow(2, attempt))
        );
      }
    }
  }

  throw lastError || new Error('Max retries exceeded');
};

/**
 * Validate required fields in an object
 * 
 * @example
 * validateRequired(stock, ['name', 'targetPrice', 'targetDate']);
 */
export const validateRequired = (
  obj: any,
  fields: string[]
): { isValid: boolean; errors: string[] } => {
  const errors: string[] = [];

  fields.forEach(field => {
    if (!obj[field]) {
      errors.push(`${field} is required`);
    }
  });

  return {
    isValid: errors.length === 0,
    errors,
  };
};
