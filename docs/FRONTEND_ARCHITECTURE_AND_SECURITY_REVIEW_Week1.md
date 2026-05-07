# Augment-UI — Comprehensive Frontend Audit Report

**Date:** 2026-05-05  
**Last reviewed:** 2026-05-07 *(codebase synced to `middleware-setup`; working tree matched this review)*  
**Reviewer:** Principal Frontend Architect + Web Security Engineer
**Stack:** Next.js 16 (App Router) · React 19 · TypeScript 5.9 · MUI v5 · Zustand · TanStack React Query v5
**Backend:** .NET 9 modular-monolith SaaS (JWT + refresh tokens, RBAC + ABAC, database-per-tenant, CQRS, Kafka, PostgreSQL/Redis)

---

## Part 1 — Application Inventory

### 1a. Project Topology

| Aspect | Value | Evidence |
|--------|-------|---------|
| Next.js | 16.0.7 | `package.json:117` |
| React | 19.2.3 | `package.json:122` |
| TypeScript | 5.9.3, `strict: true` | `package.json:193`, `tsconfig.json:33` |
| Router | **App Router only** | `src/app/` exists; no `src/pages/` directory |
| Rendering | **Force-dynamic (SSR)** globally | `src/app/layout.tsx:15`: `export const dynamic = 'force-dynamic'` |
| Package manager | pnpm | `pnpm-lock.yaml` present; `Dockerfile:8`: `corepack enable pnpm` |
| Node version | 22 (Alpine) | `Dockerfile:2`: `node:22-alpine`; no `.nvmrc` or `engines` field |
| Build output | Standalone | `next.config.js:105`: `output: 'standalone'` |
| Edge runtime | None | No `runtime = 'edge'` exports found in any route |
| Hosting | Docker (self-hosted) | `Dockerfile`, `Dockerfile.production`, `docker-compose.yml` with Traefik reverse proxy for `qa.augmentgroup.ai` |
| Middleware | **Yes (cookie gate)** | Root `middleware.ts`: redirects unauthenticated requests using httpOnly `refresh-token` cookie presence; public path allowlist; guest-only auth routes redirect to dashboard when session exists |

**Folder structure:**
```
src/
  app/           # App Router routes (150 pages, 67 layouts, 7 API routes)
  components/    # 89 shared UI components
  custom-components/ # 52 domain-specific MUI wrappers
  sections/      # 426 feature-specific page sections
  layouts/       # 97 layout shells (root, dashboard, auth)
  lib/           # API client, hooks, stores, services, utils
  types/         # 51 DTO/type files
  theme/         # MUI theme configuration
  providers/     # Auth, Query, Theme providers
  locales/       # i18n translations (en, de, es)
  guards/        # Auth and guest guards
  styles/        # Global styles
  paths.ts       # Single source of truth for routes
  config.ts      # App configuration
```

**TypeScript strictness** (`tsconfig.json:33-40`):
- `strict: true`, `strictNullChecks: true`, `noImplicitAny: true`
- Weakened: `strictPropertyInitialization: false`, `noImplicitReturns: false`, `noUncheckedIndexedAccess: false`

**Rendering mode: every route is dynamic SSR.** The root layout's `force-dynamic` export cascades to all descendants. No `generateStaticParams`, no `revalidate` exports, no ISR or SSG anywhere. Zero server actions (`'use server'` not found). All data fetching happens client-side via React Query or useEffect.

---

### 1b. Routing & Pages

**150 page.tsx files total.** Representative routes:

| Path | File | Mode | Auth | Data Sources | Layout(s) | Boundaries | Metadata |
|------|------|------|------|--------------|-----------|------------|----------|
| `/` | `src/app/page.tsx` | CSR | Public | None | Root | loading, error, not-found | Static (root) |
| `/auth/login` | `src/app/auth/login/page.tsx` | CSR | GuestGuard | POST /auth/login | Root -> Auth (GuestGuard + IssuerGuard) | — | Static (root) |
| `/dashboard` | `src/app/dashboard/page.tsx` | CSR | AuthGuard | Various | Root -> Dashboard (withAuthGuard) | — | Static (root) |
| `/dashboard/locations` | `src/app/dashboard/locations/page.tsx` | CSR | AuthGuard | GET /locations | Root -> Dashboard | loading, error | Static (root) |
| `/dashboard/locations/location-details/[id]/[locationCode]/summary` | `src/app/dashboard/locations/location-details/[id]/[locationCode]/summary/page.tsx` | CSR | AuthGuard | GET /locations/:id | Root -> Dashboard -> Location detail | loading | Static (root) |
| `/dashboard/tickets` | `src/app/dashboard/tickets/page.tsx` | CSR | AuthGuard | GET /tickets | Root -> Dashboard -> Tickets | — | Static (root) |
| `/dashboard/asset-types` | `src/app/dashboard/asset-types/page.tsx` | CSR | AuthGuard + **AdminPermissionGuard** | GET /asset-types | Root -> Dashboard | — | Static (root) |
| `/dashboard/user-group/listings/users` | `src/app/dashboard/user-group/listings/users/page.tsx` | CSR | AuthGuard + **AdminPermissionGuard** | GET /users | Root -> Dashboard -> User Group | error | Static (root) |
| `/dashboard/augment-ai` | `src/app/dashboard/augment-ai/page.tsx` | CSR | AuthGuard | POST /augment-ai | Root -> Dashboard | — | Static (root) |
| `/dashboard/ui-mockups/*` | Various | CSR | AuthGuard | None (mock data) | Root -> Dashboard | — | Static (root) |

**Key observations:**
- **All 150 pages are CSR** — every page uses `'use client'`. Despite being in the App Router, zero pages leverage RSC for data fetching.
- **Only root layout exports metadata** (`src/app/layout.tsx:17-32`). No per-page `generateMetadata`. SEO is absent.
- **13 pages use AdminPermissionGuard** for system-admin-only access.
- **Loading boundaries cover ~13% of routes** (19/150). Major segments like `/dashboard`, `/dashboard/projects`, `/dashboard/tickets` have no loading.tsx.
- **Error boundaries cover ~5%** (8 error.tsx files). Most routes fall through to the root error boundary.
- **1 not-found.tsx** at root level only.

**API routes** (7 total under `src/app/api/`):

