import { env } from './environment';

/**
 * Creates a complete API URL by combining the base URL with the provided endpoint path.
 *
 * @param endpointPath - The API endpoint path to append to the base URL.
 * @returns The complete API URL string.
 */
export function bindImageApiUrl(endpointPath: string): string {
  return `${env.api().baseUrl}${endpointPath}`;
}
