# Augment-UI — Comprehensive Frontend Audit Report

**Date:** 2026-05-05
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
| Middleware | **None** | No `middleware.ts` in project root |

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

---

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
- **Legacy concern**: `src/providers/auth/jwt/auth-provider.tsx:115,186,203` still reads/writes tokens to `window.sessionStorage` — a parallel auth path that weakens the in-memory-only strategy.

**Refresh token flow:**
- `src/lib/services/unified-token-refresh-manager.ts`: `isRefreshing` flag + shared `refreshPromise` prevents concurrent refreshes (lines 127-142)
- `src/lib/services/request-queue-manager.ts`: Queues all 401-failing requests, replays with new token (concurrency limit: 5, stale cleanup: 30s TTL)
- Background refresh every 30 seconds, 1 minute before expiry (`unified-token-refresh-manager.ts:53-57`)
- **Well-engineered**: No stampede on concurrent 401s.

**Tenant context:**
- `X-Tenant-Id` header from `getTenantId()` (`client.ts:207-216`): reads from auth store first, falls back to `localStorage.getItem('tenantId')`.
- **Concern**: Stale localStorage fallback after tenant switch could cause cross-tenant request.

**Route protection chain:**
```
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
- **No server-side middleware** — all protection is client-side. An unauthenticated browser will briefly receive the page HTML before the guard redirects. The backend must independently enforce auth on every API call.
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

**Weaknesses:**
- **RSC completely unused**: All 150 pages are `'use client'`, negating the primary benefit of App Router. The `'use client'` at `src/layouts/root/root.tsx:1` forces the entire tree client-side.
- **Sparse error/loading boundaries**: 8 error.tsx (5%) and 19 loading.tsx (13%) across 150 routes — most failures show a generic root error page
- **1,898 `any` type usages** across 250 files despite `strict: true` — TypeScript's safety net has large holes. Worst offenders: `src/app/tickets/ticket-listings/listing/page.tsx` (62 instances), `src/app/api/augment-ai/index.ts` (55 instances)

### 2. Security — Score: 6/10

**Strengths:**
- Access tokens stored in-memory only, refresh tokens in httpOnly/Strict cookies — correct modern pattern (`auth-store.ts:311-321`, `set-refresh-token/route.ts:29-35`)
- Single `dangerouslySetInnerHTML` usage, properly sanitized with DOMPurify (`safe-html.tsx:16`)
- Security headers configured: X-Frame-Options DENY, X-Content-Type-Options nosniff, frame-ancestors 'none' (`next.config.js:79-92`)

**Weaknesses:**
- CSP includes `'unsafe-eval' 'unsafe-inline'` for scripts (`next.config.js:66`) — defeats the purpose of CSP
- API keys hardcoded in source control (`config.ts:31,35`) — Mapbox and Google Maps keys exposed
- No server-side middleware for auth — all route protection is client-side JavaScript. An attacker can view page HTML before the guard redirects.

### 3. Extensibility — Score: 6/10

**Strengths:**
- Mature theme system with 11 color presets, dark mode, high contrast, and dynamic typography — adding a new tenant theme is a config change (`theme/index.ts:51`)
- i18n ready with i18next, 3 languages configured (`src/locales/`)
- Storybook configured with 16 component stories (`.storybook/`)

**Weaknesses:**
- **No OpenAPI codegen**: All 51 type files in `src/types/` are handwritten and will drift from the .NET backend
- **Only 2 unit tests**: `src/lib/utils/__tests__/httpClient.test.ts` (395 lines) and `src/lib/utils/__tests__/rateLimiter.test.ts` (185 lines) — effectively zero test coverage
- Feature flags defined in env (`NEXT_PUBLIC_FEATURE_FLAGS_ENABLED`) but never used in application code

### 4. Performance & Scalability — Score: 4/10

**Strengths:**
- `optimizePackageImports` for 14 heavy package families (MUI, FontAwesome, lodash, date-fns) — `next.config.js:115-135`
- Dynamic imports for ECharts, map components, and modal dialogs — 16 `next/dynamic` instances with `ssr: false`
- DataGrid viewport optimization with `contentVisibility: 'auto'` (`src/custom-components/custom-datagridpro/dataGridStyles.tsx`)

**Weaknesses:**
- **`'use client'` at root layout**: `src/layouts/root/root.tsx:1` forces the entire component tree (8 levels of providers) to be client-rendered. Zero server-side work.
- **Heavy deps not code-split**: ApexCharts (~500KB), DevExtreme (~2MB+), DHTMLX Gantt (~1MB), FullCalendar (~400KB), Draft.js (~200KB) are all statically imported
- **1,668 useCallback + 628 useMemo instances** — excessive memoization across 306 files suggests cargo-cult usage rather than targeted optimization
- **35 raw `<img>` tags** vs 21 `next/image` imports — missing automatic optimization, lazy loading, and responsive images
- Only 1 font via `next/font`; 3 others via `@fontsource` packages — missed server-side font optimization

**Summary Table:**

| Axis | Score | Verdict |
|------|-------|---------|
| Architecture | 5/10 | App Router adopted but RSC completely unused; solid auth chain but sparse boundaries |
| Security | 6/10 | Good token strategy undermined by weak CSP, hardcoded API keys, no server middleware |
| Extensibility | 6/10 | Mature theming and i18n, but no codegen, near-zero tests, dead feature flags |
| Performance | 4/10 | Heavy deps not code-split; entire tree is client-rendered; excessive memoization |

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
No `middleware.ts` exists. Auth is purely client-side via guards. Tenant resolution happens in the API client interceptor (`client.ts:207-216`). This means no server-side redirect for unauthenticated users — the full page JS bundle is served, hydrated, then the guard redirects. A `middleware.ts` would save this wasted work and close the brief HTML exposure window.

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
Yes. Single Axios instance in `src/lib/api/client.ts` with auth/refresh/tenant interceptors. However, some pages bypass it with direct `axios.import` or `fetch()` calls (e.g., `src/app/dashboard/asset-types/page.tsx`, `src/app/dashboard/ai-augment/page.tsx`).

**On 401, does the refresh flow handle concurrent requests?**
Yes, excellently. The `unifiedTokenRefreshManager` uses a single `refreshPromise` (`unified-token-refresh-manager.ts:14-18`), and the `requestQueueManager` queues concurrent 401-failing requests with a concurrency limit of 5 and 30-second stale cleanup (`request-queue-manager.ts:52-73`).

**Are backend errors mapped to user-friendly messages?**
No centralized error mapping found. Each component handles errors differently — some show raw API error messages, others have custom error states. No global error toast or notification system for API failures. The `ApiError` type (`client.ts:31-35`) provides structure, but consumption is inconsistent.

**Are environment variables split correctly?**
Mostly. Server-only secrets (`NEXTAUTH_SECRET`, `JWT_SECRET`, `CSRF_SECRET`, `DATABASE_URL`) are not `NEXT_PUBLIC_*` prefixed. However, `CSRF_SECRET` is defined but never used. Hardcoded API keys in `config.ts:31,35` bypass the env system entirely. Placeholder secrets in `.env.qa`: `"qa-jwt-secret-key-change-in-production"`.

**Is image optimization actually used?**
Partially. 21 files use `next/image`; 35+ use raw `<img>` tags. Remote patterns configured for `*.augmentgroup.ai` (`next.config.js:147-169`). SVGs are handled via `<img>` tags for static assets — no untrusted inline SVG detected.

**Is there a single source of truth for backend types?**
No. 51 handwritten type files in `src/types/`. No OpenAPI codegen. Types will drift from the .NET backend's actual contracts.

**Is accessibility treated as a feature?**
Afterthought. 778 ARIA attributes found (mostly from MUI's built-in support). No `jest-axe`, no Lighthouse CI, no `eslint-plugin-jsx-a11y` in deps. Manual ARIA labels on some custom components. MUI's baseline accessibility carries the load.

**Is the build output sane?**
Yes — `force-dynamic` ensures nothing is accidentally statically generated. The inverse problem exists: nothing *can* be static even if it should be (e.g., auth pages, error pages). The standalone output is correctly wired for Docker deployment.

**Is observability wired?**
No. PostHog installed but unused. Analytics hook commented out (`root.tsx:231`). No Web Vitals reporting. No Sentry. No `traceparent` header propagation — the `X-Correlation-ID` (`client.ts:89`) is a UUID per request, not tied to distributed tracing. The .NET backend's Jaeger traces won't connect to frontend actions.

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

### Threat 2: Token Theft via XSS or Insecure Storage

| Aspect | Detail |
|--------|--------|
| **Description** | Access token stolen via XSS, enabling API impersonation |
| **Current mitigation** | Access token in Zustand memory-only (`auth-store.ts:311-321`). Refresh token in httpOnly cookie with `sameSite: 'strict'` (`set-refresh-token/route.ts:29-35`). |
| **Gap** | Legacy JWT provider writes tokens to `sessionStorage` (`jwt/auth-provider.tsx:186,203`). If this code path is reachable, XSS can steal the access token from sessionStorage. CSP `'unsafe-eval'` enables XSS vectors. |
| **Fix** | Remove legacy sessionStorage token writes. Remove `'unsafe-eval'` from CSP. |
| **Severity** | **High** — the legacy path creates a real exfiltration risk |

### Threat 3: Open Redirect on Post-Login returnUrl

| Aspect | Detail |
|--------|--------|
| **Description** | Attacker crafts a login URL with a malicious `returnTo` parameter, redirecting the user to a phishing site after authentication |
| **Current mitigation** | AuthGuard constructs `returnTo` from `window.location.href` (`auth-guard.tsx:36`), and the login page reads it from search params. |
| **Gap** | No validation that `returnTo` is a relative URL or same-origin. An attacker can craft `?returnTo=https://evil.com`. *Inferred*: login page redirect logic not inspected in detail. |
| **Fix** | Validate `returnTo` is relative (starts with `/` and not `//`) or matches the app's origin. Reject absolute URLs. |
| **Severity** | **Medium** — depends on whether the login page blindly follows `returnTo` |

