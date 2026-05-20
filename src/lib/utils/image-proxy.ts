import env from '@/utils/environment';

const PLACEHOLDER_SVG = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40"%3E%3C/svg%3E';

export function getProxyImageUrl(imageUrl: string | null | undefined): string {
  if (!imageUrl) {
    return PLACEHOLDER_SVG;
  }

  const params = new URLSearchParams({ url: imageUrl });
  return `/api/proxy-image?${params.toString()}`;
}

export function getProxyImageUrlFromParts(imagePath: string | null | undefined): string {
  if (!imagePath) {
    return getProxyImageUrl(null);
  }

  const baseUrl = env.api().baseUrl;

  let fullUrl: string;
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    fullUrl = imagePath;
  } else {
    fullUrl = `${baseUrl.replace(/\/$/, '')}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
  }

  return getProxyImageUrl(fullUrl);
}
