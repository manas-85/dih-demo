import {createAPIString, createMultiOptionAPIString} from '@/lib/utils/api-url-create';
import {throwAxiosError} from '@/lib/utils/axios-error-handler';
import {env} from '@/lib/utils/environment';
import axios from 'axios';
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

                const apiURL = createMultiOptionAPIString(environmentPassing, 'users', null, apiVersion);
                const response = await axios.post(apiURL, userData, {
                    timeout: parseInt(environmentTimeout),
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                        'X-Tenant-Id': tenantId,
                    },
                });

                resolve(response.data);

            } catch (error) {
                reject(throwAxiosError(error, 'User Api - CreateUsersQueue'));
            }
        });
    }


}

export const userApi = new UserApi();
 