| Route | Method | Purpose | File |
|-------|--------|---------|------|
| `/api/auth/set-refresh-token` | POST | Set httpOnly refresh cookie | `src/app/api/auth/set-refresh-token/route.ts` |
| `/api/auth/get-refresh-token` | GET | Read refresh cookie | `src/app/api/auth/get-refresh-token/route.ts` |
| `/api/auth/clear-refresh-token` | POST | Clear refresh cookie on logout | `src/app/api/auth/clear-refresh-token/route.ts` |
| `/api/proxy-image` | GET | Authenticated image proxy | `src/app/api/proxy-image/route.ts` |
| `/api/log-error` | POST | Client error logging | `src/app/api/log-error/route.ts` |
| `/api/docs` | GET | Serve documentation files | `src/app/api/docs/route.ts` |
| `/api/dev-logging-demo` | — | Dev demo | `src/app/api/dev-logging-demo/route.ts` |

**Note:** `src/app/api/orchestrator/index.ts` is a **client-side orchestrator API helper** (SSE + REST for chat history), not a Next.js Route Handler — it does not add an `/api/orchestrator` HTTP route. The seven `route.ts` entries above remain the only App Router API routes.

### 1c. Component Inventory

**Reusable / Shared Components** (top 15 by significance):

| Name | File | Purpose | Typed Props | MUI Primitives | Stories | Usage |
|------|------|---------|-------------|----------------|---------|-------|
| SafeHtml | `src/components/safe-html.tsx` | XSS-safe HTML rendering | Yes | Box | Yes | Wide |
| FileDropzone | `src/components/file-dropzone.tsx` | File upload drag-and-drop | Yes | Box, Typography | Yes | Wide |
| FileIcon | `src/components/file-icon.tsx` | MIME-type file icons | Yes | — | Yes | Wide |
| QuillEditor | `src/components/quill-editor.tsx` | Rich text editor wrapper | Yes | Box | Yes | Moderate |
| SeverityPill | `src/components/severity-pill.tsx` | Status badge | Yes | — | Yes | Wide |
| PropertyList/Item | `src/components/property-list.tsx` | Key-value display | Yes | List | Yes | Wide |
| ErrorBoundary | `src/components/error-boundary.tsx` | React error boundary | Yes | — | Yes | Moderate |
| Scrollbar | `src/components/scrollbar.tsx` | Custom scrollbar wrapper | Yes | — | Yes | Wide |
| RouterLink | `src/components/router-link.tsx` | Next.js Link wrapper | Yes | — | Yes | Wide |
| DropdownOptionsManager | `src/components/dropdown-options-manager/` | Dynamic dropdown config | Yes | Dialog, TextField | — | Moderate |
| AIModuleSwitcher | `src/components/ai-module-switcher.tsx` | AI module navigation | Yes | Tabs | Yes | Limited |
| BannerComponent | `src/components/bannercomponent/` | Alert/promo banner | Yes | Alert, Box | Yes | Moderate |
| ChatInterface | `src/components/chat/ChatInterface.tsx` | Chat widget | Yes | Box, TextField | — | Limited |
| AdminPermissionGuard | `src/components/guards/admin-permission-guard.tsx` | Admin-only wrapper | Yes | — | Yes | 13 pages |
| PasswordExpiryGuard | `src/components/guards/password-expiry-guard.tsx` | Password expiry check | Yes | — | — | Root layout |

**Custom Components** (`src/custom-components/`, 52 files, 30 subdirectories):

| Name | File | Quality | Notes |
|------|------|---------|-------|
| AsyncSearchFilterInput | `src/custom-components/async-search-filter-input/` | High | Debounced async autocomplete, request cancellation |
| CustomFilterView | `src/custom-components/custom-filter-view/` | High | Accordion + tabs + date + checkbox filter builder |
| AccordianComponent | `src/custom-components/custom-accordian/` | Good | Accordion with permission management |
| DataGridStyles | `src/custom-components/custom-datagridpro/dataGridStyles.tsx` | Good | Viewport-optimized sx styles with `contentVisibility: 'auto'` |
| CustomToolbar | `src/custom-components/custom-datagridpro/custom-toolbar/` | Good | DataGrid toolbar with export/filter actions |

**Flags:**
- **Duplicate filter views**: `custom-filter-view.tsx`, `custom-filter-view1.tsx`, `custom-filter-view2.tsx` — three versions in the same directory
- **Duplicate accordions**: `GenericAccordion.tsx` and `GenericAccordionV2.tsx` in `src/app/dashboard/templates/project/project-details/template-details/`
- **Business logic in pages**: `src/app/dashboard/asset-types/page.tsx` contains inline `fetchAssetTypes()` with axios calls rather than using a hook or service
- **World map component**: `src/sections/dashboard/ecommerce/ecommerce-world-map.tsx` is 25,573 lines — likely contains embedded GeoJSON data that should be a separate asset

---

### 1d. State, Data, and Caching

**Server state: TanStack React Query v5**
- Config: `src/providers/query-provider.tsx:12-30` — `staleTime: 60s`, `gcTime: 5min`, `retry: 3` (queries) / `1` (mutations), `refetchOnWindowFocus: false`
- Query key factory pattern with tenant scoping (`use-user-grid.ts:29-34`)
- Query cache cleared on tenant switch (`query-provider.tsx:38-44`)
- 2 grid query hooks, 10+ mutation hooks

**Client state: Zustand (8 stores)**

| Store | File | Middleware | Persisted |
|-------|------|-----------|-----------|
| useAppStore | `src/lib/stores/app-store.ts` | devtools, persist | Partial (theme, sidebar) |
| useAuthStore | `src/lib/stores/auth-store.ts` | devtools, persist | Partial (**excludes tokens**) |
| useNotificationStore | `src/lib/stores/notification-store.ts` | devtools | No |
| useChatStore | `src/lib/stores/chat-store.ts` | devtools, immer | No |
| useCalendarStore | `src/lib/stores/calendar-store.ts` | devtools, immer | No |
| useKanbanStore | `src/lib/stores/kanban-store.ts` | devtools, immer | No |
| useMailStore | `src/lib/stores/mail-store.ts` | devtools, immer | No |
| useAugmentAiStore | `src/lib/stores/augment-ai-store.ts` | devtools, immer | No |

**Form state: Mixed**
- **Formik + Yup**: Primary — all auth pages (`src/app/auth/login/page.tsx:66-70`)
- **react-hook-form + Zod**: Imported (`package.json`) but limited usage
- **Inconsistent**: Two form + two validation libraries coexist

**Caching strategy — 3 layers:**
1. API client in-memory cache: 5-second TTL, GET only (`src/lib/api/client.ts:58-59`)
2. React Query: 1-minute stale, 5-minute GC (`src/providers/query-provider.tsx:16-17`)
3. Zustand persist: selective state to localStorage

