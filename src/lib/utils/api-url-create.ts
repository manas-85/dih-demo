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
    HttpMethod?: "GET" | "POST" | "PUT" | "DELETE",
    Parameters: { Key: string; Value: string | number | boolean | null }[] = []
): string {
    if (!APIReference || !ControllerName || !methodName) {
        throw new Error("There is an issue with URL");
    }

    const baseUrl = `${APIReference}/api/${incomingAPIVersion}/${ControllerName}/${methodName}`;

    const queryString = Parameters.map((param) => `${encodeURIComponent(param.Key)}=${param.Value}`).join("&");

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
        throw new Error("There is an issue with URL");
    }

    const baseUrl = `${APIReference}/api/${incomingAPIVersion}/${ControllerName}/${methodName}`;
    if (IsPost) {
        return baseUrl;
    }

    return `${baseUrl}?${OptionParams}=${OptionParamsValue}`;
}


export function createMultiOptionAPIStringNoMethodName(
    APIReference: string,
    ControllerName: string,
    incomingAPIVersion?: number | string,
    HttpMethod?: "GET" | "POST" | "PUT" | "DELETE",
    Parameters: { Key: string; Value: string | number | boolean | null }[] = [])
{
    if (!APIReference || !ControllerName) {
        throw new Error("There is an issue with URL");
    }

    const baseUrl = `${APIReference}/api/${incomingAPIVersion}/${ControllerName}`;

    const queryString = Parameters.map((param) => `${encodeURIComponent(param.Key)}=${param.Value}`).join("&");

    return queryString ? `${baseUrl}?${queryString}` : baseUrl;
}
