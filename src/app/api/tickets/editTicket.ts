import { createAPIString, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import {
  TicketType,
  AssigneeOption,
  TicketTypeConfiguration,
  CreateTicketDto,
  CreateTicketResponse,
} from '@/types/tickets';
import {
  fetchTicketTypes,
  fetchTicketTypeConfiguration,
  fetchPriorities,
  fetchAssignees,
  fetchLocations,
  uploadFiles,
  downloadTicketAttachment,
} from './createTicket';

/**
 * Fetches a single ticket by ID with all its field data
 */
export async function fetchTicket(ticketId: string, signal?: AbortSignal): Promise<any> {
  try {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createAPIString(environmentPassing, 'tickets', ticketId, false, apiVersion);

    const data = await handleApiCall<any>(() =>
      axios.get(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
        signal: signal,
      })
    );

    // Handle various response shapes
    const ticketData = data?.data || data;

    return ticketData;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Updates an existing ticket (legacy PUT - kept for backward compatibility)
 */
export async function updateTicket(ticketId: string, ticketData: CreateTicketDto): Promise<CreateTicketResponse> {
  try {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createAPIString(environmentPassing, 'tickets', ticketId, false, apiVersion);

    const data = await handleApiCall<any>(() =>
      axios.put(apiURL, ticketData, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );

    const result = {
      ticketId: data?.ticketId ?? data?.id ?? ticketId,
      ticketNumber: data?.ticketNumber ?? data?.number ?? '',
      message: data?.message ?? 'Ticket updated successfully',
    };

    return result;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Partially updates a ticket using PATCH with only changed fields
 */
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
  try {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createAPIString(environmentPassing, 'tickets', ticketId, false, apiVersion);

    const data = await handleApiCall<any>(() =>
      axios.patch(apiURL, payload, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );

    const resp = data?.data || data;
    return {
      ticketId: resp?.ticketId || ticketId,
      ticketDisplayId: resp?.ticketDisplayId,
      updatedAt: resp?.updatedAt,
    };
  } catch (error) {
    throw handleApiError(error);
  }
}

// Re-export shared functions from createTicket
export { fetchTicketTypes, fetchTicketTypeConfiguration, fetchPriorities, fetchAssignees, fetchLocations, uploadFiles, downloadTicketAttachment };

