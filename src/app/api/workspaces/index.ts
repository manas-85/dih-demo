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

class WorkspacesApi {


    async GetAllWorkspacesAsync(): Promise<any> {
        return new Promise(async (resolve, reject) => {
            try {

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
                const apiURL = createMultiOptionAPIStringNoMethodName(environmentPassing, 'workspaces', apiVersion, 'GET');
                const response = await axios.get(apiURL, {
                    timeout: parseInt(environmentTimeout),
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                        'X-Tenant-Id': tenantId,
                    },
                });

                debugger;

                // Check if response status is success (200 or 201)
                if (response.status === HttpStatusCode.Ok || response.status === HttpStatusCode.Accepted || response.status === HttpStatusCode.Created) {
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

export const WorkspacesApiInstance = new WorkspacesApi();
 