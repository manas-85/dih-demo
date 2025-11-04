/**
 * Utility functions for handling authenticated image requests through proxy
 */

import { useAuthStore } from '@/lib/stores/auth-store';
import env from '@/utils/environment';

/**
 * Converts a protected image URL to a proxy URL that can be used in <img> tags
 * The proxy route will add authentication headers server-side
 *
 * @param imageUrl - The original protected image URL
 * @param token - Optional bearer token (if not provided, will be fetched from auth store)
 * @param tenantId - Optional tenant ID (if not provided, will be fetched from auth store)
 * @returns The proxy URL that can be used in img src attribute
 *
 * @example
 * const proxyUrl = getProxyImageUrl('https://api.example.com/storage/image.png');
 * <img src={proxyUrl} alt="Protected image" />
 */
export function getProxyImageUrl(
  imageUrl: string | null | undefined,
  token?: string,
  tenantId?: string
): string {
  if (!imageUrl) {
    // Return a placeholder or empty data URL if no image URL is provided
    return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40"%3E%3C/svg%3E';
  }

  // Get token and tenantId from auth store if not provided
  const authStore = useAuthStore.getState();
  const finalToken = token || authStore.token;
  const finalTenantId = tenantId || authStore.user?.tenantId;

  if (!finalToken) {
    console.warn('No authentication token available for image proxy');
    return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40"%3E%3C/svg%3E';
  }

  // Encode the image URL to safely pass it as a query parameter
  const encodedUrl = encodeURIComponent(imageUrl);

  // Build query parameters
  const params = new URLSearchParams({
    url: imageUrl,
    token: finalToken,
  });

  if (finalTenantId) {
    params.append('tenantId', finalTenantId);
  }

  // Return the proxy URL
  return `/api/proxy-image?${params.toString()}`;
}

/**
 * Converts an image path to a proxy URL by combining it with the base API URL
 * The base URL is automatically retrieved from the environment configuration
 *
 * @param imagePath - The image path (e.g., '/storage/image.png' or '/api/v1/storage/image.png' or full URL)
 * @param token - Optional bearer token
 * @param tenantId - Optional tenant ID
 * @returns The proxy URL
 *
 * @example
 * const proxyUrl = getProxyImageUrlFromParts('/api/v1/storage/image.png');
 * // or with full URL
 * const proxyUrl = getProxyImageUrlFromParts('https://api.example.com/storage/image.png');
 */
export function getProxyImageUrlFromParts(
  imagePath: string | null | undefined,
  token?: string,
  tenantId?: string
): string {
  if (!imagePath) {
    return getProxyImageUrl(null, token, tenantId);
  }

  // Get base URL from environment configuration
  const baseUrl = env.api().baseUrl;

  // Combine base URL and path
  // Handle cases where imagePath might already be a full URL
  let fullUrl: string;
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    fullUrl = imagePath;
  } else {
    fullUrl = `${baseUrl.replace(/\/$/, '')}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
  }

  return getProxyImageUrl(fullUrl, token, tenantId);
}
