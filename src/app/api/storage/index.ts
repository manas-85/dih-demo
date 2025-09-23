import axios, { HttpStatusCode } from 'axios';
import { useAuthStore } from 'src/lib/stores/auth-store';
import { env } from 'src/lib/utils/environment';
import { createAPIString } from '@/lib/utils/api-url-create';
import { UploadFileResponse } from 'src/types/storage';
import { getHeaders } from 'src/lib/utils/api-url-create';
import { throwAxiosError } from '@/lib/utils/axios-error-handler';

/**
 * Get the base URL for the request.
 * @returns The base URL for the request.
 */
export function getBaseUrl(): string {
  const environmentPassing = env.api().baseUrl;
  const apiVersion = env.config().apiVersion;
  return `${environmentPassing}/api/${apiVersion}/storage`;
}

class StorageApi {
  /**
   * Upload a new file to storage
   * POST /api/v1/storage
   */
  async uploadFile(file: File): Promise<UploadFileResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Uploading file...');
        
        const environmentTimeout = env.config().timeout;
        const headers = getHeaders();

        // Create FormData for multipart/form-data
        const formData = new FormData();
        formData.append('file', file);

        const apiURL = getBaseUrl();
        const response = await axios.post(apiURL, formData, {
          timeout: parseInt(environmentTimeout),
          headers: {
            ...headers,
            'Content-Type': 'multipart/form-data',
          },
        });

