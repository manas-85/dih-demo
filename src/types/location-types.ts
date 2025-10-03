// Location Types API Types

export interface LocationTypeCategory {
  id?: string;
  label?: string;
  name?: string;
  description?: string;
  version?: number;
  isDefault?: boolean;
  sortOrder?: number;
  createdAt?: string;
}

export interface LocationType {
  id: string;
  name: string;
  description?: string;
  categories: LocationTypeCategory[];
  createdAt: string;
}

export interface CreateLocationTypeRequest {
  name: string;
  description?: string;
}

export interface CreateLocationTypeResponse {
  id: string;
  name: string;
  defaultCategoryId: string;
  createdAt: string;
}

export interface UpdateLocationTypeRequest {
  id: string;
  name: string;
  description?: string;
}

export interface AddCategoryRequest {
  name: string;
  description?: string;
}

export interface AddCategoryResponse {
  id: string ;
  locationTypeId: string;
  name: string;
  version: number;
  createdAt: string;
}

export interface UpdateCategoryRequest {
  name: string;
  description?: string;
}

export interface ApiErrorResponse {
  error: string;
}
