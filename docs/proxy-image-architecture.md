# Proxy Image Architecture

## Overview

The `/api/proxy-image` route is a server-side image proxy that fetches authenticated images from upstream APIs on behalf of the browser. Since `<img>` tags cannot send custom HTTP headers, this proxy attaches the `Authorization` and `X-Tenant-Id` headers server-side before forwarding the request.

## How It Works

### Request Flow

```
Browser (<img src="/api/proxy-image?url=...">)
  │
  ├── httpOnly cookies sent automatically ──┐
  │                                         │
  ▼                                         ▼
/api/proxy-image/route.ts          reads access-token
  │                                reads x-tenant-id
  │
  ├── 1. Validate URL against host allowlist
  ├── 2. Read auth from httpOnly cookies
  ├── 3. Fetch upstream with Authorization header
  └── 4. Return image with Cache-Control: private, no-store
```

### Security Measures

#### 1. Upstream Host Allowlist (SSRF Protection)

The proxy validates every incoming `url` parameter against an allowlist derived from `NEXT_PUBLIC_API_URL`. Only requests to the configured API host and `localhost` are permitted. Non-http(s) schemes (`file:`, `ftp:`, `data:`) are rejected.

**Allowlist source:** `process.env.NEXT_PUBLIC_API_URL` hostname at runtime.

| Environment | Allowed Hosts |
|---|---|
| Development | `localhost` |
| QA | `sandboxapi.augmentgroup.ai`, `localhost` |
| Production | `api.augmentgroup.ai`, `localhost` |

#### 2. Cookie-Based Authentication (No Token in URL)

Auth credentials are read from httpOnly cookies instead of query parameters:

| Cookie | Purpose | TTL |
|---|---|---|
| `access-token` | JWT bearer token | 15 minutes |
| `x-tenant-id` | Tenant identifier | 15 minutes |

Both cookies are set with `httpOnly: true`, `sameSite: strict`, and `secure: true` in production. The browser sends them automatically on same-origin requests — no token ever appears in URLs, logs, or Referrer headers.

#### 3. Cache-Control: private, no-store

Authenticated responses use `Cache-Control: private, no-store` to prevent shared caches (CDNs, proxies) from storing user-specific content.

## Architecture Components

### API Routes

| Route | Method | Purpose |
|---|---|---|
| `/api/proxy-image` | GET | Proxies authenticated image requests |
| `/api/auth/set-access-token` | POST | Sets `access-token` and `x-tenant-id` httpOnly cookies |
| `/api/auth/clear-access-token` | POST | Clears both cookies (logout) |

### Services

| File | Purpose |
|---|---|
| `src/lib/services/access-token-cookie-service.ts` | Client-side service that calls set/clear access-token routes |

### Client Utility

| File | Purpose |
|---|---|
| `src/lib/utils/image-proxy.ts` | Builds proxy URLs for use in `<img src>` attributes |

**Functions:**

- `getProxyImageUrl(imageUrl)` — returns `/api/proxy-image?url=<encoded-url>` or a placeholder SVG if null.
- `getProxyImageUrlFromParts(imagePath)` — prepends `NEXT_PUBLIC_API_URL` base to relative paths, then calls `getProxyImageUrl`.

### Auth Store Integration

`src/lib/stores/auth-store.ts` wires the cookie lifecycle:

- **`setAuth(session)`** — called on login and every token refresh. Sets both the refresh-token cookie (existing) and the access-token + tenant-id cookies (new).
- **`clearAuth()`** — called on logout. Clears all auth cookies.

## Cookie Lifecycle

```
Login / Token Refresh
  └── auth-store.setAuth()
        ├── refreshTokenCookieService.setRefreshToken()   (existing, 7-day TTL)
        └── accessTokenCookieService.setAccessToken()     (new, 15-min TTL)

Logout
  └── auth-store.clearAuth()
        ├── refreshTokenCookieService.clearRefreshToken()
        └── accessTokenCookieService.clearAccessToken()

Image Load
  └── <img src="/api/proxy-image?url=...">
        └── Browser sends access-token + x-tenant-id cookies automatically
```

## How to Test

### 1. Verify Images Load (Happy Path)

1. Start the dev server: `npm run dev`
2. Log in to the application
3. Navigate to any page with proxy images:
   - **Ticket details** — media tab, attached images
   - **Asset details** — summary page, media tab
   - **Location documents** — document previews, gallery images
4. Confirm images render correctly

### 2. Verify SSRF Protection

Open a browser tab and navigate to:

```
/api/proxy-image?url=http://169.254.169.254/latest/meta-data/
```

Expected: `403` response with `{ "error": "Upstream host not allowed" }`.

Test with non-http scheme:

```
/api/proxy-image?url=file:///etc/passwd
```

Expected: `403`.

### 3. Verify Cookie-Based Auth

1. Open browser DevTools > Application > Cookies
2. After login, confirm `access-token` and `x-tenant-id` cookies exist with `HttpOnly` flag
3. Open Network tab, load a page with proxy images
4. Click on a `/api/proxy-image` request — confirm:
   - No `token` query parameter in the URL
   - Cookies are sent in the request headers
   - Response has `Cache-Control: private, no-store`

### 4. Verify Logout Clears Cookies

1. Log out of the application
2. Check Application > Cookies — `access-token` and `x-tenant-id` should be gone
3. Navigate to `/api/proxy-image?url=<any-valid-url>` directly
4. Expected: `401` response with `{ "error": "Unauthorized - no access token cookie" }`

### 5. Type Safety

```bash
npm run type-check
```

Confirm no new TypeScript errors from the changed files.