        // Check if response status is success
        if (
          response.status === HttpStatusCode.Ok ||
          response.status === HttpStatusCode.Accepted ||
          response.status === HttpStatusCode.Created
        ) {
          resolve(response.data);
        } else {
          // Handle unexpected success status codes
          reject({
            error: 'Unexpected response status',
            status: response.status,
            data: response.data,
          });
        }
      } catch (error) {
        // Handle axios errors and other failures
        const axiosError = error as any;
        if (axiosError.response) {
          // Server responded with error status
          const status = axiosError.response.status;
          const errorData = axiosError.response.data || axiosError.message;

          // Handle specific error status codes
          if (status === HttpStatusCode.BadRequest) {
            // 400 Bad Request - return error with status
            reject({
              error: errorData,
              status: status,
              message: 'Bad Request - Invalid file or data provided',
            });
          } else if (status === HttpStatusCode.Unauthorized) {
            // 401 Unauthorized
            reject({
              error: errorData,
              status: status,
              message: 'Unauthorized - Please check your credentials',
            });
          } else if (status === HttpStatusCode.Forbidden) {
            // 403 Forbidden
            reject({
              error: errorData,
              status: status,
              message: 'Forbidden - You do not have permission to upload files',
            });
          } else if (status === HttpStatusCode.PayloadTooLarge) {
            // 413 Payload Too Large
            reject({
              error: errorData,
              status: status,
              message: 'File too large - Please reduce file size',
            });
          } else if (status === HttpStatusCode.UnsupportedMediaType) {
            // 415 Unsupported Media Type
            reject({
              error: errorData,
              status: status,
              message: 'Unsupported file type - Please use a supported format',
            });
          } else {
            // Other server errors
            reject({
              error: errorData,
              status: status,
            });
          }
        } else if (axiosError.request) {
          // Request was made but no response received
          reject({
            error: 'No response received from server',
            status: 0,
            message: 'Network error - Unable to connect to server',
          });
        } else {
          // Something else happened
          reject({
            error: axiosError.message || 'Unknown error occurred',
            status: 0,
            message: 'Unexpected error occurred during file upload',
          });
        }
      }
    });
  }

  /**
   * Upload a new version of an existing file
   * POST /api/v1/storage/{objectName}/versions
   */
  async uploadFileVersion(objectName: string, file: File): Promise<UploadFileResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Uploading file version...');
        
        const environmentTimeout = env.config().timeout;
        const headers = getHeaders();

        // Create FormData for multipart/form-data
        const formData = new FormData();
        formData.append('file', file);

        const apiURL = `${getBaseUrl()}/${objectName}/versions`;
        const response = await axios.post(apiURL, formData, {
          timeout: parseInt(environmentTimeout),
          headers: {
            ...headers,
            'Content-Type': 'multipart/form-data',
          },
        });

        // Check if response status is success
        if (
          response.status === HttpStatusCode.Ok ||
          response.status === HttpStatusCode.Accepted ||
          response.status === HttpStatusCode.Created
        ) {
          resolve(response.data);
        } else {
          // Handle unexpected success status codes
          reject({
            error: 'Unexpected response status',
            status: response.status,
            data: response.data,
          });
        }
      } catch (error) {
        // Handle axios errors and other failures
        const axiosError = error as any;
        if (axiosError.response) {
          // Server responded with error status
          const status = axiosError.response.status;
          const errorData = axiosError.response.data || axiosError.message;

          // Handle specific error status codes
          if (status === HttpStatusCode.BadRequest) {
            // 400 Bad Request - return error with status
            reject({
              error: errorData,
              status: status,
              message: 'Bad Request - Invalid file or object name provided',
            });
          } else if (status === HttpStatusCode.Unauthorized) {
            // 401 Unauthorized
            reject({
              error: errorData,
              status: status,
              message: 'Unauthorized - Please check your credentials',
            });
          } else if (status === HttpStatusCode.Forbidden) {
            // 403 Forbidden
            reject({
              error: errorData,
              status: status,
              message: 'Forbidden - You do not have permission to upload file versions',
            });
          } else if (status === HttpStatusCode.NotFound) {
            // 404 Not Found
            reject({
              error: errorData,
              status: status,
              message: 'Not Found - The specified file does not exist',
            });
          } else if (status === HttpStatusCode.PayloadTooLarge) {
            // 413 Payload Too Large
            reject({
              error: errorData,
              status: status,
              message: 'File too large - Please reduce file size',
            });
          } else if (status === HttpStatusCode.UnsupportedMediaType) {
            // 415 Unsupported Media Type
            reject({
              error: errorData,
              status: status,
              message: 'Unsupported file type - Please use a supported format',
            });
          } else {
            // Other server errors
            reject({
              error: errorData,
              status: status,
            });
          }
        } else if (axiosError.request) {
          // Request was made but no response received
          reject({
            error: 'No response received from server',
            status: 0,
            message: 'Network error - Unable to connect to server',
          });
        } else {
          // Something else happened
          reject({
            error: axiosError.message || 'Unknown error occurred',
            status: 0,
            message: 'Unexpected error occurred during file version upload',
          });
        }
      }
    });
  }

  /**
   * Download the latest version of a file
   * GET /api/v1/storage/{objectName}
   */
  async downloadFile(objectName: string): Promise<string> {
    return new Promise(async (resolve, reject) => {
      try {
        debugger;
        console.log('🔄 Downloading file...');
        
        const environmentTimeout = env.config().timeout;
        const headers = getHeaders();

        const apiURL = `${getBaseUrl()}/${objectName}`;
        const response = await axios.get(apiURL, {
          timeout: parseInt(environmentTimeout), 
          headers,
          responseType: 'blob', // Important: Set responseType to 'blob' for file downloads
        });

        // Check if response status is success
        if (
          response.status === HttpStatusCode.Ok ||
          response.status === HttpStatusCode.Accepted ||
          response.status === HttpStatusCode.Created
        ) {
          // Convert blob to base64 string
          const base64String = await new Promise<string>((resolveBlob) => {
            const reader = new FileReader();
            reader.onload = () => {
              const result = reader.result as string;
              // Remove data URL prefix to get just the base64 string
              const base64 = result.split(',')[1];
              resolveBlob(base64);
            };
            reader.readAsDataURL(response.data);
          });

          resolve(base64String);
        } else {
          // Handle unexpected success status codes
          reject({
            error: 'Unexpected response status',
            status: response.status,
            data: response.data,
          });
        }
      } catch (error) {
        // Handle axios errors and other failures
        const axiosError = error as any;
        if (axiosError.response) {
          // Server responded with error status
          const status = axiosError.response.status;
          const errorData = axiosError.response.data || axiosError.message;

          // Handle specific error status codes
          if (status === HttpStatusCode.BadRequest) {
            // 400 Bad Request - return error with status
            reject({
              error: errorData,
              status: status,
              message: 'Bad Request - Invalid object name provided',
            });
          } else if (status === HttpStatusCode.Unauthorized) {
            // 401 Unauthorized
            reject({
              error: errorData,
              status: status,
              message: 'Unauthorized - Please check your credentials',
            });
          } else if (status === HttpStatusCode.Forbidden) {
            // 403 Forbidden
            reject({
              error: errorData,
              status: status,
              message: 'Forbidden - You do not have permission to download this file',
            });
          } else if (status === HttpStatusCode.NotFound) {
            // 404 Not Found
            reject({
              error: errorData,
              status: status,
              message: 'Not Found - The specified file does not exist',
            });
          } else {
            // Other server errors
            reject({
              error: errorData,
              status: status,
            });
          }
        } else if (axiosError.request) {
          // Request was made but no response received
          reject({
            error: 'No response received from server',
            status: 0,
            message: 'Network error - Unable to connect to server',
          });
        } else {
          // Something else happened
          reject({
            error: axiosError.message || 'Unknown error occurred',
            status: 0,
            message: 'Unexpected error occurred during file download',
          });
        }
      }
    });
  }

  /**
   * Delete a file
   * DELETE /api/v1/storage/{objectName}
   */
  async deleteFile(objectName: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting file...');
        
        const environmentTimeout = env.config().timeout;
        const headers = getHeaders();

        const apiURL = `${getBaseUrl()}/${objectName}`;
        const response = await axios.delete(apiURL, {
          timeout: parseInt(environmentTimeout),
          headers,
        });

        // Check if response status is success
        if (
          response.status === HttpStatusCode.Ok ||
          response.status === HttpStatusCode.Accepted ||
          response.status === HttpStatusCode.NoContent ||
          response.status === HttpStatusCode.Created
        ) {
          resolve();
        } else {
          // Handle unexpected success status codes
          reject({
            error: 'Unexpected response status',
            status: response.status,
            data: response.data,
          });
        }
      } catch (error) {
        // Handle axios errors and other failures
        const axiosError = error as any;
        if (axiosError.response) {
          // Server responded with error status
          const status = axiosError.response.status;
          const errorData = axiosError.response.data || axiosError.message;

          // Handle specific error status codes
          if (status === HttpStatusCode.BadRequest) {
            // 400 Bad Request - return error with status
            reject({
              error: errorData,
              status: status,
              message: 'Bad Request - Invalid object name provided',
            });
          } else if (status === HttpStatusCode.Unauthorized) {
            // 401 Unauthorized
            reject({
              error: errorData,
              status: status,
              message: 'Unauthorized - Please check your credentials',
            });
          } else if (status === HttpStatusCode.Forbidden) {
            // 403 Forbidden
            reject({
              error: errorData,
              status: status,
              message: 'Forbidden - You do not have permission to delete this file',
            });
          } else if (status === HttpStatusCode.NotFound) {
            // 404 Not Found
            reject({
              error: errorData,
              status: status,
              message: 'Not Found - The specified file does not exist',
            });
          } else {
            // Other server errors
            reject({
              error: errorData,
              status: status,
            });
          }
        } else if (axiosError.request) {
          // Request was made but no response received
          reject({
            error: 'No response received from server',
            status: 0,
            message: 'Network error - Unable to connect to server',
          });
        } else {
          // Something else happened
          reject({
            error: axiosError.message || 'Unknown error occurred',
            status: 0,
            message: 'Unexpected error occurred during file deletion',
          });
        }
      }
    });
  }
}

export const storageApi = new StorageApi();