### Threat 4: Tenant Confusion

| Aspect | Detail |
|--------|--------|
| **Description** | UI sends requests under the wrong tenant context, leaking data or causing cross-tenant writes |
| **Current mitigation** | `getTenantId()` reads from Zustand first, falls back to localStorage (`client.ts:207-216`). React Query cache cleared on tenant switch (`query-provider.tsx:38-44`). |
| **Gap** | localStorage fallback can serve a stale tenant ID if the auth store is cleared (e.g., during initialization). Any component that reads tenant ID directly from localStorage (not through the store) bypasses the cache-clear logic. |
| **Fix** | Remove localStorage fallback for tenant ID. If auth store has no tenant, fail the request rather than sending a stale value. Add tenant ID to React Query key factory (already done in user grid — verify globally). |
| **Severity** | **High** — cross-tenant data leakage is a critical SaaS vulnerability |

### Threat 5: Secret Leakage

| Aspect | Detail |
|--------|--------|
| **Description** | API keys or secrets exposed via source code, env vars, or error pages |
| **Current mitigation** | Server-only secrets not `NEXT_PUBLIC_*` prefixed. Source maps disabled in production (Next.js default). Console removed in production (`next.config.js:102`). |
| **Gap** | Mapbox and Google Maps API keys hardcoded in `config.ts:31,35` — committed to version control, visible in client bundle. Placeholder secrets in `.env.qa:27-31`. `.env.qa:62` contains a database URL with credentials. No HSTS header. |
| **Fix** | Move all API keys to `NEXT_PUBLIC_*` env vars (not hardcoded). Restrict API keys via Google/Mapbox console (HTTP referrer restrictions). Add `.env.qa` and `.env.production` to `.gitignore`. Add HSTS header. |
| **Severity** | **High** — API keys in source control are a confirmed exposure |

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

