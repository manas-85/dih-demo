import {createAPIString, createMultiOptionAPIString, createMultiOptionAPIStringNoMethodName} from '@/lib/utils/api-url-create';
import {throwAxiosError} from '@/lib/utils/axios-error-handler';
import {env} from '@/lib/utils/environment';
import axios, { HttpStatusCode } from 'axios';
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


class UserApi {


    async GetFilterOptions() {

        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Calling refresh token API...');

                debugger;
                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                // Get authentication data from auth store
                const authStore = useAuthStore.getState();
                const {token, user} = authStore;

                // Get tenant ID from user object in auth store
                const tenantId = user?.tenantId || null;


                debugger;
                const apiURL = createMultiOptionAPIString(environmentPassing, 'users/grid', 'filter-options', apiVersion);
                const response = await axios.get(apiURL, {
                    timeout: parseInt(environmentTimeout),
                    withCredentials: true,
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                        'X-Tenant-Id': tenantId,
                    },
                });

                debugger;
                resolve(response.data as FilterResponseDTO);

            } catch (error) {
                // console.error('[Auth Api - refreshToken]: ', error);
                reject(throwAxiosError(error, 'Auth Api - refreshToken'));
            }
        });

    }


    async GetUserGridData(incomingParams?:any) {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Calling refresh token API...');

                debugger;
                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                // Get authentication data from auth store
                const authStore = useAuthStore.getState();
                const {token, user} = authStore;

                // Get tenant ID from user object in auth store
                const tenantId = user?.tenantId || null;

                const searchParams = {
                    "page": (incomingParams?.page + 1) || 1,
                    "pageSize": incomingParams?.pageSize || 100,
                    "sortModel": [
                        {
                            "field": "createdAt",
                            "sort": "desc"
                        }
                    ],
                    "filterModel": {}
                };

                const apiURL = createMultiOptionAPIString(environmentPassing, 'users', 'grid', apiVersion);
                const response = await axios.post(apiURL, searchParams, {
                    timeout: parseInt(environmentTimeout),
                  
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                        'X-Tenant-Id': tenantId,
                    },
                });

                debugger;
                resolve(response.data as UserGridResponseDTO);

            } catch (error) {
                // console.error('[Auth Api - refreshToken]: ', error);
                reject(throwAxiosError(error, 'Auth Api - refreshToken'));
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

                debugger;
                const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'users', apiVersion, 'POST');
                const response = await axios.post(apiURL, userData, {
                    timeout: parseInt(environmentTimeout),
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                        'X-Tenant-Id': tenantId,
                    },
                });

                debugger;
                
                // Check if response status is success (200 or 201)
                if (response.status === HttpStatusCode.Ok ||response.status === HttpStatusCode.Accepted || response.status === HttpStatusCode.Created) {
                    resolve({
                        data: response.data,
                        status: response.status
                    });
                } else {
                    // Handle unexpected success status codes
                    reject({
                        error: 'Unexpected response status',
                        status: response.status,
                        data: response.data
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
                            message: 'Bad Request - Invalid data provided'
                        });
                    } else {
                        // Other server errors
                        reject({
                            error: errorData,
                            status: status
                        });
                    }
                } else if (axiosError.request) {
                    // Request was made but no response received
                    reject({
                        error: 'No response received from server',
                        status: 0,
                        message: 'Network error - Unable to connect to server'
                    });
                } else {
                    // Something else happened
                    reject({
                        error: axiosError.message || 'Unknown error occurred',
                        status: 0,
                        message: 'Unexpected error occurred'
                    });
                }
            }
        });
    }


}

export const userApi = new UserApi();
 