**No Next.js fetch caching** — `force-dynamic` at root defeats all static/ISR caching. Only one `cache: 'no-store'` in `src/app/api/proxy-image/route.ts`.

**API client: Axios singleton** (`src/lib/api/client.ts`):
- Bearer token injection from auth store (line 81)
- `X-Tenant-Id` header (lines 84-87)
- `X-Correlation-ID` UUID per request (line 89)
- Rate limiting via `defaultRateLimiter` (lines 91-99)
- 401 -> unified token refresh manager (lines 111-117)
- Exponential backoff retry for GET/HEAD/OPTIONS only (lines 128-157)
- 5-second in-memory GET cache (lines 171-183)
- Base URL from `NEXT_PUBLIC_API_URL` with `http://localhost:8000` fallback (line 63)

---

### 1e. Auth & Multi-Tenancy

**Token storage:**
- **Access token**: In-memory only (Zustand store, **not** persisted). Explicitly excluded from `partialize` (`auth-store.ts:314-321`). Comment: *"Token, expiresAt, and sessionExpiry are kept in-memory to mitigate XSS token theft from localStorage"*.
- **Refresh token**: httpOnly cookie set via Next.js API route (`set-refresh-token/route.ts:29-35`): `httpOnly: true`, `secure: production`, `sameSite: 'strict'`, `maxAge: 7 days`.
- ~~Legacy concern (sessionStorage tokens in JWT provider)~~ — **FIXED**: `auth-provider.tsx` no longer uses `sessionStorage` for tokens; access/refresh remain on the Zustand + httpOnly cookie path. Residual: mock auth API in `src/app/api/auth/index.ts` still documents sessionStorage for demo storage only.

**Refresh token flow:**
- `src/lib/services/unified-token-refresh-manager.ts`: `isRefreshing` flag + shared `refreshPromise` prevents concurrent refreshes (lines 127-142)
- `src/lib/services/request-queue-manager.ts`: Queues all 401-failing requests, replays with new token (concurrency limit: 5, stale cleanup: 30s TTL)
- Background refresh every 30 seconds, 1 minute before expiry (`unified-token-refresh-manager.ts:53-57`)
- **Well-engineered**: No stampede on concurrent 401s.

**Tenant context:**
- `X-Tenant-Id` header from `getTenantId()` (`client.ts:207-210`): reads **only** from the auth store (`useAuthStore.getState().user?.tenantId`), with no `localStorage` fallback.
- ~~Stale localStorage fallback~~ — **FIXED**: removed; if the store has no tenant, the header is omitted (`null`) rather than reusing a stale value.

**Route protection chain:**
```
middleware.ts (edge)
  |-> If path is not public and no refresh-token cookie → redirect to /auth/login?returnTo=<pathname>
  |-> If cookie present and path is guest-only (login/register/forgot) → redirect to /dashboard
  -> NextResponse.next()
src/app/layout.tsx (server component, force-dynamic)
  -> src/layouts/root/root.tsx (client, line 1: 'use client')
      |-> AuthProvider (line 239)
      |-> AuthInitializer (line 240)
      |-> PasswordExpiryGuard (line 198)
          -> src/layouts/dashboard/layout.tsx:24 — withAuthGuard HOC
              -> AuthGuard (src/guards/auth-guard.tsx)
                  |-> Checks isAuthenticated (line 35)
                  |-> Redirects to login with returnTo (line 37)
                  |-> Renders children if checked (line 48)
```
- **Server-side gate (cookie presence)** — `middleware.ts` blocks HTML for protected routes when the refresh-token cookie is absent. This closes the previous “full page shell to anonymous clients” gap for those routes. **Caveat:** the middleware does **not** validate JWT signature, expiry, or tenant; it only checks that the httpOnly refresh cookie exists. Access-token validity and authorization remain client + backend enforced.
- **AdminPermissionGuard** (`admin-permission-guard.tsx:26`): Checks `user?.isSystemAdmin === true`. Binary — no fine-grained roles.

**RBAC/ABAC:**
- UI-side RBAC is limited to a single `isSystemAdmin` boolean (`user-group-permission-service.ts:36-48`).
- All real authorization is **backend-enforced** — the UI is cosmetic (hiding admin pages from non-admins). This is acceptable *if* the backend is rigorous, but the UI should still show permission-denied states rather than silently hiding features.

---

### 1f. Styling & Theming

**MUI v5.15.0** with **Emotion 11.11.x** styling engine (`package.json:27-34`).

**Theme structure:**
- Factory function in `src/theme/index.ts` — `createTheme(config)` accepting `colorPreset`, `paletteMode`, `contrast`
- 11 color presets: blue, green, indigo, pink, purple, byzantium, dogwoodRose, claret, spaceCadet, gold, timberwolf (`theme/index.ts:51`)
- Full dark mode: light/dark palettes in `src/theme/light/` and `src/theme/dark/`
- Per-tenant theming via color preset selection
- Dynamic typography sizing: Small/Medium/Large stored in localStorage (`src/lib/theme/augment-theme.ts:4-17`)
- High contrast mode (`theme/index.ts:53`)

**SSR style injection:**
- `NextAppDirEmotionCacheProvider` from `tss-react/next/appDir` at `src/layouts/root/root.tsx:234` — correct setup for App Router + Emotion SSR
- RTL support with `stylisRTLPlugin` in `src/components/rtl.tsx`
- CssBaseline applied at `src/layouts/root/root.tsx:194`
- `suppressHydrationWarning` on `<html>` (`src/app/layout.tsx:77`)

**Styling patterns:**
- **`sx` prop dominant**: 12,026 occurrences
- **`styled()`**: 72 occurrences (minimal)
- **`className`**: 1,028 occurrences
- **styled-components**: Only 2 files (map components) — `src/sections/dashboard/logistics/places-Autocomplete-location-maps.tsx`, `src/sections/dashboard/logistics/places-Autocomplete.tsx`
- No Tailwind CSS, no CSS Modules
- Custom components are **thin, purposeful wrappers** over MUI — not fighting the framework

**MUI icon imports**: Mostly individual imports (`import CheckCircleIcon from '@mui/icons-material/CheckCircle'`). A few barrel imports found (`import { HomeOutlined } from '@mui/icons-material'`) — mitigated by `optimizePackageImports` in `next.config.js:115-135`.

---

### 1g. Dead / Redundant / Leaky Code

