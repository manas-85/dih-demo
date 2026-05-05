import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import { AuditHistoryParams, AuditHistoryResponse } from '@/types/audit-logs';

const BASE = '/api/v1/audit';

class AuditApi {
  async GetAuditHistory(params: AuditHistoryParams = {}): Promise<AuditHistoryResponse> {
    const queryParams: Record<string, string> = {};
    if (params.tabId) queryParams.tabId = params.tabId.toString();
    if (params.pageNumber) queryParams.pageNumber = params.pageNumber.toString();
    if (params.pageSize) queryParams.pageSize = params.pageSize.toString();
    if (params.startDate) queryParams.startDate = params.startDate;
    if (params.endDate) queryParams.endDate = params.endDate;

    return handleApiCall<AuditHistoryResponse>(() =>
      apiClient.get(`${BASE}/history`, { params: queryParams })
    );
  }
}

export const auditApi = new AuditApi();
