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
    const formData = new FormData();
    formData.append('file', file);

    return handleApiCall<UploadFileResponse>(() =>
      axios.post(getBaseUrl(), formData, {
        headers: getHeaders('multipart/form-data'),
      })
    );
  }

  /**
   * Upload a new version of an existing file
   * POST /api/v1/storage/{objectName}/versions
   * @param {string} objectName
   * @param {File} file
   * @returns {Promise<UploadFileResponse>}
   */
  async uploadFileVersion(objectName: string, file: File): Promise<UploadFileResponse> {
    const environmentTimeout = env.config().timeout;

    const formData = new FormData();
    formData.append('file', file);

    const apiURL = `${getBaseUrl()}/${objectName}/versions`;

    return handleApiCall<UploadFileResponse>(() =>
      axios.post(apiURL, formData, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders('multipart/form-data'),
      })
    );
  }

  /**
   * Download the latest version of a file
   * GET /api/v1/storage/{objectName}
   * @param {string} objectName
   * @param {string} token - Optional token to use instead of getting from auth store
   * @returns {Promise<string>}
   */
  async downloadFile(objectName: string, token?: string): Promise<string> {
    const apiURL = `${getBaseUrl()}/${objectName}`;

    const response = await handleApiCall<Blob>(() =>
      axios.get(apiURL, {
        headers: getHeaders('multipart/form-data', true, true, token),
        responseType: 'blob',
      })
    );

    // Convert blob to data URL for direct use in img src
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve(reader.result as string);
      };
      reader.onerror = () => {
        reject(new Error('Failed to read downloaded file'));
      };
      reader.readAsDataURL(response);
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
    return mediaFilePath;
  }

  /**
   * Delete a file
   * DELETE /api/v1/storage/{objectName}
   * @param {string} objectName
   * @returns {Promise<void>}
   */
  async deleteFile(objectName: string): Promise<void> {
    const environmentTimeout = env.config().timeout;
    const apiURL = `${getBaseUrl()}/${objectName}`;

    await handleApiCall<void>(() =>
      axios.delete(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );
  }
}

export const storageApi = new StorageApi();
