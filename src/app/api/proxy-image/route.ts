import { NextRequest, NextResponse } from 'next/server';

/**
 * API proxy route for authenticated image requests
 * This route handles image requests that require JWT bearer token authentication
 *
 * The token and tenant ID are passed as query parameters since <img> tags cannot send custom headers
 *
 * Usage: /api/proxy-image?url=<encoded-image-url>&token=<bearer-token>&tenantId=<tenant-id>
 * Example: /api/proxy-image?url=https%3A%2F%2Fapi.example.com%2Fstorage%2Fimage.png&token=eyJ...
 */
export async function GET(request: NextRequest) {
  try {
    // Get parameters from query string
    const searchParams = request.nextUrl.searchParams;
    const imageUrl = searchParams.get('url');
    const token = searchParams.get('token');
    const tenantId = searchParams.get('tenantId');

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'Image URL is required' },
        { status: 400 }
      );
    }

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized - Bearer token is required' },
        { status: 401 }
      );
    }

    // Prepare headers for the upstream API request
    const headers: HeadersInit = {
      'Authorization': `Bearer ${token}`,
    };

    // Add tenant ID header if available
    if (tenantId) {
      headers['X-Tenant-Id'] = tenantId;
    }

    // Fetch the image from the protected API
    const response = await fetch(imageUrl, {
      headers,
      cache: 'no-store', // Disable caching to always get fresh images
    });

    if (!response.ok) {
      console.error(`Failed to fetch image from ${imageUrl}:`, response.status, response.statusText);
      return NextResponse.json(
        { error: `Failed to fetch image: ${response.statusText}` },
        { status: response.status }
      );
    }

    // Get the image data as a buffer
    const imageBuffer = await response.arrayBuffer();

    // Get the content type from the upstream response
    let contentType = response.headers.get('content-type');

    // If no content-type header or it's generic, try to detect from URL
    if (!contentType || contentType === 'application/octet-stream') {
      const urlLower = imageUrl.toLowerCase();
      const detectedType =
        urlLower.endsWith('.svg') ? 'image/svg+xml' :
        urlLower.endsWith('.png') ? 'image/png' :
        urlLower.endsWith('.jpg') || urlLower.endsWith('.jpeg') ? 'image/jpeg' :
        urlLower.endsWith('.gif') ? 'image/gif' :
        urlLower.endsWith('.webp') ? 'image/webp' :
        urlLower.endsWith('.pdf') ? 'application/pdf' :
        'application/octet-stream';

      if (detectedType !== 'application/octet-stream') {
        console.log(`Content-Type detected from URL: ${detectedType} for ${imageUrl}`);
        contentType = detectedType;
      }
    }

    // Return the image with appropriate headers
    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType ?? 'application/octet-stream',
        'Cache-Control': 'public, max-age=31536000, immutable', // Cache for 1 year
      },
    });
  } catch (error) {
    console.error('Error in image proxy:', error);
    return NextResponse.json(
      { error: 'Internal server error while fetching image' },
      { status: 500 }
    );
  }
}