**Dead routes and files:**
- `src/app/dashboard/location-types-deprecated/` — entire directory tree with deprecated location type pages
- 7 `-old.tsx` files: `src/app/auth/login/old.tsx`, `src/app/dashboard/page--old.tsx`, `src/app/dashboard/templates/project/page-old.tsx`, `src/layouts/auth/old-modern-layout.tsx`, `src/sections/dashboard/users/create-user/user-create-form(old).tsx`
- `src/app/cookie-demo/page.tsx` — test page
- `src/app/contact/page.tsx` — sales-oriented page in an enterprise internal app
- 5 `duplicate-*` directories under `src/app/dashboard/ui-mockups/` — prototyping artifacts

**Duplicate implementations:**
- 3 versions of CustomFilterView (v0, v1, v2) in `src/custom-components/custom-filter-view/`
- GenericAccordion + GenericAccordionV2
- Legacy JWT auth provider (`src/providers/auth/jwt/auth-provider.tsx`) with sessionStorage alongside the modern Zustand + httpOnly cookie approach

**Business logic in components:**
- `src/app/dashboard/asset-types/page.tsx`: inline `fetchAssetTypes()` with axios
- `src/app/tickets/ticket-listings/listing/page.tsx`: 73 lines of `any`-typed data manipulation
- `src/app/dashboard/asset-types/bom/[bomId]/[bomName]/[bomStatus]/bom-flow/page.tsx`: multiple inline API calls

**Hardcoded secrets in source:**
- `src/config.ts:31`: Mapbox API key hardcoded: `pk.eyJ1IjoibWFoYW0xMjMi...`
- `src/config.ts:35`: Google Maps API key hardcoded: `AIzaSyCZqkSL9ka97LrHC4mX_BvWAHvOx53bLLk`

**Dead dependencies:**
- `posthog-js` installed (`package.json:120`) but never imported/used
- `react-beautiful-dnd` (deprecated by Atlassian) still in dependencies
- Analytics hook commented out: `src/layouts/root/root.tsx:231` `//useAnalytics(gtmConfig);`
- `CSRF_SECRET` env var defined but never validated in any endpoint

**25,573-line component**: `src/sections/dashboard/ecommerce/ecommerce-world-map.tsx` — almost certainly contains inline GeoJSON data.

---

## Part 2 — Scorecard

### 1. Architecture — Score: 5/10

**Strengths:**
- Clean App Router structure with consistent `src/app/dashboard/` hierarchy and `src/paths.ts` as single source of truth for routes
- Well-designed auth protection chain: `withAuthGuard` HOC at dashboard layout level + AdminPermissionGuard at page level (`src/layouts/dashboard/layout.tsx:24`, `src/components/guards/admin-permission-guard.tsx:26`)
- Excellent token refresh architecture with race-condition handling (`src/lib/services/unified-token-refresh-manager.ts:127-142`, `src/lib/services/request-queue-manager.ts:52-73`)
- ~~Business logic in asset-types page~~ — **FIXED**: Inline axios calls removed from `src/app/dashboard/asset-types/page.tsx`

**Weaknesses:**
- **RSC completely unused**: All 150 pages are `'use client'`, negating the primary benefit of App Router. The `'use client'` at `src/layouts/root/root.tsx:1` forces the entire tree client-side.
- **Sparse error/loading boundaries**: 8 error.tsx (5%) and 19 loading.tsx (13%) across 150 routes — most failures show a generic root error page
- **2,208 `any` type usages** across 250 files despite `strict: true` — **regressed from 1,898** (+310 instances). TypeScript's safety net has widened holes.
- **Dead code still present**: All 7 `-old.tsx` files, `location-types-deprecated/` directory, `cookie-demo/`, `contact/` page remain. Duplicate filter views (3 versions) and accordions (2 versions) also untouched.
- ~~Tenant ID from stale localStorage~~ — **FIXED**: `getTenantId()` is auth-store-only (`client.ts:207-210`).

### 2. Security — Score: 7.5/10 *(was 6/10 at initial audit; 7/10 after first remediation pass)*

**Strengths:**
- Access tokens stored in-memory only, refresh tokens in httpOnly/Strict cookies — correct modern pattern (`auth-store.ts:311-321`, `set-refresh-token/route.ts:29-35`)
- Single `dangerouslySetInnerHTML` usage, properly sanitized with DOMPurify (`safe-html.tsx:16`)
- Security headers configured: X-Frame-Options DENY, X-Content-Type-Options nosniff, frame-ancestors 'none' (`next.config.js:79-92`)
- ~~API keys hardcoded~~ — **FIXED**: Mapbox and Google Maps keys moved to `NEXT_PUBLIC_*` env vars (`config.ts:30-36`)
- ~~CSP `'unsafe-eval'`~~ — **FIXED**: `script-src` now uses `'self' 'strict-dynamic'`, removing `'unsafe-eval'` (`next.config.js:61-80`)
- ~~No HSTS~~ — **FIXED**: `Strict-Transport-Security: max-age=31536000; includeSubDomains` added (`next.config.js:98-100`)
- ~~Open redirect on returnTo~~ — **FIXED**: Login page now validates `returnTo` with same-origin check and path validation (`src/app/auth/login/page.tsx:116-127`)
- ~~Legacy sessionStorage token writes~~ — **FIXED** (production path): JWT `auth-provider` no longer uses sessionStorage for tokens; mock auth API in `src/app/api/auth/index.ts` still uses sessionStorage for local demo data only
- ~~No edge auth gate~~ — **PARTIALLY FIXED**: Root `middleware.ts` redirects unauthenticated users away from protected routes when the httpOnly refresh cookie is absent; `returnTo` is set from the request pathname (same-origin by construction)

**Weaknesses:**
- CSP `style-src` still includes `'unsafe-inline'` (`next.config.js:68`) — required by Emotion/MUI runtime style injection but weakens style-level CSP
- Middleware does **not** validate JWT (signature/expiry) or resolve tenant — it only checks cookie **presence**. Sophisticated attacks that bypass cookie semantics still rely on backend enforcement; token refresh edge cases remain client-driven.
- `.env.qa` and `.env.production` are committed to git and NOT in `.gitignore` — environment-specific secrets exposed in version control
- `CSRF_SECRET` env var defined in types but never consumed by any code

### 3. Extensibility — Score: 6/10 *(unchanged)*

**Strengths:**
- Mature theme system with 11 color presets, dark mode, high contrast, and dynamic typography — adding a new tenant theme is a config change (`theme/index.ts:51`)
- i18n ready with i18next, 3 languages configured (`src/locales/`)
- Storybook configured with 16 component stories (`.storybook/`)
- ~~Feature flags dead~~ — **PARTIALLY FIXED**: Feature flag infrastructure now exists in `src/lib/utils/environment.ts` with `getFeatureFlags()`, though adoption beyond `src/components/examples/EnvironmentDemo.tsx` is limited

