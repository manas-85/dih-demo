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
  CreateTicketResponse
} from '../types/ticket-creation.types';

/**
 * Service class for handling ticket creation API calls
 */
export class TicketCreationService {
  
  /**
   * Fetches all available ticket types
   */
  public static async fetchTicketTypes(signal?: AbortSignal): Promise<TicketType[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting ticket types...');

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

        resolve(ticketTypes);
      } catch (error) {
        console.error('Error fetching ticket types:', error);
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Fetches ticket type configuration including workflows and fields
   */
  public static async fetchTicketTypeConfiguration(ticketTypeId: string): Promise<TicketTypeConfiguration> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting ticket type configuration...');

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

        resolve(result);
      } catch (error) {
        console.error('Error fetching ticket type configuration:', error);
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Fetches available priorities
   */
  public static async fetchPriorities(): Promise<{ id: string | number; name: string }[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting priorities...');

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
            name: (p?.name ?? p?.priorityName ?? (typeof p === 'string' ? p : '')) as string,
          }))
          .filter((x: any) => x.name);

        // Fallback with known priorities and ids
        const result = mapped.length > 0
          ? mapped
          : [
              { id: 1, name: 'Low' },
              { id: 2, name: 'Medium' },
              { id: 3, name: 'High' },
              { id: 4, name: 'Critical' },
            ];
        resolve(result);
      } catch (error) {
        console.error('Error fetching priorities:', error);
        // Fallback priorities with ids
        resolve([
          { id: 1, name: 'Low' },
          { id: 2, name: 'Medium' },
          { id: 3, name: 'High' },
          { id: 4, name: 'Critical' },
        ]);
      }
    });
  }

  /**
   * Fetches available assignees with search functionality
   */
  public static async fetchAssignees(search: string = '', skip: number = 0, take: number = 10): Promise<AssigneeOption[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting assignees...');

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
              take 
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

        resolve(assignees);
      } catch (error) {
        console.error('Error fetching assignees:', error);
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Fetches available locations with search functionality
   */
  public static async fetchLocations(search: string = '', skip: number = 0, take: number = 10): Promise<{ id: string; name: string }[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting locations...');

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
              take 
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

        resolve(locations);
      } catch (error) {
        console.error('Error fetching locations:', error);
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Creates a new ticket
   */
  public static async createTicket(ticketData: CreateTicketDto): Promise<CreateTicketResponse> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Creating ticket...');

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

        resolve(result);
      } catch (error) {
        console.error('Error creating ticket:', error);
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Fetches grid filter options (if needed for the main page)
   */
  public static async fetchGridFilterOptions(): Promise<any> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Getting grid filter options...');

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

        resolve(data);
      } catch (error) {
        console.error('Error fetching grid filter options:', error);
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Uploads files for ticket attachments
   */
  public static async uploadFiles(
    files: File[],
    onProgress?: (percent: number) => void
  ): Promise<string[]> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Uploading files...');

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
        resolve(fileIds);
      } catch (error) {
        console.error('Error uploading files:', error);
        reject(handleApiError(error));
      }
    });
  }

  /**
   * Validates ticket data before submission
   */
  public static validateTicketData(ticketData: CreateTicketDto): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!ticketData.ticketTypeId) {
      errors.push('Ticket type is required');
    }

    if (!ticketData.summary || ticketData.summary.trim().length === 0) {
      errors.push('Summary is required');
    }

    if (ticketData.assigneeIds.length === 0) {
      errors.push('At least one assignee is required');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}
