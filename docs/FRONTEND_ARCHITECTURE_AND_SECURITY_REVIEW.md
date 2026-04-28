# Augment-UI — Frontend Architecture & Security Review

> **Reviewer role:** Principal frontend architect + web security engineer
> **Date:** 2026-04-28
> **Branch:** `dev` @ `322388b4`
> **Scope:** Next.js 16 App Router + React 19 + MUI v5 + TypeScript multi-tenant SaaS frontend
> **Backend (assumed):** .NET 9 modular monolith — JWT + refresh tokens, RBAC + ABAC, database-per-tenant, CQRS, Kafka, PostgreSQL/Redis

Notation: **observed** = directly read; **inferred** = derived from observed evidence without reading every site. Every non-trivial claim cites `file:line`.

---

## Part 1 — Application Inventory

### 1a. Project Topology

| Item | Value | Evidence |
|---|---|---|
| Next.js | **16.0.7** (App Router) | `package.json:117` |
| React / React-DOM | **19.2.3** | `package.json:122,125` |
| TypeScript | 5.9.3 — **`strict: false`**, `noImplicitAny: false`, `target: "es6"`, `moduleResolution: "node"` | `tsconfig.json:132–138` |
| Router | **App Router exclusively** (no `pages/` directory observed) | `src/app/layout.tsx` |
| Build output | `output: 'standalone'`, `reactStrictMode: false` | `next.config.js:100,102` |
| Edge runtime | **Not used** (no `export const runtime = 'edge'` anywhere; inferred from absence) | — |
| Hosting target | Self-hosted Node container — `Dockerfile`, `Dockerfile.production`, `docker-compose.yml` at root | repo root |
| Package manager | **mixed** — `pnpm-lock.yaml` present at root, but `npm run …` scripts in package.json. Lock-file/runner mismatch. | `package.json:6–25`, `pnpm-lock.yaml` at root |
| Node pinning | **None observed** — no `engines` field, no `.nvmrc` | `package.json` |
| Bundle analyzer | Script exists (`analyze`) but the webpack-bundle-analyzer wiring in `next.config.js` is **commented out** | `next.config.js:216–219` (commented) |
| `experimental.optimizePackageImports` | Configured for MUI / FontAwesome / lodash / date-fns | `next.config.js:112–132` |

**Notable foot-guns**

- `reactStrictMode: false` — `next.config.js:100`. React's double-invocation safety net is disabled, masking effect-cleanup bugs (memory leaks, double subscriptions). Unusual for a new build.
- `tsconfig.json` is in a tri-state: lines 1–77 are commented out, lines 78–161 are active, and the active block has `strict: false`. There's no incremental migration plan visible.

### 1b. Routing & Pages

App Router structure under `src/app/`. **No `middleware.ts`** at repo root or in `src/` — confirmed by Glob and direct inspection. **No server actions** — no `'use server'` directive found. **No parallel routes (`@folder`)** or **intercepting routes (`(..)`)**.

Selected route table (representative sample of 15+ from the explored 149 `page.tsx` files):

| Path | File | `'use client'`? | Segment config | Auth | Data source |
|---|---|---|---|---|---|
| `/` | `src/app/page.tsx` | yes | none | public | renders auth login |
| `/auth/login` | `src/app/auth/login/page.tsx:1` | yes | none | guest-guarded | `authApi.signIn` |
| `/dashboard` | `src/app/dashboard/page.tsx` | yes | none | auth-guarded | tabbed; renders `Dashboard.tsx` (1,620 LOC) |
| `/dashboard/account` | `src/app/dashboard/account/page.tsx` | yes | none | auth | `useUserProfile` (RQ) |
| `/dashboard/locations` | `src/app/dashboard/locations/page.tsx` | yes | none | auth | `use-locations-grid` |
| `/dashboard/tickets/...` | `src/app/dashboard/tickets/page.tsx` | yes | none | auth | custom hooks |
| `/dashboard/projects` | `src/app/dashboard/projects/page.tsx` | yes | none | auth | RQ (projectsApi) |
| `/dashboard/analyzer` | `src/app/dashboard/analyzer/page.tsx` | yes | none | auth | DataGrid Pro |
| `/dashboard/user-group/listings/users` | `src/app/dashboard/user-group/listings/users/page.tsx` | yes | none | auth | RQ + DataGrid |
| `/api/auth/set-refresh-token` (POST) | `src/app/api/auth/set-refresh-token/route.ts` | n/a (route handler) | — | none | sets httpOnly cookie |
| `/api/auth/get-refresh-token` (GET) | `src/app/api/auth/get-refresh-token/route.ts` | n/a | — | none | reads cookie |
| `/api/proxy-image` | `src/app/api/proxy-image/route.ts` | n/a | — | Bearer required (~line 27) | proxies upstream |
| `/api/log-error` | `src/app/api/log-error/route.ts` | n/a | — | none | logs |
| `/api/docs` | `src/app/api/docs/route.ts` | n/a | — | path-traversal guard | file serving |

**Rendering reality (observed):** root layout is async-RSC and exports `dynamic = 'force-dynamic'` (`src/app/layout.tsx:14`) — so nothing is statically generated. The provider tree at `src/layouts/root/root.tsx:1` is `'use client'`, and the dashboard layout adds another `'use client'` boundary. **134 of 149 `page.tsx` files (≈90%) declare `'use client'` directly.** Net effect: this is a **CSR app wearing App Router clothing**. RSC, streaming, server-side data fetching, and partial pre-rendering are all forfeited.

