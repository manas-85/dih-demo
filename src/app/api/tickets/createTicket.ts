import { createAPIString, createMultiOptionAPIStringNoMethodName, getHeaders } from '@/lib/utils/api-url-create';
import { handleApiError, handleApiCall } from '@/lib/utils/axios-error-handler';
import { env } from '@/lib/utils/environment';
import axios from 'axios';
import {
  TicketType,
  AssigneeOption,
  WorkflowOption,
  TicketTypeConfiguration,
  CreateTicketDto,
  CreateTicketResponse,
  PriorityOption,
} from '@/types/tickets';

/**
 * Fetches all available ticket types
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
 * Fetches ticket type configuration including workflows and fields
 */
export async function fetchTicketTypeConfiguration(ticketTypeId: string): Promise<TicketTypeConfiguration> {
  try {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createAPIString(environmentPassing, 'tickets/types', `${ticketTypeId}/configuration`, false, apiVersion);

    const data = await handleApiCall<any>(() =>
      axios.get(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );

    const config = data?.data || data;

    // Normalize workflows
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
 * Fetches available priorities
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
        id: (p?.priorityId ?? p?.id ?? p?.sortOrder) as string | number,
        priorityId: p?.priorityId ?? p?.id ?? p?.sortOrder,
        name: (p?.name ?? p?.priorityName ?? (typeof p === 'string' ? p : '')).toLowerCase() as string,
        displayName: p?.displayName ?? (p?.name ?? p?.priorityName ?? ''),
        colorCode: p?.colorCode,
        description: p?.description,
        sortOrder: p?.sortOrder ?? p?.priorityId ?? p?.id,
      }))
      .filter((x: any) => x.name);

    // Fallback with known priorities and ids
    const result = mapped.length > 0
      ? mapped
      : [
          { id: 1, priorityId: 1, name: 'low', displayName: 'Low', colorCode: '#28a745', sortOrder: 1 },
          { id: 2, priorityId: 2, name: 'medium', displayName: 'Medium', colorCode: '#ffc107', sortOrder: 2 },
          { id: 3, priorityId: 3, name: 'high', displayName: 'High', colorCode: '#fd7e14', sortOrder: 3 },
          { id: 4, priorityId: 4, name: 'critical', displayName: 'Critical', colorCode: '#dc3545', sortOrder: 4 },
        ];
    return result;
  } catch (error) {
    // Fallback priorities with ids
    return [
      { id: 1, priorityId: 1, name: 'low', displayName: 'Low', colorCode: '#28a745', sortOrder: 1 },
      { id: 2, priorityId: 2, name: 'medium', displayName: 'Medium', colorCode: '#ffc107', sortOrder: 2 },
      { id: 3, priorityId: 3, name: 'high', displayName: 'High', colorCode: '#fd7e14', sortOrder: 3 },
      { id: 4, priorityId: 4, name: 'critical', displayName: 'Critical', colorCode: '#dc3545', sortOrder: 4 },
    ];
  }
}

/**
 * Fetches available assignees with search functionality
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
 * Fetches available locations with search functionality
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
        id: String(l?.id ?? l?.locationId ?? l?.ulid ?? l?.guid ?? l?.code ?? ''),
        name: String(l?.name ?? l?.displayName ?? l?.code ?? l?.locationId ?? ''),
      }))
      .filter((x: any) => x.id && x.name);

    return locations;
  } catch (error) {
    throw handleApiError(error);
  }
}

/**
 * Creates a new ticket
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
    throw handleApiError(error);
  }
}

/**
 * Fetches grid filter options (if needed for the main page)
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

/**
 * Uploads files for ticket attachments
 */
export async function uploadFiles(
  files: File[],
  onProgress?: (percent: number) => void
): Promise<string[]> {
  try {
    const environmentPassing = env.api().baseUrl;
    const environmentTimeout = env.config().timeout;
    const apiVersion = env.config().apiVersion;

    const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'tickets/upload', apiVersion, 'POST');

    const uploadPromises = files.map(async (file) => {
      const formData = new FormData();
      formData.append('file', file);

      const data = await handleApiCall<any>(() =>
        axios.post(apiURL, formData, {
          timeout: parseInt(environmentTimeout),
          headers: {
            ...getHeaders(),
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: (evt) => {
            if (!onProgress || !evt.total) return;
            const percent = Math.min(100, Math.round((evt.loaded * 100) / evt.total));
            onProgress(percent);
          },
        })
      );

      return data?.fileId ?? data?.id ?? '';
    });

    const fileIds = await Promise.all(uploadPromises);
    return fileIds;
  } catch (error) {
    throw handleApiError(error);
  }
}