**Weaknesses:**
- **No OpenAPI codegen**: All 51 type files in `src/types/` are handwritten and will drift from the .NET backend
- **Near-zero test coverage**: No test files found in `src/` — effectively zero test coverage. Jest config exists but is unused.
- **`react-beautiful-dnd` still in use**: Deprecated library (v13.1.1) still in `package.json` and used in 3 files — not replaced with `@hello-pangea/dnd`

### 4. Performance & Scalability — Score: 5/10 *(was 4/10)*

**Strengths:**
- `optimizePackageImports` for 14 heavy package families (MUI, FontAwesome, lodash, date-fns) — `next.config.js:115-135`
- Dynamic imports for ECharts, map components, and modal dialogs — 9 `next/dynamic` instances with `ssr: false`
- DataGrid viewport optimization with `contentVisibility: 'auto'` (`src/custom-components/custom-datagridpro/dataGridStyles.tsx`)
- ~~ApexCharts/Draft.js statically imported~~ — **FIXED**: `react-apexcharts` now dynamically imported in `src/components/chart.tsx`; Draft.js/react-draft-wysiwyg dynamically imported in `src/components/draft-editor.tsx`; Quill dynamically imported in `src/components/quill-editor.tsx`
- ~~`posthog-js` unused~~ — **FIXED**: Removed from `package.json`
- useCallback/useMemo count reduced from 2,296 to ~1,464 total (improved but still heavy)

**Weaknesses:**
- **`'use client'` at root layout**: `src/layouts/root/root.tsx:1` forces the entire component tree (8 levels of providers) to be client-rendered. Zero server-side work.
- **Remaining heavy deps not code-split**: DevExtreme (~2MB+), DHTMLX Gantt (~1MB), FullCalendar (~400KB) are still statically imported
- **35 raw `<img>` tags** vs ~1 `next/image` import (decreased from 21) — missing automatic optimization, lazy loading, and responsive images
- **25,573-line world map component** (`src/sections/dashboard/ecommerce/ecommerce-world-map.tsx`) still contains inline GeoJSON data
- Only 1 font via `next/font`; 3 `@fontsource` packages still installed (unused but not removed)

**Summary Table:**

| Axis | Previous | Current | Verdict |
|------|----------|---------|---------|
| Architecture | 5/10 | **5/10** | Business logic cleaned from pages; `any` usage still high; dead code and RSC adoption unchanged; tenant header sourcing improved (store-only) |
| Security | 6/10 | **7.5/10** | Above plus edge middleware (cookie gate) and removal of tenant `localStorage` fallback; JWT-in-middleware and committed env files remain |
| Extensibility | 6/10 | **6/10** | Feature flag infrastructure added; tests still missing, no codegen, deprecated deps remain |
| Performance | 4/10 | **5/10** | ApexCharts/Draft.js/Quill now code-split, posthog removed; raw imgs, remaining heavy deps, world map unchanged |

---

## Part 3 — Next.js / MUI / Stack-Specific Deep Checks

**Is the App Router being used as RSC-first?**
No. `'use client'` is declared at `src/layouts/root/root.tsx:1`, which is the component rendered by the root layout. This means every descendant is a client component. The only true server component is `src/app/layout.tsx` itself, which reads cookies and passes settings. The App Router is effectively being used as a Pages Router replacement with no RSC benefit.

**Are server components fetching data directly?**
No. All data fetching is client-side via React Query hooks or `useEffect` + axios. Server components do not call any backend endpoints. This means every page load requires a client-side roundtrip after hydration.

**Are `loading.tsx`, `error.tsx`, and `not-found.tsx` provided at the right segments?**
Partially. Coverage is thin:
- `loading.tsx`: 19 files (13% of routes). Missing on `/dashboard`, `/dashboard/projects`, `/dashboard/tickets`, `/dashboard/products`, all auth pages.
- `error.tsx`: 8 files (5%). Only root, account, profile-settings, locations, and user-group listings have them.
- `not-found.tsx`: 1 file (root only).
Most users hitting an error on a deep route will see a jarring full-page error rather than a contextual boundary.

**Is `middleware.ts` doing auth/tenant resolution?**
`middleware.ts` exists at the project root. It treats the httpOnly `refresh-token` cookie as the session signal: unauthenticated users hitting non-public routes are redirected to `/auth/login` with `returnTo` set from the pathname; logged-in users hitting guest-only auth routes are sent to `/dashboard`. **Tenant resolution does not happen in middleware** — `X-Tenant-Id` is still attached in the Axios client from `getTenantId()` (`client.ts:207-210`, store-only). **JWT validation does not happen in middleware** — only cookie presence is checked.

**Are server actions used?**
No. Zero `'use server'` directives found. All mutations go through the Axios client to the .NET backend.

**Is the MUI SSR cache wired correctly?**
Yes. `NextAppDirEmotionCacheProvider` from `tss-react/next/appDir` wraps the entire tree at `root.tsx:234`. CssBaseline is applied at `root.tsx:194`. `suppressHydrationWarning` is on `<html>` at `layout.tsx:77`. This is the correct Emotion + App Router SSR setup. *Inferred*: FOUC should be minimal, though the `'use client'` boundary at root means SSR is only generating the HTML shell, not rendering meaningful content server-side.

**Are MUI icons imported individually?**
Mostly yes (individual default imports). A handful of barrel imports exist (`import { HomeOutlined } from '@mui/icons-material'`), but `next.config.js:116` includes `@mui/icons-material` in `optimizePackageImports`, which tree-shakes barrel imports at build time. This mitigates the bundle impact.

**Is the theme provider mounted once at the right level?**
Yes, at `src/layouts/root/root.tsx` inside the Emotion cache provider. Theme is memoized (`root.tsx:88`). Dark mode and color presets are read from Zustand/cookies and applied via CSS custom properties (`root.tsx:101-186`). Hydration-safe due to `suppressHydrationWarning` and cookie-based initial state.

**How are forms validated?**
Client-only. Formik + Yup on all auth pages (`login/page.tsx:66-70`). react-hook-form + Zod available but underutilized. No shared validation schemas with the .NET backend — validation logic is duplicated.

**Is the API client centralized?**
Yes. Single Axios instance in `src/lib/api/client.ts` with auth/refresh/tenant interceptors. ~~`asset-types/page.tsx` bypassed it~~ — **FIXED**: inline axios calls removed. Some other pages may still bypass it (e.g., `src/app/dashboard/ai-augment/page.tsx`).