**Special files coverage (observed via Glob):** `error.tsx`, `loading.tsx`, `not-found.tsx` exist at root and at ~12 dashboard segments — but most route segments have no `loading.tsx`/`error.tsx` (e.g. tickets, assets, projects, analyzer subroutes). No `template.tsx`, no `default.tsx`, no parallel/intercepting routes anywhere. Suspense use is essentially absent (2 files in `src/app/`).

### 1c. Component Inventory

| Bucket | File count | Notes |
|---|---|---|
| `src/components/` | ~72 across 11 subdirs | "primitives" mixed with feature wrappers (`chat/`, `dropdown-options-manager/`, `orchestrator-fab/`) |
| `src/custom-components/` | ~49 across 20+ subdirs (`apex-charts/`, `custom-datagridpro/`, `custom-input-fields/`, `gallery-cards/`, …) | Naming says "wrappers" but several reinvent things that already exist in `src/components/` |
| `src/sections/` | ~419 files | Largest bucket — domain feature trees |
| `src/app/dashboard/**/*.tsx` | ~378 files | Routes + colocated feature components |

**Components doing too much (anti-patterns, observed)**

- `src/app/dashboard/Dashboard.tsx` — **1,620 LOC**, sits directly in the route folder and mixes data fetching + business logic + presentation.
- `src/app/dashboard/TicketsApproval.tsx` — **3,293 LOC** single component. Critical anti-pattern.
- `src/app/dashboard/Ai-Dashboard.tsx` — 547 LOC, same pattern.
- `src/app/dashboard/locations/create-location/page.tsx:1246` — `// HACK: Hard-coded cap of 10 instances regardless of backend repeatLimit`.

**Duplication / scaffolding (observed via Bash + Glob):** `src/app.tsx.txt` (textual leftover), `src/app/dashboard/page--old.tsx`, `templates/project/page-old.tsx`, `templates/project/project-details/template-details/page-old.tsx`, `tickets/.../media/page--old.tsx`, full `src/app/dashboard/location-types-deprecated/` and `location-types-beta/` mirroring active `location-types/`. Three large monolithic dashboards (`Dashboard.tsx`, `TicketsApproval.tsx`, `Ai-Dashboard.tsx`) sit inside the route directory rather than `src/sections/`.

### 1d. State, Data, Caching

**Server state — TanStack React Query v5** (`src/providers/query-provider.tsx:14–33`)

- `staleTime: 60_000`, `gcTime: 300_000`, `retry: 3`, `refetchOnWindowFocus: false`, `refetchOnMount: true`. Devtools mounted only in dev (line 39). **No SSR dehydration / hydration boundary** — entire client-side hydration model.
- Domain hooks follow a stable pattern: `locationsGridKeys` factory at `src/lib/hooks/use-locations-grid.ts:33–37`, per-hook `staleTime` overrides (e.g. 5 min at line 138), explicit invalidation hooks (`src/lib/hooks/use-locations-mutations.ts:22–133`). **No optimistic updates observed.**

**Client state — Zustand 5.0.9** in `src/lib/stores/`. All stores wrap `devtools(persist(...))`. Selector discipline uses `useShallow` (`src/lib/stores/auth-store.ts:303–311`). **Domain stores are mostly flat.** `src/lib/stores/auth-store.ts:239–250` has clean `partialize` excluding `refreshToken`, but **persists the access token** to localStorage — covered in §1e.

**Form state — coexisting libraries (observed via deps + sub-agent grep)**

- `package.json:99,129,152,153`: `formik 2.4.2`, `react-hook-form ^7.62`, `yup 1.7.1`, `zod ^4.1.8`, plus `@hookform/resolvers`. Auth pages use Formik + Yup; orchestrator uses Zod; RHF is mostly inactive. Four form/validation libraries shipping into the bundle.

**API client — three parallel axios instances (observed)**

- `src/lib/api/client.ts` — base.
- `src/lib/api/enhanced-client.ts` — retries + 5s request cache, duplicates the request interceptor.
- `src/lib/api/rateLimitedClient.ts` — duplicates again, plus a broken `getTenantId()` helper around line 144–156.
- **No OpenAPI codegen** observed. DTOs are handwritten (e.g. `src/lib/api/tickets.ts`, `src/lib/api/locations.ts`). Backend types drift is highly likely.
- Raw `fetch()` escape hatches exist (`src/app/api/augment-ai/index.ts` lines 94, 131, 170, 238, 262, 370, 390, 553) — these bypass auth/tenant/correlation/rate-limit interceptors entirely.

**Caching strategy:** zero use of Next.js fetch cache (`{ next: { revalidate, tags } }`) anywhere observed. No `revalidateTag`/`revalidatePath`. The forced dynamic root + `'use client'` everywhere means the entire app is effectively **"no cache anywhere except React Query in memory."**

### 1e. Auth & Multi-Tenancy

**Token storage — two parallel mechanisms, both XSS-readable (observed)**

1. **Legacy Devias-template JWT provider** writes the access token to `sessionStorage`:
   - `src/providers/auth/jwt/auth-provider.tsx:11` — `const STORAGE_KEY = 'accessToken'`
   - `src/providers/auth/jwt/auth-provider.tsx:115` — `window.sessionStorage.getItem(STORAGE_KEY)`
   - `src/providers/auth/jwt/auth-provider.tsx:186` — `sessionStorage.setItem(STORAGE_KEY, accessToken)`
   - `src/providers/auth/jwt/auth-provider.tsx:216` — `sessionStorage.removeItem(STORAGE_KEY)`

2. **Modern Zustand auth store** persists the access token to `localStorage`:
   - `src/lib/stores/auth-store.ts:241` — `partialize` includes `token: state.token`
   - Storage keyed `'auth-store'` — `src/lib/stores/auth-store.ts:237`, `safeSetItem` writes the JSON string at `src/lib/stores/auth-store.ts:274`.

