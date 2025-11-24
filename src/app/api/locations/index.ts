import {
    createMultiOptionAPIString,
    createMultiOptionAPIStringNoMethodName,
    getHeaders
} from '@/lib/utils/api-url-create';
import {handleApiCall, handleApiError} from '@/lib/utils/axios-error-handler';
import {env} from '@/lib/utils/environment';
import axios from 'axios';
import {
    AddCategoryRequest,
    AddCategoryResponse,
    AddSectionInstanceRequest,
    AddSectionInstanceResponse,
    CreateLocationRequest,
    CreateLocationResponse,
    CreateLocationTypeRequest,
    CreateLocationTypeResponse,
    ExportJobStatusResponse,
    ExportLocationsRequest,
    ExportLocationsResponse,
    GridFilterOptionsResponse,
    LocationActivityHistoryExportRequest,
    LocationActivityHistoryRequest,
    LocationActivityHistoryResponse,
    LocationDeleteDirectoryResponseDTO,
    LocationDeleteMediaRequestDTO,
    LocationDetailResponse,
    LocationDetailsDTO,
    LocationGridRequest,
    LocationGridResponse, LocationLiteResponse,
    LocationMediaDownloadResponseDTO,
    LocationMediaListDTO,
    LocationMediaResponseDTO,
    LocationSummaryResponse,
    LocationType,
    LocationUploadMediaRequestDTO,
    LocationUploadMediaResponseDTO,
    UpdateCategoryRequest,
    UpdateLocationRequest,
    UpdateLocationTypeRequest,
    UploadMediaRequest,
    UploadMediaResponse,
} from '@/types/location-types';
import {SearchQuerySkeletonRequest} from '@/types/mui-grid-types';

class LocationsApi {
    /**
     * Get all location types
     * GET /api/v1/locations/types
     * @returns {Promise<LocationType[]>}
     */
    async getAllLocationTypes(): Promise<LocationType[]> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Getting all location types...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', 'types', apiVersion);

