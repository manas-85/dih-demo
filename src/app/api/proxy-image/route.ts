import { NextRequest, NextResponse } from 'next/server';

const ALLOWED_SCHEMES = new Set(['http:', 'https:']);

function isAllowedUpstreamHost(targetUrl: string): boolean {
  try {
    const parsed = new URL(targetUrl);

    if (!ALLOWED_SCHEMES.has(parsed.protocol)) {
      return false;
    }

    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const allowedHost = new URL(apiUrl).hostname;
    const allowedHosts = new Set([allowedHost, 'localhost']);

    return allowedHosts.has(parsed.hostname);
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const imageUrl = searchParams.get('url');

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'Image URL is required' },
        { status: 400 }
      );
    }

    if (!isAllowedUpstreamHost(imageUrl)) {
      return NextResponse.json(
        { error: 'Upstream host not allowed' },
        { status: 403 }
      );
    }

    // Read auth from httpOnly cookies (set by access-token-cookie-service)
    const token = request.cookies.get('access-token')?.value;
    const tenantId = request.cookies.get('x-tenant-id')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized - no access token cookie' },
        { status: 401 }
      );
    }

    const headers: HeadersInit = {
      'Authorization': `Bearer ${token}`,
    };

    if (tenantId) {
      headers['X-Tenant-Id'] = tenantId;
    }

    const response = await fetch(imageUrl, {
      headers,
      cache: 'no-store',
    });

    if (!response.ok) {
      console.error(`Failed to fetch image from ${imageUrl}:`, response.status, response.statusText);
      return NextResponse.json(
        { error: `Failed to fetch image: ${response.statusText}` },
        { status: response.status }
      );
    }

    const imageBuffer = await response.arrayBuffer();

    let contentType = response.headers.get('content-type');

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
        contentType = detectedType;
      }
    }

    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType ?? 'application/octet-stream',
        'Cache-Control': 'private, no-store',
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
