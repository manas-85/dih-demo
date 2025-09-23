import {
    createAPIString,
    createMultiOptionAPIString,
    createMultiOptionAPIStringNoMethodName
} from '@/lib/utils/api-url-create';
import {throwAxiosError} from '@/lib/utils/axios-error-handler';
import {env} from '@/lib/utils/environment';
import axios, {HttpStatusCode} from 'axios';
import {useAuthStore} from 'src/lib/stores/auth-store';
import {FilterResponseDTO} from "@/types/fiter-shared";
import {CreateUsersQueueRequest, UserGridResponseDTO} from "@/types/user";

type UpdateUserRequest = {
    firstName?: string;
    lastName?: string;
    profilePicture?: string;
    jobTitle?: string;
    team?: string;
    phoneNo?: string;
};

type UpdateUserResponse = Promise<{
    id: string;
    firstName: string;
    lastName: string;
    profilePicture: string;
    jobTitle: string;
    team: string;
    phoneNo: string;
    updatedAt: string;
}>;

type GetUserDetailsResponse = Promise<{
    id: string;
    firstName: string;
    lastName: string;
    fullName: string;
    email: string;
    profilePicture: string;
    jobTitle: string;
    team: string;
    phoneNo: string;
    workspaces: number[];
    createdAt: string;
    updatedAt: string;
}>;

type CreateUserRequest = {
    firstName: string;
    lastName: string;
    email: string;
    isSystemAdmin?: boolean;
    shouldInvite?: boolean;
    workspaces?: { id: number }[] | null;
};

type CreateUserResponse = Promise<{
    id: string;
    name: string;
    email: string;
    role: string;
    createdAt: string;
}>;

type Workspace = {
    id: number;
    name: string;
};

type GetWorkspacesResponse = Promise<{
    workspaces: Workspace[];
}>;

class UserApi {
    async GetFilterOptions() {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Getting filter options...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                // Get authentication data from auth store
                const authStore = useAuthStore.getState();
                const {token, user} = authStore;

                // Get tenant ID from user object in auth store
                const tenantId = user?.tenantId || null;

                const apiURL = createMultiOptionAPIString(environmentPassing, 'users/grid', 'filter-options', apiVersion);
                const response = await axios.get(apiURL, {
                    timeout: parseInt(environmentTimeout),
                    withCredentials: true,
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                        'X-Tenant-Id': tenantId,
                    },
                });

