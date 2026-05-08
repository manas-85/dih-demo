// Base API types
export interface ApiResponse<T> {
  data: T;
  meta?: {
    pagination?: PaginationMeta;
    timestamp: string;
  };
  errors?: ApiError[];
}

export interface ApiError {
  code: string;
  message: string;
  field?: string;
  details?: Record<string, unknown>;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface SearchParams {
  search?: string;
  filters?: Record<string, unknown>;
}

export interface ListParams extends PaginationParams, SearchParams {}

// HTTP Status Codes
export enum HttpStatus {
  OK = 200,
  CREATED = 201,
  NO_CONTENT = 204,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  UNPROCESSABLE_ENTITY = 422,
  INTERNAL_SERVER_ERROR = 500,
  BAD_GATEWAY = 502,
  SERVICE_UNAVAILABLE = 503,
}

// Request/Response types for common operations
export interface CreateRequest<T> {
  data: T;
}

export interface UpdateRequest<T> {
  data: Partial<T>;
}

export interface BulkOperationRequest {
  ids: string[];
  operation: 'delete' | 'update' | 'export';
  data?: Record<string, unknown>;
}

export interface BulkOperationResponse {
  successful: number;
  failed: number;
  errors?: ApiError[];
}

// File upload types
export interface FileUploadResponse {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
}

export interface FileUploadRequest {
  file: File;
  metadata?: Record<string, unknown>;
}

/** Shape of an HTTP/Axios error response caught in try/catch blocks */
export interface HttpErrorResponse {
  status?: number;
  statusCode?: number;
  message?: string;
  name?: string;
  error?: { message?: string; error?: string };
  data?: { message?: string; error?: string };
  response?: {
    status?: number;
    data?: { message?: string; error?: string };
  };
}