3. **Refresh token** correctly lives in an httpOnly cookie via `refreshTokenCookieService.setRefreshToken` — `src/lib/stores/auth-store.ts:82`. **Good.**

The two access-token storage paths means the app maintains *two sources of truth*: React component context (sessionStorage) vs the rest of the app's API calls (Zustand → localStorage). Tokens written via `signIn` in the legacy provider are **not** in the Zustand store; tokens written via Zustand `setAuth` are **not** in `sessionStorage`. This is observably fragile.

**Refresh-token flow — well designed (observed)**

- `src/lib/services/unified-token-refresh-manager.ts:14–15` — `isRefreshing` flag + `refreshPromise`.
- `src/lib/services/unified-token-refresh-manager.ts:144–158` — single-flight queue: concurrent 401s queue via `requestQueueManager.addRequest(config)` rather than stampeding the refresh endpoint. **Good.**
- `src/lib/services/unified-token-refresh-manager.ts:286` — `window.location.href = '/auth/login'` on refresh failure (full reload, clears in-memory state — acceptable).

**Tenant header (observed)**

- `src/lib/api/client.ts:62–65` — `config.headers['X-Tenant-Id'] = tenantId;`
- Source: `useAuthStore.getState().user?.tenantId` with `localStorage.getItem('tenantId')` fallback — `src/lib/api/client.ts:114–119` (same shape echoed in `enhanced-client.ts:233–242`).
- **No React Query cache invalidation on tenant switch observed.** The login page lists tenants (`src/app/auth/login/page.tsx:393–428`), but a runtime tenant switch flow that calls `queryClient.clear()` or `removeQueries({ queryKey: [...]})` was not found. **Tenant data leakage across switches is a real risk.**

**Route protection — purely client-side (observed)**

- `src/guards/auth-guard.tsx:25–26` — `useEffect`-driven; redirects to login with `returnTo`.
- `src/guards/auth-guard.tsx:42–44` — renders `null` until `checked`. Brief flash on first paint.
- `src/guards/guest-guard.tsx:38–48` — same pattern in reverse.
- `src/guards/issuer-guard.tsx:18` — hardcoded to `Issuer.JWT`. Auth0/Firebase/Amplify code paths are dead.
- **No `middleware.ts`**, so **no edge-level auth or tenant resolution**. Every protected page begins life unauthenticated server-side; the layout fires a client effect to redirect.

**RBAC/ABAC (observed)**

- `src/lib/services/user-group-permission-service.ts` — single permission flag (`isSystemAdmin`). Hides UI; backend remains the source of truth. Acceptable provided backend enforcement is real.

### 1f. Styling & Theming

| Item | Status | Evidence |
|---|---|---|
| MUI material | **v5.15** | `package.json:61` |
| MUI X (data-grid, date-pickers, charts) | **v7.22** | `package.json:63–69` |
| **Mismatch** | MUI X v7 expects `@mui/material` v6+. Currently running v5 with v7 — a known incompatibility surface (peer-dep warnings, runtime breaks in pickers/grid v7-only APIs). | observed |
| Emotion SSR cache | Wired via `tss-react/next/appDir` `NextAppDirEmotionCacheProvider` at `src/layouts/root/root.tsx:6,234` — RTL via `stylis-plugin-rtl` at `src/components/rtl.tsx:9–15`. **Good.** | observed |
| Theme | `createTheme` at `src/lib/theme/augment-theme.ts:102–154`, hardcoded palette (Claret/Byzantium). No design-token layer. | observed |
| Hydration | Both `<html>` (`src/app/layout.tsx:72`) and theme have `suppressHydrationWarning` — works, but indicates known mismatches that get silenced rather than fixed. Theme mode is determined client-side, no SSR cookie hint → flash on dark-mode users. | observed |
| Three CSS-in-JS engines | `@emotion/styled` (MUI core), `styled-components ^6.1.11` (`package.json:143`) used at `src/sections/dashboard/logistics/places-Autocomplete.tsx:11,34–49`, `tss-react 4.8.6` for the SSR cache. | observed |
| Icon imports | MUI icons use deep imports (e.g. `import LockIcon from '@mui/icons-material/Lock'`); FontAwesome uses named imports (`{ faPlus }` from `@fortawesome/pro-regular-svg-icons`). **Both tree-shake-friendly.** | observed |
| Fonts | `@fontsource/inter`, `@fontsource/plus-jakarta-sans`, `@fontsource/roboto-mono` imported via CSS at `src/global.css:1–14`. **`next/font` is not used** — no auto-subsetting, no preconnect. | observed |
| `next/image` adoption | ~10% of image usages; `<img>` dominant (e.g. `dashboard/account/page.tsx`, `ai-agent/details/knowledge-base/page.tsx`). | observed (sample) |
| `dangerouslyAllowSVG` | Not set → safe default | `next.config.js:144–166` |

**Heavy libraries — statically imported, not code-split (observed)**

| Library | Static import site (representative) |
|---|---|
| ECharts | `src/app/dashboard/augment-ai/components/dynamic-graphs.tsx:3` — `import ReactECharts from 'echarts-for-react'` |
| Leaflet + React-Leaflet | same file, line 4 |
| ApexCharts | `src/app/dashboard/assets/asset-listing/asset-management/charts/donut-progress.tsx:2` |
| Mapbox-gl, Google Maps, DevExtreme/DevExpress Gantt+Diagram, dhtmlx-gantt, FullCalendar suite, react-pdf, draft-js + react-quill + react-draft-wysiwyg, slick-carousel, lightgallery, html2canvas, jspdf, exceljs, jszip, devextreme-quill | All present in `package.json`; none observed wrapped in `next/dynamic`. |

