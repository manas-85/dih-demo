import { createAPIString, createMultiOptionAPIStringNoMethodName, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import {
  TicketType,
  AssigneeOption,
  LocationOption,
  PriorityOption,
  WorkflowOption,
  TicketTypeConfiguration,
  CreateTicketDto,
  CreateTicketResponse,
  FieldResponse,
} from '../../create-ticket/types/ticket-creation.types';

/**
 * Service class for handling ticket edit API calls
 */
export class TicketEditService {
  /**
   * Fetches a single ticket by ID with all its field data
   */
  public static async fetchTicket(ticketId: string, signal?: AbortSignal): Promise<any> {
    return new Promise(async (resolve, reject) => {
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

        resolve(ticketData);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Updates an existing ticket (legacy PUT - kept for backward compatibility)
   */
  public static async updateTicket(ticketId: string, ticketData: CreateTicketDto): Promise<CreateTicketResponse> {
    return new Promise(async (resolve, reject) => {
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

        resolve(result);
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Partially updates a ticket using PATCH with only changed fields
   */
  public static async updateTicketPartial(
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
    return new Promise(async (resolve, reject) => {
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
        resolve({
          ticketId: resp?.ticketId || ticketId,
          ticketDisplayId: resp?.ticketDisplayId,
          updatedAt: resp?.updatedAt,
        });
      } catch (error) {
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Reuses all the same methods from TicketCreationService
   * We can import and delegate to avoid duplication
   */

  /**
   * Fetches all available ticket types
   */
  public static async fetchTicketTypes(signal?: AbortSignal): Promise<TicketType[]> {
    const { TicketCreationService } = await import('../../create-ticket/services/ticket-creation.service');
    return TicketCreationService.fetchTicketTypes(signal);
  }

  /**
   * Fetches ticket type configuration including workflows and fields
   */
  public static async fetchTicketTypeConfiguration(ticketTypeId: string): Promise<TicketTypeConfiguration> {
    const { TicketCreationService } = await import('../../create-ticket/services/ticket-creation.service');
    return TicketCreationService.fetchTicketTypeConfiguration(ticketTypeId);
  }

  /**
   * Fetches available priorities
   */
  public static async fetchPriorities(): Promise<{ id: string | number; name: string }[]> {
    const { TicketCreationService } = await import('../../create-ticket/services/ticket-creation.service');
    return TicketCreationService.fetchPriorities();
  }

  /**
   * Fetches available assignees with search functionality
   */
  public static async fetchAssignees(search: string = '', skip: number = 0, take: number = 10): Promise<AssigneeOption[]> {
    const { TicketCreationService } = await import('../../create-ticket/services/ticket-creation.service');
    return TicketCreationService.fetchAssignees(search, skip, take);
  }

  /**
   * Fetches available locations with search functionality
   */
  public static async fetchLocations(search: string = '', skip: number = 0, take: number = 10): Promise<{ id: string; name: string }[]> {
    const { TicketCreationService } = await import('../../create-ticket/services/ticket-creation.service');
    return TicketCreationService.fetchLocations(search, skip, take);
  }

  /**
   * Uploads files for ticket attachments
   */
  public static async uploadFiles(files: File[], onProgress?: (percent: number) => void): Promise<string[]> {
    const { TicketCreationService } = await import('../../create-ticket/services/ticket-creation.service');
    return TicketCreationService.uploadFiles(files, onProgress);
  }
}
