import type {User} from 'src/types/user';
import {createResourceId} from 'src/lib/utils/create-resource-id';
import {decode, JWT_EXPIRES_IN, JWT_SECRET, sign} from 'src/lib/utils/jwt';
import {wait} from 'src/lib/utils/wait';
import {throwAxiosError} from 'src/lib/utils/axios-error-handler';
import {env} from 'src/lib/utils/environment';
import axios, { HttpStatusCode } from 'axios';
import {users} from './data';
import {ClientListResponseDTO} from '@/types/auth';
import {createAPIString, createMultiOptionAPIString} from '@/lib/utils/api-url-create';
import {useAuthStore} from "@/stores/auth-store";

const STORAGE_KEY = 'users';

// NOTE: We use sessionStorage since memory storage is lost after page reload.
//  This should be replaced with a server call that returns DB persisted data.

const getPersistedUsers = (): User[] => {
  try {
    const data = sessionStorage.getItem(STORAGE_KEY);

    if (!data) {
      return [];
    }

    return JSON.parse(data) as User[];
  } catch (err) {
    console.error(err);
    return [];
  }
};

const persistUser = (user: User): void => {
  try {
    const users = getPersistedUsers();
    const data = JSON.stringify([...users, user]);
    sessionStorage.setItem(STORAGE_KEY, data);
  } catch (err) {
    console.error(err);
  }
};

type SignInRequest = {
  email: string;
  password: string;
};

type SignInResponse = Promise<{
  accessToken: string;
}>;

type SignUpRequest = {
  email: string;
  name: string;
  password: string;
};

type SignUpResponse = Promise<{
  accessToken: string;
}>;

type MeRequest = {
  accessToken: string;
};

type MeResponse = Promise<User>;

type VerifyPasswordRequest = {
  userId: string;
  newPassword: string;
  confirmPassword: string;
  accessToken: string;
  tenantId: string;
};

type VerifyPasswordResponse = Promise<{
  message: string;
  updatedAt: string;
}>;

type ResetPasswordRequest = {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
};

type ResetPasswordResponse = Promise<{
  message: string;
  updatedAt: string;
}>;

type VerifyEmailRequest = {
  token: string;
  tenantId?: string;
};

type VerifyEmailResponse = Promise<{
  userId: string;
  email: string;
  verifiedAt: string;
  message: string;
  accessToken: string;
  tenantId: string;
}>;

type GetClientListRequest = {
  email: string;
};

type GetClientListResponse = Promise<{
  clientInfoList: any[];
  success: boolean;
  message?: string;
}>;