The simultaneous presence of `apexcharts`, `echarts`, `@mui/x-charts`, `react-apexcharts`, AND `dhtmlx-gantt` + `devexpress-gantt` + `devextreme-gantt` (3 Gantt libs), AND `react-quill` + `react-draft-wysiwyg` + `draft-js` + `devextreme-quill` (4 rich-text editors) is a strong code-smell — likely accumulated, not chosen.

### 1g. Dead / Redundant / Leaky Code

| Class | Examples |
|---|---|
| Backup files | `src/app.tsx.txt`, `src/app/dashboard/page--old.tsx`, `src/app/dashboard/templates/project/page-old.tsx`, `templates/project/project-details/template-details/page-old.tsx`, `tickets/.../media/page--old.tsx` |
| Whole deprecated dirs | `src/app/dashboard/location-types-deprecated/`, `src/app/dashboard/location-types-beta/` (alongside active `location-types/`) |
| Massive monoliths in route folders | `src/app/dashboard/Dashboard.tsx` (1,620 LOC), `src/app/dashboard/TicketsApproval.tsx` (3,293 LOC), `src/app/dashboard/Ai-Dashboard.tsx` |
| Duplicate API client implementations | `client.ts`, `enhanced-client.ts`, `rateLimitedClient.ts` |
| Unused auth providers | `@auth0/auth0-spa-js`, `@aws-amplify/auth`, `firebase` are all installed but `IssuerGuard` hardcodes `Issuer.JWT` (`src/guards/issuer-guard.tsx:18`) — hundreds of MB of unused code paths |
| Hardcoded routes bypassing `paths.ts` | `src/app/dashboard/augment-ai/augment-ai-side-nav.tsx:8,35`; `src/app/dashboard/ticket-types/page.tsx:450,462`; `src/layouts/dashboard/vertical-layout/top-nav-breadcrumbs.tsx:91` — at least 6 violations of CLAUDE.md's "single source of truth" rule |
| `console.log` in `src/` | **~1,876 occurrences**. Sample: `src/app/api/assets/activity-log/index.ts:24`, `src/providers/auth/jwt/auth-provider.tsx:175` (`initialize().then(r => console.log(r))`), `src/providers/auth/jwt/auth-provider.tsx:234,239` |
| `await console.log(...)` | `src/providers/auth/jwt/auth-provider.tsx:234,239` — `forgotPassword` and `forgotPasswordSubmit` are stubs that just log. Demo template residue. |
| Existing review docs | `CODE_QUALITY_ASSESSMENT.md`, `CODE_REVIEW_ANALYSIS.md`, `AUGMENT_AI_MODULE_SEPARATION.md`, `INSIGHT_MODULE_IMPLEMENTATION.md`, `MODULE_SEPARATION_COMPLETE.md`, `DIFFERENCES.md` at repo root — multiple prior assessments suggest churn |
| No tests | 2 unit tests in `src/lib/utils/__tests__/`; **no component tests**; **zero `*.stories.tsx`** (Storybook installed but unused). |

---

## Part 2 — Scorecard

Each axis is 0–10. Evidence cited inline.

### 1. Architecture — **3 / 10**

**Strengths**

- React Query setup is sane and centralized — `src/providers/query-provider.tsx:14–33`.
- Domain hooks follow a consistent `use-<domain>-grid|mutations|grid-state` triplet (e.g. `src/lib/hooks/use-locations-grid.ts`).
- `paths.ts` exists as intended source of truth — `src/paths.ts`.

**Weaknesses**

- App Router is used as a CSR shell — `'use client'` sits at the top of the dashboard layout (`src/app/dashboard/layout.tsx:1`) and ~90% of pages, defeating RSC. No server data fetching anywhere observed.
- `reactStrictMode: false` — `next.config.js:100` — disables React 19's effect-cleanup warning.
- TypeScript `strict: false`, `target: "es6"` — `tsconfig.json:132,138` — minimal type safety, ancient transpile target.
- Three parallel axios clients (`src/lib/api/{client.ts,enhanced-client.ts,rateLimitedClient.ts}`).
- 3,293-LOC single component — `src/app/dashboard/TicketsApproval.tsx`.

### 2. Security — **2 / 10**

**Strengths**

- Refresh token in **httpOnly cookie** — `src/lib/stores/auth-store.ts:82`.
- Single-flight token refresh — `src/lib/services/unified-token-refresh-manager.ts:144–158`.
- Path-traversal guard on `/api/docs` route handler.

**Weaknesses (critical)**

- **CSP / X-Frame-Options / X-Content-Type-Options never ship.** `next.config.js:43–95` builds `securityHeaders` and assigns it at line 97, but the entire `async headers()` function — `next.config.js:249–256` — is **commented out**. The variable is dead code. Verify with `curl -I` against any deployed environment; current state: **no Next.js-emitted security headers at all.**
- Even if wired, the CSP allows `'unsafe-eval'` and `'unsafe-inline'` in `script-src` — `next.config.js:66` — neutering most of CSP's value.
- **Hardcoded Mapbox + Google Maps API keys in source** — `src/config.ts:31`, `src/config.ts:35`. These ship in the client bundle.
- **Open redirect** — `src/app/auth/login/page.tsx:107` reads `searchParams.get('returnTo')`, line 252 does `router.push(returnTo || redirectPath)` with **no allowlist or origin check**. `?returnTo=https://evil.example/phish` works.
- **Access token in localStorage** via Zustand persist — `src/lib/stores/auth-store.ts:241,274`. XSS = full breach. `isomorphic-dompurify` is installed (`package.json:104`) but **never imported anywhere**.
- **10 `dangerouslySetInnerHTML` sites rendering backend content un-sanitized** — `src/app/dashboard/augment-insight/page.tsx:300,321`; `augment-hub/page.tsx:332,338`; `augment-ai/components/response.tsx:1505`; `augment-ai/components/chart-chat-view.tsx:802,873`; `ticket-types/ai-wizard/components/wizard-chat-message.tsx:597,699,751`.
- Hardcoded localhost endpoints in production paths — `src/app/dashboard/augment-hub/page.tsx:112–121` (`http://localhost:5000/m1/ask`); `next.config.js:45–46` (fallback URLs).

