import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import { UploadFileResponse } from 'src/types/storage';

const BASE = '/api/v1/storage';

class StorageApi {
  async uploadFile(file: File): Promise<UploadFileResponse> {
    const formData = new FormData();
    formData.append('file', file);

    return handleApiCall<UploadFileResponse>(() =>
      apiClient.post(BASE, formData)
    );
  }

  async uploadFileVersion(objectName: string, file: File): Promise<UploadFileResponse> {
    const formData = new FormData();
    formData.append('file', file);

    return handleApiCall<UploadFileResponse>(() =>
      apiClient.post(`${BASE}/${objectName}/versions`, formData)
    );
  }

  /** Returns a data URL — bypasses handleApiCall to preserve the binary response. */
  async downloadFile(objectName: string, token?: string): Promise<string> {
    const response = await apiClient.get(`${BASE}/${objectName}`, {
      responseType: 'blob',
      ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
    });

    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Failed to read downloaded file'));
      reader.readAsDataURL(response.data);
    });
  }

  async downloadFileViaURL(objectName: string): Promise<string> {
    const filename = objectName.substring(objectName.lastIndexOf('/') + 1);
    return this.downloadFile(filename);
  }

  async deleteFile(objectName: string): Promise<void> {
    await handleApiCall<void>(() =>
      apiClient.delete(`${BASE}/${objectName}`)
    );
  }
}

export const storageApi = new StorageApi();
