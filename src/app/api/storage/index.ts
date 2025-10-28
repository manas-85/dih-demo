import axios from 'axios';
import { env } from 'src/lib/utils/environment';
import { UploadFileResponse } from 'src/types/storage';
import { getHeaders } from 'src/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';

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
   * @param {File} file
   * @returns {Promise<UploadFileResponse>}
   */
  async uploadFile(file: File): Promise<UploadFileResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Uploading file...');

        const environmentTimeout = env.config().timeout;

        // Create FormData for multipart/form-data
        const formData = new FormData();
        formData.append('file', file);

        const data = await handleApiCall<UploadFileResponse>(() =>
          axios.post(getBaseUrl(), formData, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders('multipart/form-data'),
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Upload a new version of an existing file
   * POST /api/v1/storage/{objectName}/versions
   * @param {string} objectName
   * @param {File} file
   * @returns {Promise<UploadFileResponse>}
   */
  async uploadFileVersion(objectName: string, file: File): Promise<UploadFileResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Uploading file version...');

        const environmentTimeout = env.config().timeout;

        // Create FormData for multipart/form-data
        const formData = new FormData();
        formData.append('file', file);

        const apiURL = `${getBaseUrl()}/${objectName}/versions`;

        const data = await handleApiCall<UploadFileResponse>(() =>
          axios.post(apiURL, formData, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders('multipart/form-data'),
          })
        );

        resolve(data);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Download the latest version of a file
   * GET /api/v1/storage/{objectName}
   * @param {string} objectName
   * @param {string} token - Optional token to use instead of getting from auth store
   * @returns {Promise<string>}
   */
  async downloadFile(objectName: string, token?: string): Promise<string> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Downloading file...');

        const environmentTimeout = env.config().timeout;

        const apiURL = `${getBaseUrl()}/${objectName}`;

        const response = await handleApiCall<any>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders('multipart/form-data', true, true, token),
            responseType: 'blob', // Important: Set responseType to 'blob' for file downloads
          })
        );

        // Convert blob to data URL for direct use in img src
        const dataUrl = await new Promise<string>(resolveBlob => {
          const reader = new FileReader();
          reader.onload = () => {
            const result = reader.result as string;
            resolveBlob(result);
          };
          reader.readAsDataURL(response);
        });
        resolve(dataUrl);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   *
   * @param objectName
   * @param token
   */
  async downloadFileViaURL(objectName: string, token?: string): Promise<string> {
    const filename = objectName.substring(objectName.lastIndexOf('/') + 1);
    const mediaFilePath = this.downloadFile(filename);
    debugger;
    return mediaFilePath;
  }

  /**
   * Delete a file
   * DELETE /api/v1/storage/{objectName}
   * @param {string} objectName
   * @returns {Promise<void>}
   */
  async deleteFile(objectName: string): Promise<void> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Deleting file...');

        const environmentTimeout = env.config().timeout;

        const apiURL = `${getBaseUrl()}/${objectName}`;

        await handleApiCall<void>(() =>
          axios.delete(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: getHeaders(),
          })
        );

        resolve();
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }
}

export const storageApi = new StorageApi();
