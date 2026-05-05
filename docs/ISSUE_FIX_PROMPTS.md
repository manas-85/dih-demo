# Issue Fix Prompts — Augment-UI

> Generated from **FRONTEND_ARCHITECTURE_AND_SECURITY_REVIEW_Week1.md**
> Each prompt is self-contained, cites exact files/lines, covers edge cases,
> and targets production-ready output.

---

## Table of Contents

- [Threat Model Fixes](#threat-model-fixes)
  - [T1 — XSS via Untrusted HTML](#t1--xss-via-untrusted-html)
  - [T2 — Token Theft via Legacy sessionStorage](#t2--token-theft-via-legacy-sessionstorage)
  - [T3 — Open Redirect on returnTo](#t3--open-redirect-on-returnto)
  - [T4 — Tenant Confusion via Stale localStorage](#t4--tenant-confusion-via-stale-localstorage)
  - [T5 — Secret Leakage (Hardcoded API Keys)](#t5--secret-leakage-hardcoded-api-keys)
  - [T6 — Supply Chain (Deprecated Dependencies)](#t6--supply-chain-deprecated-dependencies)
- [Quick Wins](#quick-wins)
  - [Q1 — Move Hardcoded API Keys to Env Vars](#q1--move-hardcoded-api-keys-to-env-vars)
  - [Q2 — Harden CSP Headers](#q2--harden-csp-headers)
  - [Q3 — Replace Raw img Tags with next/image](#q3--replace-raw-img-tags-with-nextimage)
  - [Q4 — Add HSTS Header](#q4--add-hsts-header)
  - [Q5 — Delete Dead/Old/Deprecated Files](#q5--delete-deadolddeprecated-files)
  - [Q6 — Remove Unused posthog-js Dependency](#q6--remove-unused-posthog-js-dependency)
- [Medium Fixes](#medium-fixes)
  - [M1 — Add Server-Side Auth Middleware](#m1--add-server-side-auth-middleware)
  - [M2 — Generate TypeScript Types from OpenAPI](#m2--generate-typescript-types-from-openapi)
  - [M3 — Remove Legacy sessionStorage Token Path](#m3--remove-legacy-sessionstorage-token-path)
  - [M4 — Add Integration Test Coverage](#m4--add-integration-test-coverage)
  - [M5 — Eliminate any Type Usages](#m5--eliminate-any-type-usages)
  - [M6 — Dynamic Import Heavy Dependencies](#m6--dynamic-import-heavy-dependencies)
- [Strategic Fixes](#strategic-fixes)
  - [S1 — Push use client Boundary Down from Root](#s1--push-use-client-boundary-down-from-root)
  - [S2 — Shared Type Package with Backend](#s2--shared-type-package-with-backend)
  - [S3 — Distributed Tracing with OpenTelemetry](#s3--distributed-tracing-with-opentelemetry)

---

## Threat Model Fixes

### T1 — XSS via Untrusted HTML

```
CONTEXT:
The app has a single dangerouslySetInnerHTML usage in src/components/safe-html.tsx:16,
properly wrapped with DOMPurify (isomorphic-dompurify). However, the DOMPurify config
uses a permissive profile ({USE_PROFILES: {html: true}}) and there are secondary
rendering paths (Quill editor, Draft.js) whose output may bypass SafeHtml.

TASK:
1. Harden DOMPurify config in src/components/safe-html.tsx:12-13.
   Current:
     const sanitizedHtml = DOMPurify.sanitize(html, {
       USE_PROFILES: { html: true },
     });
   Change to:
     const sanitizedHtml = DOMPurify.sanitize(html, {
       USE_PROFILES: { html: true },
       FORBID_TAGS: ['style', 'script', 'iframe', 'object', 'embed', 'form', 'input'],
       FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus', 'onblur', 'style'],
       ALLOW_DATA_ATTR: false,
     });

2. Audit every file that renders rich text or user-supplied HTML content.
   Search the entire codebase for:
   - Any usage of dangerouslySetInnerHTML NOT going through SafeHtml
   - Any usage of innerHTML in raw DOM manipulation
   - Components that render Quill editor output (search for "quill", "ql-editor", "react-quill")
   - Components that render Draft.js output (search for "convertToHTML", "stateToHTML", "draft-js")
   - Components that render markdown to HTML (search for "marked", "markdown", "remark", "rehype")
   For each found instance, wrap the output through the SafeHtml component
   or sanitize with DOMPurify before rendering.

3. Add an ESLint rule to ban direct dangerouslySetInnerHTML usage.
   In .eslintrc.js (or eslint.config.*), add:
     'react/no-danger': 'error'
   Then add an override ONLY for src/components/safe-html.tsx to allow it there.

FILES TO MODIFY:
- src/components/safe-html.tsx (harden DOMPurify config)
- .eslintrc.js or equivalent ESLint config (add react/no-danger rule)
- Any files found in the audit above that render unsanitized HTML

EDGE CASES:
- SafeHtml must handle empty string, null, undefined gracefully (return empty div)
- SafeHtml must handle HTML with encoded entities (&amp; &lt;) correctly
- Quill output often contains class attributes (ql-indent-1, etc.) — ensure
  FORBID_ATTR does not strip class, only event handlers and style
- Some rich text may contain <a> tags with target="_blank" — ensure DOMPurify
  adds rel="noopener noreferrer" automatically via ADD_ATTR: ['target'] or
  use the AFTER_SANITIZE_ATTRIBUTES hook

DO NOT:
- Remove or bypass the existing DOMPurify sanitization
- Add 'unsafe-inline' to CSP as a workaround
- Silently swallow sanitization errors — log them in development
```

---

### T2 — Token Theft via Legacy sessionStorage

```
CONTEXT:
The app has TWO auth implementations running in parallel:
1. MODERN (correct): src/lib/stores/auth-store.ts — access token in Zustand memory only,
   refresh token in httpOnly cookie. Token explicitly excluded from persist partialize
   (auth-store.ts:314-321).
2. LEGACY (vulnerable): src/providers/auth/jwt/auth-provider.tsx — reads access token
   from sessionStorage (line 115), writes access tokens to sessionStorage on signIn
   (line 186) and signUp (line 203). Stores role in sessionStorage (line 146).

The legacy provider creates a real XSS token exfiltration vector: any XSS can read
window.sessionStorage.getItem('accessToken') and steal the JWT.

TASK:
1. Determine if the legacy JWT auth provider is still reachable in production.
   Check src/config.ts for the active auth strategy. Check src/providers/auth/
   for which provider is mounted. Search for imports of:
   - 'src/providers/auth/jwt/auth-provider'
   - 'src/providers/auth/jwt/auth-context'
   - AuthProvider from jwt directory
   - Issuer.JWT usage

2. If the legacy provider IS still used (Issuer.JWT is active):
   Refactor src/providers/auth/jwt/auth-provider.tsx to stop using sessionStorage:
   
   a. Remove line 115: const accessToken = window.sessionStorage.getItem(STORAGE_KEY);
      Replace with: get token from useAuthStore.getState().token
   
   b. Remove line 186: sessionStorage.setItem(STORAGE_KEY, accessToken);
      Replace with: useAuthStore.getState().setAuth({ token: accessToken, ... })
   
   c. Remove line 203: sessionStorage.setItem(STORAGE_KEY, accessToken);
      Replace with: same as (b)
   
   d. Remove line 146: const role = window.sessionStorage.getItem(ROLE_KEY) as Roles;
      Replace with: get role from the user object in auth store
   
   e. Remove the STORAGE_KEY and ROLE_KEY constants entirely

3. If the legacy provider is NOT used (modern Zustand auth is the active path):
   Delete the entire legacy provider directory and all its imports:
   - DELETE: src/providers/auth/jwt/auth-provider.tsx
   - DELETE: src/providers/auth/jwt/auth-context.ts (if exists)
   - DELETE: src/providers/auth/jwt/index.ts (if exists)
   - UPDATE: any file that imports from these paths — remove the import or
     redirect to the modern auth store

4. In BOTH cases, clean up any remaining sessionStorage token references:
   Search the entire codebase for:
   - sessionStorage.getItem('accessToken')
   - sessionStorage.setItem('accessToken'
   - sessionStorage.getItem('STORAGE_KEY')
   - sessionStorage.*token*
   Remove or redirect all to the Zustand auth store.

5. Also fix the migration fallback in auth-store.ts:327-334 that reads from
   sessionStorage. This one-time migration code should have a deadline:
   Add a date check — if current date is past the migration window (e.g., 30 days
   after deployment), skip the sessionStorage read entirely.

FILES TO MODIFY:
- src/providers/auth/jwt/auth-provider.tsx (refactor or delete)
- src/providers/auth/jwt/auth-context.ts (refactor or delete)
- src/lib/stores/auth-store.ts:327-334 (add migration deadline)
- Any files importing from the legacy jwt provider directory

FILES TO POTENTIALLY DELETE:
- src/providers/auth/jwt/auth-provider.tsx
- src/providers/auth/jwt/auth-context.ts
- src/providers/auth/jwt/index.ts

EDGE CASES:
- Ensure the modern auth store's initialize() method handles the case where
  there's no token in memory AND no refresh cookie (first visit) — should
  redirect to login, not crash
- Ensure signOut clears both Zustand state AND the httpOnly cookie
  (via the /api/auth/clear-refresh-token endpoint)
- Race condition: if two tabs are open and one signs out, the other tab's
  in-memory token is stale — the background refresh should detect the
  missing cookie and trigger a sign-out
- Test: XSS cannot access token from sessionStorage, localStorage, cookies,
  or DOM after this fix

DO NOT:
- Move tokens to localStorage (same XSS risk as sessionStorage)
- Add a new storage mechanism — the modern in-memory + httpOnly cookie
  approach is correct; consolidate on it
- Break the auth flow for users who are currently logged in with the
  legacy provider — they should be silently migrated on next page load
```

---

### T3 — Open Redirect on returnTo

```
CONTEXT:
The AuthGuard at src/guards/auth-guard.tsx:36 constructs a returnTo parameter:
  const searchParams = new URLSearchParams({returnTo: window.location.pathname}).toString();

The login page at src/app/auth/login/page.tsx:115-127 ALREADY validates returnTo:
  - Parses with new URL(rawReturnTo, window.location.origin)
  - Rejects if parsed.origin !== window.location.origin
  - Rejects if pathname starts with '//'
  - Returns null on any parse error

This validation is good but has gaps. The auth guard also only sends pathname
(not full href), which limits the attack surface on the guard side.

TASK:
1. Harden the returnTo validation in src/app/auth/login/page.tsx:117-126.
   The current validation is mostly correct but add these additional checks:

   Replace lines 117-127 with:
   ```typescript
   const returnTo = (() => {
     if (!rawReturnTo) return null;
     try {
       // Reject any absolute URL or protocol-relative URL
       if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(rawReturnTo)) return null;
       if (rawReturnTo.startsWith('//')) return null;
       // Must start with exactly one forward slash
       if (!rawReturnTo.startsWith('/')) return null;
       // Parse to validate structure
       const parsed = new URL(rawReturnTo, window.location.origin);
       if (parsed.origin !== window.location.origin) return null;
       // Reject javascript: or data: schemes that might survive URL parsing
       if (/^(javascript|data|vbscript):/i.test(parsed.href)) return null;
       // Only allow path + query + hash (no user:pass@host)
       if (parsed.username || parsed.password) return null;
       return parsed.pathname + parsed.search + parsed.hash;
     } catch {
       return null;
     }
   })();
   ```

2. In src/guards/auth-guard.tsx:36, confirm the guard sends ONLY pathname:
   Current: {returnTo: window.location.pathname}
   This is correct (no search params or hash). Leave unchanged, but add
   a comment explaining why only pathname is sent (security).

3. Search the entire codebase for any OTHER redirect-after-login patterns:
   - Search for: router.push(returnTo, router.replace(returnTo
   - Search for: searchParams.get('returnTo'), searchParams.get('redirect')
   - Search for: searchParams.get('callbackUrl'), searchParams.get('next')
   For each found instance, ensure the same validation is applied. If any
   other page reads returnTo without validation, fix it.

4. Also check src/guards/guest-guard.tsx for similar redirect patterns
   after determining the user IS authenticated (redirect away from login).

FILES TO MODIFY:
- src/app/auth/login/page.tsx:117-127 (harden validation)
- src/guards/auth-guard.tsx:36 (add explanatory comment only)
- Any other files found in step 3 that read returnTo/redirect/callbackUrl

EDGE CASES:
- returnTo = "//evil.com" — must be rejected (protocol-relative URL)
- returnTo = "/\evil.com" — must be rejected (backslash bypass)
- returnTo = "javascript:alert(1)" — must be rejected
- returnTo = "/dashboard?redirect=https://evil.com" — allowed (the query param
  is part of the path, not a redirect instruction)
- returnTo = "/dashboard#<script>" — the hash is harmless in a SPA context but
  the <script> should not execute; this is fine since React doesn't parse hash
- returnTo = "" (empty string) — return null, use default redirect
- returnTo = "/" — valid, redirect to home
- returnTo = "/dashboard/locations/location-details/123/LOC-001/summary" — valid
  deep link, must be preserved

DO NOT:
- Remove the returnTo feature entirely — it's a critical UX pattern
- Use an allowlist of paths — the app has 150+ routes, this is unmaintainable
- Trust the URL constructor alone — it normalizes some attack vectors but
  misses protocol-relative and backslash variants in some browsers
```

---

### T4 — Tenant Confusion via Stale localStorage

```
CONTEXT:
The getTenantId() function at src/lib/api/client.ts:212-221 reads tenant ID
with a localStorage fallback:
  const getTenantId = (): string | null => {
    if (typeof window === 'undefined') return null;
    const authStore = useAuthStore.getState();
    if (authStore.user?.tenantId) {
      return authStore.user.tenantId;
    }
    return localStorage.getItem('tenantId');  // DANGEROUS FALLBACK
  };

The localStorage fallback can return a STALE tenant ID from a previous session
if the auth store hasn't hydrated yet or if the user object is temporarily null
during initialization. This can cause cross-tenant data leakage.

Additionally, tenant ID is written to localStorage at src/lib/api/auth.ts:64:
  safeSetItem('tenantId', response.data.user.tenantId ?? '')

The React Query cache is cleared on tenant switch (src/providers/query-provider.tsx:38-44),
but only if the switch is detected via the Zustand store — not via localStorage.

TASK:
1. Remove the localStorage fallback in getTenantId().
   In src/lib/api/client.ts, replace lines 212-221 with:
   ```typescript
   const getTenantId = (): string | null => {
     if (typeof window === 'undefined') return null;
     const authStore = useAuthStore.getState();
     return authStore.user?.tenantId ?? null;
   };
   ```

2. Remove the localStorage write of tenantId.
   In src/lib/api/auth.ts, find the line:
     safeSetItem('tenantId', response.data.user.tenantId ?? '')
   DELETE this line. The tenant ID should live ONLY in the Zustand user object.

3. Remove any localStorage.getItem('tenantId') reads elsewhere.
   Search the entire codebase for:
   - localStorage.getItem('tenantId')
   - safeGetItem('tenantId')
   - safeLocalGetItem('tenantId')
   For each found instance, replace with:
     useAuthStore.getState().user?.tenantId

4. Add a guard in the Axios request interceptor (src/lib/api/client.ts:72-104).
   If getTenantId() returns null and the request is NOT to an auth endpoint
   (login, register, forgot-password), reject the request with a clear error:
   ```typescript
   const tenantId = getTenantId();
   if (tenantId) {
     config.headers['X-Tenant-Id'] = tenantId;
   } else if (!isAuthEndpoint(config.url)) {
     return Promise.reject(new Error('Tenant context not available. Please sign in again.'));
   }
   ```
   Define isAuthEndpoint as a helper that checks if the URL contains
   /auth/login, /auth/register, /auth/forgot-password, etc.

5. Verify that the React Query cache clear on tenant switch
   (src/providers/query-provider.tsx:38-44) is sufficient:
   - It currently watches useAuthStore(state => state.user?.tenantId)
   - When tenantId changes from A to B, queryClient.clear() is called
   - This is correct. No changes needed.

6. Add tenant ID to ALL React Query key factories (not just user grid).
   Search for query key definitions (patterns like: ['something', params]).
   The user grid already includes tenantKey() in its key factory
   (src/lib/hooks/use-user-grid.ts:29). Verify ALL other query hooks
   do the same. If any are missing the tenant key prefix, add it.

FILES TO MODIFY:
- src/lib/api/client.ts:212-221 (remove localStorage fallback)
- src/lib/api/client.ts:72-104 (add null tenantId guard in interceptor)
- src/lib/api/auth.ts (remove safeSetItem('tenantId', ...))
- Any file that reads tenantId from localStorage

FILES TO NOT MODIFY:
- src/providers/query-provider.tsx (already correct)
- src/lib/hooks/use-user-grid.ts (already has tenant key)

EDGE CASES:
- First login: user object is null until login succeeds — the interceptor must
  allow auth endpoints (login, register) WITHOUT a tenant ID
- Token refresh: during a refresh cycle, the user object is still populated
  (only the token changes), so tenantId remains available
- Page reload: Zustand rehydrates from localStorage (partialize includes user
  with tenantId). The tenantId is available immediately after hydration.
- Workspace switch: if the app supports switching workspaces/tenants within
  the same session, ensure the Zustand user.tenantId updates atomically
  with the query cache clear
- SSR: getTenantId returns null on server — this is correct since all data
  fetching is client-side currently

DO NOT:
- Add tenantId to localStorage as a "backup" — this is the bug we're fixing
- Cache tenantId in a module-level variable — it must always read from
  the Zustand store to reflect tenant switches
- Skip the interceptor guard — failing fast on missing tenant is safer than
  sending an unauthenticated request that might return default-tenant data
```

---

### T5 — Secret Leakage (Hardcoded API Keys)

```
CONTEXT:
Two API keys are hardcoded in src/config.ts (committed to version control):
  Line 30: mapboxConfig.apiKey = 'pk.eyJ1IjoibWFoYW0xMjMi...'
  Line 34: googleMapConfig.apiKey = 'AIzaSyCZqkSL9ka97LrHC4mX_BvWAHvOx53bLLk'

Additionally:
- .npmrc:2 exposes a FontAwesome Pro auth token:
    //npm.fontawesome.com/:_authToken=51997875-3BC0-44A3-9267-246F3539448E
- .env.qa:27-31 has placeholder secrets committed to git:
    NEXTAUTH_SECRET=qa-nextauth-secret-key-change-in-production
    JWT_SECRET=qa-jwt-secret-key-change-in-production
    CSRF_SECRET=qa-csrf-secret-change-in-production
- .env.qa:62 has hardcoded database credentials:
    DATABASE_URL=postgresql://qa_user:qa_password@qa-db...

TASK:
1. Move API keys to environment variables in src/config.ts.
   Replace lines 29-35 with:
   ```typescript
   export const mapboxConfig = {
     apiKey: process.env.NEXT_PUBLIC_MAPBOX_API_KEY || '',
   };

   export const googleMapConfig = {
     apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
   };
   ```

2. Add the new env vars to ALL env files:
   - .env.example — add with placeholder comments:
       NEXT_PUBLIC_MAPBOX_API_KEY=your-mapbox-api-key
       NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
   - .env.local — add with the actual development keys (this file is gitignored)
   - .env.qa — add with QA-specific keys
   - .env.production — add with production keys

3. Fix .npmrc to use environment variable for FontAwesome token.
   Replace .npmrc:2 with:
     //npm.fontawesome.com/:_authToken=${FONTAWESOME_NPM_TOKEN}
   Then ensure FONTAWESOME_NPM_TOKEN is set in:
   - CI/CD environment variables
   - Developer local shell config or .npmrc in home directory (~/.npmrc)
   - Docker build args (update Dockerfile and Dockerfile.production)

4. Remove committed secrets from .env.qa and .env.production.
   These files should NOT contain real secrets. Replace with:
     NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
     JWT_SECRET=${JWT_SECRET}
     CSRF_SECRET=${CSRF_SECRET}
   Or better: add .env.qa and .env.production to .gitignore and use
   a secrets manager (AWS SSM, Vault, etc.) in deployment.
   Keep .env.example as the template with placeholder values.

5. Add .env.qa and .env.production to .gitignore if not already there.
   Check .gitignore for these entries and add if missing.

6. Rotate the exposed keys:
   - Mapbox: Generate a new token at https://account.mapbox.com/
   - Google Maps: Generate a new key at https://console.cloud.google.com/
   - FontAwesome: Regenerate token at https://fontawesome.com/account
   - Restrict new keys by HTTP referrer (Mapbox) or API restriction (Google)
   (This step is manual — note it as a post-merge action item)

FILES TO MODIFY:
- src/config.ts:29-35 (replace hardcoded keys with env vars)
- .env.example (add NEXT_PUBLIC_MAPBOX_API_KEY, NEXT_PUBLIC_GOOGLE_MAPS_API_KEY)
- .env.local (add actual dev keys — gitignored)
- .env.qa (replace hardcoded secrets with env var references)
- .env.production (replace hardcoded secrets with env var references)
- .npmrc (use ${FONTAWESOME_NPM_TOKEN} instead of hardcoded token)
- .gitignore (add .env.qa, .env.production if missing)
- Dockerfile (add FONTAWESOME_NPM_TOKEN as build arg)
- Dockerfile.production (add FONTAWESOME_NPM_TOKEN as build arg)

EDGE CASES:
- Build must NOT fail if env vars are missing — use || '' fallback in config.ts
  and show a console.warn in development if keys are empty
- next.config.js CSP connect-src references map tile domains — ensure those
  domains are still allowed after the key change
- The proxy-image API route (src/app/api/proxy-image/route.ts) may reference
  map tile URLs — verify it still works
- Docker multi-stage builds: the FONTAWESOME_NPM_TOKEN must be available in
  the builder stage (where pnpm install runs), not the runner stage

DO NOT:
- Commit the actual API keys to any file that is tracked by git
- Use NEXT_PUBLIC_ prefix for server-only secrets (NEXTAUTH_SECRET, JWT_SECRET)
- Remove the config.ts exports — other files import mapboxConfig and
  googleMapConfig; only change the value source, not the export shape
```

---

### T6 — Supply Chain (Deprecated Dependencies)

```
CONTEXT:
The project uses react-beautiful-dnd@13.1.1 (package.json:124), which was
deprecated by Atlassian in 2024 and receives no security patches.

It's imported in 8 source files:
- src/sections/dashboard/locations/boardview/column-card.tsx
- src/app/dashboard/ui-mockups/duplicate-board-view/boardview/column-card.tsx
- src/app/dashboard/ui-mockups/duplicate-board-view/boardview/board-view.tsx
- src/components/dropdown-options-manager/dropdown-options-manager.tsx
- src/app/dashboard/tickets/ticket-listings/board-view/boardview/board-view.tsx
- src/app/dashboard/tickets/ticket-listings/board-view/boardview/column-card.tsx
- src/app/dashboard/templates/project/project-plan-builder/projectPlanBuilder.tsx

The maintained community fork is @hello-pangea/dnd, which is a drop-in
replacement with the same API surface.

TASK:
1. Install the replacement:
     pnpm add @hello-pangea/dnd

2. Remove the deprecated package:
     pnpm remove react-beautiful-dnd
     pnpm remove @types/react-beautiful-dnd (if present in devDependencies)

3. Update all 7 source files listed above.
   For each file, change the import:
   FROM: import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
   TO:   import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

   The API is identical — no component or prop changes needed. The type
   definitions are bundled in @hello-pangea/dnd (no separate @types package).

4. Also update any type-only imports:
   FROM: import type { DropResult, DraggableProvided } from 'react-beautiful-dnd';
   TO:   import type { DropResult, DraggableProvided } from '@hello-pangea/dnd';

5. Search for any other references to 'react-beautiful-dnd' in the codebase
   (comments, documentation, test files) and update them.

6. Verify the build succeeds:
     pnpm run type-check
     pnpm run build

FILES TO MODIFY:
- package.json (swap dependency)
- pnpm-lock.yaml (auto-updated by pnpm)
- src/sections/dashboard/locations/boardview/column-card.tsx
- src/app/dashboard/ui-mockups/duplicate-board-view/boardview/column-card.tsx
- src/app/dashboard/ui-mockups/duplicate-board-view/boardview/board-view.tsx
- src/components/dropdown-options-manager/dropdown-options-manager.tsx
- src/app/dashboard/tickets/ticket-listings/board-view/boardview/board-view.tsx
- src/app/dashboard/tickets/ticket-listings/board-view/boardview/column-card.tsx
- src/app/dashboard/templates/project/project-plan-builder/projectPlanBuilder.tsx

EDGE CASES:
- @hello-pangea/dnd v17+ targets React 18+. Since this project uses React 19.2.3,
  use the latest version (v17.x or v18.x) — check compatibility
- If any file uses Droppable's renderClone prop or Draggable's isDragDisabled,
  these APIs are preserved in the fork — no changes needed
- Strict mode: @hello-pangea/dnd handles React.StrictMode correctly (unlike
  the original react-beautiful-dnd which had issues)
- The dropdown-options-manager.tsx may use a simpler DnD pattern (reorder list)
  — verify it still works after the swap

DO NOT:
- Switch to @dnd-kit — it has a completely different API and would require
  rewriting all drag-and-drop components
- Keep react-beautiful-dnd as a peer dependency "just in case"
- Skip the type-check step — import path changes can surface type mismatches
```

---

## Quick Wins

### Q1 — Move Hardcoded API Keys to Env Vars

> Same as [T5 — Secret Leakage](#t5--secret-leakage-hardcoded-api-keys). Refer to that prompt.

---

### Q2 — Harden CSP Headers

```
CONTEXT:
The CSP in next.config.js:64-76 currently includes:
  script-src 'self' 'unsafe-eval' 'unsafe-inline' https://*.googletagmanager.com;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://fonts.gstatic.com;

'unsafe-eval' allows eval() and new Function(), enabling XSS.
'unsafe-inline' allows inline <script> and <style> tags, defeating CSP for scripts.

Emotion (MUI's styling engine) injects <style> tags at runtime, which requires
'unsafe-inline' for style-src. This is acceptable and standard for Emotion-based apps.
However, script-src MUST NOT have 'unsafe-inline' or 'unsafe-eval'.

TASK:
1. Remove 'unsafe-eval' and 'unsafe-inline' from script-src in next.config.js:66.

   Replace line 66:
   FROM: script-src 'self' 'unsafe-eval' 'unsafe-inline' https://*.googletagmanager.com;
   TO:   script-src 'self' https://*.googletagmanager.com;

   NOTE: If the build or runtime breaks because a dependency uses eval():
   - Identify the dependency (check browser console for CSP violations)
   - If it's a dev-only tool, conditionally add 'unsafe-eval' only in development:
     script-src 'self' ${process.env.NODE_ENV === 'development' ? "'unsafe-eval'" : ''} https://*.googletagmanager.com;
   - If it's a production dependency, file a bug against that dependency

2. Keep 'unsafe-inline' for style-src (line 67). This is required by Emotion.
   Document WHY with a comment above the CSP:
   // style-src 'unsafe-inline' is required for Emotion (MUI styling engine) runtime style injection

3. Add a nonce-based approach for any inline scripts if needed in the future.
   Next.js supports CSP nonces via the headers() API. For now, since we're
   removing inline scripts entirely, this isn't needed.

4. Add 'strict-dynamic' if Google Tag Manager needs to load sub-resources:
   script-src 'self' 'strict-dynamic' https://*.googletagmanager.com;
   This allows scripts loaded by GTM to execute without individually
   allowlisting each domain.

5. Also harden other CSP directives while editing:
   Add: object-src 'none';
   Add: worker-src 'self' blob:;  (for Web Workers if used by any dependency)
   Keep existing: frame-ancestors 'none'; base-uri 'self'; form-action 'self';

FILES TO MODIFY:
- next.config.js:64-76 (CSP header value)

EDGE CASES:
- ECharts (dynamically imported) may use new Function() internally — test after
  removing 'unsafe-eval'. If it breaks, wrap the ECharts dynamic import in a
  try-catch and log a warning; or keep 'unsafe-eval' only in development
- DevExtreme may also require eval() — same approach
- Google Tag Manager by default injects inline scripts. 'strict-dynamic' with
  the GTM domain allowlisted should handle this. Test GTM functionality.
- Emotion SSR: the NextAppDirEmotionCacheProvider injects styles via <style>
  tags during SSR. 'unsafe-inline' in style-src covers this.
- PostHog (if activated later) may inject inline scripts — CSP violations
  will alert you before it becomes a security issue

DO NOT:
- Remove 'unsafe-inline' from style-src — this WILL break MUI/Emotion styling
- Add nonce to every inline style — Emotion doesn't support nonce-based styles
  without a custom cache configuration
- Disable CSP entirely as a "fix" — that removes all protection
```

---

### Q3 — Replace Raw img Tags with next/image

```
CONTEXT:
The codebase has 35+ raw <img> tags that bypass next/image optimization
(lazy loading, responsive sizing, AVIF/WebP conversion, blur placeholders).
next/image is already configured with remote patterns for *.augmentgroup.ai
(next.config.js:147-169).

Files already using next/image correctly (21 files) — DO NOT touch these:
  src/sections/dashboard/overview/overview-banner.tsx
  src/sections/dashboard/account/account-general-settings.tsx
  src/app/dashboard/Dashboard.tsx
  src/app/dashboard/Ai-Dashboard.tsx
  (and 17 others)

TASK:
Convert raw <img> tags to next/image Image component in these files:

1. src/components/file-icon.tsx:64
2. src/app/tickets/ticket-listings/approvals/page.tsx:724, 764
3. src/sections/home/home-features.tsx:190
4. src/sections/home/home-code-samples.tsx:114
5. src/app/dashboard/assets/asset-listing/[assetId]/[assetName]/asset-details/media/page.tsx:900
6. src/layouts/dashboard/vertical-layout/side-nav.tsx:658
7. src/sections/dashboard/locations/task-details-drawer.tsx:260, 280, 320, 1397
8. src/sections/dashboard/locations/project-details-drawer.tsx:295
9. src/sections/dashboard/tickets-approval/approval-media-tab.tsx:85, 116
10. src/sections/dashboard/tickets/task-details-drawer.tsx:565, 606, 1497
11. src/layouts/dashboard/language-switch/language-switch.tsx:40
12. src/sections/dashboard/crypto/crypto-card.tsx:46, 129
13. src/sections/dashboard/batches/task-details-drawer.tsx:363, 403, 1747
14. src/sections/dashboard/project/documents/item-icon.tsx:15
15. src/sections/dashboard/file-manager/item-icon.tsx:15

For each file:
  a. Add: import Image from 'next/image';
  b. Replace <img src="..." alt="..." width={...} height={...} />
     with:  <Image src="..." alt="..." width={...} height={...} />
  c. For images without explicit width/height, use the fill prop with a
     positioned parent container:
     <div style={{ position: 'relative', width: '100%', height: 200 }}>
       <Image src="..." alt="..." fill style={{ objectFit: 'cover' }} />
     </div>
  d. For SVG images (src="/assets/augment-logo/augment-logo.svg"), use
     unoptimized prop: <Image src="..." alt="..." unoptimized />
  e. For external URLs (https://flagcdn.com/us.svg, user avatars, etc.),
     add the domain to next.config.js remotePatterns if not already listed.

If an image is purely decorative (no meaningful content), add alt="" and
aria-hidden="true".

FILES TO MODIFY:
- All 15 files listed above
- next.config.js:147-169 (add any new remote domains to remotePatterns)

EDGE CASES:
- Flag SVGs (flagcdn.com/us.svg) are tiny — use unoptimized to avoid
  processing overhead
- User avatar images from the backend (*.augmentgroup.ai) are already in
  remotePatterns — no config change needed
- Language flag icons in language-switch.tsx are local assets (/assets/) —
  next/image handles these natively
- Dynamic src URLs from API responses (e.g., media/page.tsx) need the
  domain in remotePatterns. If the domain varies by tenant, use a
  remotePatterns pattern with a wildcard hostname.
- Some <img> tags may be inside MUI components (Avatar, CardMedia) —
  for these, check if MUI's component prop accepts Image, or keep the
  <img> if MUI manages the rendering

DO NOT:
- Convert <img> tags inside third-party libraries (DevExtreme, FullCalendar)
- Convert <img> tags that are used for base64 data URLs (data:image/...) —
  next/image doesn't optimize data URLs; keep <img> for these
- Add width={0} height={0} as a hack — use the fill prop instead
- Remove loading="lazy" if it's explicitly set — next/image handles lazy
  loading by default
```

---

### Q4 — Add HSTS Header

```
CONTEXT:
The security headers in next.config.js:78-94 include X-Frame-Options,
X-Content-Type-Options, Referrer-Policy, and Permissions-Policy, but
do NOT include Strict-Transport-Security (HSTS). Without HSTS, the app
is vulnerable to SSL stripping attacks on first visit.

TASK:
Add an HSTS header to the security headers array in next.config.js.

In the array returned by getSecurityHeaders() (after the Permissions-Policy
entry at line 92), add:

```javascript
{
  key: 'Strict-Transport-Security',
  value: 'max-age=31536000; includeSubDomains',
},
```

Place it after the Permissions-Policy entry (line 93) and before the
closing bracket of the array (line 94).

FILES TO MODIFY:
- next.config.js:93 (add HSTS header entry to security headers array)

EDGE CASES:
- Do NOT add the 'preload' directive yet — that submits the domain to
  browser preload lists and is IRREVERSIBLE. Only add 'preload' after
  confirming all subdomains support HTTPS.
- max-age=31536000 (1 year) is the industry standard. Do not use shorter
  values in production.
- includeSubDomains ensures qa.augmentgroup.ai and all other subdomains
  also enforce HTTPS.
- For local development (http://localhost:3000), this header is harmless —
  browsers ignore HSTS for localhost.
- Docker healthcheck uses http://localhost:3000/api/health internally —
  this is fine because HSTS only applies to the public-facing domain.

DO NOT:
- Add HSTS conditionally (e.g., only in production) — the header is
  harmless in development and ensures consistent behavior
- Add 'preload' without confirming all subdomains have valid HTTPS certs
- Set max-age to 0 (that disables HSTS)
```

---

### Q5 — Delete Dead/Old/Deprecated Files

```
CONTEXT:
The codebase contains deprecated pages, old implementations, demo pages,
and prototype duplicates that add maintenance burden and developer confusion.
None of these files are imported by active routes.

TASK:
Delete ALL of the following files and directories. Before deleting, verify
each file has NO active imports by searching for its import path.

DEPRECATED DIRECTORY (delete entire tree):
- src/app/dashboard/location-types-deprecated/
  Contains: page.tsx, location-field-setup/[[...slug]]/page.tsx,
  location-field-setup/[[...slug]]/location-field-setup-client.tsx,
  location-field-setup/[[...slug]]/location-tabs/FormJiraStyle.tsx,
  location-field-setup/[[...slug]]/location-tabs/additionalFields.tsx,
  location-field-setup/[[...slug]]/location-tabs/customFields.tsx

OLD IMPLEMENTATION FILES (delete each):
- src/app/auth/login/old.tsx
- src/app/dashboard/page--old.tsx
- src/app/dashboard/templates/project/page-old.tsx
- src/app/dashboard/templates/project/project-details/template-details/page-old.tsx
- src/app/dashboard/tickets/ticket-details/[ticketId]/[ticketCode]/media/page--old.tsx
- src/layouts/auth/old-modern-layout.tsx
- src/sections/dashboard/users/create-user/user-create-form(old).tsx

DEMO/TEST PAGES (delete each):
- src/app/cookie-demo/page.tsx
  (delete the entire src/app/cookie-demo/ directory)

DUPLICATE FILTER VIEWS (delete redundant copies):
- src/custom-components/custom-filter-view/custom-filter-view1.tsx
- src/custom-components/custom-filter-view/custom-filter-view2.tsx
  (keep only custom-filter-view.tsx — the primary implementation)

VERIFICATION STEPS before each deletion:
1. Search for: import.*from.*'<relative-path-to-file>'
2. Search for: require.*'<relative-path-to-file>'
3. Search for the component/function name exported by the file
4. If ANY active import is found, do NOT delete — flag it instead

After deletion, run:
  pnpm run type-check
  pnpm run lint
to verify nothing is broken.

FILES TO DELETE:
- src/app/dashboard/location-types-deprecated/ (entire directory)
- src/app/auth/login/old.tsx
- src/app/dashboard/page--old.tsx
- src/app/dashboard/templates/project/page-old.tsx
- src/app/dashboard/templates/project/project-details/template-details/page-old.tsx
- src/app/dashboard/tickets/ticket-details/[ticketId]/[ticketCode]/media/page--old.tsx
- src/layouts/auth/old-modern-layout.tsx
- src/sections/dashboard/users/create-user/user-create-form(old).tsx
- src/app/cookie-demo/ (entire directory)
- src/custom-components/custom-filter-view/custom-filter-view1.tsx
- src/custom-components/custom-filter-view/custom-filter-view2.tsx

EDGE CASES:
- The file "user-create-form(old).tsx" has parentheses in the name — use
  proper quoting when running git rm: git rm "src/sections/.../user-create-form(old).tsx"
- page--old.tsx has double dashes — this is fine, just ensure the correct path
- If custom-filter-view1.tsx or custom-filter-view2.tsx ARE imported somewhere,
  update the import to use custom-filter-view.tsx instead, then delete
- The location-types-deprecated directory may have its own layout.tsx — ensure
  it's included in the recursive delete

DO NOT:
- Delete ui-mockups/ directory — those are active prototyping pages used by
  the team for design iteration
- Delete the contact/ page without confirming with the team — it may be
  customer-facing
- Delete any file that has active imports without first updating the imports
- Use git rm --force — standard git rm is sufficient
```

---

### Q6 — Remove Unused posthog-js Dependency

```
CONTEXT:
posthog-js@^1.96.1 is listed in package.json:120 but is never imported
in any source file. The analytics hook that would use it is commented out
at src/layouts/root/root.tsx:231: //useAnalytics(gtmConfig);

The env vars NEXT_PUBLIC_POSTHOG_KEY and NEXT_PUBLIC_POSTHOG_HOST exist
in .env files but serve no purpose without the import.

TASK:
1. Remove posthog-js from package.json:
     pnpm remove posthog-js

2. Verify no source files import posthog:
   Search for: import.*posthog
   Search for: require.*posthog
   Search for: from 'posthog
   If any are found, this file should have been the integration point —
   evaluate whether to activate it or remove the import.

3. Clean up the commented-out analytics hook if desired:
   In src/layouts/root/root.tsx:231, the line //useAnalytics(gtmConfig);
   can be removed along with the unused useAnalytics import (if present).
   However, this is optional — the team may want to re-enable analytics later.

4. Leave the NEXT_PUBLIC_POSTHOG_KEY env vars in .env files — they are
   harmless and serve as documentation for future activation.

FILES TO MODIFY:
- package.json:120 (remove posthog-js)
- pnpm-lock.yaml (auto-updated by pnpm)
- OPTIONALLY: src/layouts/root/root.tsx:231 (remove commented analytics hook)

DO NOT:
- Remove the NEXT_PUBLIC_POSTHOG_KEY from env files — it's useful as
  documentation for when analytics is re-enabled
- Remove GTM or other analytics infrastructure — only remove posthog
- Break the build — run pnpm run type-check after removal
```

---

## Medium Fixes

### M1 — Add Server-Side Auth Middleware

```
CONTEXT:
The app has NO middleware.ts file. All route protection is client-side via
AuthGuard (src/guards/auth-guard.tsx) which runs AFTER the full page JS
bundle is served, hydrated, and evaluated. This means:
1. Unauthenticated users briefly receive the protected page's HTML
2. The full JS bundle for the protected page is downloaded and parsed
   before the redirect to /auth/login happens
3. No server-side tenant resolution — tenant ID is only available client-side

The refresh token lives in an httpOnly cookie named 'refresh-token'
(set at src/app/api/auth/set-refresh-token/route.ts:29). The middleware
can read this cookie to determine authentication state.

The app uses standalone output (next.config.js:105) and runs on Node.js
(no edge runtime). Middleware runs at the edge by default in Next.js but
can use Node.js APIs when running standalone.

TASK:
1. Create src/middleware.ts with the following logic:

```typescript
import { NextRequest, NextResponse } from 'next/server';

const PUBLIC_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
  '/auth/reset-password',
  '/auth/create-password',
  '/auth/verify',
  '/auth/profile-setup',
  '/errors/',
  '/api/',
  '/_next/',
  '/favicon.ico',
  '/assets/',
];

const AUTH_PATHS = [
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const refreshToken = request.cookies.get('refresh-token')?.value;
  const isAuthenticated = Boolean(refreshToken);

  // Allow public paths without auth check
  if (PUBLIC_PATHS.some(path => pathname.startsWith(path))) {
    // If user IS authenticated and visiting an auth page (login, register),
    // redirect to dashboard (GuestGuard behavior, server-side)
    if (isAuthenticated && AUTH_PATHS.some(path => pathname.startsWith(path))) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    return NextResponse.next();
  }

  // Protected routes: redirect to login if no refresh token
  if (!isAuthenticated) {
    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('returnTo', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Match all routes except static files and Next.js internals
    '/((?!_next/static|_next/image|favicon.ico|assets/).*)',
  ],
};
```

2. Keep the existing client-side AuthGuard (src/guards/auth-guard.tsx)
   as a SECOND layer of defense. The middleware handles the redirect
   before page HTML is served; the guard handles edge cases where the
   refresh token exists but the access token is expired or invalid.

3. Test these scenarios:
   a. Unauthenticated user visits /dashboard — should redirect to /auth/login?returnTo=/dashboard
   b. Authenticated user visits /auth/login — should redirect to /dashboard
   c. User visits /api/auth/get-refresh-token — should pass through (API route)
   d. User visits /_next/static/... — should pass through (static assets)
   e. User visits /errors/401 — should pass through (error pages are public)
   f. User's refresh token expires — middleware redirects, client-side guard
      also redirects (double safety)

FILES TO CREATE:
- src/middleware.ts

FILES TO NOT MODIFY:
- src/guards/auth-guard.tsx (keep as-is for client-side defense-in-depth)
- src/app/dashboard/layout.tsx (keep withAuthGuard HOC)

EDGE CASES:
- The middleware checks for the EXISTENCE of the refresh-token cookie, not
  its VALIDITY. An expired or tampered refresh token will pass middleware
  but fail at the API level, triggering the client-side refresh flow.
  This is intentional — middleware should be fast and stateless.
- Prefetch requests (Next.js sends RSC payload prefetches) must also be
  handled — the middleware matcher already covers these.
- Static assets under /assets/ must be excluded from auth checks.
- The /api/ prefix must be excluded — API routes handle their own auth
  via the Authorization header.
- Locale-prefixed paths (if i18n routing is enabled later) need to be
  accounted for in the matcher.
- POST requests to /auth/login should pass through — the middleware
  should not redirect form submissions.

DO NOT:
- Validate the JWT in middleware (requires crypto libraries that may not
  be available at the edge; the backend validates on every API call)
- Add tenant resolution to middleware yet — that's a separate concern
  and requires reading the JWT claims
- Remove the client-side guards — they handle cases where the cookie
  exists but the access token is expired
- Use Node.js-specific APIs (fs, crypto) in middleware — even in standalone
  mode, middleware should stay edge-compatible for future flexibility
```

---

### M2 — Generate TypeScript Types from OpenAPI

```
CONTEXT:
The .NET 9 backend exposes API endpoints via CQRS. There are 51 handwritten
TypeScript type files in src/types/ that will inevitably drift from the
backend's actual contracts. No OpenAPI codegen is configured.

TASK:
1. Install openapi-typescript (the modern, maintained generator):
     pnpm add -D openapi-typescript

2. Add a script to package.json:
   ```json
   "generate:types": "openapi-typescript https://YOUR_API_URL/swagger/v1/swagger.json -o src/types/generated/api.ts"
   ```
   Replace YOUR_API_URL with the actual backend URL. If the swagger spec is
   not available as a URL, save it locally and reference the file:
   ```json
   "generate:types": "openapi-typescript ./openapi-spec.json -o src/types/generated/api.ts"
   ```

3. Create the output directory:
     mkdir -p src/types/generated/

4. Run the generator and verify output:
     pnpm run generate:types

5. Add src/types/generated/ to .gitignore if you want to regenerate on every
   build, OR commit it if you want explicit control over type changes.

6. Add a CI step that runs the generator and checks for uncommitted changes:
   ```yaml
   - run: pnpm run generate:types
   - run: git diff --exit-code src/types/generated/
   ```
   This ensures types stay in sync with the backend spec.

7. Gradually migrate existing handwritten types to use generated types:
   For each file in src/types/, compare with the generated output and
   replace manual definitions with imports from src/types/generated/api.ts.
   Start with the most-used types: auth.ts, tickets.ts, assets.ts, locations.ts.

FILES TO MODIFY:
- package.json (add generate:types script)
- .gitignore (optionally add src/types/generated/)

FILES TO CREATE:
- src/types/generated/api.ts (generated output)

FILES TO GRADUALLY MIGRATE (do NOT delete yet — migrate incrementally):
- src/types/auth.ts
- src/types/assets.ts
- src/types/tickets.ts
- src/types/locations.ts
- src/types/user.ts
- (and 46 others over time)

EDGE CASES:
- If the backend doesn't expose a /swagger endpoint, ask the backend team
  to enable it or export the spec as a JSON file
- The .NET backend may use PascalCase for property names while the frontend
  expects camelCase — openapi-typescript preserves the spec's casing.
  If needed, add a transform option or use the Axios response interceptor
  to handle case conversion.
- Some backend endpoints may return non-standard responses (e.g., wrapped
  in ApiResponse<T>) — the generated types should reflect this wrapper.
  If they don't, add a utility type in src/types/api-wrappers.ts.
- Nullable fields in the spec may generate as `Type | null` or `Type | undefined`
  depending on the generator version — configure to match your preference.

DO NOT:
- Delete the existing src/types/ files immediately — they may contain
  frontend-only types (form state, UI state) that don't exist in the backend
- Generate types from a stale/outdated spec — always use the live endpoint
  or the latest committed spec file
- Ignore the generated types and keep hand-writing — that defeats the purpose
```

---

### M3 — Remove Legacy sessionStorage Token Path

> Same as [T2 — Token Theft via Legacy sessionStorage](#t2--token-theft-via-legacy-sessionstorage). Refer to that prompt.

---

### M4 — Add Integration Test Coverage

```
CONTEXT:
The project has only 2 test files:
- src/lib/utils/__tests__/httpClient.test.ts (395 lines)
- src/lib/utils/__tests__/rateLimiter.test.ts (185 lines)

Jest is configured at jest.config.js with an 80% coverage threshold,
but this threshold is not enforced because coverage is near 0%.
Playwright is configured for E2E at playwright.config.ts.
MSW mock handlers exist at tests/mocks/handlers.ts and tests/mocks/server.ts.
A user factory exists at tests/factories/user.factory.ts.

TASK:
Add integration tests for the 6 most critical infrastructure modules.
Each test file should cover the happy path, error cases, and edge cases.

1. Auth Store Tests: src/lib/stores/__tests__/auth-store.test.ts
   - Test: setAuth stores token in memory, user in state
   - Test: clearAuth removes token and user
   - Test: partialize excludes token, expiresAt, sessionExpiry from persistence
   - Test: isSessionExpired returns true when past expiry
   - Test: initialize triggers token refresh via cookie service
   - Test: concurrent setAuth calls don't corrupt state
   - Mock: refreshTokenCookieService, unifiedTokenRefreshManager

2. API Client Tests: src/lib/api/__tests__/client.test.ts
   - Test: request interceptor attaches Bearer token from auth store
   - Test: request interceptor attaches X-Tenant-Id header
   - Test: request interceptor attaches X-Correlation-ID (UUID format)
   - Test: 401 response triggers unified refresh manager
   - Test: retry logic retries GET on 503, does NOT retry POST
   - Test: exponential backoff delays increase correctly
   - Test: in-memory cache returns cached GET response within 5s TTL
   - Test: cache miss after TTL expiry
   - Mock: useAuthStore, unifiedTokenRefreshManager

3. Auth Guard Tests: src/guards/__tests__/auth-guard.test.tsx
   - Test: renders children when isAuthenticated is true
   - Test: redirects to login when isAuthenticated is false
   - Test: includes returnTo param with current pathname in redirect URL
   - Test: waits for Zustand hydration before checking auth
   - Test: shows nothing (null) while checking
   - Mock: useAuthStore, useRouter

4. Admin Permission Guard Tests: src/components/guards/__tests__/admin-permission-guard.test.tsx
   - Test: renders children when user is system admin
   - Test: redirects to not-authorized when user is not admin
   - Test: shows fallback when access denied and not redirecting
   - Test: handles null user gracefully
   - Mock: useAuthStore, useRouter

5. Token Refresh Manager Tests: src/lib/services/__tests__/unified-token-refresh-manager.test.ts
   - Test: single refresh when multiple 401s fire concurrently
   - Test: queued requests are replayed with new token after refresh
   - Test: failed refresh clears auth state and redirects to login
   - Test: background check refreshes 1 minute before expiry
   - Test: stale requests (>30s) are cleaned from queue
   - Mock: authApi, refreshTokenCookieService, requestQueueManager

6. Query Provider Tests: src/providers/__tests__/query-provider.test.tsx
   - Test: creates QueryClient with correct defaults (staleTime, gcTime, retry)
   - Test: clears query cache when tenantId changes
   - Test: does NOT clear cache on first render (empty to value transition)
   - Test: provides QueryClient to children
   - Mock: useAuthStore

For all tests:
- Use @testing-library/react for component tests
- Use jest.mock() for mocking modules
- Use the existing MSW server (tests/mocks/server.ts) for API mocking
- Follow the existing test patterns in httpClient.test.ts

FILES TO CREATE:
- src/lib/stores/__tests__/auth-store.test.ts
- src/lib/api/__tests__/client.test.ts
- src/guards/__tests__/auth-guard.test.tsx
- src/components/guards/__tests__/admin-permission-guard.test.tsx
- src/lib/services/__tests__/unified-token-refresh-manager.test.ts
- src/providers/__tests__/query-provider.test.tsx

FILES TO VERIFY (for test configuration):
- jest.config.js (ensure transform handles TSX, moduleNameMapper for @/ alias)
- package.json (ensure @testing-library/react, @testing-library/jest-dom
  are in devDependencies — install if missing)

EDGE CASES:
- Auth store uses Zustand persist middleware — tests need to mock or
  reset the persist layer between tests (useAuthStore.setState({...}))
- API client creates an Axios instance at module scope — tests may need
  to import a fresh instance or mock axios.create()
- Timer-based tests (background refresh, TTL) should use jest.useFakeTimers()
- React 19 + @testing-library/react may need the latest version (v16+)

DO NOT:
- Mock the database or external services for unit tests — use MSW for
  HTTP mocking and jest.mock for module mocking
- Write snapshot tests — they provide false confidence and break on
  every style change
- Set the coverage threshold below 80% — instead, aim to reach it incrementally
```

---

### M5 — Eliminate any Type Usages

```
CONTEXT:
There are 1,898 'any' type usages across 250 files, despite TypeScript
strict mode being enabled. The worst offenders are:
- src/app/tickets/ticket-listings/listing/page.tsx (62 instances)
- src/app/api/augment-ai/index.ts (55 instances)
- src/app/tickets/ticket-listings/approvals/page.tsx (45 instances)
- src/app/dashboard/analyzer/page.tsx (22 instances)
- src/app/tickets/ticket-details/tickets-tree-data/treeData.ts (15 instances)

TASK:
This is a multi-sprint effort. Start with the highest-impact files.

Phase 1 — API layer types (replace any in API service files):
1. Search src/lib/api/ and src/app/api/ for 'any' type usages
2. For each API function, define proper request/response types using
   the existing DTOs in src/types/ or create new ones
3. Type the Axios responses: AxiosResponse<ProperType> instead of AxiosResponse<any>

Phase 2 — Data grid columns and handlers:
1. Search src/app/dashboard/ for DataGridPremium column definitions using 'any'
2. Replace GridColDef<any> with GridColDef<ProperRowType>
3. Type event handlers: (params: GridCellParams<any>) -> (params: GridCellParams<TicketRow>)

Phase 3 — Component props and state:
1. Search for useState<any>, useRef<any>, useCallback<any>
2. Replace with proper types derived from the component's data flow
3. For event handlers, use React's built-in event types:
   React.ChangeEvent<HTMLInputElement>, React.MouseEvent<HTMLButtonElement>

Add an ESLint rule to prevent NEW any usages:
In .eslintrc.js, add:
  '@typescript-eslint/no-explicit-any': 'warn'
Change to 'error' once existing any usages are below 100.

FILES TO MODIFY (Phase 1 priority):
- src/app/api/augment-ai/index.ts (55 instances)
- src/lib/api/auth.ts
- src/lib/api/notifications.ts
- src/lib/api/tickets.ts
- src/app/api/Users/index.ts
- src/app/api/locations/index.ts

FILES TO MODIFY (Phase 2 priority):
- src/app/tickets/ticket-listings/listing/page.tsx (62 instances)
- src/app/tickets/ticket-listings/approvals/page.tsx (45 instances)
- src/app/dashboard/analyzer/page.tsx (22 instances)
- src/app/tickets/ticket-details/tickets-tree-data/treeData.ts (15 instances)

DO NOT:
- Replace 'any' with 'unknown' everywhere — that's technically correct but
  makes the code harder to work with. Use proper domain types.
- Type external library callbacks incorrectly — check the library's type
  definitions first
- Spend time on any usages in test files or mock data — prioritize
  production code
```

---

### M6 — Dynamic Import Heavy Dependencies

```
CONTEXT:
Several large libraries are statically imported, bloating the initial bundle:
- ApexCharts (~500KB) — used in 10+ chart files
- DevExtreme + devextreme-react (~2MB+) — used in asset type and advanced components
- DHTMLX Gantt (~1MB) — used in Gantt chart pages
- FullCalendar (~400KB) — used in calendar views
- Draft.js + react-draft-wysiwyg (~200KB) — used in rich text editors

ECharts is ALREADY dynamically imported correctly (src/app/dashboard/augment-ai/
components/chart-chat-view.tsx:21) — use that as the pattern reference.

TASK:
For each heavy library, wrap its usage in next/dynamic with ssr: false.

1. APEXCHARTS:
   Search for: import ReactApexChart from 'react-apexcharts'
   or: import Chart from 'react-apexcharts'
   
   In each file, replace:
   ```typescript
   import ReactApexChart from 'react-apexcharts';
   ```
   with:
   ```typescript
   import dynamic from 'next/dynamic';
   const ReactApexChart = dynamic(() => import('react-apexcharts'), {
     ssr: false,
     loading: () => <Skeleton variant="rectangular" height={300} />,
   });
   ```

2. DEVEXTREME:
   Search for: import.*from 'devextreme-react
   
   In each file, replace the static import with:
   ```typescript
   import dynamic from 'next/dynamic';
   const DataGrid = dynamic(
     () => import('devextreme-react/data-grid').then(mod => mod.default || mod),
     { ssr: false, loading: () => <Skeleton variant="rectangular" height={400} /> }
   );
   ```
   Apply same pattern for each DevExtreme component used.

3. DHTMLX GANTT:
   Search for: import.*from 'dhtmlx-gantt'
   
   Wrap the Gantt component:
   ```typescript
   const GanttChart = dynamic(() => import('./gantt-chart-component'), {
     ssr: false,
     loading: () => <Skeleton variant="rectangular" height={500} />,
   });
   ```

4. FULLCALENDAR:
   Search for: import.*from '@fullcalendar
   
   Wrap the FullCalendar component:
   ```typescript
   const FullCalendar = dynamic(() => import('@fullcalendar/react'), {
     ssr: false,
     loading: () => <Skeleton variant="rectangular" height={600} />,
   });
   ```
   Note: FullCalendar plugins (dayGridPlugin, timeGridPlugin, etc.) should
   be imported in the same chunk — create a wrapper component that imports
   both FullCalendar and its plugins, then dynamically import the wrapper.

5. DRAFT.JS / REACT-DRAFT-WYSIWYG:
   Search for: import.*from 'react-draft-wysiwyg'
   Search for: import.*from 'draft-js'
   
   Wrap:
   ```typescript
   const Editor = dynamic(
     () => import('react-draft-wysiwyg').then(mod => mod.Editor),
     { ssr: false, loading: () => <Skeleton variant="rectangular" height={200} /> }
   );
   ```

For ALL dynamic imports:
- Import Skeleton from @mui/material for loading states
- Use appropriate height for the Skeleton based on the component's typical size
- Test that the component renders correctly after dynamic load
- Ensure error boundaries catch load failures

FILES TO MODIFY:
- All files importing react-apexcharts (search and list)
- All files importing devextreme-react (search and list)
- All files importing dhtmlx-gantt (search and list)
- All files importing @fullcalendar (search and list)
- All files importing react-draft-wysiwyg or draft-js (search and list)

EDGE CASES:
- Some components may use named exports — use .then(mod => mod.NamedExport)
- FullCalendar plugins are required at initialization — they must be in the
  same dynamic chunk as FullCalendar itself
- DevExtreme may have CSS imports (import 'devextreme/dist/css/dx.light.css')
  — these should remain static or be imported in a layout/global CSS file
- Draft.js CSS (import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css')
  should remain static
- Some chart components may be used in print/export contexts — ensure
  the dynamic import has resolved before triggering print

DO NOT:
- Dynamically import MUI components — they're already tree-shaken via
  optimizePackageImports
- Dynamically import small utilities (lodash, date-fns) — the overhead
  of the dynamic import outweighs the savings
- Use React.lazy instead of next/dynamic — React.lazy doesn't support
  SSR and doesn't provide loading/error states as cleanly
```

---

## Strategic Fixes

### S1 — Push use client Boundary Down from Root

```
CONTEXT:
The 'use client' directive is at src/layouts/root/root.tsx:1, forcing the
ENTIRE component tree to be client-rendered. The root layout (src/app/layout.tsx)
is the only server component — it reads cookies and renders RootLayout.

RootLayout wraps 8+ levels of providers (lines 233-258):
  NextAppDirEmotionCacheProvider
    -> QueryProvider
      -> UiProvider
        -> UnsavedChangesProvider
          -> LocalizationProvider
            -> AuthProvider
              -> AuthInitializer / CookieInitializer
                -> AuthConsumer
                  -> NotificationProvider
                    -> SettingsProvider
                      -> SettingsConsumer
                        -> ThemeWrapper

ALL of these become client components because root.tsx has 'use client' at line 1.

TASK:
This is a 2-3 week refactoring effort. The goal is to move the 'use client'
boundary as deep as possible so that layout chrome, metadata, and data-fetching
pages can be server components.

Phase 1 — Extract Client Providers:
1. Create src/layouts/root/client-providers.tsx with 'use client' at line 1
2. Move ALL provider nesting from root.tsx into client-providers.tsx
3. Make root.tsx a SERVER component (remove 'use client'):
   ```typescript
   // src/layouts/root/root.tsx — NO 'use client'
   import { ClientProviders } from './client-providers';

   export function RootLayout({ settings, children }) {
     return (
       <ClientProviders settings={settings}>
         {children}
       </ClientProviders>
     );
   }
   ```
4. ClientProviders has 'use client' and wraps the provider tree.
   This doesn't change runtime behavior but establishes the boundary.

Phase 2 — Extract Server-Compatible Layout:
1. The dashboard sidebar navigation (src/layouts/dashboard/vertical-layout/side-nav.tsx)
   could be a server component if it only reads the nav config
2. Breadcrumbs could be a server component
3. Identify which layout components NEED client state (theme toggle,
   sidebar collapse, user menu) and which are purely presentational

Phase 3 — Enable RSC Data Fetching:
1. For data-heavy pages (locations list, tickets list, user list),
   create a server component wrapper that fetches the first page of
   data using the httpOnly refresh cookie
2. Pass the initial data as props to the client component
3. The client component uses React Query with initialData
4. This eliminates the loading spinner on first navigation

Phase 4 — Remove force-dynamic:
1. In src/app/layout.tsx:15, remove `export const dynamic = 'force-dynamic'`
2. The cookies() call at line 47 will still make the root layout dynamic,
   but child routes without cookies() can be static or ISR
3. Auth pages (login, register) can become static — they don't use cookies
4. Error pages can become static

FILES TO CREATE:
- src/layouts/root/client-providers.tsx

FILES TO MODIFY:
- src/layouts/root/root.tsx (remove 'use client', delegate to client-providers)
- src/app/layout.tsx:15 (remove force-dynamic in Phase 4)
- Dashboard layout components (Phase 2, identify which)
- Data-fetching pages (Phase 3, start with locations/tickets/users)

EDGE CASES:
- The Emotion SSR cache (NextAppDirEmotionCacheProvider) must remain in
  the client provider tree — it cannot be a server component
- Theme CSS variables are injected via useEffect in root.tsx:101-186 —
  this must stay client-side
- suppressHydrationWarning on <html> handles the initial theme flash —
  ensure this is preserved
- The settings cookie read at layout.tsx:47 uses `await cookies()` which
  makes the layout dynamic — consider moving settings to a client-side
  read from the cookie to allow static auth pages
- MUI's ThemeProvider must be client-side — it uses React context

DO NOT:
- Remove 'use client' from components that genuinely need client state
  (useEffect, useState, event handlers, browser APIs)
- Move the QueryProvider or AuthProvider to server components — they
  use React context which is client-only
- Break the existing auth flow — ensure AuthGuard still works after
  the refactoring
- Do this all at once — phase it over multiple PRs to limit blast radius
```

---

### S2 — Shared Type Package with Backend

```
CONTEXT:
The .NET 9 backend and the Next.js frontend maintain separate, handwritten
type definitions. The frontend has 51 type files in src/types/ that must
be manually kept in sync with the backend's C# DTOs. There is no shared
package, no OpenAPI codegen, and no automated sync.

TASK:
Create a shared types package that is the single source of truth for
API contracts between the .NET backend and the Next.js frontend.

Option A — OpenAPI Codegen (recommended for monolith backend):
1. Backend team enables Swagger/OpenAPI spec generation (NSwag or Swashbuckle)
2. Frontend runs openapi-typescript to generate TypeScript types from the spec
3. Generated types are committed or published as an npm package
4. See M2 prompt for implementation details

Option B — Monorepo Shared Package (recommended if frontend and backend
are in the same repo or can share a package):
1. Create a packages/shared-types/ directory (or a separate npm package)
2. Define Zod schemas for ALL API contracts:
   ```typescript
   // packages/shared-types/src/tickets.ts
   import { z } from 'zod';
   export const TicketSchema = z.object({
     id: z.string().uuid(),
     code: z.string(),
     summary: z.string().min(1).max(500),
     status: z.enum(['Open', 'InProgress', 'Closed']),
     assigneeId: z.string().uuid().nullable(),
     createdAt: z.string().datetime(),
   });
   export type Ticket = z.infer<typeof TicketSchema>;
   ```
3. Both frontend and backend import from this package
4. Frontend uses Zod schemas for runtime validation on API responses
5. Backend team generates C# classes from the same schemas (or vice versa)

Option C — NSwag (recommended for .NET backends):
1. Install NSwag CLI
2. Generate TypeScript client from the backend's swagger.json:
     nswag openapi2tsclient /input:swagger.json /output:src/types/generated/api-client.ts
3. This generates both types AND a typed HTTP client

For any option, add to CI:
- A step that regenerates types and fails if there are uncommitted changes
- A step that validates the OpenAPI spec hasn't broken backwards compatibility

FILES TO CREATE:
- packages/shared-types/ (if Option B)
- src/types/generated/ (if Option A or C)
- CI pipeline step for type generation validation

FILES TO GRADUALLY DEPRECATE:
- All 51 files in src/types/ (replace with generated/shared types over time)

DO NOT:
- Delete existing types before the generated types are proven correct
- Generate a typed HTTP client that replaces the existing Axios setup —
  types only, keep the existing client infrastructure
- Force the backend team to change their workflow — adapt the generation
  tool to the backend's existing spec format
```

---

### S3 — Distributed Tracing with OpenTelemetry

```
CONTEXT:
The frontend generates a per-request X-Correlation-ID (UUID) at
src/lib/api/client.ts:89, but this is not connected to the .NET backend's
distributed tracing system (likely Jaeger or Zipkin). There is no W3C
traceparent header propagation. PostHog is installed but unused. No
Web Vitals reporting. No Sentry.

The backend uses .NET's Activity/DiagnosticSource for tracing, which
follows the W3C Trace Context standard (traceparent header).

TASK:
1. Install OpenTelemetry JS SDK:
     pnpm add @opentelemetry/api @opentelemetry/sdk-trace-web
     pnpm add @opentelemetry/instrumentation-fetch @opentelemetry/instrumentation-xml-http-request
     pnpm add @opentelemetry/exporter-trace-otlp-http
     pnpm add @opentelemetry/context-zone

2. Create src/lib/services/telemetry.ts:
   ```typescript
   import { WebTracerProvider } from '@opentelemetry/sdk-trace-web';
   import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
   import { FetchInstrumentation } from '@opentelemetry/instrumentation-fetch';
   import { ZoneContextManager } from '@opentelemetry/context-zone';
   import { registerInstrumentations } from '@opentelemetry/instrumentation';
   import { BatchSpanProcessor } from '@opentelemetry/sdk-trace-base';
   import { Resource } from '@opentelemetry/resources';

   export function initTelemetry() {
     const provider = new WebTracerProvider({
       resource: new Resource({
         'service.name': 'augment-ui',
         'service.version': process.env.NEXT_PUBLIC_VERSION || 'unknown',
       }),
     });

     const exporter = new OTLPTraceExporter({
       url: process.env.NEXT_PUBLIC_OTEL_ENDPOINT || '/api/traces',
     });

     provider.addSpanProcessor(new BatchSpanProcessor(exporter));
     provider.register({ contextManager: new ZoneContextManager() });

     registerInstrumentations({
       instrumentations: [
         new FetchInstrumentation({
           propagateTraceHeaderCorsUrls: [
             new RegExp(process.env.NEXT_PUBLIC_API_URL || 'localhost'),
           ],
         }),
       ],
     });
   }
   ```

3. Replace X-Correlation-ID with traceparent header in API client.
   In src/lib/api/client.ts, the OpenTelemetry fetch instrumentation
   automatically adds the traceparent header to all fetch/XHR requests.
   For Axios (which uses XHR), the instrumentation handles it.
   Remove the manual X-Correlation-ID header (line 89) — the trace ID
   from traceparent serves the same purpose with more context.

4. Add Web Vitals reporting:
   Create src/lib/services/web-vitals.ts:
   ```typescript
   import { onCLS, onFID, onLCP, onINP, onTTFB } from 'web-vitals';
   
   export function reportWebVitals() {
     const reportMetric = (metric) => {
       // Send to your analytics/monitoring endpoint
       fetch('/api/metrics', {
         method: 'POST',
         body: JSON.stringify(metric),
         headers: { 'Content-Type': 'application/json' },
       });
     };
     onCLS(reportMetric);
     onLCP(reportMetric);
     onINP(reportMetric);
     onTTFB(reportMetric);
   }
   ```
   Install: pnpm add web-vitals

5. Initialize telemetry in the app:
   In src/layouts/root/root.tsx (or client-providers.tsx after S1),
   add a useEffect that calls initTelemetry() once on mount.

6. Add a /api/traces proxy route if the OTEL collector is not directly
   accessible from the browser:
   Create src/app/api/traces/route.ts that forwards to the OTEL collector.

7. Add NEXT_PUBLIC_OTEL_ENDPOINT to env files.

FILES TO CREATE:
- src/lib/services/telemetry.ts
- src/lib/services/web-vitals.ts
- src/app/api/traces/route.ts (optional proxy)
- src/app/api/metrics/route.ts (Web Vitals collector)

FILES TO MODIFY:
- src/lib/api/client.ts:89 (remove X-Correlation-ID, let OTEL handle it)
- src/layouts/root/root.tsx (initialize telemetry)
- .env.example, .env.local, .env.qa, .env.production (add NEXT_PUBLIC_OTEL_ENDPOINT)
- package.json (add dependencies)
- next.config.js CSP connect-src (add OTEL endpoint domain)

EDGE CASES:
- OpenTelemetry Zone.js context manager may conflict with Angular-style
  zones — this is a React app so it should be fine
- The OTEL collector endpoint must be CORS-enabled for browser requests
- Batch span processor buffers traces — in development, use SimpleSpanProcessor
  for immediate export
- traceparent header format: 00-{traceId}-{spanId}-{flags} — the backend
  must parse this W3C format (standard in .NET 8+)
- Web Vitals should only be reported in production to avoid noise

DO NOT:
- Send traces to a public endpoint without authentication
- Include PII (user email, tenant data) in span attributes — use
  tenant ID and user ID only
- Block page rendering on telemetry initialization — it should be async
  and non-blocking
- Replace the existing API client error logging — telemetry is additive
```

---

*End of Issue Fix Prompts*
