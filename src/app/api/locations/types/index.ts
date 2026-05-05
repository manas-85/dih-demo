/**
 * Module: API/Locations/Types
 *
 * Service layer for Location Type configuration. Manages the schema that
 * defines what data a location of a given type can hold: categories,
 * configuration drafts (create → edit → publish lifecycle), and per-field
 * dropdown option CRUD.
 *
 * Companion to {@link @/app/api/locations/index} which handles location
 * instances; this module handles the *type-level* schema that those
 * instances conform to.
 *
 * @see {@link @/lib/api/client} — shared Axios instance
 * @see {@link @/types/location-types} — all request/response DTOs
 */

import { handleApiCall } from '@/lib/utils/axios-error-handler';
import { apiClient } from '@/lib/api/client';
import {
  AddCategoryRequest,
  AddCategoryResponse,
  UpdateCategoryRequest,
  LocationTypeCategory,
  CategoryConfigurationDTO,
  DataTypesConfigurationDTO,
  Section,
  DataConfigurationDraftResponse,
  ConfigurationPublishResponseDTO,
  LocationCategoryCreationResponseDTO,
  PublishDraftRequest,
  PublishDraftResponse,
} from '@/types/location-types';
import { DropdownSelection } from '@/types/common';

/** Base path — shares the locations namespace with {@link @/app/api/locations/index}. */
const BASE = '/api/v1/locations';

/**
 * Location Type API service.
 *
 * Instantiated as the singleton `LocationTypeAPI` (exported at EOF).
 */
class LocationTypeApi {
  // ── Categories ───────────────────────────────────────────

  async getCategoryForLocationType(locationTypeId: string): Promise<LocationTypeCategory[]> {
    return handleApiCall<LocationTypeCategory[]>(() =>
      apiClient.get(`${BASE}/types/${locationTypeId}/categories`)
    );
  }

  async addCategoryToLocationType(locationTypeId: string, request: AddCategoryRequest): Promise<AddCategoryResponse> {
    return handleApiCall<AddCategoryResponse>(() =>
      apiClient.post(`${BASE}/types/${locationTypeId}/categories`, request)
    );
  }

  // ── Data Types & Configuration Drafts ────────────────────

  /** Returns the catalog of all available field data types (text, number, dropdown, etc.). */
  async fetchAllDataTypes(): Promise<DataTypesConfigurationDTO[]> {
    return handleApiCall<DataTypesConfigurationDTO[]>(() =>
      apiClient.get(`${BASE}/data-types`)
    );
  }

  /**
   * Creates a new configuration draft for a category.
   * The backend expects the section tree wrapped in a `{ jsonData }` envelope.
   *
   * POST /api/v1/locations/types/categories/:categoryId/drafts
   *
   * @param locationTypeId - Currently unused by the endpoint but kept for caller context
   */
  async createConfigurationDraft(locationTypeId?: string, categoryId?: string, request?: Section[] | any): Promise<DataConfigurationDraftResponse> {
    return handleApiCall<DataConfigurationDraftResponse>(() =>
      apiClient.post(`${BASE}/types/categories/${categoryId}/drafts`, { jsonData: request })
    );
  }

  /**
   * Updates an existing draft's section configuration.
   *
   * PATCH /api/v1/locations/types/drafts/:draftId
   *
   * @param categoryId - Currently unused by the endpoint but kept for caller context
   */
  async updateConfigurationDraft(draftId: string, categoryId?: string, request?: PublishDraftRequest): Promise<DataConfigurationDraftResponse> {
    return handleApiCall<DataConfigurationDraftResponse>(() =>
      apiClient.patch(`${BASE}/types/drafts/${draftId}`, { jsonData: request })
    );
  }

  /** Promotes a draft to the active published configuration. Draft ID is sent in the body, not the URL. */
  async publishConfigurationDraft(draftId: string): Promise<ConfigurationPublishResponseDTO> {
    return handleApiCall<ConfigurationPublishResponseDTO>(() =>
      apiClient.post(`${BASE}/types/drafts/publish`, { draftId })
    );
  }

  async updateLocationCategory(categoryId: string, request: UpdateCategoryRequest): Promise<LocationCategoryCreationResponseDTO> {
    return handleApiCall<LocationCategoryCreationResponseDTO>(() =>
      apiClient.put(`${BASE}/types/categories/${categoryId}`, request)
    );
  }

  async deleteLocationCategory(categoryId: string): Promise<void> {
    await handleApiCall<void>(() =>
      apiClient.delete(`${BASE}/types/categories/${categoryId}`)
    );
  }

  /**
   * Fetches the category's configuration — either the live published version
   * or the current draft, depending on the `isPublished` flag.
   *
   * GET /api/v1/locations/types/categories/:categoryId/configuration[/published]
   */
  async FetchCategoryConfigurationData(categoryId: string, isPublished?: boolean): Promise<CategoryConfigurationDTO> {
    const suffix = isPublished ? '/published' : '';
    return handleApiCall<CategoryConfigurationDTO>(() =>
      apiClient.get(`${BASE}/types/categories/${categoryId}/configuration${suffix}`)
    );
  }

  // ── Dropdown Field Options ────────────────────────────────

  async addDropdownOption(fieldId: string, value: string, sortOrder: number): Promise<DropdownSelection> {
    return handleApiCall<DropdownSelection>(() =>
      apiClient.post(`${BASE}/types/fields/${fieldId}/dropdown-options`, { value, sortOrder })
    );
  }

  async updateDropdownOption(fieldId: string, optionId: string, value: string): Promise<DropdownSelection> {
    return handleApiCall<DropdownSelection>(() =>
      apiClient.put(`${BASE}/types/fields/${fieldId}/dropdown-options/${optionId}`, { value })
    );
  }

  async deleteDropdownOption(fieldId: string, optionId: string): Promise<void> {
    await handleApiCall<void>(() =>
      apiClient.delete(`${BASE}/types/fields/${fieldId}/dropdown-options/${optionId}`)
    );
  }

  async reorderDropdownOptions(fieldId: string, options: Array<{ id: string; sortOrder: number }>): Promise<DropdownSelection[]> {
    return handleApiCall<DropdownSelection[]>(() =>
      apiClient.put(`${BASE}/types/fields/${fieldId}/dropdown-options/reorder`, { options })
    );
  }
}

export const LocationTypeAPI = new LocationTypeApi();
