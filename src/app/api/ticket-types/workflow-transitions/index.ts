import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import {
  WorkflowTransitionsResponse,
  CreateWorkflowTransitionsRequest,
  CreateWorkflowTransitionsResponse,
  UpdateWorkflowTransitionsRequest,
  BulkUpdateTransitionsRequest,
  BulkUpdateTransitionsResponse,
} from '@/types/ticket-types';

const BASE = '/api/v1/tickets';

class WorkflowTransitionsApi {
  async getWorkflowTransitions(ticketTypeId: string): Promise<WorkflowTransitionsResponse> {
    return handleApiCall<WorkflowTransitionsResponse>(() =>
      apiClient.get(`${BASE}/types/${ticketTypeId}/transitions`)
    );
  }

  async createWorkflowTransitions(ticketTypeId: string, request: CreateWorkflowTransitionsRequest): Promise<CreateWorkflowTransitionsResponse> {
    return handleApiCall<CreateWorkflowTransitionsResponse>(() =>
      apiClient.post(`${BASE}/types/${ticketTypeId}/transitions`, request)
    );
  }

  async updateWorkflowTransitions(ticketTypeId: string, fromStatusId: string, request: UpdateWorkflowTransitionsRequest): Promise<void> {
    await handleApiCall<void>(() =>
      apiClient.put(`${BASE}/types/${ticketTypeId}/transitions/${fromStatusId}`, request)
    );
  }

  async deleteWorkflowTransition(ticketTypeId: string, fromStatusId: string, toStatusId: string): Promise<void> {
    await handleApiCall<void>(() =>
      apiClient.delete(`${BASE}/types/${ticketTypeId}/transitions/${fromStatusId}/to/${toStatusId}`)
    );
  }

  async bulkUpdateWorkflowTransitions(ticketTypeId: string, request: BulkUpdateTransitionsRequest): Promise<BulkUpdateTransitionsResponse> {
    return handleApiCall<BulkUpdateTransitionsResponse>(() =>
      apiClient.patch(`${BASE}/types/${ticketTypeId}/transitions/bulk`, request)
    );
  }
}

export const workflowTransitionsApi = new WorkflowTransitionsApi();