                // Check if response status is success
                if (
                    response.status === HttpStatusCode.Ok ||
                    response.status === HttpStatusCode.Accepted ||
                    response.status === HttpStatusCode.Created
                ) {
                    resolve(response.data as FilterResponseDTO);
                } else {
                    // Handle unexpected success status codes
                    reject({
                        error: 'Unexpected response status',
                        status: response.status,
                        data: response.data,
                    });
                }
            } catch (error) {
                // Handle axios errors and other failures
                const axiosError = error as any;
                if (axiosError.response) {
                    // Server responded with error status
                    const status = axiosError.response.status;
                    const errorData = axiosError.response.data || axiosError.message;

                    // Handle specific error status codes
                    if (status === HttpStatusCode.BadRequest) {
                        // 400 Bad Request - return error with status
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Bad Request - Invalid data provided',
                        });
                    } else if (status === HttpStatusCode.Unauthorized) {
                        // 401 Unauthorized
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Unauthorized - Please check your credentials',
                        });
                    } else if (status === HttpStatusCode.Forbidden) {
                        // 403 Forbidden
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Forbidden - You do not have permission to access this resource',
                        });
                    } else if (status === HttpStatusCode.NotFound) {
                        // 404 Not Found
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Not Found - The requested resource was not found',
                        });
                    } else {
                        // Other server errors
                        reject({
                            error: errorData,
                            status: status,
                        });
                    }
                } else if (axiosError.request) {
                    // Request was made but no response received
                    reject({
                        error: 'No response received from server',
                        status: 0,
                        message: 'Network error - Unable to connect to server',
                    });
                } else {
                    // Something else happened
                    reject({
                        error: axiosError.message || 'Unknown error occurred',
                        status: 0,
                        message: 'Unexpected error occurred',
                    });
                }
            }
        });
    }

    async GetUserGridData(incomingParams?: any) {
        return new Promise(async (resolve, reject) => {
            try {
                debugger;
                console.log('🔄 Getting user grid data...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                // Get authentication data from auth store
                const authStore = useAuthStore.getState();
                const {token, user} = authStore;

                // Get tenant ID from user object in auth store
                const tenantId = user?.tenantId || null;

                const searchParams = {
                    page: incomingParams?.page + 1 || 1,
                    pageSize: incomingParams?.pageSize || 100,
                    sortModel: incomingParams?.sortModel || [
                        {
                            field: 'createdAt',
                            sort: 'desc',
                        },
                    ],
                    filterModel: incomingParams?.filterModel || {},
                    globalSearch: incomingParams?.searchQuery || ""
                };

                const apiURL = createMultiOptionAPIString(environmentPassing, 'users', 'grid', apiVersion);
                const response = await axios.post(apiURL, searchParams, {
                    timeout: parseInt(environmentTimeout),
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                        'X-Tenant-Id': tenantId,
                    },
                });

                // Check if response status is success
                if (
                    response.status === HttpStatusCode.Ok ||
                    response.status === HttpStatusCode.Accepted ||
                    response.status === HttpStatusCode.Created
                ) {
                    resolve(response.data as UserGridResponseDTO);
                } else {
                    // Handle unexpected success status codes
                    reject({
                        error: 'Unexpected response status',
                        status: response.status,
                        data: response.data,
                    });
                }
            } catch (error) {
                // Handle axios errors and other failures
                const axiosError = error as any;
                if (axiosError.response) {
                    // Server responded with error status
                    const status = axiosError.response.status;
                    const errorData = axiosError.response.data || axiosError.message;

                    // Handle specific error status codes
                    if (status === HttpStatusCode.BadRequest) {
                        // 400 Bad Request - return error with status
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Bad Request - Invalid data provided',
                        });
                    } else if (status === HttpStatusCode.Unauthorized) {
                        // 401 Unauthorized
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Unauthorized - Please check your credentials',
                        });
                    } else if (status === HttpStatusCode.Forbidden) {
                        // 403 Forbidden
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Forbidden - You do not have permission to access this resource',
                        });
                    } else if (status === HttpStatusCode.NotFound) {
                        // 404 Not Found
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Not Found - The requested resource was not found',
                        });
                    } else {
                        // Other server errors
                        reject({
                            error: errorData,
                            status: status,
                        });
                    }
                } else if (axiosError.request) {
                    // Request was made but no response received
                    reject({
                        error: 'No response received from server',
                        status: 0,
                        message: 'Network error - Unable to connect to server',
                    });
                } else {
                    // Something else happened
                    reject({
                        error: axiosError.message || 'Unknown error occurred',
                        status: 0,
                        message: 'Unexpected error occurred',
                    });
                }
            }
        });
    }

    async CreateUsersQueue(userData: CreateUsersQueueRequest) {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Creating user in queue...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                // Get authentication data from auth store
                const authStore = useAuthStore.getState();
                const {token, user} = authStore;

                // Get tenant ID from user object in auth store
                const tenantId = user?.tenantId || null;


                const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'users', apiVersion, 'POST');
                const response = await axios.post(apiURL, userData, {
                    timeout: parseInt(environmentTimeout),
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                        'X-Tenant-Id': tenantId,
                    },
                });


                // Check if response status is success (200 or 201)
                if (
                    response.status === HttpStatusCode.Ok ||
                    response.status === HttpStatusCode.Accepted ||
                    response.status === HttpStatusCode.Created
                ) {
                    resolve({
                        data: response.data,
                        status: response.status,
                    });
                } else {
                    // Handle unexpected success status codes
                    reject({
                        error: 'Unexpected response status',
                        status: response.status,
                        data: response.data,
                    });
                }
            } catch (error) {
                // Handle axios errors and other failures
                const axiosError = error as any;
                if (axiosError.response) {
                    // Server responded with error status
                    const status = axiosError.response.status;
                    const errorData = axiosError.response.data || axiosError.message;

                    // Handle specific error status codes
                    if (status === HttpStatusCode.BadRequest) {
                        // 400 Bad Request - return error with status
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Bad Request - Invalid data provided',
                        });
                    } else {
                        // Other server errors
                        reject({
                            error: errorData,
                            status: status,
                        });
                    }
                } else if (axiosError.request) {
                    // Request was made but no response received
                    reject({
                        error: 'No response received from server',
                        status: 0,
                        message: 'Network error - Unable to connect to server',
                    });
                } else {
                    // Something else happened
                    reject({
                        error: axiosError.message || 'Unknown error occurred',
                        status: 0,
                        message: 'Unexpected error occurred',
                    });
                }
            }
        });
    }

    async createUser(request: CreateUserRequest): CreateUserResponse {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Creating user...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                // Get authentication data from auth store
                const authStore = useAuthStore.getState();
                const {token, user} = authStore;

                // Get tenant ID from user object in auth store
                const tenantId = user?.tenantId || null;

                const headers: Record<string, string> = {
                    'Content-Type': 'application/json',
                };

                // Add Authorization header if token is available
                if (token) {
                    headers['Authorization'] = `Bearer ${token}`;
                }

                // Add optional tenant header if available
                if (tenantId) {
                    headers['X-Tenant-Id'] = tenantId;
                }

                const apiURL = `${environmentPassing}/api/${apiVersion}/users`;
                const response = await axios.post(apiURL, request, {
                    timeout: parseInt(environmentTimeout),
                    headers,
                });

                // Check if response status is success
                if (
                    response.status === HttpStatusCode.Ok ||
                    response.status === HttpStatusCode.Accepted ||
                    response.status === HttpStatusCode.Created
                ) {
                    resolve({
                        id: response.data?.id,
                        name: response.data?.name,
                        email: response.data?.email,
                        role: response.data?.role,
                        createdAt: response.data?.createdAt,
                    });
                } else {
                    // Handle unexpected success status codes
                    reject({
                        error: 'Unexpected response status',
                        status: response.status,
                        data: response.data,
                    });
                }
            } catch (error) {
                // Handle axios errors and other failures
                const axiosError = error as any;
                if (axiosError.response) {
                    // Server responded with error status
                    const status = axiosError.response.status;
                    const errorData = axiosError.response.data || axiosError.message;

                    // Handle specific error status codes
                    if (status === HttpStatusCode.BadRequest) {
                        // 400 Bad Request - return error with status
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Bad Request - Invalid data provided',
                        });
                    } else if (status === HttpStatusCode.Unauthorized) {
                        // 401 Unauthorized
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Unauthorized - Please check your credentials',
                        });
                    } else if (status === HttpStatusCode.Forbidden) {
                        // 403 Forbidden
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Forbidden - You do not have permission to access this resource',
                        });
                    } else if (status === HttpStatusCode.Conflict) {
                        // 409 Conflict
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Conflict - User already exists or data conflict',
                        });
                    } else {
                        // Other server errors
                        reject({
                            error: errorData,
                            status: status,
                        });
                    }
                } else if (axiosError.request) {
                    // Request was made but no response received
                    reject({
                        error: 'No response received from server',
                        status: 0,
                        message: 'Network error - Unable to connect to server',
                    });
                } else {
                    // Something else happened
                    reject({
                        error: axiosError.message || 'Unknown error occurred',
                        status: 0,
                        message: 'Unexpected error occurred',
                    });
                }
            }
        });
    }

    async getWorkspaces(): GetWorkspacesResponse {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Getting workspaces...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                // Get authentication data from auth store
                const authStore = useAuthStore.getState();
                const {token, user} = authStore;

                // Get tenant ID from user object in auth store
                const tenantId = user?.tenantId || null;

                const headers: Record<string, string> = {};

                // Add Authorization header if token is available
                if (token) {
                    headers['Authorization'] = `Bearer ${token}`;
                }

                // Add optional tenant header if available
                if (tenantId) {
                    headers['X-Tenant-Id'] = tenantId;
                }

                const apiURL = `${environmentPassing}/api/${apiVersion}/workspaces`;
                const response = await axios.get(apiURL, {
                    timeout: parseInt(environmentTimeout),
                    headers,
                });

                // Check if response status is success
                if (
                    response.status === HttpStatusCode.Ok ||
                    response.status === HttpStatusCode.Accepted ||
                    response.status === HttpStatusCode.Created
                ) {
                    resolve({
                        workspaces: response.data?.workspaces || [],
                    });
                } else {
                    // Handle unexpected success status codes
                    reject({
                        error: 'Unexpected response status',
                        status: response.status,
                        data: response.data,
                    });
                }
            } catch (error) {
                // Handle axios errors and other failures
                const axiosError = error as any;
                if (axiosError.response) {
                    // Server responded with error status
                    const status = axiosError.response.status;
                    const errorData = axiosError.response.data || axiosError.message;

                    // Handle specific error status codes
                    if (status === HttpStatusCode.BadRequest) {
                        // 400 Bad Request - return error with status
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Bad Request - Invalid data provided',
                        });
                    } else if (status === HttpStatusCode.Unauthorized) {
                        // 401 Unauthorized
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Unauthorized - Please check your credentials',
                        });
                    } else if (status === HttpStatusCode.Forbidden) {
                        // 403 Forbidden
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Forbidden - You do not have permission to access this resource',
                        });
                    } else if (status === HttpStatusCode.NotFound) {
                        // 404 Not Found
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Not Found - The requested resource was not found',
                        });
                    } else {
                        // Other server errors
                        reject({
                            error: errorData,
                            status: status,
                        });
                    }
                } else if (axiosError.request) {
                    // Request was made but no response received
                    reject({
                        error: 'No response received from server',
                        status: 0,
                        message: 'Network error - Unable to connect to server',
                    });
                } else {
                    // Something else happened
                    reject({
                        error: axiosError.message || 'Unknown error occurred',
                        status: 0,
                        message: 'Unexpected error occurred',
                    });
                }
            }
        });
    }

    async updateUser(userId: string, request: UpdateUserRequest): UpdateUserResponse {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Updating user...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                // Get authentication data from auth store
                const authStore = useAuthStore.getState();
                const {token, user} = authStore;

                // Get tenant ID from user object in auth store
                const tenantId = user?.tenantId || null;

                const headers: Record<string, string> = {
                    'Content-Type': 'application/json',
                };

                // Add Authorization header if token is available
                if (token) {
                    headers['Authorization'] = `Bearer ${token}`;
                }

                // Add optional tenant header if available
                if (tenantId) {
                    headers['X-Tenant-Id'] = tenantId;
                }

                const apiURL = createAPIString(environmentPassing, 'users', userId, true, apiVersion);
                const response = await axios.patch(apiURL, request, {
                    timeout: parseInt(environmentTimeout),
                    headers,
                });

                // Check if response status is success
                if (
                    response.status === HttpStatusCode.Ok ||
                    response.status === HttpStatusCode.Accepted ||
                    response.status === HttpStatusCode.Created
                ) {
                    resolve({
                        id: response.data?.id,
                        firstName: response.data?.firstName,
                        lastName: response.data?.lastName,
                        profilePicture: response.data?.profilePicture,
                        jobTitle: response.data?.jobTitle,
                        team: response.data?.team,
                        phoneNo: response.data?.phoneNo,
                        updatedAt: response.data?.updatedAt,
                    });
                } else {
                    // Handle unexpected success status codes
                    reject({
                        error: 'Unexpected response status',
                        status: response.status,
                        data: response.data,
                    });
                }
            } catch (error) {
                // Handle axios errors and other failures
                const axiosError = error as any;
                if (axiosError.response) {
                    // Server responded with error status
                    const status = axiosError.response.status;
                    const errorData = axiosError.response.data || axiosError.message;

                    // Handle specific error status codes
                    if (status === HttpStatusCode.BadRequest) {
                        // 400 Bad Request - return error with status
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Bad Request - Invalid data provided',
                        });
                    } else if (status === HttpStatusCode.Unauthorized) {
                        // 401 Unauthorized
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Unauthorized - Please check your credentials',
                        });
                    } else if (status === HttpStatusCode.Forbidden) {
                        // 403 Forbidden
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Forbidden - You do not have permission to access this resource',
                        });
                    } else if (status === HttpStatusCode.NotFound) {
                        // 404 Not Found
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Not Found - The requested resource was not found',
                        });
                    } else {
                        // Other server errors
                        reject({
                            error: errorData,
                            status: status,
                        });
                    }
                } else if (axiosError.request) {
                    // Request was made but no response received
                    reject({
                        error: 'No response received from server',
                        status: 0,
                        message: 'Network error - Unable to connect to server',
                    });
                } else {
                    // Something else happened
                    reject({
                        error: axiosError.message || 'Unknown error occurred',
                        status: 0,
                        message: 'Unexpected error occurred',
                    });
                }
            }
        });
    }

    async getUserDetails(userId: string): GetUserDetailsResponse {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Getting user details...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                // Get authentication data from auth store
                const authStore = useAuthStore.getState();
                const {token, user} = authStore;

                // Get tenant ID from user object in auth store
                const tenantId = user?.tenantId || null;

                const headers: Record<string, string> = {};

                // Add Authorization header if token is available
                if (token) {
                    headers['Authorization'] = `Bearer ${token}`;
                }

                // Add optional tenant header if available
                if (tenantId) {
                    headers['X-Tenant-Id'] = tenantId;
                }

                const apiURL = createAPIString(environmentPassing, 'users', userId, true, apiVersion);
                const response = await axios.get(apiURL, {
                    timeout: parseInt(environmentTimeout),
                    headers,
                });

                // Check if response status is success
                if (
                    response.status === HttpStatusCode.Ok ||
                    response.status === HttpStatusCode.Accepted ||
                    response.status === HttpStatusCode.Created
                ) {
                    resolve({
                        id: response.data?.id,
                        firstName: response.data?.firstName,
                        lastName: response.data?.lastName,
                        fullName: response.data?.fullName,
                        email: response.data?.email,
                        profilePicture: response.data?.profilePicture,
                        jobTitle: response.data?.jobTitle,
                        team: response.data?.team,
                        phoneNo: response.data?.phoneNo,
                        workspaces: response.data?.workspaces || [],
                        createdAt: response.data?.createdAt,
                        updatedAt: response.data?.updatedAt,
                    });
                } else {
                    // Handle unexpected success status codes
                    reject({
                        error: 'Unexpected response status',
                        status: response.status,
                        data: response.data,
                    });
                }
            } catch (error) {
                // Handle axios errors and other failures
                const axiosError = error as any;
                if (axiosError.response) {
                    // Server responded with error status
                    const status = axiosError.response.status;
                    const errorData = axiosError.response.data || axiosError.message;

                    // Handle specific error status codes
                    if (status === HttpStatusCode.BadRequest) {
                        // 400 Bad Request - return error with status
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Bad Request - Invalid data provided',
                        });
                    } else if (status === HttpStatusCode.Unauthorized) {
                        // 401 Unauthorized
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Unauthorized - Please check your credentials',
                        });
                    } else if (status === HttpStatusCode.Forbidden) {
                        // 403 Forbidden
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Forbidden - You do not have permission to access this resource',
                        });
                    } else if (status === HttpStatusCode.NotFound) {
                        // 404 Not Found
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Not Found - The requested resource was not found',
                        });
                    } else {
                        // Other server errors
                        reject({
                            error: errorData,
                            status: status,
                        });
                    }
                } else if (axiosError.request) {
                    // Request was made but no response received
                    reject({
                        error: 'No response received from server',
                        status: 0,
                        message: 'Network error - Unable to connect to server',
                    });
                } else {
                    // Something else happened
                    reject({
                        error: axiosError.message || 'Unknown error occurred',
                        status: 0,
                        message: 'Unexpected error occurred',
                    });
                }
            }
        });
    }


    async DeleteUserIndividual(userId: string): Promise<any> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Creating user in queue...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                // Get authentication data from auth store
                const authStore = useAuthStore.getState();
                const {token, user} = authStore;

                // Get tenant ID from user object in auth store
                const tenantId = user?.tenantId || null;


                const apiURL = createAPIString(environmentPassing, 'users', userId, false, apiVersion);
                const response = await axios.delete(apiURL, {
                    timeout: parseInt(environmentTimeout),
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`,
                        'X-Tenant-Id': tenantId,
                    },
                });


                // Check if response status is success (200 or 201)
                if (
                    response.status === HttpStatusCode.Ok ||
                    response.status === HttpStatusCode.Accepted ||
                    response.status === HttpStatusCode.NoContent ||
                    response.status === HttpStatusCode.Created
                ) {
                    resolve({
                        data: response.data,
                        status: response.status,
                    });
                } else {
                    // Handle unexpected success status codes
                    reject({
                        error: 'Unexpected response status',
                        status: response.status,
                        data: response.data,
                    });
                }
            } catch (error) {
                // Handle axios errors and other failures
                const axiosError = error as any;
                if (axiosError.response) {
                    // Server responded with error status
                    const status = axiosError.response.status;
                    const errorData = axiosError.response.data || axiosError.message;

                    // Handle specific error status codes
                    if (status === HttpStatusCode.BadRequest) {
                        // 400 Bad Request - return error with status
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Bad Request - Invalid data provided',
                        });
                    } else {
                        // Other server errors
                        reject({
                            error: errorData,
                            status: status,
                        });
                    }
                } else if (axiosError.request) {
                    // Request was made but no response received
                    reject({
                        error: 'No response received from server',
                        status: 0,
                        message: 'Network error - Unable to connect to server',
                    });
                } else {
                    // Something else happened
                    reject({
                        error: axiosError.message || 'Unknown error occurred',
                        status: 0,
                        message: 'Unexpected error occurred',
                    });
                }
            }
        });
    }


    async logUserExport(exportFormat: string): Promise<{ message: string; timestamp: string }> {
        return new Promise(async (resolve, reject) => {
            try {

                console.log('🔄 Logging user export audit...');

                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                // Get authentication data from auth store
                const authStore = useAuthStore.getState();
                const {token, user} = authStore;

                // Get tenant ID from user object in auth store
                const tenantId = user?.tenantId || null;

                const headers: Record<string, string> = {
                    'Content-Type': 'application/json'
                };

                // Add Authorization header if token is available
                if (token) {
                    headers['Authorization'] = `Bearer ${token}`;
                }

                // Add optional tenant header if available
                if (tenantId) {
                    headers['X-Tenant-Id'] = tenantId;
                }

                // Create the API URL for the export audit endpoint
                const apiURL = `${environmentPassing}/api/${apiVersion}/users/export/audit`;

                // Request body with exportFormat
                const requestBody = {
                    exportFormat: exportFormat
                };

                const response = await axios.post(apiURL, requestBody, {
                    timeout: parseInt(environmentTimeout),
                    headers,
                });

                // Check if response status is success
                if (response.status === HttpStatusCode.Ok) {
                    resolve({
                        message: response.data?.message || 'Export audit logged successfully',
                        timestamp: response.data?.timestamp || new Date().toISOString(),
                    });
                } else {
                    // Handle unexpected success status codes
                    reject({
                        error: 'Unexpected response status',
                        status: response.status,
                        data: response.data,
                    });
                }
            } catch (error) {
                // Handle axios errors and other failures
                const axiosError = error as any;
                if (axiosError.response) {
                    // Server responded with error status
                    const status = axiosError.response.status;
                    const errorData = axiosError.response.data || axiosError.message;

                    // Handle specific error status codes
                    if (status === HttpStatusCode.BadRequest) {
                        // 400 Bad Request - return error with status
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Bad Request - Invalid data provided',
                        });
                    } else if (status === HttpStatusCode.Unauthorized) {
                        // 401 Unauthorized
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Unauthorized - Please check your credentials',
                        });
                    } else if (status === HttpStatusCode.TooManyRequests) {
                        // 429 Too Many Requests
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Too Many Requests - Rate limit exceeded',
                        });
                    } else {
                        // Other server errors
                        reject({
                            error: errorData,
                            status: status,
                        });
                    }
                } else if (axiosError.request) {
                    // Request was made but no response received
                    reject({
                        error: 'No response received from server',
                        status: 0,
                        message: 'Network error - Unable to connect to server',
                    });
                } else {
                    // Something else happened
                    reject({
                        error: axiosError.message || 'Unknown error occurred',
                        status: 0,
                        message: 'Unexpected error occurred',
                    });
                }
            }
        });
    }
}

export const userApi = new UserApi();
 