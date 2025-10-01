import { useAuthStore } from '../stores/auth-store';
import { env } from './environment';

/**
 * Creates an API URL string with multiple query parameters.
 *
 * @param APIReference - The base URL of the API.
 * @param ControllerName - The name of the controller.
 * @param methodName - The name of the method.
 * @param incomingAPIVersion
 * @param HttpMethod - The HTTP method type.
 * @param Parameters - Array of key-value pairs for query parameters.
 * @returns The constructed API URL string with query parameters.
 * @throws Will throw an error if any of the required parameters are missing.
 */
export function createMultiOptionAPIString(
  APIReference: string,
  ControllerName: string,
  methodName: string,
  incomingAPIVersion?: number | string,
  HttpMethod?: 'GET' | 'POST' | 'PUT' | 'DELETE',
  Parameters: { Key: string; Value: string | number | boolean | null }[] = []
): string {
  if (!APIReference || !ControllerName || !methodName) {
    throw new Error('There is an issue with URL');
  }

  const baseUrl = `${APIReference}/api/${incomingAPIVersion}/${ControllerName}/${methodName}`;

  const queryString = Parameters.map(param => `${encodeURIComponent(param.Key)}=${param.Value}`).join('&');

  return queryString ? `${baseUrl}?${queryString}` : baseUrl;
}

/**
 * Creates an API URL string based on the provided parameters.
 *
 * @param APIReference - The base URL of the API.
 * @param ControllerName - The name of the controller.
 * @param methodName - The name of the method.
 * @param IsPost - Indicates if the request is a POST request (default is true).
 * @param incomingAPIVersion
 * @param OptionParams - Optional query parameter name.
 * @param OptionParamsValue - Optional query parameter value.
 * @returns The constructed API URL string.
 * @throws Will throw an error if any of the required parameters are missing.
 */
export function createAPIString(
  APIReference: string,
  ControllerName: string,
  methodName: string,
  IsPost = true,
  incomingAPIVersion?: number | string,
  OptionParams?: string,
  OptionParamsValue?: string | number | boolean | null
): string {
  if (!APIReference || !ControllerName || !methodName) {
    throw new Error('There is an issue with URL');
  }

  const baseUrl = `${APIReference}/api/${incomingAPIVersion}/${ControllerName}/${methodName}`;
  if (IsPost) {
    return baseUrl;
  }

  if (OptionParams) {
    return `${baseUrl}?${OptionParams}=${OptionParamsValue}`;
  } else {
    return `${baseUrl}`;
  }
}

export function createMultiOptionAPIStringNoMethodName(
  APIReference: string,
  ControllerName: string,
  incomingAPIVersion?: number | string,
  HttpMethod?: 'GET' | 'POST' | 'PUT' | 'DELETE',
  Parameters: { Key: string; Value: string | number | boolean | null }[] = []
) {
  if (!APIReference || !ControllerName) {
    throw new Error('There is an issue with URL');
  }

  const baseUrl = `${APIReference}/api/${incomingAPIVersion}/${ControllerName}`;

  const queryString = Parameters.map(param => `${param.Key}=${param.Value}`).join('&');

  return queryString ? `${baseUrl}?${queryString}` : baseUrl;
}

/**
 * Get the headers for the request with configurable options.
 *
 * @param contentType - The content type for the request. Defaults to 'application/json'.
 * @param includeToken - Whether to include the authorization token in headers. Defaults to true.
 * @param includeTenantId - Whether to include the tenant ID in headers. Defaults to true.
 * @param token - Optional token to use instead of getting from auth store.
 * @returns The headers for the request with the specified configuration.
 */
export function getHeaders(
  contentType: 'application/json' | 'multipart/form-data' | 'application/x-www-form-urlencoded' | 'text/plain' = 'application/json',
  includeToken: boolean = true,
  includeTenantId: boolean = true,
  token?: string
): Record<string, string> {
  // Get authentication data from auth store
  const authStore = useAuthStore.getState();
  const { token: storeToken, user } = authStore;

  // Use passed token if available, otherwise use token from store
  const authToken = token || storeToken;

  // Get tenant ID from user object in auth store
  const tenantId = user?.tenantId || null;

  const headers: Record<string, string> = {
    'Content-Type': contentType,
  };

  // Add Authorization header if token is available and includeToken is true
  if (authToken && includeToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  // Add optional tenant header if available and includeTenantId is true
  if (tenantId && includeTenantId) {
    headers['X-Tenant-Id'] = tenantId;
  }

  return headers;
}
