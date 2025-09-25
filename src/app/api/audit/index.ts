import { createAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import { AuditHistoryParams, AuditHistoryResponse } from '@/types/audit-logs';

class AuditApi {
  async GetAuditHistory(params: AuditHistoryParams = {}) {
    return new Promise<AuditHistoryResponse>(async (resolve, reject) => {
      try {
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        // Build query parameters
        const queryParams = new URLSearchParams();
        if (params.tabId) queryParams.append('tabId', params.tabId.toString());
        if (params.pageNumber) queryParams.append('pageNumber', params.pageNumber.toString());
        if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());
        if (params.startDate) queryParams.append('startDate', params.startDate);
        if (params.endDate) queryParams.append('endDate', params.endDate);

        const queryString = queryParams.toString();
        const apiURL = createAPIString(environmentPassing, 'audit', 'history', true, apiVersion) + (queryString ? `?${queryString}` : '');

        const data = await handleApiCall<AuditHistoryResponse>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            withCredentials: true,
            headers: getHeaders(),
          })
        );

        resolve(data);
      } catch (error) {
        console.error('[Audit Api - GetAuditHistory]: ', error);
        reject(handleApiError(error));
      }
    });
  }
}

export const auditApi = new AuditApi();