### 3. Extensibility — **4 / 10**

**Strengths**

- Domain hook conventions are real and honored (`use-<domain>-grid.ts`, `use-<domain>-mutations.ts`, `use-<domain>-grid-state.ts`).
- React Query keys are factored (`src/lib/hooks/use-locations-grid.ts:33–37`).
- i18n scaffold exists (`src/locales/i18n.ts`).

**Weaknesses**

- Backend type contract is handwritten DTOs — no OpenAPI codegen. With CQRS/Kafka backend evolution, drift is guaranteed.
- Adding a new page costs more than it should: there is no scaffold/template, three competing form libs (Formik/RHF/Yup/Zod), three CSS engines, three API clients, and ambiguous "components vs custom-components vs sections" guidance.
- No Storybook stories despite Storybook being installed (`package.json:21,22`).
- No feature-flag system; the only flag-shaped thing is `localStorage.getItem('openDrawer')` at `src/app/dashboard/assets/.../page.tsx:282`.
- TypeScript is non-strict, so contracts rot silently.

### 4. Performance & Scalability — **3 / 10**

**Strengths**

- `experimental.optimizePackageImports` correctly configured for MUI, FontAwesome, lodash, date-fns — `next.config.js:112–132`.
- MUI/FA icon imports are deep (tree-shake-friendly).
- React Query `staleTime`/`gcTime` tuned reasonably — `src/providers/query-provider.tsx:14–33`.

**Weaknesses**

- Heavy dependencies statically imported (no `next/dynamic`): ECharts, react-leaflet, ApexCharts, DevExtreme, dhtmlx-gantt, react-pdf, draft-js, react-quill, mapbox-gl, etc. The `package.json` ships **three Gantt libraries** (`package.json:86,87,91`) and **four rich-text editors** (`package.json:89,92,126,136`).
- `'use client'` at the top of the dashboard layout (`src/app/dashboard/layout.tsx:1`) — every sub-tree is client. RSC benefits forfeited.
- `next/font` not used — `src/global.css:1–14` does CSS imports. No subsetting, no `font-display: swap` automation.
- `next/image` adoption is low (~10% sample).
- **3,293-LOC `TicketsApproval.tsx`** (`src/app/dashboard/TicketsApproval.tsx`) is the kind of thing that compiles slowly and re-renders disastrously.
- ~1,876 `console.log` calls in `src/` ship to production.
- Both `date-fns 2.30.0` and `dayjs 1.11.13` are bundled (`package.json:83,84`).

### Scorecard summary

| Axis | Score | Verdict |
|---|---|---|
| Architecture | 3/10 | App Router used as a CSR shell; massive monoliths; non-strict TS |
| Security | 2/10 | Headers not wired, CSP weakened, hardcoded keys, open redirect, localStorage tokens, unsanitized HTML |
| Extensibility | 4/10 | Good hook conventions, but 3× API clients, 4× form libs, 3× CSS engines, no codegen |
| Performance | 3/10 | Heavy libs not split, fonts/images not optimized, 3,293-LOC components |

---

## Part 3 — Stack-Specific Deep Checks

| Question | Answer | Evidence |
|---|---|---|
| App Router as RSC-first, or 'use client' at top? | **Top.** Dashboard layout is `'use client'`; ~90% of pages declare it. | `src/app/dashboard/layout.tsx:1`; count 134/149 |
| Server components fetching data? | **No.** All data fetching is client-side via axios + React Query. | observed |
| `loading.tsx` / `error.tsx` / `not-found.tsx` coverage? | Sparse. Root + ~12 dashboard segments. Most segments fall back to defaults. | Glob result above |
| `middleware.ts` for auth/tenant? | **Absent.** Auth is purely client-side guards; tenant resolution is client-side from `authStore.user.tenantId`. | confirmed via Glob |
| Server actions used? | **None.** No `'use server'` anywhere. | grep |
| MUI SSR cache wired? | Yes — `NextAppDirEmotionCacheProvider` at `src/layouts/root/root.tsx:6,234`. | observed |
| MUI icons imported individually? | **Yes** — sample: `import LockIcon from '@mui/icons-material/Lock'`. | observed |
| Theme provider mounted once at right level? | Mounted in client provider tree at `src/layouts/root/root.tsx`. Theme mode is client-determined → flash on dark mode. | observed |
| Forms validated client-only / server-only / both? | **Client-only.** No shared schema package between FE and the .NET backend. | observed |
| Centralized API client w/ auth+refresh+tenant? | Three clients exist; refresh is centralized at `unifiedTokenRefreshManager` but raw `fetch()` escapes exist in `src/app/api/augment-ai/index.ts`. | observed |
| Concurrent 401s — single-flight queue? | **Yes** — `src/lib/services/unified-token-refresh-manager.ts:144–158`. | observed |
| Errors mapped to user messages in one place? | **Inferred no** — component-level error handling. No central error mapper. | inferred |
| Env vars split correctly server/`NEXT_PUBLIC_*`? | Mostly yes — but **Mapbox + Google Maps keys hardcoded** in `src/config.ts:31,35` bypass the env split entirely. | observed |
| `next/image` + remote domains configured? | Configured for `*.augmentgroup.ai` + localhost (`next.config.js:148–161`). Adoption ~10%. | observed |
| Single source of truth for backend types? | **No.** Handwritten DTOs in `src/lib/api/*.ts` and `src/types/`. | observed |
| Accessibility treated as a feature? | **Inferred no.** No axe runs in CI, no `@axe-core/react`, no a11y tests. | inferred |
| Build output sane? | `force-dynamic` at root (`src/app/layout.tsx:14`) means **every page is SSR-on-demand even when it could be static.** No segment-level config to recover this. | observed |
| Observability — Web Vitals, error tracking, traceparent? | **Web Vitals:** none observed. **Error tracking:** Sentry not installed; only `/api/log-error` POST. **traceparent:** not implemented in axios interceptor. End-to-end OpenTelemetry trace from frontend to .NET backend is **not** propagating. | observed |