**On 401, does the refresh flow handle concurrent requests?**
Yes, excellently. The `unifiedTokenRefreshManager` uses a single `refreshPromise` (`unified-token-refresh-manager.ts:14-18`), and the `requestQueueManager` queues concurrent 401-failing requests with a concurrency limit of 5 and 30-second stale cleanup (`request-queue-manager.ts:52-73`).

**Are backend errors mapped to user-friendly messages?**
No centralized error mapping found. Each component handles errors differently — some show raw API error messages, others have custom error states. No global error toast or notification system for API failures. The `ApiError` type (`client.ts:31-35`) provides structure, but consumption is inconsistent.

**Are environment variables split correctly?**
Mostly. Server-only secrets (`NEXTAUTH_SECRET`, `JWT_SECRET`, `CSRF_SECRET`, `DATABASE_URL`) are not `NEXT_PUBLIC_*` prefixed. ~~Hardcoded API keys in `config.ts:31,35`~~ — **FIXED**: now using `NEXT_PUBLIC_MAPBOX_API_KEY` and `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` env vars. `CSRF_SECRET` is still defined but never used. Placeholder secrets in `.env.qa`: `"qa-jwt-secret-key-change-in-production"`. **Ongoing concern**: `.env.qa` and `.env.production` are committed to git and not in `.gitignore`.

**Is image optimization actually used?**
Partially. 21 files use `next/image`; 35+ use raw `<img>` tags. Remote patterns configured for `*.augmentgroup.ai` (`next.config.js:147-169`). SVGs are handled via `<img>` tags for static assets — no untrusted inline SVG detected.

**Is there a single source of truth for backend types?**
No. 51 handwritten type files in `src/types/`. No OpenAPI codegen. Types will drift from the .NET backend's actual contracts.

