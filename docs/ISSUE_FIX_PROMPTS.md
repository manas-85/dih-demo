# Issue Fix Prompts — Augment-UI

> Generated from **FRONTEND_ARCHITECTURE_AND_SECURITY_REVIEW_Week1.md**
> Each prompt is self-contained, cites exact files/lines, covers edge cases,
> and targets production-ready output.
>
> **Last updated:** 2026-05-05 (re-audit pass)

---

## Table of Contents

- [Threat Model Fixes](#threat-model-fixes)
  - [T1 — XSS via Untrusted HTML](#t1--xss-via-untrusted-html) *(OPEN)*
  - [T2 — Token Theft via Legacy sessionStorage](#t2--token-theft-via-legacy-sessionstorage) *(PARTIALLY FIXED)*
  - [T3 — Open Redirect on returnTo](#t3--open-redirect-on-returnto) **✅ RESOLVED**
  - [T4 — Tenant Confusion via Stale localStorage](#t4--tenant-confusion-via-stale-localstorage) *(OPEN)*
  - [T5 — Secret Leakage (Env Files in Git)](#t5--secret-leakage-env-files-in-git) *(PARTIALLY FIXED — API keys done, env files still exposed)*
  - [T6 — Supply Chain (Deprecated Dependencies)](#t6--supply-chain-deprecated-dependencies) *(OPEN)*
- [Quick Wins](#quick-wins)
  - [Q1 — Move Hardcoded API Keys to Env Vars](#q1--move-hardcoded-api-keys-to-env-vars) **✅ DONE**
  - [Q2 — Harden CSP Headers](#q2--harden-csp-headers) *(PARTIAL — script-src fixed, style-src remains)*
  - [Q3 — Replace Raw img Tags with next/image](#q3--replace-raw-img-tags-with-nextimage) *(OPEN)*
  - [Q4 — Add HSTS Header](#q4--add-hsts-header) **✅ DONE**
  - [Q5 — Delete Dead/Old/Deprecated Files](#q5--delete-deadolddeprecated-files) *(OPEN)*
  - [Q6 — Remove Unused posthog-js Dependency](#q6--remove-unused-posthog-js-dependency) **✅ DONE**
- [Medium Fixes](#medium-fixes)
  - [M1 — Add Server-Side Auth Middleware](#m1--add-server-side-auth-middleware) *(OPEN — P0)*
  - [M2 — Generate TypeScript Types from OpenAPI](#m2--generate-typescript-types-from-openapi) *(OPEN)*
  - [M3 — Remove Legacy sessionStorage Token Path](#m3--remove-legacy-sessionstorage-token-path) *(PARTIAL — main flow cleaned, mock API remains)*
  - [M4 — Add Integration Test Coverage](#m4--add-integration-test-coverage) *(OPEN — zero tests in src/)*
  - [M5 — Eliminate any Type Usages](#m5--eliminate-any-type-usages) *(REGRESSED — 2,208 instances, was 1,898)*
  - [M6 — Dynamic Import Heavy Dependencies](#m6--dynamic-import-heavy-dependencies) *(PARTIAL — ApexCharts/Draft.js/Quill done)*
- [Strategic Fixes](#strategic-fixes)
  - [S1 — Push use client Boundary Down from Root](#s1--push-use-client-boundary-down-from-root) *(OPEN)*
  - [S2 — Shared Type Package with Backend](#s2--shared-type-package-with-backend) *(OPEN)*
  - [S3 — Distributed Tracing with OpenTelemetry](#s3--distributed-tracing-with-opentelemetry) *(OPEN)*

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

### T2 — Token Theft via Legacy sessionStorage *(PARTIALLY FIXED)*

```
STATUS: PARTIALLY FIXED
  - Main auth provider (src/providers/auth/jwt/auth-provider.tsx) has been cleaned
    of sessionStorage token writes.
  - CSP 'unsafe-eval' has been removed from script-src (now 'self' 'strict-dynamic').
  - REMAINING: Mock auth API at src/app/api/auth/index.ts (lines 29-54) still uses
    sessionStorage for mock user persistence with comment: "We use sessionStorage since
    memory storage is lost after page reload. This should be replaced with a server call"
  - REMAINING: auth-store.ts:327-337 has one-time migration fallback from legacy data

CONTEXT:
The primary token exfiltration vectors have been closed. The remaining sessionStorage
usage is in the mock auth API (src/app/api/auth/index.ts) which persists mock user
data in sessionStorage for development/testing. This is a LOW risk if mock routes
are not reachable in production.

TASK:
1. Verify mock auth API routes are NOT reachable in production.
   Check if src/app/api/auth/index.ts is only imported in development builds:
   - Search for imports of this file
   - Check if there's a conditional import based on NODE_ENV
   - If the mock API IS reachable in production, replace sessionStorage with
     an in-memory Map or module-level variable

2. In src/app/api/auth/index.ts, replace sessionStorage usage:
   Replace lines 29-54 with an in-memory store:
   ```typescript
   // In-memory mock user store (cleared on server restart — acceptable for mocks)
   const mockUsers = new Map<string, any>();
   ```
   Update all sessionStorage.getItem/setItem calls to use mockUsers.get/set.

3. Clean up the migration fallback in auth-store.ts:327-337.
   This one-time migration code reads from sessionStorage to migrate legacy data.
   Add a deadline check — the migration window should have expired by now:
   ```typescript
   // Migration deadline: remove after 2026-06-01
   const MIGRATION_DEADLINE = new Date('2026-06-01');
   if (new Date() < MIGRATION_DEADLINE) {
     // existing migration logic
   }
   ```

4. Search for any remaining sessionStorage references across the codebase:
   - sessionStorage.getItem
   - sessionStorage.setItem
   - sessionStorage.removeItem
   For each found instance, determine if it stores sensitive data (tokens, secrets)
   and replace accordingly.

FILES TO MODIFY:
- src/app/api/auth/index.ts (replace sessionStorage with in-memory store)
- src/lib/stores/auth-store.ts:327-337 (add migration deadline)

EDGE CASES:
- The mock auth API's in-memory store will be cleared on server restart —
  this is acceptable for mock data but means mock login state doesn't
  survive page reloads. If persistence is needed for DX, use a temporary
  file or SQLite in development only.
- The migration fallback should fail gracefully if sessionStorage is empty

DO NOT:
- Remove the mock auth API entirely — it's used for development
- Move tokens to localStorage (same XSS risk as sessionStorage)
- Skip the migration deadline — stale migration code accumulates tech debt
```

---

### T3 — Open Redirect on returnTo ✅ RESOLVED

```
STATUS: RESOLVED
The login page at src/app/auth/login/page.tsx:116-127 now validates returnTo with:
  - new URL(rawReturnTo, window.location.origin) parsing
  - Same-origin check: parsed.origin !== window.location.origin → reject
  - Path safety: !pathname.startsWith('/') || pathname.startsWith('//') → reject
  - try/catch fallback to null on any parse error

This validation is comprehensive and covers the attack vectors listed below.

NO FURTHER ACTION REQUIRED.

Previously covered edge cases (all handled):
- "//evil.com" — rejected (protocol-relative URL)
- "javascript:alert(1)" — rejected (parse error / origin mismatch)
- "" (empty string) — returns null, uses default redirect
- "/dashboard/locations/..." — valid deep link, preserved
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

### T5 — Secret Leakage (Env Files in Git) *(PARTIALLY FIXED)*

```
STATUS: PARTIALLY FIXED
  ✅ DONE: API keys moved to env vars in src/config.ts:30-36 (now uses
     process.env.NEXT_PUBLIC_MAPBOX_API_KEY and NEXT_PUBLIC_GOOGLE_MAPS_API_KEY)
  ✅ DONE: HSTS header added (next.config.js:98-100)
  ❌ REMAINING: .env.qa and .env.production are committed to git and NOT in .gitignore
  ❌ REMAINING: .npmrc exposes FontAwesome Pro auth token
  ❌ REMAINING: Previous hardcoded API keys still exist in git history
  ❌ REMAINING: CSRF_SECRET defined in env/types but never consumed

CONTEXT:
The primary API key exposure has been resolved. The remaining risk is that .env.qa
and .env.production files are committed to version control, exposing:
  - NEXTAUTH_SECRET, JWT_SECRET, CSRF_SECRET (placeholder values)
  - DATABASE_URL with QA database credentials
  - Other environment-specific configuration
The .gitignore (line 33) only ignores `.env` (generic), not environment-specific variants.

TASK:
1. Add .env.qa and .env.production to .gitignore.
   In .gitignore, after the existing `.env` entry (line 33), add:
   ```
   .env.qa
   .env.production
   .env.staging
   .env.*.local
   ```

2. Remove .env.qa and .env.production from git tracking (keep files locally):
     git rm --cached .env.qa .env.production
   This removes them from version control without deleting the local files.
   Commit this change.

3. Create .env.example (if it doesn't exist or update it) as the template:
   Copy the structure from .env.qa but replace all secret values with placeholders:
   ```
   # Authentication
   NEXTAUTH_SECRET=<generate-a-random-secret>
   JWT_SECRET=<generate-a-random-secret>

   # API
   NEXT_PUBLIC_API_URL=http://localhost:8000
   NEXT_PUBLIC_MAPBOX_API_KEY=<your-mapbox-key>
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=<your-google-maps-key>

   # Database (server-only — not NEXT_PUBLIC_)
   DATABASE_URL=postgresql://user:password@localhost:5432/augment
   ```

4. Fix .npmrc to use environment variable for FontAwesome token.
   Replace the hardcoded token line with:
     //npm.fontawesome.com/:_authToken=${FONTAWESOME_NPM_TOKEN}
   Ensure FONTAWESOME_NPM_TOKEN is set in CI/CD and developer environments.

5. Remove the unused CSRF_SECRET.
   - Remove from src/types/global.d.ts (line 28)
   - Remove from .env.example
   - If CSRF protection is planned, implement it; otherwise clean up the dead reference

6. Post-merge action items (manual):
   - Rotate ALL secrets that were in .env.qa and .env.production
   - Consider scrubbing git history with BFG Repo-Cleaner for the previously
     hardcoded API keys and env file secrets
   - Restrict Mapbox/Google Maps API keys via provider consoles (HTTP referrer)

FILES TO MODIFY:
- .gitignore (add .env.qa, .env.production, .env.staging, .env.*.local)
- .npmrc (use ${FONTAWESOME_NPM_TOKEN} instead of hardcoded token)
- src/types/global.d.ts:28 (remove CSRF_SECRET if unused)
- Dockerfile, Dockerfile.production (add FONTAWESOME_NPM_TOKEN as build arg)

FILES TO UNTRACK:
- .env.qa (git rm --cached)
- .env.production (git rm --cached)

FILES TO CREATE/UPDATE:
- .env.example (template with placeholder values)

EDGE CASES:
- git rm --cached does NOT delete local files — developers keep their copies
- Other team members will need to recreate .env.qa locally from .env.example
  after pulling this change — communicate this in the PR description
- Docker builds that copy .env.qa into the image will need updating to use
  runtime environment variables instead
- CI/CD pipelines that rely on committed env files must switch to secret
  management (GitHub Actions secrets, AWS SSM, etc.)

DO NOT:
- Delete .env.qa and .env.production locally — only untrack from git
- Commit new secrets to any tracked file
- Use NEXT_PUBLIC_ prefix for server-only secrets
- Skip the secret rotation — exposed secrets must be considered compromised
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

### Q1 — Move Hardcoded API Keys to Env Vars ✅ DONE

```
STATUS: RESOLVED
API keys moved to NEXT_PUBLIC_MAPBOX_API_KEY and NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
env vars in src/config.ts:30-36. No hardcoded keys remain in source.

Remaining work (env files in git) is tracked under T5.
NO FURTHER ACTION REQUIRED for this item.
```

---

### Q2 — Harden CSP Headers *(PARTIAL)*

```
STATUS: PARTIALLY FIXED
  ✅ DONE: 'unsafe-eval' removed from script-src
  ✅ DONE: 'strict-dynamic' added to script-src
  ✅ DONE: Comment added explaining Emotion requirement for style-src 'unsafe-inline'
  ❌ REMAINING: style-src still has 'unsafe-inline' (required by Emotion/MUI)

CONTEXT:
The CSP in next.config.js:61-80 has been improved:
  script-src 'self' 'strict-dynamic' https://*.googletagmanager.com;
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://fonts.gstatic.com;
  // Comment at line 64: "required for Emotion (MUI styling engine) runtime style injection"

The script-src is now properly hardened. The style-src 'unsafe-inline' is an
accepted trade-off for Emotion-based apps — it cannot be removed without switching
MUI's styling engine to CSS extraction (a strategic change).

REMAINING TASK (OPTIONAL — low ROI):
1. Investigate Emotion CSS extraction for CSP-compliant style injection.
   This would involve:
   - Configuring Emotion to use CSS extraction instead of runtime injection
   - Using the @emotion/css package with extractCritical
   - Adding a nonce to extracted style tags
   This is a LOW PRIORITY change — the current 'unsafe-inline' for styles is
   industry-standard for Emotion-based apps and the attack surface is limited
   to style injection (not script execution).

2. Monitor for CSP violations in production.
   Add a report-uri or report-to directive to the CSP:
   ```
   report-uri /api/csp-report;
   ```
   Create a /api/csp-report endpoint that logs violations for monitoring.

NO FURTHER ACTION REQUIRED unless moving to CSS extraction.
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

### Q4 — Add HSTS Header ✅ DONE

```
STATUS: RESOLVED
HSTS header added at next.config.js:98-100:
  Strict-Transport-Security: max-age=31536000; includeSubDomains

NO FURTHER ACTION REQUIRED.

NOTE: Verify the securityHeaders array is wired into the nextConfig.headers()
function (the headers() function should NOT be commented out). If it is
commented out, the headers are defined but never sent to clients.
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

### Q6 — Remove Unused posthog-js Dependency ✅ DONE

```
STATUS: RESOLVED
posthog-js has been removed from package.json. No imports remain in the codebase.

NO FURTHER ACTION REQUIRED.

NOTE: No replacement observability was added. Consider adding Sentry,
OpenTelemetry, or Web Vitals reporting (see S3 — Distributed Tracing).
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

### M3 — Remove Legacy sessionStorage Token Path *(PARTIAL)*

> Main auth flow cleaned. Remaining work tracked under [T2](#t2--token-theft-via-legacy-sessionstorage).
> Key remaining items: mock auth API sessionStorage usage, auth-store migration deadline.

---

### M4 — Add Integration Test Coverage *(OPEN — zero tests in src/)*

```
CONTEXT:
The project has NO test files in src/. The previous 2 test files
(httpClient.test.ts and rateLimiter.test.ts) appear to have been removed
or relocated. Effectively zero test coverage.

Jest is configured at jest.config.js with an 80% coverage threshold,
but this threshold cannot be met with zero tests.
Playwright is configured for E2E at playwright.config.ts.
MSW mock handlers may exist at tests/mocks/handlers.ts and tests/mocks/server.ts.
A user factory may exist at tests/factories/user.factory.ts.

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

### M5 — Eliminate any Type Usages *(REGRESSED)*

```
STATUS: REGRESSED
  Previous count: 1,898 instances across 250 files
  Current count:  2,208 instances across 250 files (+310 instances)
  New feature code is being written with 'any' types, actively eroding
  TypeScript safety. This needs both cleanup AND prevention.

CONTEXT:
There are now 2,208 'any' type usages across 250 files, despite TypeScript
strict mode being enabled. The count has INCREASED by 310 since the last audit,
indicating new code is being written without proper typing.

TASK:
This is a multi-sprint effort. The FIRST priority is preventing NEW any usages,
THEN cleaning up existing ones.

Phase 0 — PREVENT NEW any (do this FIRST):
1. Add an ESLint rule to flag new any usages:
   In the ESLint config, add:
     '@typescript-eslint/no-explicit-any': 'warn'
   This immediately makes all existing any usages visible as warnings
   and prevents new ones from being introduced silently.

2. Add a CI check that fails if the any count increases:
   ```bash
   # In CI pipeline
   ANY_COUNT=$(grep -r ": any\|as any\|<any>" src/ --include="*.ts" --include="*.tsx" | wc -l)
   if [ "$ANY_COUNT" -gt 2208 ]; then
     echo "ERROR: any type count increased to $ANY_COUNT (threshold: 2208)"
     exit 1
   fi
   ```
   Ratchet the threshold DOWN as cleanup progresses.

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

FILES TO MODIFY (Phase 0 — immediate):
- ESLint config (add @typescript-eslint/no-explicit-any: warn)
- CI pipeline config (add any count ratchet check)

FILES TO MODIFY (Phase 1 priority):
- src/app/api/augment-ai/index.ts (55+ instances)
- src/lib/api/auth.ts
- src/lib/api/notifications.ts
- src/lib/api/tickets.ts
- src/app/api/Users/index.ts
- src/app/api/locations/index.ts

FILES TO MODIFY (Phase 2 priority):
- src/app/tickets/ticket-listings/listing/page.tsx (62+ instances)
- src/app/tickets/ticket-listings/approvals/page.tsx (45+ instances)
- src/app/dashboard/analyzer/page.tsx (22+ instances)
- src/app/tickets/ticket-details/tickets-tree-data/treeData.ts (15+ instances)

DO NOT:
- Replace 'any' with 'unknown' everywhere — that's technically correct but
  makes the code harder to work with. Use proper domain types.
- Type external library callbacks incorrectly — check the library's type
  definitions first
- Spend time on any usages in test files or mock data — prioritize
  production code
- Set the ESLint rule to 'error' immediately — that would block all builds.
  Start with 'warn', change to 'error' once count is below 500.
```

---

### M6 — Dynamic Import Heavy Dependencies *(PARTIAL)*

```
STATUS: PARTIALLY FIXED
  ✅ DONE: react-apexcharts — dynamically imported in src/components/chart.tsx
  ✅ DONE: react-draft-wysiwyg / Draft.js — dynamically imported in src/components/draft-editor.tsx
  ✅ DONE: react-quill — dynamically imported in src/components/quill-editor.tsx
  ❌ REMAINING: DevExtreme + devextreme-react (~2MB+) — still statically imported
  ❌ REMAINING: DHTMLX Gantt (~1MB) — still statically imported
  ❌ REMAINING: FullCalendar (~400KB) — still statically imported

CONTEXT:
Three of the five heavy libraries have been wrapped in next/dynamic. The remaining
three (DevExtreme, DHTMLX Gantt, FullCalendar) are still statically imported and
account for an estimated ~3.4MB of unoptimized bundle weight.

TASK:
For each remaining heavy library, wrap its usage in next/dynamic with ssr: false.

1. DEVEXTREME:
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

2. DHTMLX GANTT:
   Search for: import.*from 'dhtmlx-gantt'
   
   Wrap the Gantt component:
   ```typescript
   const GanttChart = dynamic(() => import('./gantt-chart-component'), {
     ssr: false,
     loading: () => <Skeleton variant="rectangular" height={500} />,
   });
   ```

3. FULLCALENDAR:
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

For ALL dynamic imports:
- Import Skeleton from @mui/material for loading states
- Use appropriate height for the Skeleton based on the component's typical size
- Test that the component renders correctly after dynamic load
- Ensure error boundaries catch load failures
- Follow the established pattern from src/components/chart.tsx (ApexCharts)
  and src/components/draft-editor.tsx (Draft.js) as references

FILES TO MODIFY:
- All files importing devextreme-react (search and list)
- All files importing dhtmlx-gantt (search and list)
- All files importing @fullcalendar (search and list)

EDGE CASES:
- Some components may use named exports — use .then(mod => mod.NamedExport)
- FullCalendar plugins are required at initialization — they must be in the
  same dynamic chunk as FullCalendar itself
- DevExtreme may have CSS imports (import 'devextreme/dist/css/dx.light.css')
  — these should remain static or be imported in a layout/global CSS file
- Some chart components may be used in print/export contexts — ensure
  the dynamic import has resolved before triggering print

DO NOT:
- Re-do ApexCharts, Draft.js, or Quill — these are already dynamically imported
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

## Progress Summary (2026-05-05 Re-audit)

| Item | Status | Notes |
|------|--------|-------|
| **T1** — XSS via Untrusted HTML | OPEN | DOMPurify config and secondary path audit still needed |
| **T2** — Token Theft via sessionStorage | PARTIAL | Main auth cleaned; mock API and migration fallback remain |
| **T3** — Open Redirect on returnTo | **✅ DONE** | Same-origin validation implemented |
| **T4** — Tenant Confusion | OPEN | localStorage fallback still present |
| **T5** — Secret Leakage | PARTIAL | API keys fixed; .env files in git, .npmrc token remain |
| **T6** — Supply Chain | OPEN | react-beautiful-dnd still in use |
| **Q1** — API Keys to Env Vars | **✅ DONE** | config.ts now uses NEXT_PUBLIC_* env vars |
| **Q2** — Harden CSP | PARTIAL | script-src hardened; style-src unsafe-inline remains (Emotion) |
| **Q3** — Replace raw img tags | OPEN | 35 raw img tags still present |
| **Q4** — HSTS Header | **✅ DONE** | Added to next.config.js security headers |
| **Q5** — Delete Dead Files | OPEN | All 7 old files + deprecated dir still present |
| **Q6** — Remove posthog-js | **✅ DONE** | Removed from package.json |
| **M1** — Auth Middleware | OPEN | No middleware.ts exists (P0) |
| **M2** — OpenAPI Codegen | OPEN | No codegen configured |
| **M3** — sessionStorage Cleanup | PARTIAL | See T2 |
| **M4** — Test Coverage | OPEN | Zero test files in src/ |
| **M5** — Eliminate any Types | **REGRESSED** | 2,208 instances (was 1,898, +310) |
| **M6** — Dynamic Imports | PARTIAL | 3/5 libraries done; DevExtreme, Gantt, FullCalendar remain |
| **S1** — Push use client Down | OPEN | 'use client' still at root |
| **S2** — Shared Type Package | OPEN | No shared types infrastructure |
| **S3** — Distributed Tracing | OPEN | No OTEL, Sentry, or Web Vitals |

**Completed: 4 items** (T3, Q1, Q4, Q6)
**Partially fixed: 5 items** (T2, T5, Q2, M3, M6)
**Open: 8 items** (T1, T4, T6, Q3, Q5, M1, M2, M4)
**Regressed: 1 item** (M5)
**Strategic (untouched): 3 items** (S1, S2, S3)

---

*End of Issue Fix Prompts — Last updated 2026-05-05*
