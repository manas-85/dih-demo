import axios from 'axios';
import { useAuthStore } from 'src/lib/stores/auth-store';
import { env } from 'src/lib/utils/environment';
import { createAPIString } from '@/lib/utils/api-url-create';
import { throwAxiosError } from 'src/lib/utils/axios-error-handler';
import { UploadFileResponse } from 'src/types/storage';
import { getHeaders } from 'src/lib/utils/api-url-create';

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

        resolve(response.data);
      } catch (error) {
        console.error('[Storage Api - uploadFile]: ', error);
        reject(throwAxiosError(error, 'Storage Api - uploadFile'));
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

        resolve(response.data);
      } catch (error) {
        console.error('[Storage Api - uploadFileVersion]: ', error);
        reject(throwAxiosError(error, 'Storage Api - uploadFileVersion'));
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
        const environmentTimeout = env.config().timeout;
        const headers = getHeaders();

        const apiURL = `${getBaseUrl()}/${objectName}`;
        const response = await axios.get(apiURL, {
          timeout: parseInt(environmentTimeout),
          headers,
          responseType: 'blob', // Important: Set responseType to 'blob' for file downloads
        });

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
      } catch (error) {
        console.error('[Storage Api - downloadFile]: ', error);
        reject(throwAxiosError(error, 'Storage Api - downloadFile'));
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
        const environmentTimeout = env.config().timeout;
        const headers = getHeaders();

        const apiURL = `${getBaseUrl()}/${objectName}`;
        await axios.delete(apiURL, {
          timeout: parseInt(environmentTimeout),
          headers,
        });

        resolve();
      } catch (error) {
        console.error('[Storage Api - deleteFile]: ', error);
        reject(throwAxiosError(error, 'Storage Api - deleteFile'));
      }
    });
  }
}

export const storageApi = new StorageApi();