**Is accessibility treated as a feature?**
Afterthought. 778 ARIA attributes found (mostly from MUI's built-in support). No `jest-axe`, no Lighthouse CI, no `eslint-plugin-jsx-a11y` in deps. Manual ARIA labels on some custom components. MUI's baseline accessibility carries the load.

**Is the build output sane?**
Yes — `force-dynamic` ensures nothing is accidentally statically generated. The inverse problem exists: nothing *can* be static even if it should be (e.g., auth pages, error pages). The standalone output is correctly wired for Docker deployment.

**Is observability wired?**
No. ~~PostHog installed but unused~~ — **FIXED**: `posthog-js` removed from dependencies. However, no replacement observability was added. No Web Vitals reporting. No Sentry. No OpenTelemetry. No `traceparent` header propagation — the `X-Correlation-ID` (`client.ts:89`) is a UUID per request, not tied to distributed tracing. The .NET backend's Jaeger traces won't connect to frontend actions.

---

## Part 4 — Threat Model

### Threat 1: XSS via Untrusted HTML

| Aspect | Detail |
|--------|--------|
| **Description** | Rendering user-supplied HTML, markdown, or rich text without sanitization |
| **Current mitigation** | Single `dangerouslySetInnerHTML` usage wrapped in DOMPurify sanitization (`safe-html.tsx:16`) using `isomorphic-dompurify` with `USE_PROFILES: { html: true }` |
| **Gap** | Rich text editors (Quill, Draft.js) may output HTML that's rendered elsewhere without going through SafeHtml. Third-party widgets (FullCalendar, DevExtreme) may render user data unsanitized. |
| **Fix** | Audit all rich text rendering paths to ensure they route through SafeHtml. Add CSP nonce-based script-src (remove `'unsafe-inline'` and `'unsafe-eval'`). |
| **Severity** | **Medium** — DOMPurify mitigates the primary path; secondary paths need audit |

### Threat 2: Token Theft via XSS or Insecure Storage — ~~PARTIALLY MITIGATED~~

| Aspect | Detail |
|--------|--------|
| **Description** | Access token stolen via XSS, enabling API impersonation |
| **Current mitigation** | Access token in Zustand memory-only (`auth-store.ts:311-321`). Refresh token in httpOnly cookie with `sameSite: 'strict'` (`set-refresh-token/route.ts:29-35`). CSP `'unsafe-eval'` removed — `script-src` uses `'self' 'strict-dynamic'`. JWT `auth-provider` no longer writes tokens to `sessionStorage`; only the mock auth API (`src/app/api/auth/index.ts`) uses sessionStorage for local demo persistence. Edge `middleware.ts` requires the refresh cookie before serving protected HTML. |
| **Gap** | Mock auth API sessionStorage usage could leak to production if mock paths are reachable. CSP `style-src 'unsafe-inline'` still present (required by Emotion). Middleware does not validate JWT contents. |
| **Fix** | Ensure mock auth API routes are excluded from production builds. Consider Emotion CSS extraction for CSP compliance. |
| **Severity** | **Low** *(was High)* — primary exfiltration vectors closed; residual risk is mock-only |

### Threat 3: Open Redirect on Post-Login returnUrl — ~~RESOLVED~~

| Aspect | Detail |
|--------|--------|
| **Description** | Attacker crafts a login URL with a malicious `returnTo` parameter, redirecting the user to a phishing site after authentication |
| **Current mitigation** | **FIXED**: Login page now validates `returnTo` with `new URL(rawReturnTo, window.location.origin)` — checks same-origin (`parsed.origin !== window.location.origin`) and path safety (`!pathname.startsWith('/') \|\| pathname.startsWith('//')`) (`src/app/auth/login/page.tsx:116-127`). Invalid values default to `null`. |
| **Gap** | None — validation is comprehensive. |
| **Fix** | N/A — resolved. |
| **Severity** | **Resolved** *(was Medium)* |

### Threat 4: Tenant Confusion

| Aspect | Detail |
|--------|--------|
| **Description** | UI sends requests under the wrong tenant context, leaking data or causing cross-tenant writes |
| **Current mitigation** | `getTenantId()` reads **only** from the auth store (`client.ts:207-210`); if `user?.tenantId` is missing, the header is omitted. React Query cache cleared on tenant switch (`query-provider.tsx:38-44`). |
| **Gap** | If the UI ever sends requests with a missing `X-Tenant-Id` while the backend accepts ambiguous defaults, behavior depends on server validation. Backend must reject or scope requests using JWT tenant claims independently of the header. |
| **Fix** | Keep store as single source for the header; ensure backend always validates tenant against the token; audit React Query keys for tenant scoping globally. |
| **Severity** | **Medium** *(was High)* — primary stale-localStorage vector removed; residual risk is backend trust model + missing header edge cases |

### Threat 5: Secret Leakage — ~~PARTIALLY MITIGATED~~

| Aspect | Detail |
|--------|--------|
| **Description** | API keys or secrets exposed via source code, env vars, or error pages |
| **Current mitigation** | Server-only secrets not `NEXT_PUBLIC_*` prefixed. Source maps disabled in production (Next.js default). Console removed in production (`next.config.js:102`). **FIXED**: Mapbox and Google Maps API keys moved to `NEXT_PUBLIC_*` env vars (`config.ts:30-36`). **FIXED**: HSTS header added (`next.config.js:98-100`). |
| **Gap** | `.env.qa` and `.env.production` are committed to git and NOT in `.gitignore` — contain placeholder secrets and database URLs. Previous hardcoded API keys may still exist in git history. |
| **Fix** | Add `.env.qa` and `.env.production` to `.gitignore`. Rotate all secrets in those files. Scrub git history with BFG Repo-Cleaner. Restrict API keys via Google/Mapbox console (HTTP referrer restrictions). |
| **Severity** | **Medium** *(was High)* — hardcoded keys resolved; env file exposure and git history remain |

### Threat 6: Supply Chain

| Aspect | Detail |
|--------|--------|
| **Description** | Malicious or vulnerable dependencies, unpinned versions, untrusted scripts |
| **Current mitigation** | pnpm lockfile pins exact versions. `optimizePackageImports` limits import surface. |
| **Gap** | `react-beautiful-dnd` is deprecated and unmaintained — potential unpatched vulnerabilities. Multiple `^` version ranges in package.json (e.g., `"next": "^16.0.7"`) allow minor/patch drift. No `npm audit` in CI. FontAwesome Pro auth token in `.npmrc` — if leaked, enables downloads from the private registry. |
| **Fix** | Replace `react-beautiful-dnd` with `@hello-pangea/dnd` (maintained fork). Pin exact versions in package.json. Add `npm audit` to CI. Ensure `.npmrc` is not committed (or use env-based token injection). |
| **Severity** | **Medium** — no known active exploit, but deprecated deps accumulate risk |

---

## Part 5 — Recommendations

### Quick Wins (< 1 day each)

| # | Problem | Change | Impact | Effort | Risk | Priority | Axis | Status |
|---|---------|--------|--------|--------|------|----------|------|--------|
| Q1 | API keys hardcoded in `config.ts:31,35` | Move to `NEXT_PUBLIC_MAPBOX_API_KEY` and `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` env vars; restrict keys in provider consoles | Closes confirmed secret exposure | 1h | Low | **P0** | Security | **DONE** |
| Q2 | CSP allows `'unsafe-eval' 'unsafe-inline'` (`next.config.js:66`) | Replace with nonce-based CSP (Next.js has built-in nonce support via `headers()`) | Blocks inline script injection — primary XSS defense | 4h | Medium (may break analytics/Emotion inline styles — test) | **P0** | Security | **PARTIAL** — `'unsafe-eval'` removed, `'strict-dynamic'` added; `style-src 'unsafe-inline'` remains (Emotion requirement) |
| Q3 | 35 raw `<img>` tags | Replace with `next/image` | Automatic lazy loading, responsive sizing, AVIF/WebP optimization | 2h | Low | **P1** | Performance | **OPEN** |
| Q4 | No HSTS header | Add `Strict-Transport-Security: max-age=31536000; includeSubDomains` to `next.config.js` security headers | Prevents SSL stripping attacks | 15min | Low | **P1** | Security | **DONE** |
| Q5 | 7 `-old.tsx` files + deprecated directory | Delete `location-types-deprecated/`, all `*-old.tsx` files, `cookie-demo/` | Reduces confusion, removes dead code | 30min | Low | **P2** | Architecture | **OPEN** |
| Q6 | `posthog-js` installed but unused | Remove from package.json or activate analytics | Reduces bundle size or enables observability | 15min | Low | **P2** | Performance | **DONE** |

### Medium (1-2 weeks)

| # | Problem | Change | Impact | Effort | Risk | Priority | Axis | Status |
|---|---------|--------|--------|--------|------|----------|------|--------|
| M1 | No server-side route protection | Extend `middleware.ts` beyond cookie presence: optional JWT validation, tenant claim checks, and aligned redirect semantics | Closes gap between “has refresh cookie” and “session is valid”; reduces abuse of expired sessions at the edge | 3 days | Medium (must handle token refresh edge cases) | **P0** | Security, Performance | **PARTIAL** — `middleware.ts` added (refresh cookie gate + public allowlist + guest-route redirects); JWT/tenant not validated at edge |
| M2 | 51 handwritten DTO types drifting from .NET backend | Generate TypeScript types from .NET OpenAPI spec using `openapi-typescript` or `NSwag`; add to CI | Eliminates type drift; catches breaking API changes at build time | 1 week | Low | **P1** | Extensibility | **OPEN** |
| M3 | Legacy sessionStorage token path in `jwt/auth-provider.tsx` | Remove sessionStorage reads/writes; consolidate on Zustand in-memory + httpOnly cookie flow | Closes token exfiltration vector | 2 days | Medium (must verify no code path depends on sessionStorage tokens) | **P1** | Security | **PARTIAL** — `auth-provider.tsx` cleaned; mock auth API (`src/app/api/auth/index.ts`) still uses sessionStorage for demo storage |
| M4 | Near-zero test coverage (2 tests) | Add integration tests for auth flow, API client interceptors, guard components, and critical mutations using Jest + React Testing Library | Prevents regressions on core infrastructure | 2 weeks | Low | **P1** | Extensibility | **OPEN** — no test files found in src/ |
| M5 | 2,208 `any` types across 250 files *(was 1,898)* | Triage by module; replace with proper DTOs starting from highest-traffic pages (tickets, locations, assets) | Restores TypeScript safety; enables IDE refactoring | 1-2 weeks | Low | **P1** | Architecture | **REGRESSED** — increased by 310 instances |
| M6 | Heavy deps not code-split (DevExtreme, FullCalendar, DHTMLX Gantt) | Wrap in `next/dynamic` with `ssr: false` and loading skeletons | Reduces initial bundle by estimated 3-4MB | 3 days | Low (already done for ECharts — replicate pattern) | **P1** | Performance | **PARTIAL** — ApexCharts, Draft.js, Quill now dynamic; DevExtreme, FullCalendar, DHTMLX Gantt still static |

### Strategic (Rearchitecture)

| # | Problem | Change | Impact | Effort | Risk | Priority | Axis |
|---|---------|--------|--------|--------|------|----------|------|
| S1 | `'use client'` at root forces 100% client rendering | Refactor provider tree: move `'use client'` boundary down to ThemeWrapper level. Extract auth initialization, settings, and layout chrome into server components. Push providers into a client-only `Providers` component at the leaf. | Enables RSC for data-fetching pages; reduces hydration payload; allows server-side auth checks | 2-3 weeks | High (touches every layout) | **P1** | Architecture, Performance |
| S2 | No shared type package between frontend and .NET backend | Create a monorepo shared package (or published npm package) with generated TypeScript types from OpenAPI spec + shared Zod validation schemas | Single source of truth for types and validation; backend and frontend stay in sync | 3-4 weeks | Medium | **P2** | Extensibility |
| S3 | No distributed tracing | Replace `X-Correlation-ID` with W3C `traceparent` header propagation; integrate with OpenTelemetry JS SDK; connect to .NET backend's Jaeger/Zipkin | End-to-end trace visibility for debugging production issues | 2 weeks | Low | **P2** | Architecture |

### Rendering Strategy Verdict

**The current CSR-everywhere approach is wrong for this app.** The traffic profile is an authenticated enterprise SaaS with data-heavy pages behind auth. The optimal mix:

- **Auth pages** (login, register, forgot-password): Should be **static** — they don't change between users. Currently force-dynamic for no reason.
- **Dashboard chrome** (sidebar, top nav, breadcrumbs): Should be **RSC** — the layout rarely changes and doesn't need client hydration.
- **Data pages** (grids, detail views): Should use **RSC + streaming** — fetch the first page of data server-side (the token is in a httpOnly cookie, available to server components), stream the shell immediately, and hydrate interactive elements (filters, sort, inline edit) as client islands.
- **AI/chat pages**: Correctly CSR — real-time, interactive, no server-side benefit.

The `force-dynamic` at root (`layout.tsx:15`) exists because `cookies()` is called on line 47. This is solvable: read cookies in the root server component, pass the settings value down, and remove `force-dynamic`. Auth pages can then be statically generated. Data pages can use RSC for initial fetch. This single change would cut Time to First Meaningful Paint significantly for every navigation.

---

## Open Questions

1. **Is the legacy JWT provider (`src/providers/auth/jwt/auth-provider.tsx`) still reachable in production?** *Updated*: Production auth flow no longer uses `sessionStorage` for tokens in `auth-provider.tsx`. Mock auth API (`src/app/api/auth/index.ts`) still uses sessionStorage for demo persistence — confirm mock routes are not reachable in production builds.

2. **Does the .NET backend independently validate `X-Tenant-Id`?** The frontend no longer falls back to `localStorage` for tenant ID (`getTenantId()` is store-only). The backend should still validate tenant against JWT claims, including when the header is absent.

3. **Are the Google Maps and Mapbox API keys restricted by HTTP referrer?** *Updated*: Keys are now in env vars (no longer hardcoded), but referrer restrictions should still be applied via Google/Mapbox consoles.

4. **Is the 80% test coverage threshold in `jest.config.js` enforced in CI?** With zero test files in `src/`, the threshold cannot be met — suggesting it's either bypassed or the CI step is skipped.

5. **What is in `src/sections/dashboard/ecommerce/ecommerce-world-map.tsx` (25,573 lines)?** Still unresolved — if it's embedded GeoJSON, it should be extracted to a static JSON asset or fetched on demand.

6. **Is `CSRF_SECRET` in `.env.qa` intended for a future feature?** Still defined but never consumed by any code.

7. **NEW: Are `.env.qa` and `.env.production` intentionally committed?** These files contain environment-specific secrets and database URLs but are tracked in git. They should be added to `.gitignore` and secrets rotated.

8. **Why have `any` types increased?** The count went from 1,898 to 2,208 (+310) in the prior re-audit methodology. Re-baseline with a consistent rule (`: any`, `as any`, etc.) before trending; large pages (e.g. ticket details) dominate occurrences.

---

## Executive Summary

**Updated 2026-05-07 — Follow-up after middleware and tenant-header fixes.**

Augment-UI is a feature-rich Next.js 16 + MUI v5 enterprise frontend with solid authentication engineering (in-memory tokens, httpOnly refresh cookies, race-condition-safe refresh flow) and a mature theming system (11 color presets, dark mode, dynamic typography). Since the initial audit, **several P0 security items have been addressed**: API keys moved to env vars, CSP `script-src` hardened (removed `'unsafe-eval'`, added `'strict-dynamic'`), HSTS header added, open redirect vulnerability patched with same-origin validation, legacy sessionStorage token usage removed from the main JWT provider, and **`getTenantId()` no longer reads `localStorage`** (store-only tenant header). Performance improved with ApexCharts, Draft.js, and Quill dynamically imported, and `posthog-js` removed.

**New since 2026-05-05 re-audit:** Root **`middleware.ts`** now gates protected routes using **presence of the httpOnly refresh cookie**, redirects guest auth pages when already signed in, and sets `returnTo` from the server-known pathname. This materially reduces anonymous HTML delivery for dashboard routes but is **not** a substitute for JWT validation at the edge. The **orchestrator chat client** (`src/app/api/orchestrator/index.ts`) adds structured HTTP error handling (RFC 7807-style parsing), connection timeout on SSE connect, and typed chat-history DTOs for the AI orchestrator integration.

**Remaining top priorities:**
1. **`.env.qa`/`.env.production` committed to git** — environment secrets exposed in version control (P0, Security)
2. **Middleware depth** — extend beyond cookie presence (JWT validation / tenant alignment) or accept explicit residual risk (P0–P1, Security)
3. **`any` types remain pervasive** — prior metric ~2,208 occurrences; triage by module (P1, Architecture)
4. **Near-zero test coverage** — no test files found in `src/` (P1, Extensibility)
5. **Remaining heavy deps** (DevExtreme ~2MB+, FullCalendar ~400KB, DHTMLX Gantt ~1MB) still statically imported (P1, Performance)
6. **Dead code cleanup untouched** — 7 `-old.tsx` files, deprecated directories, duplicate filter views/accordions remain (P2, Architecture)

The overall posture improved from a weighted **5.25/10 (initial) → 5.75/10 (May 5) → ~5.9/10 (May 7)** — security and routing hardening progressed; architectural debt (RSC, tests, `any`) and committed env files remain the main maintainability risks.
