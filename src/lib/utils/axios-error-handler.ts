import axios from 'axios';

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