| # | Problem | Change | Impact | Effort | Risk | Priority | Axis |
|---|---------|--------|--------|--------|------|----------|------|
| Q1 | API keys hardcoded in `config.ts:31,35` | Move to `NEXT_PUBLIC_MAPBOX_API_KEY` and `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` env vars; restrict keys in provider consoles | Closes confirmed secret exposure | 1h | Low | **P0** | Security |
| Q2 | CSP allows `'unsafe-eval' 'unsafe-inline'` (`next.config.js:66`) | Replace with nonce-based CSP (Next.js has built-in nonce support via `headers()`) | Blocks inline script injection — primary XSS defense | 4h | Medium (may break analytics/Emotion inline styles — test) | **P0** | Security |
| Q3 | 35 raw `<img>` tags | Replace with `next/image` | Automatic lazy loading, responsive sizing, AVIF/WebP optimization | 2h | Low | **P1** | Performance |
| Q4 | No HSTS header | Add `Strict-Transport-Security: max-age=31536000; includeSubDomains` to `next.config.js` security headers | Prevents SSL stripping attacks | 15min | Low | **P1** | Security |
| Q5 | 7 `-old.tsx` files + deprecated directory | Delete `location-types-deprecated/`, all `*-old.tsx` files, `cookie-demo/` | Reduces confusion, removes dead code | 30min | Low | **P2** | Architecture |
| Q6 | `posthog-js` installed but unused | Remove from package.json or activate analytics | Reduces bundle size or enables observability | 15min | Low | **P2** | Performance |

