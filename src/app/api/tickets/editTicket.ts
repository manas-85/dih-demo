import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import { CreateTicketDto, CreateTicketResponse } from '@/types/tickets';
import {
  fetchTicketTypes,
  fetchTicketTypeConfiguration,
  fetchPriorities,
  fetchAssignees,
  fetchLocations,
  uploadFiles,
  downloadTicketAttachment,
} from './createTicket';

const BASE = '/api/v1/tickets';

export async function fetchTicket(ticketId: string, signal?: AbortSignal): Promise<any> {
  const data = await handleApiCall<any>(() =>
    apiClient.get(`${BASE}/${ticketId}`, { signal })
  );

  return data?.data || data;
}

export async function updateTicket(ticketId: string, ticketData: CreateTicketDto): Promise<CreateTicketResponse> {
  const data = await handleApiCall<any>(() =>
    apiClient.put(`${BASE}/${ticketId}`, ticketData)
  );

  return {
    ticketId: data?.ticketId ?? data?.id ?? ticketId,
    ticketNumber: data?.ticketNumber ?? data?.number ?? '',
    message: data?.message ?? 'Ticket updated successfully',
  };
}

export async function updateTicketPartial(
  ticketId: string,
  payload: {
    ticketId: string;
    allowTicketLinking?: boolean;
    fieldResponses: Array<{
      fieldTemplateId: string;
      fieldName?: string;
      displayName?: string;
      defaultFieldId?: string;
      value?: string | null;
      dropdownSelections?: Array<{ value: string; isDeleted?: boolean }>;
      mediaFiles?: Array<{
        id?: string | null;
        fileName?: string;
        fileUrl?: string;
        mediaType?: string;
        fileSize?: number;
        fileData?: string;
        isDeleted?: boolean;
      }>;
    }>;
  }
): Promise<{ ticketId: string; ticketDisplayId?: string; updatedAt?: string }> {
  const data = await handleApiCall<any>(() =>
    apiClient.patch(`${BASE}/${ticketId}`, payload)
  );

  const resp = data?.data || data;
  return {
    ticketId: resp?.ticketId || ticketId,
    ticketDisplayId: resp?.ticketDisplayId,
    updatedAt: resp?.updatedAt,
  };
}

// Re-export shared functions from createTicket
export { fetchTicketTypes, fetchTicketTypeConfiguration, fetchPriorities, fetchAssignees, fetchLocations, uploadFiles, downloadTicketAttachment };
