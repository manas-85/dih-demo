import axios, { HttpStatusCode } from 'axios';

/**
 * Interface for standardized error response
 */
export interface ApiErrorResponse {
  error: unknown;
  status: number;
  message?: string;
}

/**
 * Shared utility function to handle Axios errors consistently across the application
 * @param error - The error object from Axios
 * @param context - Optional context string to identify where the error occurred
 * @returns A standardized error message
 */
export const handleAxiosError = (error: unknown, context?: string): string => {
  const contextPrefix = context ? `[${context}]` : '[Axios Error]';

  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNREFUSED' || error.code === 'ENOTFOUND') {
      return 'Unable to connect to the server. Please check your connection.';
    } else if (error.response) {
      // Server responded with error status
      const status = error.response.status;
      const message = error.response.data?.message || 'Unknown error';
      return `Server error: ${status} - ${message}`;
    } else if (error.request) {
      // Request was made but no response received
      return 'No response from server. Please try again.';
    } else {
      // Something else happened
      return 'An unexpected error occurred. Please try again.';
    }
  } else {
    // Non-Axios error
    return 'An unexpected error occurred. Please try again.';
  }
};

/**
 * Wrapper function that handles Axios errors and throws a new Error with standardized message
 * @param error - The error object from Axios
 * @param context - Optional context string to identify where the error occurred
 * @throws Error with standardized message
 */
export const throwAxiosError = (error: unknown, context?: string): never => {
  const errorMessage = handleAxiosError(error, context);
  throw new Error(errorMessage);
};

/**
 * Generic error handler for API methods that returns a standardized error object
 * This replaces the repetitive error handling pattern used across all API classes
 * @param error - The error object from axios
 * @param customMessages - Optional custom error messages for specific status codes
 * @returns Standardized error response object
 */
export const handleApiError = (
  error: unknown,
  customMessages?: {
    [key: number]: string;
  }
): ApiErrorResponse => {
  const axiosError = error as Record<string, unknown> & { response?: { status?: number; data?: unknown }; code?: string; name?: string; message?: string; status?: number; error?: unknown };

  // Check if the request was cancelled
  if (axios.isCancel(error) || axiosError?.code === 'ERR_CANCELED' || axiosError?.name === 'CanceledError') {
    console.log('Request cancelled - newer request initiated');
    return {
      error: 'Request cancelled',
      status: 0,
      message: 'Request was cancelled',
    };
  }

  // Server responded with error status
  if (axiosError?.response) {
    const status = axiosError.response.status ?? 500;
    const errorData = axiosError.response.data || axiosError.message;
    return {
      error: errorData,
      status,
      message: customMessages?.[status] || 'Error Occured',
    };
  }

  // Already-normalized error object (e.g. from handleApiCall)
  if (typeof axiosError?.status === 'number') {
    const status = axiosError.status as number;
    return {
      error: axiosError.error ?? axiosError,
      status,
      message: (axiosError.message as string) || customMessages?.[status] || 'Error Occured',
    };
  }

  // Fallback for non-axios or unexpected error shapes
  const fallbackStatus = (typeof axiosError?.status === 'number' ? axiosError.status : 500) as number;
  return {
    error: axiosError?.error || axiosError?.message || axiosError || 'Unknown error occurred',
    status: fallbackStatus,
    message: (axiosError?.message as string) || customMessages?.[fallbackStatus] || 'Error Occured',
  };
};

/**
 * Generic function to handle API responses and errors in a consistent way
 * This can be used to wrap axios calls and provide consistent error handling
 * @param axiosCall - The axios call function
 * @param customErrorMessages - Optional custom error messages for specific status codes
 * @returns Promise that resolves with the response data or rejects with standardized error
 */
export const handleApiCall = async <T>(axiosCall: () => Promise<{ status: number; data: T }>, customErrorMessages?: { [key: number]: string }): Promise<T> => {
  try {
    const response = await axiosCall();

    // Check if response status is success
    if (
      response.status === HttpStatusCode.Ok ||
      response.status === HttpStatusCode.Accepted ||
      response.status === HttpStatusCode.Created ||
      response.status === HttpStatusCode.NoContent
    ) {
      return response.data;
    } else {
      // Handle unexpected success status codes
      throw {
        error: 'Unexpected response status',
        status: response.status,
        data: response.data,
      };
    }
  } catch (error) {
    // Transform the error using handleApiError for consistency
    const apiError = handleApiError(error, customErrorMessages);
    throw apiError;
  }
};