### Medium (1-2 weeks)

| # | Problem | Change | Impact | Effort | Risk | Priority | Axis |
|---|---------|--------|--------|--------|------|----------|------|
| M1 | No server-side route protection | Add `middleware.ts` with JWT validation and tenant resolution; redirect unauthenticated users before serving page HTML | Closes HTML exposure window; reduces client JS waste; enables server-side tenant context | 3 days | Medium (must handle token refresh edge cases) | **P0** | Security, Performance |
| M2 | 51 handwritten DTO types drifting from .NET backend | Generate TypeScript types from .NET OpenAPI spec using `openapi-typescript` or `NSwag`; add to CI | Eliminates type drift; catches breaking API changes at build time | 1 week | Low | **P1** | Extensibility |
| M3 | Legacy sessionStorage token path in `jwt/auth-provider.tsx` | Remove sessionStorage reads/writes; consolidate on Zustand in-memory + httpOnly cookie flow | Closes token exfiltration vector | 2 days | Medium (must verify no code path depends on sessionStorage tokens) | **P1** | Security |
| M4 | Near-zero test coverage (2 tests) | Add integration tests for auth flow, API client interceptors, guard components, and critical mutations using Jest + React Testing Library | Prevents regressions on core infrastructure | 2 weeks | Low | **P1** | Extensibility |
| M5 | 1,898 `any` types across 250 files | Triage by module; replace with proper DTOs starting from highest-traffic pages (tickets, locations, assets) | Restores TypeScript safety; enables IDE refactoring | 1-2 weeks | Low | **P1** | Architecture |
| M6 | Heavy deps not code-split (ApexCharts, DevExtreme, FullCalendar, Draft.js, DHTMLX Gantt) | Wrap in `next/dynamic` with `ssr: false` and loading skeletons | Reduces initial bundle by estimated 3-4MB | 3 days | Low (already done for ECharts — replicate pattern) | **P1** | Performance |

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

1. **Is the legacy JWT provider (`src/providers/auth/jwt/auth-provider.tsx`) still reachable in production?** If `Issuer.JWT` is the active issuer, the sessionStorage token writes are live vulnerabilities. Need to trace the `NEXT_PUBLIC_AUTH_STRATEGY` configuration in production.

2. **Does the .NET backend independently validate `X-Tenant-Id`?** The frontend's tenant confusion risk (localStorage fallback) is mitigable only if the backend validates the tenant ID against the JWT's tenant claim.

3. **Are the Google Maps and Mapbox API keys restricted by HTTP referrer?** If unrestricted, the hardcoded keys in `config.ts` can be used by anyone.

4. **Is the 80% test coverage threshold in `jest.config.js` enforced in CI?** With only 2 test files, the threshold cannot be met — suggesting it's either bypassed or the CI step is skipped.

5. **What is in `src/sections/dashboard/ecommerce/ecommerce-world-map.tsx` (25,573 lines)?** If it's embedded GeoJSON, it should be extracted to a static JSON asset or fetched on demand.

6. **Is `CSRF_SECRET` in `.env.qa` intended for a future feature?** It's defined but never consumed by any code.

---

## Executive Summary

Augment-UI is a feature-rich Next.js 16 + MUI v5 enterprise frontend with solid authentication engineering (in-memory tokens, httpOnly refresh cookies, race-condition-safe refresh flow) and a mature theming system (11 color presets, dark mode, dynamic typography). However, it uses the App Router as a CSR-only framework — all 150 pages are `'use client'` with zero RSC or server-side data fetching — forfeiting the primary performance benefit of the architecture it adopted. The most urgent issues are **hardcoded API keys in source control** (P0), a **CSP policy weakened by `unsafe-eval`/`unsafe-inline`** (P0), and **no server-side auth middleware** exposing page HTML to unauthenticated users (P0). The codebase also carries significant technical debt: 1,898 `any` types, near-zero test coverage (2 test files), 51 handwritten DTOs drifting from the backend, and ~4MB of heavy libraries (ApexCharts, DevExtreme, FullCalendar, DHTMLX Gantt) that are statically imported rather than code-split. Addressing the three P0 security items, adding `middleware.ts` for auth, and dynamically importing heavy dependencies would yield the highest ROI within a sprint.