class AuthApi {
  async signIn(request: SignInRequest): SignInResponse {
    const { email, password } = request;

    await wait(500);

    return new Promise((resolve, reject) => {
      try {
        // Merge static users (data file) with persisted users (browser storage)
        const mergedUsers = [...users, ...getPersistedUsers()];

        // Find the user
        const user = mergedUsers.find(user => user.email === email);

        if (!user || user.password !== password) {
          reject(new Error('Please check your email and password'));
          return;
        }

        // Create the access token
        const accessToken = sign({ userId: user.id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

        resolve({ accessToken });
      } catch (err) {
        console.error('[Auth Api]: ', err);
        reject(new Error('Internal server error'));
      }
    });
  }

  async signUp(request: SignUpRequest): SignUpResponse {
    const { email, name, password } = request;

    await wait(1000);

    return new Promise((resolve, reject) => {
      try {
        // Merge static users (data file) with persisted users (browser storage)
        const mergedUsers = [...users, ...getPersistedUsers()];

        // Check if a user already exists
        let user = mergedUsers.find(user => user.email === email);

        if (user) {
          reject(new Error('User already exists'));
          return;
        }

        user = {
          id: createResourceId(),
          avatar: undefined,
          email,
          name,
          password,
          plan: 'Standard',
        };

        persistUser(user);

        const accessToken = sign({ userId: user.id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

        resolve({ accessToken });
      } catch (err) {
        console.error('[Auth Api]: ', err);
        reject(new Error('Internal server error'));
      }
    });
  }

  me(request: MeRequest): MeResponse {
    const { accessToken } = request;

    return new Promise((resolve, reject) => {
      try {
        // Decode access token
        const decodedToken = decode(accessToken) as any;

        // Merge static users (data file) with persisted users (browser storage)
        const mergedUsers = [...users, ...getPersistedUsers()];

        // Find the user
        const { userId } = decodedToken;
        const user = mergedUsers.find(user => user.id === userId);

        if (!user) {
          reject(new Error('Invalid authorization token'));
          return;
        }

        resolve({
          id: user.id,
          avatar: user.avatar,
          email: user.email,
          name: user.name,
          plan: user.plan,
        });
      } catch (err) {
        console.error('[Auth Api]: ', err);
        reject(new Error('Internal server error'));
      }
    });
  }

    async getClientList(incomingParameters: { email: string; }): Promise<ClientListResponseDTO> {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Getting client list...');
                
                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;
                const Parameters: { Key: string; Value: string | number | boolean | null }[] = [{
                    Key: 'email',
                    Value: incomingParameters.email,
                }];
                const apiURL = createMultiOptionAPIString(environmentPassing, 'auth', 'get-client-list', apiVersion, "GET", Parameters);
                const response = await axios.get(apiURL, {
                    timeout: parseInt(environmentTimeout),
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                // Check if response status is success
                if (
                    response.status === HttpStatusCode.Ok ||
                    response.status === HttpStatusCode.Accepted ||
                    response.status === HttpStatusCode.Created
                ) {
                    resolve({
                        clientInfoList: response.data?.clientInfoList || [],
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

    async login(values: { rememberMe: boolean; email: string; password: string; tenantId: string; submit: null }) {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Logging in...');
                
                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;
                const apiURL = createAPIString(environmentPassing, 'auth', 'login', true, apiVersion);
                const response = await axios.post(apiURL, values, {
                    timeout: parseInt(environmentTimeout),
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Tenant-Id': values.tenantId
                    },
                });

                // Check if response status is success
                if (
                    response.status === HttpStatusCode.Ok ||
                    response.status === HttpStatusCode.Accepted ||
                    response.status === HttpStatusCode.Created
                ) {
                    resolve({
                        LoginResponseDTO: response.data || {},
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
                            message: 'Bad Request - Invalid credentials provided',
                        });
                    } else if (status === HttpStatusCode.Unauthorized) {
                        // 401 Unauthorized
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Unauthorized - Invalid email or password',
                        });
                    } else if (status === HttpStatusCode.Forbidden) {
                        // 403 Forbidden
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Forbidden - Account access is restricted',
                        });
                    } else if (status === HttpStatusCode.NotFound) {
                        // 404 Not Found
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Not Found - User account not found',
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

  async refreshToken(incomingPreviousRefreshToken?: string) {
        return new Promise(async (resolve, reject) => {
            try {
                console.log('🔄 Refreshing token...');
                
                const environmentPassing = env.api().baseUrl;
                const environmentTimeout = env.config().timeout;
                const apiVersion = env.config().apiVersion;

                // Get authentication data from auth store
                const authStore = useAuthStore.getState();
                const {user} = authStore;

                const apiURL = createAPIString(environmentPassing, 'auth', 'refresh-token', true, apiVersion);
                const response = await axios.post(apiURL, {"refreshToken": incomingPreviousRefreshToken}, {
                    timeout: parseInt(environmentTimeout),
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Tenant-Id': user.tenantId
                    },
                });
                
                // Check if response status is success
                if (
                    response.status === HttpStatusCode.Ok ||
                    response.status === HttpStatusCode.Accepted ||
                    response.status === HttpStatusCode.Created
                ) {
                    resolve({
                        accessToken: response.data?.accessToken,
                        refreshToken: response.data?.refreshToken,
                        expiresAt: response.data?.expiresAt,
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
                            message: 'Bad Request - Invalid refresh token',
                        });
                    } else if (status === HttpStatusCode.Unauthorized) {
                        // 401 Unauthorized
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Unauthorized - Refresh token expired or invalid',
                        });
                    } else if (status === HttpStatusCode.Forbidden) {
                        // 403 Forbidden
                        reject({
                            error: errorData,
                            status: status,
                            message: 'Forbidden - Token refresh not allowed',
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

  async verifyPassword(request: VerifyPasswordRequest): VerifyPasswordResponse {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Verifying password...');
        
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };

        // Add Authorization header if token is available
        if (request.accessToken) {
          headers['Authorization'] = `Bearer ${request.accessToken}`;
        }

        // Add optional tenant header if available
        if (request.tenantId) {
          headers['X-Tenant-Id'] = request.tenantId;
        }

        const apiURL = createAPIString(environmentPassing, 'auth', 'update-password', true, apiVersion);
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
            message: response.data?.message,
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
              message: 'Bad Request - Invalid password data provided',
            });
          } else if (status === HttpStatusCode.Unauthorized) {
            // 401 Unauthorized
            reject({
              error: errorData,
              status: status,
              message: 'Unauthorized - Invalid or expired token',
            });
          } else if (status === HttpStatusCode.Forbidden) {
            // 403 Forbidden
            reject({
              error: errorData,
              status: status,
              message: 'Forbidden - Password update not allowed',
            });
          } else if (status === HttpStatusCode.NotFound) {
            // 404 Not Found
            reject({
              error: errorData,
              status: status,
              message: 'Not Found - User not found',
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

  async resetPassword(request: ResetPasswordRequest): ResetPasswordResponse {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Resetting password...');
        
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;
        
        // Get authentication data from auth store
        const authStore = useAuthStore.getState();
        const { token, user } = authStore;
        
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

        const apiURL = createAPIString(environmentPassing, 'auth', 'reset-password', true, apiVersion);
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
            message: response.data?.message,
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
              message: 'Bad Request - Invalid password data provided',
            });
          } else if (status === HttpStatusCode.Unauthorized) {
            // 401 Unauthorized
            reject({
              error: errorData,
              status: status,
              message: 'Unauthorized - Invalid credentials',
            });
          } else if (status === HttpStatusCode.Forbidden) {
            // 403 Forbidden
            reject({
              error: errorData,
              status: status,
              message: 'Forbidden - Password reset not allowed',
            });
          } else if (status === HttpStatusCode.NotFound) {
            // 404 Not Found
            reject({
              error: errorData,
              status: status,
              message: 'Not Found - User not found',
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

  async verifyToken(request: VerifyEmailRequest): VerifyEmailResponse {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Verifying token...');
        
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };

        // Add optional tenant header if provided
        if (request.tenantId) {
          headers['X-Tenant-Id'] = request.tenantId;
        }

        const apiURL = createAPIString(environmentPassing, 'auth', 'verify-token', true, apiVersion);
        const response = await axios.get(`${apiURL}?token=${encodeURIComponent(request.token)}`, {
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
            userId: response.data?.userId,
            email: response.data?.email,
            verifiedAt: response.data?.verifiedAt,
            message: response.data?.message,
            accessToken: response.data?.accessToken,
            tenantId: response.data?.tenantId,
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
              message: 'Bad Request - Invalid token provided',
            });
          } else if (status === HttpStatusCode.Unauthorized) {
            // 401 Unauthorized
            reject({
              error: errorData,
              status: status,
              message: 'Unauthorized - Token is invalid or expired',
            });
          } else if (status === HttpStatusCode.Forbidden) {
            // 403 Forbidden
            reject({
              error: errorData,
              status: status,
              message: 'Forbidden - Token verification not allowed',
            });
          } else if (status === HttpStatusCode.NotFound) {
            // 404 Not Found
            reject({
              error: errorData,
              status: status,
              message: 'Not Found - Token not found or invalid',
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

  async forgetPassword(email: string, tenantId: string): Promise<{ message: string; success: boolean }> {
    return new Promise(async (resolve, reject) => {
      try {
        console.log('🔄 Sending forgot password email...');
        
        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };

        // Add optional tenant header if available
        if (tenantId) {
          headers['X-Tenant-Id'] = tenantId;
        }

        const apiURL = createAPIString(environmentPassing, 'auth', 'forgot-password', true, apiVersion);
        const response = await axios.post(`${apiURL}`, { email }, {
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
            message: response.data?.message || 'Password reset email sent successfully',
            success: true,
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
              message: 'Bad Request - Invalid email provided',
            });
          } else if (status === HttpStatusCode.Unauthorized) {
            // 401 Unauthorized
            reject({
              error: errorData,
              status: status,
              message: 'Unauthorized - Access denied',
            });
          } else if (status === HttpStatusCode.Forbidden) {
            // 403 Forbidden
            reject({
              error: errorData,
              status: status,
              message: 'Forbidden - Password reset not allowed',
            });
          } else if (status === HttpStatusCode.NotFound) {
            // 404 Not Found
            reject({
              error: errorData,
              status: status,
              message: 'Not Found - Email address not found',
            });
          } else if (status === HttpStatusCode.TooManyRequests) {
            // 429 Too Many Requests
            reject({
              error: errorData,
              status: status,
              message: 'Too Many Requests - Please wait before requesting another password reset',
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

export const authApi = new AuthApi();