---

## Part 4 — Threat Model

| # | Vector | Mitigation today | Gap | Fix | Severity |
|---|---|---|---|---|---|
| 1 | **XSS via backend-supplied HTML** in AI/chat surfaces — 10 confirmed sites injecting `msg.content`/`displayContent`/`currentAnswer` into the DOM. | None. `isomorphic-dompurify` installed but unimported. | Any compromised AI service, MITM, or untrusted user-shared message becomes script execution → token exfil from localStorage. | Wrap every backend HTML render in `DOMPurify.sanitize(html, { USE_PROFILES: { html: true } })` (or render the source as Markdown via `react-markdown` with `rehype-sanitize`). | **Critical** |
| 2 | **Token theft via localStorage** + missing security headers. Token in `localStorage`; no CSP delivered (`next.config.js:249` commented out). | httpOnly refresh token cookie limits damage if access token TTL is short. | An XSS (Vector 1) reads `localStorage` `auth-store.state.token` and the `expiresAt`, gaining a usable session. | (a) Wire `async headers()` and remove `'unsafe-inline'`/`'unsafe-eval'` from `script-src`. (b) Move access token to a short-lived httpOnly+SameSite=Strict cookie; let the BFF route refresh. (c) Stop persisting `token` in `partialize` (`src/lib/stores/auth-store.ts:241`). | **Critical** |
| 3 | **Open redirect on post-login `returnTo`** — `src/app/auth/login/page.tsx:107,252`. | None. Direct `router.push(returnTo)`. | Phishing chains: send user to `/auth/login?returnTo=https://evil/`, after login they're redirected to attacker site. | Enforce: only push values where `URL(returnTo, location.origin).origin === location.origin` and the path begins with `/`. Otherwise discard. | **High** |
| 4 | **Tenant confusion across React Query cache** — no `queryClient.clear()` observed on tenant switch. | `X-Tenant-Id` header is correctly injected per request. | If a user with multi-tenant access switches tenants without a hard reload, in-flight cached queries from the previous tenant remain in `gcTime` (5 min) and may render. Worse, mutations could fire under the wrong tenant if `localStorage.tenantId` and `authStore.user.tenantId` get out of sync. | On tenant switch: `queryClient.removeQueries(); queryClient.clear();` + force re-mount of dashboard subtree. Add a tenant-id segment to *every* React Query key so cross-tenant collisions are impossible by construction. | **High** |
| 5 | **Secret leakage via hardcoded keys** + verbose env in fallbacks. | Mapbox/GMaps keys are domain-restrictable in their consoles, *if* set. | `src/config.ts:31,35` ships two real-looking keys directly in source. They are bundled into JS, public on npm-cache layers, and history-embedded in git. Localhost endpoints embedded too (`next.config.js:45,augment-hub:112`). | Move to `NEXT_PUBLIC_MAPBOX_API_KEY` / `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, rotate the existing keys, restrict by HTTP referrer in their consoles. Replace `http://localhost:5000` fallbacks with explicit env requirement + build-time fail. | **High** |
| 6 | **Supply chain — three Gantt libs, four rich-text editors, four form libs, three CSS engines, four auth SDKs** all installed. Postinstall surface multiplied. | `audit-ci` is in devDependencies. `npm run security:check` exists. | Each unused dependency is a postinstall script you don't review. `firebase 9.23.0`, `aws-amplify 5.3.3`, `@auth0/auth0-spa-js 2.0.8` are installed but `IssuerGuard` hardcodes JWT only — these auth SDKs are dead surface. | Run `depcheck` + `npm audit --omit=dev`, prune dead auth SDKs, pick one Gantt and one rich-text editor, remove the rest. Pin Node version (`engines`) and the lockfile manager (commit either `package-lock.json` *or* `pnpm-lock.yaml`, not both). | **Medium-High** |

---

## Part 5 — Recommendations

### Quick wins (under 1 day each)

