import { createAPIString, createMultiOptionAPIStringNoMethodName, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import { TicketType, AssigneeOption, WorkflowOption, TicketTypeConfiguration, CreateTicketDto, CreateTicketResponse, PriorityOption } from '@/types/tickets';
import { UploadFileResponse } from '@/types/storage';
import { storageApi } from '@/app/api/storage';

/**
 * Module: Ticket Creation API Service
 *
 * Provides API endpoints and utility functions for creating tickets,
 * fetching configuration metadata (types, priorities, assignees, locations),
 * and handling file attachments via the storage service.
 */

// ── Metadata Fetching (Types, Configs, Priorities) ──────────────────

/**
 * Fetches all available ticket types.
 * @endpoint GET /tickets/types
 * @param signal - AbortSignal to cancel the request
 * @returns Array of normalized ticket types
 */
export async function fetchTicketTypes(signal?: AbortSignal): Promise<TicketType[]> {
  try {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'tickets/types', apiVersion, 'GET');

    const data = await handleApiCall<any>(() =>
      axios.get(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
        signal: signal,
      })
    );

    // API responses may wrap data in various property names depending on pagination/standardization
    const items = Array.isArray(data)
      ? data
      : Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.items)
          ? data.items
          : Array.isArray(data?.result)
            ? data.result
            : [];

    const ticketTypes = items
      .map((item: any) => ({
        // Handle inconsistent ID field names from different backend versions
        id: item?.id ?? item?.ticketTypeId ?? item?.ulid ?? item?.guid ?? '',
        name: item?.name ?? item?.typeName ?? item?.displayName ?? '',
      }))
      .filter((ticket: TicketType) => ticket.id && ticket.name);

    return ticketTypes;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Fetches ticket type configuration including workflows and fields.
 *
 * @endpoint GET /tickets/types/{ticketTypeId}/configuration
 * @param ticketTypeId - The ID of the ticket type to fetch configuration for
 * @param ticketId - Optional existing ticket ID to fetch context-specific configuration
 */
