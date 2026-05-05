import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import { TicketType, AssigneeOption, WorkflowOption, TicketTypeConfiguration, CreateTicketDto, CreateTicketResponse, PriorityOption } from '@/types/tickets';
import { UploadFileResponse } from '@/types/storage';
import { storageApi } from '@/app/api/storage';

const BASE = '/api/v1/tickets';

// ── Metadata Fetching (Types, Configs, Priorities) ──────────────────

export async function fetchTicketTypes(signal?: AbortSignal): Promise<TicketType[]> {
  const data = await handleApiCall<any>(() =>
    apiClient.get(`${BASE}/types`, { signal })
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

  return items
    .map((item: any) => ({
      id: item?.id ?? item?.ticketTypeId ?? item?.ulid ?? item?.guid ?? '',
      name: item?.name ?? item?.typeName ?? item?.displayName ?? '',
    }))
    .filter((ticket: TicketType) => ticket.id && ticket.name);
}

export async function fetchTicketTypeConfiguration(ticketTypeId: string, ticketId?: string): Promise<TicketTypeConfiguration> {
  const data = await handleApiCall<any>(() =>
    apiClient.get(`${BASE}/types/${ticketTypeId}/configuration`, {
      params: { ticketId },
    })
  );

  const config = (data?.data || data) as TicketTypeConfiguration;

  // Normalize workflows — only show active/published options to the user
  const workflows = (config?.availableWorkflows || config?.AvailableWorkflows || []) as any[];
  const normalizedWorkflows = workflows
    .filter((w) => w && (w.isPublished === true || typeof w.isPublished === 'undefined'))
    .map((w) => ({
      id: w.id || w.workflowId || '',
      name: w.formName || w.name || w.displayName || w.FormName || '',
      formName: w.formName,
      displayName: w.displayName,
      isPublished: w.isPublished,
    }))
    .filter((workflow: WorkflowOption) => workflow.name);

  return { ...config, availableWorkflows: normalizedWorkflows };
}

/**
 * Fetches available priorities with a fallback to static defaults
 * if the API is unavailable, ensuring the UI always has selectable options.
 */
export async function fetchPriorities(): Promise<PriorityOption[]> {
  const fallbackPriorities: PriorityOption[] = [
    { id: 1, priorityId: 1, name: 'low', displayName: 'Low', colorCode: '#28a745', sortOrder: 1 },
    { id: 2, priorityId: 2, name: 'medium', displayName: 'Medium', colorCode: '#ffc107', sortOrder: 2 },
    { id: 3, priorityId: 3, name: 'high', displayName: 'High', colorCode: '#fd7e14', sortOrder: 3 },
    { id: 4, priorityId: 4, name: 'critical', displayName: 'Critical', colorCode: '#dc3545', sortOrder: 4 },
  ];

  try {
    const data = await handleApiCall<any>(() =>
      apiClient.get(`${BASE}/priorities`)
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
        displayName: p?.displayName ?? p?.name ?? p?.priorityName ?? '',
        colorCode: p?.colorCode,
        description: p?.description,
        sortOrder: p?.sortOrder ?? p?.priorityId ?? p?.id,
      }))
      .filter((x: any) => x.name);

    return mapped.length > 0 ? mapped : fallbackPriorities;
  } catch {
    return fallbackPriorities;
  }
}

// ── User & Entity Selection (Assignees, Locations) ─────────────────

export async function fetchAssignees(search: string = '', skip: number = 0): Promise<AssigneeOption[]> {
  const data = await handleApiCall<any>(() =>
    apiClient.get(`${BASE}/assignees`, {
      params: { search: search || undefined, skip },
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

  return items
    .map((assignee: any) => ({
      id: assignee?.id ?? assignee?.userId ?? assignee?.assigneeId ?? '',
      name: assignee?.name ?? assignee?.fullName ?? assignee?.displayName ?? '',
      email: assignee?.email ?? assignee?.emailAddress ?? '',
    }))
    .filter((assignee: AssigneeOption) => assignee.id && assignee.name);
}

export async function fetchLocations(search: string = '', skip: number = 0): Promise<{ id: string; name: string }[]> {
  const data = await handleApiCall<any>(() =>
    apiClient.get(`${BASE}/locations`, {
      params: { search: search || undefined, skip },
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

  return items
    .map((l: any) => ({
      id: String(l?.id ?? l?.locationId ?? l?.ulid ?? l?.guid ?? l?.code ?? ''),
      name: String(l?.name ?? l?.displayName ?? l?.code ?? l?.locationId ?? ''),
    }))
    .filter((x: any) => x.id && x.name);
}

// ── Ticket Operations (Create, Filters) ─────────────────────────────

export async function createTicket(ticketData: CreateTicketDto): Promise<CreateTicketResponse> {
  const data = await handleApiCall<any>(() =>
    apiClient.post(BASE, ticketData)
  );

  return {
    ticketId: data?.ticketId ?? data?.id ?? '',
    ticketNumber: data?.ticketNumber ?? data?.number ?? '',
    message: data?.message ?? 'Ticket created successfully',
  };
}

export async function fetchGridFilterOptions(): Promise<any> {
  return handleApiCall<any>(() =>
    apiClient.get(`${BASE}/grid-filter-options`)
  );
}

// ── Attachment Management (Upload, Download) ───────────────────────

export async function uploadFiles(files: File[], onProgress?: (percent: number) => void): Promise<UploadFileResponse[]> {
  if (files.length === 0) return [];

  const uploadResponses: UploadFileResponse[] = [];

  for (let i = 0; i < files.length; i++) {
    const response = await storageApi.uploadFile(files[i]);
    uploadResponses.push(response);

    if (onProgress) {
      onProgress(Math.min(100, Math.round(((i + 1) / files.length) * 100)));
    }
  }

  if (onProgress) onProgress(100);
  return uploadResponses;
}

export async function downloadTicketAttachment(objectName: string): Promise<string> {
  return storageApi.downloadFile(objectName);
}