| # | Problem | Change | Impact | Effort | Risk | Priority | Axis |
|---|---|---|---|---|---|---|---|
| Q1 | CSP / X-Frame-Options never ship — `async headers()` commented out at `next.config.js:249`. | Uncomment `async headers()`; deploy CSP **without** `'unsafe-eval'`/`'unsafe-inline'` (use a nonce; MUI Emotion supports nonce via `<head>` meta + CacheProvider config). | Real CSP, X-Frame-Options DENY, Referrer-Policy. | 2–4 h | Medium (test for inline-style/script breakage). | **P0** | Security |
| Q2 | DOMPurify installed but unused; 10 backend-HTML injection sites. | Add a single `<SafeHtml html={…} />` wrapper using `isomorphic-dompurify`; replace the 10 sites. | Closes the XSS surface. | 4 h | Low. | **P0** | Security |
| Q3 | Open redirect via `returnTo`. | Validate `returnTo` to same-origin path-only at `src/app/auth/login/page.tsx:252`. | Closes phishing vector. | 30 min | Low. | **P0** | Security |
| Q4 | Hardcoded Mapbox + GMaps keys in `src/config.ts:31,35`. | Move to `NEXT_PUBLIC_*`, rotate keys, restrict in console. | Removes leaked credentials. | 1 h | Low. | **P0** | Security |
| Q5 | Hardcoded `http://localhost:5000` fallbacks in `src/app/dashboard/augment-hub/page.tsx:112–121`. | `process.env.NEXT_PUBLIC_AUGMENT_CHATBOT_URL` without a localhost default — fail loudly if missing. | Prevents wrong-URL prod deploys. | 1 h | Low. | P1 | Security |
| Q6 | 1,876 `console.log` in `src/`. | Add `compiler.removeConsole: true` in `next.config.js` for prod (the config is commented at `next.config.js:210–212`). | -KBs of bundle, no PII leaking to console. | 15 min + verify | Low. | P1 | Performance |
| Q7 | `reactStrictMode: false` (`next.config.js:100`). | Flip to `true`. Fix any double-fire issues that surface (effects without cleanup are real bugs). | Catches latent leaks. | 30 min + triage | Medium during triage. | P1 | Architecture |
| Q8 | Heavy chart libs static-imported. | Wrap ECharts/Leaflet/ApexCharts in `next/dynamic({ ssr: false, loading: () => <Skeleton/> })`. Sample sites: `augment-ai/components/dynamic-graphs.tsx:3,4`. | Cuts dashboard initial JS substantially. | 2–4 h | Low. | P1 | Performance |

### Medium (1–2 weeks)

| # | Problem | Change | Impact | Effort | Risk | Priority | Axis |
|---|---|---|---|---|---|---|---|
| M1 | Three axios clients (`client.ts`, `enhanced-client.ts`, `rateLimitedClient.ts`). | Collapse to one with optional `{ retry, cache, rateLimit }` config; delete the other two. | Single auth/tenant/correlation/refresh path. Eliminates "missed an interceptor" bugs. | 1 week | Medium (touch every domain hook). | **P0** | Architecture, Security |
| M2 | Token in localStorage. | Move access token to short-lived httpOnly+SameSite=Strict cookie set by `/api/auth/...` route handlers; have axios interceptor *not* read tokens at all (cookie auto-attaches). Stop `partialize`-ing `token` at `src/lib/stores/auth-store.ts:241`. Remove the legacy `sessionStorage` provider at `src/providers/auth/jwt/auth-provider.tsx`. | Closes XSS-→token-theft chain. Resolves dual-source-of-truth. | ~1.5 weeks | High (auth is load-bearing). | **P0** | Security |
| M3 | Tenant cache leakage. | Embed `tenantId` in every React Query key; on tenant switch call `queryClient.clear()` + force-remount dashboard subtree. | Hard-prevents cross-tenant data render. | 3–5 days | Medium. | **P0** | Security |
| M4 | Handwritten DTOs vs .NET CQRS backend. | Generate types via `openapi-typescript` from the backend's OpenAPI spec; commit to a `types/api/` folder; have axios services consume them. | Eliminates drift; type-safe contracts. | 1 week | Low. | P1 | Extensibility |
| M5 | Form-lib sprawl (Formik + RHF + Yup + Zod). | Pick **react-hook-form + zod** as the standard. Add an ESLint rule to block new Formik/Yup imports. Migrate auth pages first. | Smaller bundle; one mental model. | 2 weeks (incremental) | Low. | P1 | Extensibility |
| M6 | `next/font` not used. | Migrate `Inter`, `Plus Jakarta Sans` to `next/font/google` in `src/app/layout.tsx`; remove the `@fontsource/*` CSS imports at `src/global.css:1–14`. | Auto-subsetting, zero CLS, faster LCP. | 1 day | Low. | P1 | Performance |
| M7 | `tsconfig` non-strict (`strict: false`, `target: "es6"`). | Flip `strict: true`, raise `target` to `es2022`. Fix per-file with `// @ts-expect-error` for legacy. | Real type safety; modern emit. | 2 weeks (gradual) | Medium. | P1 | Architecture |
| M8 | Three-Gantt / four-editor / four-auth-SDK supply-chain bloat. | Run `depcheck`, prune. Decide: Gantt = (one of) DevExtreme / dhtmlx / DevExpress; Editor = ReactQuill or DraftJS, not both; Auth SDK = JWT only — drop firebase/auth0/amplify SDK installs. | -tens of MB node_modules; smaller attack surface; faster install. | 1 week | Medium. | P1 | Performance, Security |

### Strategic (rearchitecture)

