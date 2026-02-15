import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import type { ErrorResponse } from '@/types';

/**
 * Error handling utilities
 */

/**
 * Extract error message from API error response
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as ErrorResponse | undefined;
    
    // Check for API error response format
    if (data?.message) {
      return data.message;
    }
    
    // Check for validation errors
    if (data?.errors && typeof data.errors === 'object') {
      const firstError = Object.values(data.errors)[0];
      if (firstError) return firstError;
    }
    
    // Fallback to axios error message
    if (error.message) return error.message;
  }
  
  if (error instanceof Error) {
    return error.message;
  }
  
  return 'An unexpected error occurred';
}

/**
 * Extract field-level validation errors from API response
 * Returns a Record<fieldName, errorMessage> for use with React Hook Form
 */
export function getFieldErrors(error: unknown): Record<string, string> {
  if (error instanceof AxiosError) {
    const data = error.response?.data as ErrorResponse | undefined;
    
    if (data?.errors && typeof data.errors === 'object') {
      return data.errors as Record<string, string>;
    }
  }
  
  return {};
}

/**
 * Show error toast notification
 */
export function showErrorToast(error: unknown, fallbackMessage?: string): void {
  const message = getErrorMessage(error);
  toast.error(fallbackMessage || message);
}

/**
 * Show success toast notification
 */
export function showSuccessToast(message: string): void {
  toast.success(message);
}

/**
 * Show info toast notification
 */
export function showInfoToast(message: string): void {
  toast(message, {
    icon: 'ℹ️',
  });
}

/**
 * Check if error is a 401 Unauthorized error
 */
export function isUnauthorizedError(error: unknown): boolean {
  return error instanceof AxiosError && error.response?.status === 401;
}

/**
 * Check if error is a 403 Forbidden error
 */
export function isForbiddenError(error: unknown): boolean {
  return error instanceof AxiosError && error.response?.status === 403;
}

/**
 * Check if error is a 404 Not Found error
 */
export function isNotFoundError(error: unknown): boolean {
  return error instanceof AxiosError && error.response?.status === 404;
}

/**
 * Check if error is a validation error (400)
 */
export function isValidationError(error: unknown): boolean {
  return error instanceof AxiosError && error.response?.status === 400;
}
