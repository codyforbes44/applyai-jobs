import { toast } from 'sonner';
import { logger } from './logger';

export interface ErrorContext {
  userId?: string;
  component?: string;
  action?: string;
  metadata?: Record<string, any>;
}

export class AppError extends Error {
  public readonly code: string;
  public readonly userMessage: string;
  public readonly context?: ErrorContext;

  constructor(
    message: string, 
    code: string = 'UNKNOWN_ERROR', 
    userMessage?: string,
    context?: ErrorContext
  ) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.userMessage = userMessage || this.getDefaultUserMessage(code);
    this.context = context;
  }

  private getDefaultUserMessage(code: string): string {
    const messageMap: Record<string, string> = {
      'NETWORK_ERROR': 'Network connection failed. Please check your internet connection and try again.',
      'UNAUTHORIZED': 'You need to sign in to access this feature.',
      'FORBIDDEN': 'You don\'t have permission to perform this action.',
      'NOT_FOUND': 'The requested resource was not found.',
      'VALIDATION_ERROR': 'Please check your input and try again.',
      'RATE_LIMITED': 'Too many requests. Please wait a moment before trying again.',
      'SERVER_ERROR': 'A server error occurred. Our team has been notified.',
      'UPLOAD_ERROR': 'File upload failed. Please check the file size and format.',
      'AI_SERVICE_ERROR': 'AI service is temporarily unavailable. Please try again later.',
      'DATABASE_ERROR': 'Data operation failed. Please try again.',
      'AUTHENTICATION_ERROR': 'Authentication failed. Please sign in again.',
    };

    return messageMap[code] || 'An unexpected error occurred. Please try again.';
  }
}

export const errorHandler = {
  // Handle and display user-friendly error messages
  handle: (error: unknown, context?: ErrorContext, showToast = true): AppError => {
    let appError: AppError;

    if (error instanceof AppError) {
      appError = error;
    } else if (error instanceof Error) {
      // Map common error patterns to user-friendly messages
      const code = errorHandler.mapErrorToCode(error);
      appError = new AppError(error.message, code, undefined, context);
    } else {
      appError = new AppError(
        String(error), 
        'UNKNOWN_ERROR', 
        'An unexpected error occurred. Please try again.',
        context
      );
    }

    // Log the error for debugging
    logger.error('Error handled', {
      message: appError.message,
      code: appError.code,
      context: appError.context,
      stack: appError.stack
    });

    // Show user-friendly toast message
    if (showToast) {
      toast.error(appError.userMessage);
    }

    return appError;
  },

  // Map generic errors to specific error codes
  mapErrorToCode: (error: Error): string => {
    const message = error.message.toLowerCase();

    if (message.includes('network') || message.includes('fetch')) {
      return 'NETWORK_ERROR';
    }
    if (message.includes('unauthorized') || message.includes('401')) {
      return 'UNAUTHORIZED';
    }
    if (message.includes('forbidden') || message.includes('403')) {
      return 'FORBIDDEN';
    }
    if (message.includes('not found') || message.includes('404')) {
      return 'NOT_FOUND';
    }
    if (message.includes('validation') || message.includes('invalid')) {
      return 'VALIDATION_ERROR';
    }
    if (message.includes('rate limit') || message.includes('429')) {
      return 'RATE_LIMITED';
    }
    if (message.includes('server error') || message.includes('500')) {
      return 'SERVER_ERROR';
    }
    if (message.includes('upload') || message.includes('file')) {
      return 'UPLOAD_ERROR';
    }
    if (message.includes('ai') || message.includes('openai') || message.includes('elevenlabs')) {
      return 'AI_SERVICE_ERROR';
    }
    if (message.includes('database') || message.includes('sql')) {
      return 'DATABASE_ERROR';
    }
    if (message.includes('auth') || message.includes('token')) {
      return 'AUTHENTICATION_ERROR';
    }

    return 'UNKNOWN_ERROR';
  },

  // Create specific error types
  createNetworkError: (originalError: Error, context?: ErrorContext) => 
    new AppError(originalError.message, 'NETWORK_ERROR', undefined, context),

  createValidationError: (message: string, context?: ErrorContext) => 
    new AppError(message, 'VALIDATION_ERROR', undefined, context),

  createAuthError: (message: string, context?: ErrorContext) => 
    new AppError(message, 'AUTHENTICATION_ERROR', undefined, context),

  createUploadError: (message: string, context?: ErrorContext) => 
    new AppError(message, 'UPLOAD_ERROR', undefined, context),

  // Async error wrapper
  wrapAsync: <T>(asyncFn: () => Promise<T>, context?: ErrorContext) => {
    return async (): Promise<T> => {
      try {
        return await asyncFn();
      } catch (error) {
        throw errorHandler.handle(error, context, false);
      }
    };
  }
};

// Utility function for handling async operations with consistent error handling
export const handleAsyncOperation = async <T>(
  operation: () => Promise<T>,
  context?: ErrorContext,
  showToast = true
): Promise<T | null> => {
  try {
    return await operation();
  } catch (error) {
    errorHandler.handle(error, context, showToast);
    return null;
  }
};