| # | Problem | Change | Impact | Effort | Risk | Priority | Axis |
|---|---|---|---|---|---|---|---|
| S1 | App Router used as CSR — `'use client'` at top of dashboard layout, no RSC, no streaming. | Push `'use client'` to leaves. Make `dashboard/layout.tsx` a server component; pull initial dashboard data server-side; keep React Query for mutations and live data. Adopt `<Suspense>` for streaming list pages. | Real LCP wins; auth check at the edge; SEO for marketing surfaces; far smaller hydrated JS. | 2–3 months, rolling per route segment | High. | **P1** | Architecture, Performance |
| S2 | No `middleware.ts`. | Add `src/middleware.ts` (edge-safe) that resolves tenant from subdomain or cookie and enforces auth before rendering. Pair with httpOnly access cookie (M2). | Server-side auth enforcement; no flash of protected content; SSR pages are tenant-aware. | 2 weeks | Medium. | P0 (after M2) | Security, Architecture |
| S3 | 3,293-LOC `TicketsApproval.tsx` + sibling 1,620-LOC `Dashboard.tsx` in route folders. | Decompose into `src/sections/tickets/approvals/{header,filters,table,bulk-actions}` + co-located hooks. Apply to `Dashboard.tsx` and `Ai-Dashboard.tsx`. | Render budget under control; easier code review; fewer re-render cascades. | 4–6 weeks | Medium. | P1 | Architecture, Performance |
| S4 | Multi-engine CSS (Emotion + styled-components + tss-react). | Standardize on `@mui/material/styles` (`styled` + `sx`). Migrate the 2 styled-components files in `places-Autocomplete.*`. Keep `tss-react` only for the SSR cache provider. | Single style runtime, smaller JS. | 2 weeks | Low. | P2 | Performance |
| S5 | No tests, no Storybook stories despite Storybook being installed. | Stand up a thin component-test suite (RTL + jest) for the top-15 reused components; require a story for any new entry into `src/components/`. | Regression safety; design-system maturity. | Ongoing | Low. | P2 | Extensibility |
| S6 | MUI material v5 + MUI X v7 mismatch (`package.json:61,63–69`). | Either upgrade `@mui/material` to v6 (requires emotion + theme review) or downgrade `@mui/x-*` to v6.x to match. Verify against pickers/grid release notes. | Removes a class of "phantom" runtime bugs in Premium DataGrid + Date Pickers. | 1–2 weeks | Medium-High. | P1 | Architecture |

### Explicit call on rendering strategy

The current SSR/CSR mix is **wrong for this app's profile**, given the evidence. The shape of the workload — authenticated dashboards, heavy DataGrid Premium tables, real-time SignalR/Kafka-driven streams, internal tooling — does not need SEO (no public marketing surface in `/dashboard`). But the chosen mix maximizes the *cost* of App Router (force-dynamic everywhere, no static, no edge auth, no caching) while harvesting **none** of its benefits (no RSC, no streaming, no Suspense fanout, no server data, no segment caching). Today the app pays the App Router tax for Pages Router behavior.

**Recommended shift:** keep the App Router, but commit to RSC-first for the dashboard tree. Concretely:

- `dashboard/layout.tsx` → server component (auth check + tenant resolution at the edge via `middleware.ts`).
- Each top-level dashboard page → server component that pre-fetches the *first* page of grid data and dehydrates into React Query (`HydrationBoundary`).
- Pump all interactive widgets (filters, mutations, dialogs) below `'use client'` boundaries.
- Public surfaces (`/auth/*`, marketing) → keep `force-dynamic` only where actually needed; consider `revalidate = 60` for static/marketing.

This is the highest-leverage architectural change available, but it is genuinely a multi-month migration. Sequencing-wise, **Q1–Q4 (security wins) and M2–M3 (token storage + tenant cache) come first**, because they are the actual liability today.

---

## Open Questions

1. **Is `npm` or `pnpm` the canonical install path?** `pnpm-lock.yaml` exists at root but the scripts use `npm run`. Which lockfile is committed to CI? Removing the wrong one is destructive.
2. **Is `IssuerGuard.JWT` truly the only path in production?** Auth0/Firebase/Amplify are installed and `src/config.ts:3–24` exposes their configs. If they are dead, ~10MB of node_modules can be dropped (M8).
3. **What runtime is deployed?** `Dockerfile` and `Dockerfile.production` exist; were they updated when `output: 'standalone'` was set, and is `next start` invoked or `node server.js`?
4. **Does the .NET backend publish OpenAPI?** M4 (codegen) hinges on this.
5. **Are the hardcoded Mapbox + Google Maps keys at `src/config.ts:31,35` the real production keys?** If yes, **rotate them now** — they are in git history and in any built bundle.
6. **Is `audit-ci` actually wired into CI?** The script `precommit` and `prepush` in `package.json:24,25` reference `security:check` / `security:check:full` — but those scripts are not in this `package.json`. Where are they defined?
7. **Are there any pages relying on `react-server-dom-webpack` (an override at `package.json:194`)?** It's in the dependency overrides — what specifically required pinning?
8. Does the multi-tenant flow ever **switch tenants without a full reload**? If always full-reload, threat #4 (cache leakage) collapses to a soft risk.

---

## Executive Summary

This is a Next.js 16 App-Router codebase that, in practice, runs as a CSR-only client app: ≈90% of pages declare `'use client'`, the dashboard layout is a client component, no `middleware.ts` exists, and no server actions or RSC data fetching are used — yet the root forces dynamic rendering, paying the App Router tax for Pages Router behavior. The most pressing issues are security: **`async headers()` is commented out in `next.config.js`**, so CSP, X-Frame-Options, and X-Content-Type-Options never reach browsers; Mapbox and Google Maps API keys are hardcoded in `src/config.ts:31,35`; the post-login `returnTo` parameter is an open redirect at `src/app/auth/login/page.tsx:252`; the access token is persisted to `localStorage` via Zustand while *also* living in `sessionStorage` from a legacy provider; and ten `dangerouslySetInnerHTML` sites inject backend HTML un-sanitized, despite `isomorphic-dompurify` being installed but never imported. Underneath the security debt, there is reasonable scaffolding — a single-flight token-refresh manager, a clean React Query setup, consistent domain hook conventions — but it is buried under 3,293-LOC monolithic components, three parallel axios clients, four form libraries, three CSS-in-JS engines, three Gantt libs, four rich-text editors, four installed-but-mostly-dead auth SDKs, ~1,876 `console.log`s, and a `tsconfig` with `strict: false` and `target: "es6"`. Fix the security headers, DOMPurify, and `returnTo` validation this week (P0); collapse to one API client and move the access token into an httpOnly cookie within the next sprint (P0); commit to RSC-first for `/dashboard` over the next quarter (P1).