export async function fetchTicketTypeConfiguration(ticketTypeId: string, ticketId?: string): Promise<TicketTypeConfiguration> {
  try {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/configuration`, false, apiVersion);

    const data = await handleApiCall<any>(() =>
      axios.get(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
        params: { ticketId },
      })
    );

    debugger;
    const config = (data?.data || data) as TicketTypeConfiguration;

    // Normalize workflows - ensure we only show active/published options to the user
    const workflows = (config?.availableWorkflows || config?.AvailableWorkflows || []) as any[];
    const normalizedWorkflows = workflows
      .filter(w => w && (w.isPublished === true || typeof w.isPublished === 'undefined'))
      .map(w => ({
        id: w.id || w.workflowId || '',
        name: w.formName || w.name || w.displayName || w.FormName || '',
        formName: w.formName,
        displayName: w.displayName,
        isPublished: w.isPublished,
      }))
      .filter((workflow: WorkflowOption) => workflow.name);

    const result = {
      ...config,
      availableWorkflows: normalizedWorkflows,
    };

    return result;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Fetches available ticket priorities.
 *
 * Includes a fallback to static defaults if the API is unavailable or returns no results,
 * ensuring the UI always has selectable priority options.
 *
 * @endpoint GET /tickets/priorities
 */
export async function fetchPriorities(): Promise<PriorityOption[]> {
  try {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'tickets/priorities', apiVersion, 'GET');

    const data = await handleApiCall<any>(() =>
      axios.get(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );

    const items = Array.isArray(data)
      ? data
      : Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.items)
          ? data.items
          : Array.isArray(data?.result)
            ? data.result
            : [];

    const mapped = items
      .map((p: any) => ({
        // Map various ID fields to a consistent numeric or string ID
        id: (p?.priorityId ?? p?.id ?? p?.sortOrder) as string | number,
        priorityId: p?.priorityId ?? p?.id ?? p?.sortOrder,
        name: (p?.name ?? p?.priorityName ?? (typeof p === 'string' ? p : '')).toLowerCase() as string,
        displayName: p?.displayName ?? p?.name ?? p?.priorityName ?? '',
        colorCode: p?.colorCode,
        description: p?.description,
        sortOrder: p?.sortOrder ?? p?.priorityId ?? p?.id,
      }))
      .filter((x: any) => x.name);

    // Hardcoded fallback priorities ensure the application remains functional if the metadata service is down
    const result =
      mapped.length > 0
        ? mapped
        : [
            { id: 1, priorityId: 1, name: 'low', displayName: 'Low', colorCode: '#28a745', sortOrder: 1 },
            { id: 2, priorityId: 2, name: 'medium', displayName: 'Medium', colorCode: '#ffc107', sortOrder: 2 },
            { id: 3, priorityId: 3, name: 'high', displayName: 'High', colorCode: '#fd7e14', sortOrder: 4 },
            { id: 4, priorityId: 4, name: 'critical', displayName: 'Critical', colorCode: '#dc3545', sortOrder: 5 },
          ];
    return result;
  } catch (error) {
    // Return defaults on error as well to prevent UI breakage
    return [
      { id: 1, priorityId: 1, name: 'low', displayName: 'Low', colorCode: '#28a745', sortOrder: 1 },
      { id: 2, priorityId: 2, name: 'medium', displayName: 'Medium', colorCode: '#ffc107', sortOrder: 2 },
      { id: 3, priorityId: 3, name: 'high', displayName: 'High', colorCode: '#fd7e14', sortOrder: 3 },
      { id: 4, priorityId: 4, name: 'critical', displayName: 'Critical', colorCode: '#dc3545', sortOrder: 4 },
    ];
  }
}

// ── User & Entity Selection (Assignees, Locations) ─────────────────

/**
 * Fetches available assignees with search and pagination.
 *
 * @endpoint GET /tickets/assignees
 * @param search - Search term for filtering assignees by name or email
 * @param skip - Number of items to skip for pagination
 */
export async function fetchAssignees(search: string = '', skip: number = 0): Promise<AssigneeOption[]> {
  try {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'tickets/assignees', apiVersion, 'GET');

    const data = await handleApiCall<any>(() =>
      axios.get(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
        params: {
          search: search || undefined,
          skip,
          // Removed 'take' parameter - let API handle pagination
        },
      })
    );

    const items = Array.isArray(data)
      ? data
      : Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.items)
          ? data.items
          : Array.isArray(data?.result)
            ? data.result
            : [];

    const assignees = items
      .map((assignee: any) => ({
        id: assignee?.id ?? assignee?.userId ?? assignee?.assigneeId ?? '',
        name: assignee?.name ?? assignee?.fullName ?? assignee?.displayName ?? '',
        email: assignee?.email ?? assignee?.emailAddress ?? '',
      }))
      .filter((assignee: AssigneeOption) => assignee.id && assignee.name);

    return assignees;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Fetches available locations with search and pagination.
 *
 * @endpoint GET /tickets/locations
 * @param search - Search term for filtering locations
 * @param skip - Pagination skip count
 */
export async function fetchLocations(search: string = '', skip: number = 0): Promise<{ id: string; name: string }[]> {
  try {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'tickets/locations', apiVersion, 'GET');

    const data = await handleApiCall<any>(() =>
      axios.get(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
        params: {
          search: search || undefined,
          skip,
          // Removed 'take' parameter - let API handle pagination
        },
      })
    );

    const items = Array.isArray(data)
      ? data
      : Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.items)
          ? data.items
          : Array.isArray(data?.result)
            ? data.result
            : [];

    const locations = items
      .map((l: any) => ({
        // Normalize location IDs and names from various potential field names (id, locationId, ulid, guid, code)
        id: String(l?.id ?? l?.locationId ?? l?.ulid ?? l?.guid ?? l?.code ?? ''),
        name: String(l?.name ?? l?.displayName ?? l?.code ?? l?.locationId ?? ''),
      }))
      .filter((x: any) => x.id && x.name);

    return locations;
  } catch (error) {
    throw handleApiError(error);
  }
}

// ── Ticket Operations (Create, Filters) ─────────────────────────────

/**
 * Creates a new ticket in the system.
 *
 * @endpoint POST /tickets
 * @param ticketData - The payload containing ticket details (DTO)
 * @returns Success response with ticket ID and number
 */
export async function createTicket(ticketData: CreateTicketDto): Promise<CreateTicketResponse> {
  try {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'tickets', apiVersion, 'POST');

    const data = await handleApiCall<any>(() =>
      axios.post(apiURL, ticketData, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );

    const result = {
      ticketId: data?.ticketId ?? data?.id ?? '',
      ticketNumber: data?.ticketNumber ?? data?.number ?? '',
      message: data?.message ?? 'Ticket created successfully',
    };

    return result;
  } catch (error) {
    throw error;
  }
}

/**
 * Fetches configuration for grid filters, used on the main ticket listing page.
 * @endpoint GET /tickets/grid-filter-options
 */
export async function fetchGridFilterOptions(): Promise<any> {
  try {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'tickets/grid-filter-options', apiVersion, 'GET');

    const data = await handleApiCall<any>(() =>
      axios.get(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );

    return data;
  } catch (error) {
    throw handleApiError(error);
  }
}

// ── Attachment Management (Upload, Download) ───────────────────────

/**
 * Uploads multiple files for ticket attachments using the storage service.
 *
 * This function iterates through provided files and uploads them sequentially
 * to ensure reliable progress reporting. It uses the centralized storage API.
 *
 * @param files - Array of File objects to upload
 * @param onProgress - Optional callback for tracking overall upload progress (0-100)
 * @returns Array of upload responses containing file paths and metadata
 */
export async function uploadFiles(files: File[], onProgress?: (percent: number) => void): Promise<UploadFileResponse[]> {
  try {
    if (files.length === 0) {
      return [];
    }

    // Use storage API for uploading files
    // This provides centralized file management and consistent objectPath format
    const uploadResponses: UploadFileResponse[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const response = await storageApi.uploadFile(file);
        uploadResponses.push(response);

        // Update progress: calculate based on completed files
        if (onProgress) {
          const percent = Math.round(((i + 1) / files.length) * 100);
          onProgress(Math.min(100, percent));
        }
      } catch (error) {
        // If individual file upload fails, throw to be handled by caller
        throw error;
      }
    }

    // Ensure final progress is 100%
    if (onProgress) {
      onProgress(100);
    }

    return uploadResponses;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Downloads a ticket attachment and converts it to a browser-readable format.
 *
 * @param objectName - The storage-specific identifier (e.g., objectPath or objectName)
 * @returns Promise<string> - A Data URL (Base64) representing the file content
 */
export async function downloadTicketAttachment(objectName: string): Promise<string> {
  try {
    return await storageApi.downloadFile(objectName);
  } catch (error) {
    throw handleApiError(error);
  }
}
