import {createAPIString, createMultiOptionAPIString, createMultiOptionAPIStringNoMethodName} from '@/lib/utils/api-url-create';
import {throwAxiosError} from '@/lib/utils/axios-error-handler';
import {env} from '@/lib/utils/environment';
import axios, { HttpStatusCode } from 'axios';
import {useAuthStore} from 'src/lib/stores/auth-store';
import { AuditHistoryParams, AuditHistoryResponse } from '@/types/audit-logs';

class AuditApi {
  async GetAuditHistory(params: AuditHistoryParams = {}) {
    return new Promise<AuditHistoryResponse>(async (resolve, reject) => {
      try {
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        // Get authentication data from auth store
        const authStore = useAuthStore.getState();
        const { token, user } = authStore;

        // Get tenant ID from user object in auth store
        const tenantId = user?.tenantId || null;
        
        // Build query parameters
        const queryParams = new URLSearchParams();
        if (params.tabId) queryParams.append('tabId', params.tabId.toString());
        if (params.pageNumber) queryParams.append('pageNumber', params.pageNumber.toString());
        if (params.pageSize) queryParams.append('pageSize', params.pageSize.toString());
        if (params.startDate) queryParams.append('startDate', params.startDate);
        if (params.endDate) queryParams.append('endDate', params.endDate);

        const queryString = queryParams.toString();
        const apiURL = createAPIString(environmentPassing, 'audit', 'history', true, apiVersion) + 
                      (queryString ? `?${queryString}` : '');

        const response = await axios.get(apiURL, {
          timeout: parseInt(environmentTimeout),
          withCredentials: true,
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            'X-Tenant-Id': tenantId,
          },
        });

        resolve(response.data as AuditHistoryResponse);
      } catch (error) {
        console.error('[Audit Api - GetAuditHistory]: ', error);
        reject(throwAxiosError(error, 'Audit Api - GetAuditHistory'));
      }
    });
  }

}

export const auditApi = new AuditApi();
 