                const data = await handleApiCall<LocationType[]>(() =>
                    axios.get(apiURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve(data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Create a new location type
     * POST /api/v1/locations/types
     * @param {CreateLocationTypeRequest} request
     * @returns {Promise<CreateLocationTypeResponse>}
     */
    async createLocationType(request: CreateLocationTypeRequest): Promise<CreateLocationTypeResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Creating location type...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', 'types', apiVersion);

                const data = await handleApiCall<CreateLocationTypeResponse>(() =>
                    axios.post(apiURL, request, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve(data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Update an existing location type
     * PUT /api/v1/locations/types/{id}
     * @param {string} id
     * @param {UpdateLocationTypeRequest} request
     * @returns {Promise<void>}
     */
    async updateLocationType(id: string, request: UpdateLocationTypeRequest): Promise<void> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Updating location type...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/${id}`, apiVersion);

                await handleApiCall<void>(() =>
                    axios.put(apiURL, request, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve();
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Get location type by ID
     * GET /api/v1/locations/types/{id}
     * @param {string} id
     * @returns {Promise<LocationType>}
     */
    async getLocationTypeById(id: string): Promise<LocationType> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Getting location type by ID...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/${id}`, apiVersion);

                const data = await handleApiCall<LocationType>(() =>
                    axios.get(apiURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve(data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Delete a location type
     * DELETE /api/v1/locations/types/{id}
     * @param {string} id
     * @returns {Promise<void>}
     */
    async deleteLocationType(id: string): Promise<void> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Deleting location type...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/${id}`, apiVersion);

                await handleApiCall<void>(() =>
                    axios.delete(apiURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve();
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Add a category to a location type
     * POST /api/v1/locations/types/{id}/categories
     * @param {string} locationTypeId
     * @param {AddCategoryRequest} request
     * @returns {Promise<AddCategoryResponse>}
     */
    async addCategoryToLocationType(locationTypeId: string, request: AddCategoryRequest): Promise<AddCategoryResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Adding category to location type...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/${locationTypeId}/categories`, apiVersion);

                const data = await handleApiCall<AddCategoryResponse>(() =>
                    axios.post(apiURL, request, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve(data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Update a location category
     * PUT /api/v1/locations/types/categories/{categoryId}
     * @param {string} categoryId
     * @param {UpdateCategoryRequest} request
     * @returns {Promise<void>}
     */
    async updateLocationCategory(categoryId: string, request: UpdateCategoryRequest): Promise<void> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Updating location category...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/categories/${categoryId}`, apiVersion);

                await handleApiCall<void>(() =>
                    axios.put(apiURL, request, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve();
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Delete a location category
     * DELETE /api/v1/locations/types/categories/{categoryId}
     * @param {string} categoryId
     * @returns {Promise<void>}
     */
    async deleteLocationCategory(categoryId: string): Promise<void> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Deleting location category...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `types/categories/${categoryId}`, apiVersion);

                await handleApiCall<void>(() =>
                    axios.delete(apiURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve();
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    // Location Data Endpoints

    /**
     * Get paginated location list with filtering and sorting
     * POST /api/v1/locations/grid
     * @param {LocationGridRequest} request
     * @returns {Promise<LocationGridResponse>}
     */
    async getLocationsGrid(request: LocationGridRequest, signal?: AbortSignal): Promise<LocationGridResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Getting locations grid...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', 'grid', apiVersion);

                const data = await handleApiCall<LocationGridResponse>(() =>
                    axios.post(apiURL, request, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                        signal: signal, // Add abort signal
                    })
                );

                resolve(data);
            } catch (error) {
                const apiError = handleApiError(error);

                // If request was cancelled, reject with a specific error to identify it
                if (apiError.status === 0 && apiError.message === 'Request was cancelled') {
                    reject({...apiError, isCancelled: true});
                    return;
                }

                reject(apiError);
            }
        });
    }

    /**
     * Get filter options for grid columns
     * GET /api/v1/locations/grid/filter-options
     * @returns {Promise<GridFilterOptionsResponse>}
     */
    async getGridFilterOptions(): Promise<GridFilterOptionsResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Getting grid filter options...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', 'grid/filter-options', apiVersion);

                const data = await handleApiCall<GridFilterOptionsResponse>(() =>
                    axios.get(apiURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve(data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Create a new location
     * POST /api/v1/locations
     * @param {CreateLocationRequest} request
     * @returns {Promise<CreateLocationResponse>}
     */
    async createLocation(request: CreateLocationRequest): Promise<CreateLocationResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Creating location...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'locations', apiVersion, 'POST');

                const data = await handleApiCall<CreateLocationResponse>(() =>
                    axios.post(apiURL, request, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve(data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Get location by ID
     * GET /api/v1/locations/{id}
     * @param {string} id
     * @returns {Promise<LocationDetailResponse>}
     */
    async getLocationById(id: string): Promise<LocationDetailResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Getting location by ID...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', id, apiVersion);

                const data = await handleApiCall<LocationDetailResponse>(() =>
                    axios.get(apiURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve(data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Get location summary by ID
     * GET /api/v1/locations/{id}/summary
     * @param {string} id
     * @returns {Promise<LocationSummaryResponse>}
     */
    async getLocationSummary(id: string): Promise<LocationSummaryResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Getting location summary...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${id}/summary`, apiVersion);

                const data = await handleApiCall<LocationSummaryResponse>(() =>
                    axios.get(apiURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve(data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Get location by code
     * GET /api/v1/locations/by-code/{code}
     * @param {string} code
     * @returns {Promise<LocationDetailResponse>}
     */
    async getLocationByCode(code: string): Promise<LocationDetailResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Getting location by code...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `by-code/${code}`, apiVersion);

                const data = await handleApiCall<LocationDetailResponse>(() =>
                    axios.get(apiURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve(data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Update location
     * PUT /api/v1/locations/{id}
     * @param {string} id
     * @param {UpdateLocationRequest} request
     * @returns {Promise<void>}
     */
    async updateLocation(id: string, request: UpdateLocationRequest): Promise<void> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Updating location...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', id, apiVersion);

                await handleApiCall<void>(() =>
                    axios.put(apiURL, request, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve();
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Delete location (soft delete)
     * DELETE /api/v1/locations/{id}
     * @param {string} id
     * @returns {Promise<void>}
     */
    async deleteLocation(id: string): Promise<void> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Deleting location...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', id, apiVersion);

                await handleApiCall<void>(() =>
                    axios.delete(apiURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve();
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Add section instance
     * POST /api/v1/locations/{id}/sections/{sectionResponseId}/instances
     * @param {string} locationId
     * @param {string} sectionResponseId
     * @param {AddSectionInstanceRequest} request
     * @returns {Promise<AddSectionInstanceResponse>}
     */
    async addSectionInstance(locationId: string, sectionResponseId: string, request: AddSectionInstanceRequest): Promise<AddSectionInstanceResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Adding section instance...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${locationId}/sections/${sectionResponseId}/instances`, apiVersion);

                const data = await handleApiCall<AddSectionInstanceResponse>(() =>
                    axios.post(apiURL, request, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve(data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Remove section instance
     * DELETE /api/v1/locations/{id}/sections/{sectionResponseId}/instances/{instanceId}
     * @param {string} locationId
     * @param {string} sectionResponseId
     * @param {string} instanceId
     * @returns {Promise<void>}
     */
    async removeSectionInstance(locationId: string, sectionResponseId: string, instanceId: string): Promise<void> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Removing section instance...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(
                    environmentPassing,
                    'locations',
                    `${locationId}/sections/${sectionResponseId}/instances/${instanceId}`,
                    apiVersion
                );

                await handleApiCall<void>(() =>
                    axios.delete(apiURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve();
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Upload media file
     * POST /api/v1/locations/{id}/media
     * @param {string} locationId
     * @param {UploadMediaRequest} request
     * @returns {Promise<UploadMediaResponse>}
     */
    async uploadMedia(locationId: string, request: UploadMediaRequest): Promise<UploadMediaResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Uploading media file...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${locationId}/media`, apiVersion);

                const formData = new FormData();
                formData.append('locationId', request.locationId);
                formData.append('file', request.file);
                if (request.sectionInstanceId) {
                    formData.append('sectionInstanceId', request.sectionInstanceId);
                }
                if (request.fieldResponseId) {
                    formData.append('fieldResponseId', request.fieldResponseId);
                }

                const data = await handleApiCall<UploadMediaResponse>(() =>
                    axios.post(apiURL, formData, {
                        timeout: parseInt(environmentTimeout),
                        headers: {
                            ...getHeaders(),
                            'Content-Type': 'multipart/form-data',
                        },
                    })
                );

                resolve(data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Delete media file
     * DELETE /api/v1/locations/{id}/media/{mediaFileId}
     * @param {string} locationId
     * @param {string} mediaFileId
     * @returns {Promise<void>}
     */
    async deleteMedia(locationId: string, mediaFileId: string): Promise<void> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Deleting media file...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${locationId}/media/${mediaFileId}`, apiVersion);

                await handleApiCall<void>(() =>
                    axios.delete(apiURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve();
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Get location activity history
     * GET /api/v1/locations/{id}/history
     * @param {string} id
     * @param {LocationActivityHistoryRequest} request
     * @returns {Promise<LocationActivityHistoryResponse>}
     */
    async getLocationActivityHistory(id: string, request: LocationActivityHistoryRequest = {}): Promise<LocationActivityHistoryResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Getting location activity history...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${id}/history`, apiVersion);

                // Build query parameters
                const queryParams = new URLSearchParams();
                if (request.page !== undefined) queryParams.append('page', request.page.toString());
                if (request.pageSize !== undefined) queryParams.append('pageSize', request.pageSize.toString());
                if (request.timezoneOffsetMinutes !== undefined) queryParams.append('timezoneOffsetMinutes', request.timezoneOffsetMinutes.toString());
                if (request.sortDescending !== undefined) queryParams.append('sortDescending', request.sortDescending.toString());
                if (request.searchTerm) queryParams.append('searchTerm', request.searchTerm);
                if (request.categoryFilter) queryParams.append('categoryFilter', request.categoryFilter);
                if (request.sortBy) queryParams.append('sortBy', request.sortBy);

                const fullURL = queryParams.toString() ? `${apiURL}?${queryParams.toString()}` : apiURL;

                const data = await handleApiCall<LocationActivityHistoryResponse>(() =>
                    axios.get(fullURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve(data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Export location activity history to Excel
     * GET /api/v1/locations/{id}/history/export
     * @param {string} id
     * @param {LocationActivityHistoryExportRequest} request
     * @returns {Promise<Blob>}
     */
    async exportLocationActivityHistoryToExcel(id: string, request: LocationActivityHistoryExportRequest = {}): Promise<Blob> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Exporting location activity history to Excel...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${id}/history/export`, apiVersion);

                // Build query parameters
                const queryParams = new URLSearchParams();
                if (request.searchTerm) queryParams.append('searchTerm', request.searchTerm);
                if (request.categoryFilter) queryParams.append('categoryFilter', request.categoryFilter);
                if (request.timezoneOffsetMinutes !== undefined) queryParams.append('timezoneOffsetMinutes', request.timezoneOffsetMinutes.toString());

                const fullURL = queryParams.toString() ? `${apiURL}?${queryParams.toString()}` : apiURL;

                const response = await axios.get(fullURL, {
                    timeout: parseInt(environmentTimeout),
                    headers: getHeaders(),
                    responseType: 'blob', // Important for file downloads
                });

                resolve(response.data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Fetch location details with sections and instances
     * GET /api/v1/locations/{id}
     * @param {string} incomingLocationId - The location ID to fetch
     * @returns {Promise<LocationDetailsDTO>}
     */
    async fetchLocationDetails(incomingLocationId?: string): Promise<LocationDetailsDTO> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Fetching location details...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${incomingLocationId}`, apiVersion);

                const data = await handleApiCall<LocationDetailsDTO>(() =>
                    axios.get(apiURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve(data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Export locations to Excel
     * POST /api/v1/locations/export
     * @param {ExportLocationsRequest} request
     * @returns {Promise<ExportLocationsResponse>}
     */
    async exportLocationsToExcel(request: ExportLocationsRequest): Promise<ExportLocationsResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Exporting locations to Excel...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', 'export', apiVersion);

                const data = await handleApiCall<ExportLocationsResponse>(() =>
                    axios.post(apiURL, request, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve(data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Get export job status
     * GET /api/v1/locations/export/{jobId}/status
     * @param {string} jobId
     * @returns {Promise<ExportJobStatusResponse>}
     */
    async getExportJobStatus(jobId: string): Promise<ExportJobStatusResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Getting export job status...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `export/${jobId}/status`, apiVersion);

                const data = await handleApiCall<ExportJobStatusResponse>(() =>
                    axios.get(apiURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve(data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     * Download export file
     * GET /api/v1/locations/export/{jobId}/file
     * @param {string} jobId
     * @returns {Promise<Blob>}
     */
    async downloadExportFile(jobId: string): Promise<Blob> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Downloading export file...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `export/${jobId}/file`, apiVersion);

                const response = await axios.get(apiURL, {
                    timeout: parseInt(environmentTimeout),
                    headers: getHeaders(),
                    responseType: 'blob', // Important for file downloads
                });

                resolve(response.data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    // API for Media Related Operations

    /**
     *
     * @param incomingLocationId
     * @constructor
     */
    async FetchMediaFolders(incomingLocationId?: string): Promise<LocationMediaListDTO> {
        return new Promise(async (resolve, reject) => {
            try {
                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${incomingLocationId}/media/folders`, apiVersion);

                const response = await axios.get(apiURL, {
                    timeout: parseInt(environmentTimeout),
                    headers: getHeaders(),
                });

                resolve(response.data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     *
     * @param incomingLocationId
     * @constructor
     */
    async FetchMediaFilterOptions(incomingLocationId?: string): Promise<GridFilterOptionsResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${incomingLocationId}/media/grid/filter-options`, apiVersion);

                const response = await axios.get(apiURL, {
                    timeout: parseInt(environmentTimeout),
                    headers: getHeaders(),
                });

                resolve(response.data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }


    /**
     *
     * @param incomingSearchQuery
     * @constructor
     */
    async FetchLocationBySearch(incomingSearchQuery?: string): Promise<LocationLiteResponse[] | any[]> {
        return new Promise(async (resolve, reject) => {
            try {
                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                // -{{baseUrl}}/api/v1/locations?search={query}
                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `?search=${incomingSearchQuery}`, apiVersion);

                const response = await axios.get(apiURL, {
                    timeout: parseInt(environmentTimeout),
                    headers: getHeaders(),
                });

                resolve(response.data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }


    /**
     *
     * @param request
     * @param locationId
     * @param locationFolderId
     * @constructor
     */
    async FetchLocationMediaGrid(request?: SearchQuerySkeletonRequest, locationId?: string, locationFolderId?: string): Promise<LocationMediaResponseDTO> {
        return new Promise(async (resolve, reject) => {
            try {
                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${locationId}/media/grid?folderId=${locationFolderId}`, apiVersion);
                // const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${locationId}/media/grid`, apiVersion);

                const data = await handleApiCall<LocationMediaResponseDTO | any>(() =>
                    axios.post(apiURL, request, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve(data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     *
     * @param request
     * @param currentLocationId
     * @constructor
     */
    async PostLocationMedia(request?: LocationUploadMediaRequestDTO, currentLocationId?: string) {
        return new Promise(async (resolve, reject) => {
            try {
                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${currentLocationId}/media/files/batch`, apiVersion);

                const data = await handleApiCall<LocationUploadMediaResponseDTO | any>(() =>
                    axios.post(apiURL, request, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve(data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     *
     * @param request
     * @param currentLocationId
     * @constructor
     */
    async DeleteLocationMedia(request?: LocationDeleteMediaRequestDTO, currentLocationId?: string): Promise<LocationUploadMediaResponseDTO> {
        try {
            const environmentPassing = env.api().baseUrl;
            const environmentTimeout = env.config().timeout;
            const apiVersion = env.config().apiVersion;

            const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${currentLocationId}/media/files`, apiVersion);

            const data = await handleApiCall<LocationUploadMediaResponseDTO>(() =>
                axios.delete(apiURL, {
                    data: request,
                    timeout: parseInt(environmentTimeout),
                    headers: getHeaders(),
                })
            );

            return data;
        } catch (error) {
            throw handleApiError(error);
        }
    }

    async DeleteDirectoryMedia(currentLocationId?: string, folderIds?: string) {
        try {
            const environmentPassing = env.api().baseUrl;
            const environmentTimeout = env.config().timeout;
            const apiVersion = env.config().apiVersion;

            const request = {
                folderIds: [folderIds],
            };

            const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${currentLocationId}/media/folders`, apiVersion);

            const data = await handleApiCall<LocationDeleteDirectoryResponseDTO>(() =>
                axios.delete(apiURL, {
                    data: request,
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
     *
     * @param currentLocationId
     * @param currentFolderId
     * @constructor
     */
    async GetHierarchyMediaPath(currentLocationId?: string, currentFolderId?: string) {
        try {
            const environmentPassing = env.api().baseUrl;
            const environmentTimeout = env.config().timeout;
            const apiVersion = env.config().apiVersion;

            const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${currentLocationId}/media/folders/${currentFolderId}/path`, apiVersion);

            const response = await axios.get(apiURL, {
                timeout: parseInt(environmentTimeout),
                headers: getHeaders(),
            });

            return response.data;
        } catch (error) {
            throw handleApiError(error);
        }
    }

    /**
     *
     * @param currentLocationId
     * @param displayName
     * @param parentFolderId
     * @constructor
     */
    async CreateMediaDirectory(currentLocationId?: string, displayName?: string, parentFolderId?: string): Promise<LocationUploadMediaResponseDTO> {
        try {
            const environmentPassing = env.api().baseUrl;
            const environmentTimeout = env.config().timeout;
            const apiVersion = env.config().apiVersion;

            const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${currentLocationId}/media/folders`, apiVersion);
            const request = {
                displayName: displayName || '',
                parentFolderId: parentFolderId || null,
            };

            const data = await handleApiCall<LocationUploadMediaResponseDTO>(() =>
                axios.post(apiURL, request, {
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
     *
     * @param locationId
     * @returns
     */
    async getMediaGridFilterOptions({locationId}: { locationId }): Promise<GridFilterOptionsResponse> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Getting grid filter options...');
                // {locationId}/media/grid/filter-options
                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${locationId}/media/grid/filter-options`, apiVersion);

                const data = await handleApiCall<GridFilterOptionsResponse>(() =>
                    axios.get(apiURL, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                    })
                );

                resolve(data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }

    /**
     *
     * @param incomingMediaIds
     * @param incomingFolderIds
     * @param incomingLocationId
     * @constructor
     */
    async LocationMediaDownload(incomingMediaIds?: string, incomingFolderIds?: string, incomingLocationId?: string): Promise<LocationMediaDownloadResponseDTO> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Downloading location media...');
                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                // Build request body based on parameter existence
                const request = {
                    fileIds: incomingMediaIds ? incomingMediaIds.split(',') : null,
                    folderIds: incomingFolderIds ? incomingFolderIds.split(',') : null,
                };

                const apiURL = createMultiOptionAPIString(environmentPassing, 'locations', `${incomingLocationId}/media/download`, apiVersion);

                const data = await handleApiCall<LocationMediaDownloadResponseDTO>(() =>
                    axios.post(apiURL, request, {
                        timeout: parseInt(environmentTimeout),
                        headers: getHeaders(),
                        responseType: 'blob', // Important for binary file download
                    })
                );

                resolve(data);
            } catch (error) {
                reject(handleApiError(error));
            }
        });
    }
}

export const locationsApi = new LocationsApi();
