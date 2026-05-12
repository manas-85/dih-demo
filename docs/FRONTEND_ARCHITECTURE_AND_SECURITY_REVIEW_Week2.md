# Augment-UI — Architectural & Security Audit

**Auditor:** Principal Frontend Architect / Web Security Engineer
**Stack:** Next.js 16.0.7 App Router · React 19.2.3 · TypeScript 5.9.3 · MUI 5 · Zustand 5 · TanStack Query 5
**Repo state:** `D:/Code/Augment-UI` @ HEAD
**Date:** Friday, May 8, 2026
**Last updated:** Monday, May 12, 2026 — unused auth providers purged (Auth0/Firebase/Amplify, -260 deps), all Zustand stores purge on logout, mock auth fully removed, dual auth demolished, CSP refined for reCAPTCHA Enterprise, refresh-token endpoint eliminated
**Tone:** No-nonsense. Findings are framed in terms of risk and eviction priority, not feelings.

---

## Implementation Status Dashboard

> **Legend:** ✅ Done · ⚠️ Partial · ❌ Not Started

### Security Fixes

| # | Finding | Original Severity | Status | Notes |
|---|---------|-------------------|--------|-------|
| 1 | `get-refresh-token` endpoint exposes httpOnly token | Critical | ✅ Done | Endpoint deleted. Replaced with server-side `POST /api/auth/refresh-session` that reads the httpOnly cookie, calls the backend, rotates the cookie, and returns only `{ accessToken, expiresAt }`. Raw refresh token never reaches client JS. |
| 2 | Security headers not applied (`async headers()` block) | Critical | ✅ Done | `async headers()` block is now active in `next.config.js:190-197`. CSP, HSTS, X-Frame-Options all applied. |
| 3 | `/api/proxy-image` SSRF + token leak | Critical | ❌ Not Started | No URL allowlist, token still in query param, `Cache-Control: public, immutable, max-age=1y` unchanged. |
| 4 | `X-Refresh-Token` sent to orchestrator | Critical | ✅ Done | Orchestrator now sends only `Authorization: Bearer` header. Refresh token no longer forwarded cross-origin. |
| 5 | Hardcoded `JWT_SECRET` | Medium-High | ✅ Done | Replaced with `crypto.randomUUID()` fallback + `NEXT_PUBLIC_MOCK_JWT_SECRET` env var in `src/lib/utils/jwt.ts`. |
| 6 | Mock auth ships in production | Medium-High | ✅ Done | Mock `signIn`/`signUp`/`me` methods, `assertMockAuthEnabled()`, `getPersistedUsers`, `persistUser`, and `STORAGE_KEY` fully deleted from `auth/index.ts`. `auth-provider.tsx` (the only caller) also deleted. No mock auth code remains in the binary. |
| 7 | `console.log("Current AT", token)` leaks token | Medium | ✅ Done | Removed from `unified-token-refresh-manager.ts`. Remaining logs do not expose token values. |
| 8 | Dashboard layout Rules of Hooks violation | High | ✅ Done | `useAuthStore.getState()` replaced with `useAuthStore()` hook subscription; early `return;` changed to `return null;`. |

### Architecture Fixes

| # | Finding | Status | Notes |
|---|---------|--------|-------|
| 1 | Logout state-purge gap (query cache + Zustand stores) | ✅ Done | Query cache clears on logout (tenant guard removed). `clearAuth()` now resets all 7 non-auth Zustand stores: `useChatStore`, `useKanbanStore`, `useMailStore`, `useCalendarStore`, `useAugmentAiStore`, `useNotificationStore` (full reset to initial state), and `useAppStore` (clears tenant + notifications, preserves theme/sidebar device prefs). No user data carries over between sessions. |
| 2 | Dual auth subsystem | ✅ Done | Legacy `AuthProvider`, `AuthConsumer`, `AuthContext`, and `useAuth` hook fully deleted. Zustand `useAuthStore` is the sole auth source. All consumers migrated. Mock `signIn`/`signUp`/`me` methods removed from `auth/index.ts`. `root.tsx` no longer wraps with `AuthProvider`. |
| 3 | Account popover logout race condition | ✅ Done | Redundant manual cookie/localStorage cleanup removed from `account-popover.tsx`. All cleanup consolidated into `clearAuth()` in `auth-store.ts`. `handleLogout` now calls `auth.signOut()` (which delegates to `clearAuth()`), redirects, and toasts — single cleanup path, no race. |
| 4 | Package manager migration | ✅ Done | Migrated from npm to **pnpm** (`pnpm-lock.yaml` present). |

### Medium-Term Recommendations

| # | Recommendation | Status | Notes |
|---|---------------|--------|-------|
| 1 | Demolish legacy auth provider | ✅ Done | `src/providers/auth/jwt/` directory deleted (auth-provider.tsx, auth-context.ts, auth-consumer.tsx, index.ts). `src/lib/hooks/use-auth.ts` deleted. Mock `signIn`/`signUp`/`me` methods + helpers removed from `src/app/api/auth/index.ts`. All 14 consumer files migrated to `useAuthStore`/`useAuth` from auth-store. `Roles` enum replaced with plain string comparisons. `root.tsx` `AuthProvider`/`AuthConsumer` wrapper removed. |
| 2 | OpenAPI/Swagger type codegen | ❌ Not Started | No codegen deps in `package.json`. `src/types/` remains fully handwritten. |
| 3 | Zod validators at API boundaries | ⚠️ Partial | Zod used for form/input validation (`src/lib/utils/validation.ts`). API response validation not adopted. |
| 4 | Break up god components | ⚠️ Partial | `projectPlanBuilder.tsx` reduced to ~1,837 LOC with 13+ extracted subcomponents. `augment-ai/page.tsx` has 20+ extracted components in subdirectory. `customBulkCreation.tsx` (5,664 LOC) and `custom-filter-view.tsx` (5,025 LOC) remain monolithic. |
| 5 | Centralize `fetch()` calls | ❌ Not Started | 24+ direct `fetch()` calls still bypass axios interceptor stack. No `safeFetch` wrapper. |
| 6 | Formik → React Hook Form | ❌ Not Started | Login still uses Formik + Yup. Commented-out RHF+Zod migration in `login-form.tsx` was not completed. |
| 7 | Pin Node engine | ❌ Not Started | No `engines` field, no `.nvmrc`, no `.node-version`. |
| 8 | `reactStrictMode: false` | ❌ Not Started | Still disabled in `next.config.js:110`. |

---

## Part 0 — Noise Reduction & Scope

I ignored:

- `src/sections/components/*`, `auth-demo/*` (Devias template demo pages — boilerplate)
- `src/app/dashboard/ui-mockups/*` (acknowledged mockup playground)
- `*.stories.*`, `tests/`, `.next/`, `node_modules/`
- Empty/duplicated `.tsx` paths reported by Windows path-casing collisions (e.g. `src\app\...` vs `src/app/...` — this itself is a problem, see Open Questions).

I focused deep analysis on:
`src/app/`, `middleware.ts`, `src/lib/api/`, `src/lib/services/`, `src/lib/stores/`, `src/providers/`, `src/layouts/`, `src/guards/`, `next.config.js`.

This is **not** a vanilla Devias template. It is a heavily forked and unevenly extended template, which itself is a major part of the architectural debt below.

---

## Part 1 — Application Inventory

### 1a. Project Topology

| Aspect | Value | Evidence |
|---|---|---|
| Next.js | 16.0.7 (App Router) | `package.json:118` |
| React / DOM | 19.2.3 | `package.json:122-124` |
| TypeScript | 5.9.3, `strict: true`, `strictPropertyInitialization: false`, `noUncheckedIndexedAccess: false`, `noImplicitOverride: false` | `tsconfig.json:55-62` |
| Package manager | ~~npm~~ → **pnpm** (`turbo` workspace, `"ui": "*"` workspace dep, `pnpm-lock.yaml` present) | `package.json:146,190` | ✅ Migrated |
| Build target | `target: "es2020"`, `output: 'standalone'` | `tsconfig.json:63`, `next.config.js:112` |
| Node version | **Unpinned** — no `engines`, no `.nvmrc`, no Dockerfile pin observable | `package.json:1-214` (no `engines` field) |
| `reactStrictMode` | **`false`** — strict mode disabled | `next.config.js:107` |
| `removeConsole` (prod) | yes | `next.config.js:108-110` |
| Build error tolerance | `typescript.ignoreBuildErrors: false` (good) | `next.config.js:150` |
| ESLint at build | Not configured in `next.config.js` (commented out, default Next.js 15+ behavior runs `next lint` only via CLI) | `next.config.js:152-153,199-202` |

**Router Mapping**

- App Router only. No `pages/` directory. Confirmed by directory listing of `src/app/`.
- Root `layout.tsx` declares `export const dynamic = 'force-dynamic';` (`src/app/layout.tsx:15`). Comment justifies this as required because `cookies()` is read in the layout (`src/app/layout.tsx:47`).

**Rendering Table (representative)**

Every dashboard page is dynamic CSR-after-shell because:

1. Root layout is force-dynamic and reads cookies.
2. Root layout body component is itself `'use client'` (`src/layouts/root/root.tsx:1`).
3. Every observed dashboard page is `'use client'` — 130+ files (sample evidence: `src/app/dashboard/page.tsx:1`, `src/app/dashboard/audit-log/page.tsx:1`, `src/app/dashboard/augment-ai/page.tsx:1`, etc.).

| Route group | Effective Mode | Evidence |
|---|---|---|
| `/` | Dynamic / Client tree | `src/app/page.tsx`, `src/app/layout.tsx:15` |
| `/auth/login` | Dynamic / Client | `src/app/auth/login/page.tsx:1` |
| `/dashboard/*` (~144 routes) | Dynamic / Client (RSC essentially unused) | `src/app/dashboard/layout.tsx:1`, all listed page.tsx :1 |
| `/api/*` (Route Handlers) | Server (Node) | `src/app/api/auth/get-refresh-token/route.ts`, etc. |
| `/forced-password-reset` | Dynamic / Client | `src/app/forced-password-reset/page.tsx:1` |

**Verdict:** This app is functionally a CSR SPA bolted onto the App Router. RSC is a non-feature here.

---

### 1b. Routing & Pages

There are 144 `page.tsx` files under `src/app/dashboard/` and a dozen API route handlers. Auth on every protected route is enforced in two places, neither of which is sufficient on its own — see §1d.

Significant route sample:

| Path | File:Line | Auth | Loading/Error/Not-Found | Notes |
|---|---|---|---|---|
| `/` (root) | `src/app/page.tsx` | Public middleware | `src/app/loading.tsx`, `src/app/error.tsx`, `src/app/not-found.tsx` (180 bytes) | `not-found.tsx` exists but body is identical to `not-authorized.tsx` (`src/app/not-found.tsx`, `src/app/not-authorized.tsx` — both 2,284 bytes — copy-paste twin) |
| `/auth/login` | `src/app/auth/login/page.tsx:1` | Guest-only | none | 675-line client page with auth flow + tenant select + reCAPTCHA inlined |
| `/dashboard` | `src/app/dashboard/page.tsx:1` | `withAuthGuard` (`src/layouts/dashboard/layout.tsx:24`) | `src/app/dashboard/layout.tsx` (3-line re-export, no `loading`/`error` at this exact level — search returns no `src/app/dashboard/loading.tsx`) | Tab-based home |
| `/dashboard/audit-log` | `src/app/dashboard/audit-log/page.tsx:1` | RBAC: `<AdminPermissionGuard>` (`page.tsx:707`) | `src/app/dashboard/audit-log/loading.tsx`, `error.tsx` | 866 lines, fetches `auditApi.GetAuditHistory` |
| `/dashboard/augment-ai` | `src/app/dashboard/augment-ai/page.tsx:1` | AuthGuard | `src/app/dashboard/ai-agent/details/loading.tsx` etc. | 4,731 lines — see §1c |
| `/dashboard/templates/project/project-plan-builder` | `src/app/dashboard/templates/project/project-plan-builder/projectPlanBuilder.tsx` | AuthGuard | none beside parent `loading.tsx` | **8,086 lines** in one file |
| ~~`/api/auth/get-refresh-token`~~ | ~~`src/app/api/auth/get-refresh-token/route.ts:7`~~ | — | n/a | ✅ **Deleted.** Replaced by `POST /api/auth/refresh-session` (`src/app/api/auth/refresh-session/route.ts`) — server-side only, never exposes the raw token to JS. |
| `/api/auth/set-refresh-token` | `src/app/api/auth/set-refresh-token/route.ts:7` | None | n/a | Sets cookie based purely on POST body input |
| `/api/proxy-image` | `src/app/api/proxy-image/route.ts:12` | Token in **query string** | n/a | **Open-redirect-style SSRF + token leak — see Threat Model** |
| `/api/orchestrator/*` | `src/app/api/orchestrator/index.ts` | Bearer + `X-Refresh-Token` header | n/a | Forwards refresh token cross-origin — see Threat Model |

`loading.tsx` exists in 43 places, `error.tsx` in 42. Spread is uneven — many routes are "covered" only by parent-segment fallbacks. There is **no `dashboard/loading.tsx`**, only sub-segment ones (Glob: `src/app/dashboard/**/loading.tsx`).

---

### 1c. Component & State Inventory

#### Shared / Custom Components

The "thin MUI wrapper" claim does not survive contact with the repo. The custom layer is **fighting MUI** in multiple places:

- `src/layouts/root/root.tsx:99-185` — a `useEffect` manually pokes 14 CSS variables onto `document.documentElement` and `body` whenever theme settings change, then dispatches a custom `themeChanged` DOM event (`root.tsx:175-184`) and even mutates DOM nodes outside React via `document.querySelectorAll('[data-theme-aware]')` (`root.tsx:166-173`). MUI's `ThemeProvider` already handles this — this is parallel state plumbing that will silently desync.
- `src/custom-components/custom-filter-view/custom-filter-view.tsx` — **5,025 lines** of bespoke filter UI built on MUI primitives.
- `src/custom-components/custom-datagridpro/` — wraps DataGridPro/Premium with a `StyledDataGrid` that is imported globally (e.g. `audit-log/page.tsx:35`). It enforces `paginationMode='server'` per call site rather than centrally — prone to silent drift.

Verdict: **the abstraction layer is an in-house mini-framework, not a thin wrapper.**

#### "God Components" (data fetching + business logic + UI in a single client component)

Top offenders by physical size (verified with `Get-Content`):

| LOC (original) | LOC (current) | File | Status |
|---|---|---|---|
| 8,086 | ~1,837 | `src/app/dashboard/templates/project/project-plan-builder/projectPlanBuilder.tsx` | ⚠️ **Refactored** — 13+ subcomponents extracted to `components/` subdirectory |
| 5,664 | 5,664 | `src/app/dashboard/tickets/ticket-listings/listing/tickets-bulk-creation/customBulkCreation.tsx` | ❌ Unchanged — still monolithic |
| 5,025 | 5,025 | `src/custom-components/custom-filter-view/custom-filter-view.tsx` | ❌ Unchanged — still monolithic |
| 4,932 | — | `src/app/tickets/ticket-listings/listing/page.tsx` | — |
| 4,918 | — | `src/app/dashboard/ui-mockups/duplicate-ticket-listing/page.tsx` | — (mockup) |
| 4,731 | ~4,731 | `src/app/dashboard/augment-ai/page.tsx` | ⚠️ **Partially refactored** — 20+ components extracted to subdirectory, but page file itself still large |
| 4,596 | — | `src/app/dashboard/assets/asset-listing/asset-management/page.tsx` | — |
| ~5,199 | — | `src/app/dashboard/location-types/location-field-setup/[[...slug]]/location-tabs/FormJiraStyle.tsx` | — |

`augment-ai/page.tsx` alone declares 60+ `useState`/`useRef`/extracted hooks (`page.tsx:234-318`) — this is a single-file orchestration of: streaming LLM responses, dashboard listing/sort/search/view, dashboard filter persistence, file drop/upload, chart/chat panes, CSV upload, hub insight, save/restore, sidebar, suggestion engine. **It is a 4,700-line UI monolith.**

These files **cannot be safely refactored without a regression suite**, which leads us into the testing gap (`scripts.test:coverage` claims 80% but the test directory was excluded from `tsconfig` and there is no enforcement evidence).

#### State Management

**Server state — TanStack Query**

- Set up at `src/providers/query-provider.tsx`. Defaults: `staleTime 60s`, `gcTime 5min`, `retry 3` (`query-provider.tsx:14-22`).
- Mounted in the root layout *after* `'use client'` (`src/layouts/root/root.tsx:232`).
- `refetchOnWindowFocus: false` is a deliberate but debatable choice for a multi-tab admin UI; combined with `refetchOnReconnect: true`, the cache stays stale between tab switches.

**Client state — Zustand**

- Stores under `src/lib/stores/`: `app-store.ts`, `auth-store.ts`, `augment-ai-store.ts`, `calendar-store.ts`, `chat-store.ts`, `kanban-store.ts`, `mail-store.ts`, `notification-store.ts`. All use `devtools` middleware; `app-store` and `auth-store` additionally use `persist` with tailored `partialize` slices. All non-auth stores now expose a `reset()` method (or `resetUserState()` for app-store) called from `clearAuth()` on logout.
- `useAuthStore` deliberately keeps `token`, `expiresAt`, `sessionExpiry` in-memory only and persists only `user`, `isAuthenticated`, etc. (`auth-store.ts:315-322`). **This is sound** — token theft via localStorage is mitigated.

**Consistency** — There are **two parallel auth subsystems**:

1. The Devias Context-based `AuthProvider` / `useAuth()` (`src/providers/auth/jwt/auth-provider.tsx`, `src/lib/hooks/use-auth.ts:16`) — a `useReducer`-based flow with `signIn`/`signUp` calling **mock** `authApi.signIn` (`src/app/api/auth/index.ts:60-87`).
2. The Zustand `useAuthStore` + `authApi.login` / `setAuth` flow used by the real `auth/login/page.tsx:182-212`.

`useAuth()` (the hook) returns the Context state. `useAuthStore` returns the Zustand state. They are kept in approximate sync only by side-effects in `AuthProvider.initialize` (`auth-provider.tsx:111-178`), which copies user/token from Zustand to the context on mount. **There is no single source of truth for "is this user logged in"** — `withAuthGuard` reads Zustand (`with-auth-guard.tsx:8` → `auth-guard.tsx:20-42`); some components read context (`account-popover.tsx:40,42`); the API client reads Zustand (`src/lib/api/client.ts:79`); `auth-provider.tsx` mirrors but doesn't own.

This is **structural debt**: the legacy provider should be deleted entirely.

> ✅ **Fully resolved (May 12, 2026):** Legacy `AuthProvider`, `AuthConsumer`, `AuthContext`, and `useAuth` hook deleted. `src/providers/auth/jwt/` directory removed. Mock `signIn`/`signUp`/`me` methods removed from `auth/index.ts`. All 14 consumer files migrated to Zustand `useAuthStore`/`useAuth` from `auth-store.ts`. `Roles` enum replaced with plain string comparisons. `root.tsx` no longer wraps with `AuthProvider`/`AuthConsumer`. Zustand `useAuthStore` is the **sole** auth source.

#### Purge on Tenant Switch / Logout — **P0**

- ~~**TanStack Query cache** is cleared on tenant change but only if the previous tenant was non-empty (`query-provider.tsx:38-44`). On logout the user becomes `null` so `tenantId === ''`, and the early-return `prevTenantRef.current !== ''` skips the clear (`query-provider.tsx:39`). **The query cache is never cleared on logout.** A subsequent login as a different user inherits cached responses.~~ ✅ **Fixed (May 12, 2026):** `prevTenantRef.current !== ''` guard removed. Cache now clears on any tenant transition including logout.
- ~~**Zustand stores** other than `auth-store` are not purged on logout. `clearAuth` (`auth-store.ts:155-202`) only clears `useAuthStore`. `useChatStore`, `useKanbanStore`, `useMailStore`, `useAugmentAiStore`, `useCalendarStore`, `useAppStore`, `useNotificationStore` are all left with the previous user's data still in memory and partially in `localStorage`.~~ ✅ **Fixed (May 12, 2026):** `clearAuth()` now calls `reset()` on all 7 non-auth stores. Chat, kanban, mail, calendar, augment-ai, and notification stores reset to initial state. App store clears tenant and notifications but preserves theme/sidebar (device preferences). No user data carries over.
- ~~Logout itself (`account-popover.tsx:52-117`) calls `clearAuth()` **without `await`** (`account-popover.tsx:62`) before performing other side effects, then later `await auth.signOut()` (legacy context). Race conditions between async cookie clear and the redirect are guaranteed.~~ ✅ **Fixed (May 12, 2026):** All cleanup consolidated into `clearAuth()` — auth cookies, app-specific localStorage keys, Zustand persistence. `handleLogout` in `account-popover.tsx` reduced to: `auth.signOut()` → redirect → toast. Single cleanup path, no race.

**~~P0~~ ~~P1~~ Resolved:**  ~~State is not purged on logout, only on tenant switch — and even then incompletely.~~ ~~Query cache and auth state are now properly purged on logout. Non-auth Zustand stores (chat, kanban, mail, augment-ai, notifications) still carry over between users.~~

> ✅ **Fully fixed (May 12, 2026):** Query cache guard removed — cache clears on logout. Logout cleanup consolidated into `clearAuth()` — no more race conditions. `clearAuth()` now resets all non-auth Zustand stores (chat, kanban, mail, calendar, augment-ai, notification → full reset; app → clears tenant/notifications, preserves theme/sidebar). No user data carries over between sessions.

---

### 1d. Auth & Multi-Tenancy — The "SaaS Heart"

#### Token storage

| Token | Storage | Notes |
|---|---|---|
| Access (JWT) | In-memory Zustand state, **not** persisted | `auth-store.ts:315-322` (token excluded from `partialize`) |
| Refresh | "httpOnly" cookie set via `/api/auth/set-refresh-token` (`route.ts:29-35`) — `httpOnly: true`, `sameSite: 'strict'`, `secure: production-only`. Token refresh handled server-side via `POST /api/auth/refresh-session` (`src/app/api/auth/refresh-session/route.ts`). | ✅ **The cookie is now genuinely httpOnly.** The leaky `GET /api/auth/get-refresh-token` endpoint has been deleted. The refresh token never leaves the server — `refresh-session` reads the cookie, calls the backend, rotates the cookie, and returns only `{ accessToken, expiresAt }`. |
| Settings | Cookie via `js-cookie` non-httpOnly (`src/layouts/root/root.tsx:43,52`) | OK — non-sensitive |

~~The "httpOnly" claim in `auth-store.ts:312-314` ("token, expiresAt, and sessionExpiry are kept in-memory to mitigate XSS token theft from localStorage") is **defeated by your own server route**. This is the single worst architectural finding in the report.~~ ✅ **Fixed (May 12, 2026):** The leaky `GET /api/auth/get-refresh-token` endpoint has been deleted. Refresh is now handled entirely server-side via `POST /api/auth/refresh-session` — the raw token never reaches client JS. The httpOnly cookie is now a genuine XSS mitigation.

~~There is also a **mock auth path** still wired into the binary: `authApi.signIn`/`signUp` (`src/app/api/auth/index.ts:60-126`) read users from `sessionStorage`, sign with a ~~hardcoded `JWT_SECRET = 'devias-top-secret-key'`~~ env-based secret (`src/lib/utils/jwt.ts`), and `auth-provider.tsx:188-206` calls these. The real login uses `authApi.login` (`src/app/api/auth/index.ts:174-189`) and bypasses this. **Both code paths ship.**~~

> ✅ **Fully resolved (May 12, 2026):** Mock `signIn`/`signUp`/`me` methods, `assertMockAuthEnabled()`, `getPersistedUsers`/`persistUser` helpers, `STORAGE_KEY`, and all mock-related type imports fully deleted from `auth/index.ts`. `auth-provider.tsx` (the sole caller) also deleted. No mock auth code remains in the codebase.

#### Concurrent 401 / Refresh race

The implementation is genuinely better than most:

- `unifiedTokenRefreshManager` uses `isRefreshing` flag + `refreshPromise` to dedupe (`unified-token-refresh-manager.ts:14-15, 149-167`).
- Interceptor calls `refreshTokenForRequest(config)` on 401 (`src/lib/api/client.ts:111-117`); subsequent in-flight 401s are queued via `requestQueueManager.addRequest` (`unified-token-refresh-manager.ts:127-138`).
- Background refresh on a 30s timer with a 1-minute pre-expiry buffer (`unified-token-refresh-manager.ts:16-17, 53-66`).

Real bugs in this code:

- `_doTokenRefresh` retries the original request via raw `axios.request(updatedConfig)` (`unified-token-refresh-manager.ts:217`) — it bypasses the configured base axios instance, so retried requests **do not get tenant ID, correlation ID, or rate-limit treatment** (those are in `client.ts:72-104`). This is a tenant-isolation hazard during refresh storms.
- ~~`console.log("Current AT", token)` (`unified-token-refresh-manager.ts:116`) **leaks the access token to the browser console on every refresh check** (every 30s for an active session). `removeConsole: true` strips this in production builds (`next.config.js:108-110`) but not in dev or preview. Verify build artifacts.~~ ✅ **Fixed** — token-leaking log removed.

#### Tenant Propagation

- Outbound axios — `X-Tenant-Id` is injected from `useAuthStore.getState().user?.tenantId` in `setupInterceptors` (`src/lib/api/client.ts:84-87`).
- For `fetch()` paths (orchestrator, refresh fallback in `auth-store.ts:253-260`, image proxy) tenant header injection is **manual and inconsistent**. Every direct `fetch()` is a fresh opportunity to forget it.
- The `<VerticalLayout key={tenantId}>` / `<HorizontalLayout key={tenantId}>` (`src/layouts/dashboard/layout.tsx:49,59`) forces a remount on tenant change — clever, but only resets the React subtree, not Zustand or Query.
- ~~`src/layouts/dashboard/layout.tsx:34-38` used `useAuthStore.getState()` synchronously, returned `undefined` instead of `null`, and was a Rules of Hooks violation surface.~~ ✅ **Fixed (May 12, 2026):** Replaced with `const { isAuthenticated, user } = useAuthStore()` hook subscription + `if (!isAuthenticated) return null;`. Reactive re-rendering on auth state changes, proper `null` return, no more `getState()` snapshot.

---

## Part 2 — Scorecard (0–10)

### Architecture — **3/10**

**Strengths**

1. Clean module aliasing in `tsconfig.json:10-37` (`@/lib`, `@/stores`, etc.) — imports are uniformly absolute.
2. Tenant-keyed layout remount via `key={tenantId}` is a thoughtful piece of plumbing (`src/layouts/dashboard/layout.tsx:49,59`).

**Weaknesses**

1. The root layout body is `'use client'` (`src/layouts/root/root.tsx:1`). 130+ pages are `'use client'`. **App Router is used as a routing convention, not a rendering paradigm.** No Server Components, no `'use server'` actions (Grep: zero matches in `src/`).
2. ~~Two parallel auth subsystems coexist (Context-based legacy in `src/providers/auth/jwt/` + Zustand `useAuthStore`); both ship and partially mirror each other (`auth-provider.tsx:111-178` vs `auth-store.ts:234-288`). Logout has to manually traverse both (`account-popover.tsx:62-78`).~~ ✅ **Resolved (May 12, 2026):** Legacy auth provider fully deleted. Zustand `useAuthStore` is the sole auth source. Logout consolidated into single `clearAuth()` call.

### Security — **2/10** → **4/10** → **5/10** → updated: **6/10**

**Strengths**

1. Refresh token is conceptually moved out of localStorage into an httpOnly cookie set via Route Handler with `sameSite: 'strict'`, `secure` in production (`src/app/api/auth/set-refresh-token/route.ts:29-35`).
2. DOMPurify is centralized in a single `SafeHtml` wrapper that strips event handlers and forces `rel="noopener noreferrer"` on `target="_blank"` (`src/components/safe-html.tsx:6-18`). `dangerouslySetInnerHTML` appears nowhere else (Grep: 1 file).
3. ✅ **CSP and security headers are now applied** via `async headers()` in the active `nextConfig` (`next.config.js:190-197`). CSP refined to add `https://www.google.com` and `https://www.gstatic.com` to `script-src`, `script-src-elem`, `connect-src`, and `frame-src` for reCAPTCHA Enterprise support.
4. ✅ **Orchestrator no longer forwards refresh tokens** cross-origin — only `Authorization: Bearer` is sent.
5. ✅ **Mock auth fully removed** — `signIn`/`signUp`/`me` methods, helpers, and `auth-provider.tsx` (the sole caller) all deleted. No mock auth code ships.
6. ✅ **Hardcoded JWT secret replaced** with env-based + `crypto.randomUUID()` fallback.

**Weaknesses (remaining)**

1. ~~❌ **The httpOnly refresh token is still exposed by a JS-callable endpoint.** `GET /api/auth/get-refresh-token` returns the token in JSON to any same-origin script (`src/app/api/auth/get-refresh-token/route.ts:7-26`). Used by client code in `src/lib/services/refresh-token-cookie-service.ts:69-86`. **This single endpoint negates the entire stated XSS-mitigation rationale of `auth-store.ts:312-314`.**~~ ✅ **Fixed (May 12, 2026):** Endpoint deleted. Server-side `POST /api/auth/refresh-session` handles token exchange without exposing the refresh token to JS.
2. ❌ **`/api/proxy-image` is still an SSRF + token-leak primitive**: it accepts arbitrary `url` and `token` query params (`src/app/api/proxy-image/route.ts:16-17`), fetches that URL server-side with the bearer token attached, and returns the body with `Cache-Control: public, max-age=31536000, immutable` (`route.ts:87`). Any caller — including third parties via referrer-leak or open-redirect chained services — gets the token logged in: server access logs, browser history, the `Referer` header to next-page clicks, intermediate caches. `getProxyImageUrlFromParts` puts every `<img>` token into the URL (`src/lib/utils/image-proxy.ts:46-47`). **There is no allowlist on the upstream URL.**

### Extensibility — **4/10**

**Strengths**

1. Clear hook conventions per `CLAUDE.md`: `use-<domain>-grid.ts`, `use-<domain>-mutations.ts`, `use-<domain>-grid-state.ts` — consistent across `src/lib/hooks/use-user-grid.ts`, `use-locations-grid.ts`, etc.
2. Skill scaffolds exist (`.claude/skills/scaffold-api/`, `scaffold-datagrid/`, `scaffold-module/`, `scaffold-store/`) with reproducible patterns.

**Weaknesses**

1. **No generated types from the .NET backend.** No `openapi-typescript`, `orval`, `kiota`, `swagger-typescript-api` dependency (`package.json`). `src/types/*.ts` (61 files) are all **handwritten**. Fields like `LoginResponseDTO` (`src/app/auth/login/page.tsx:182-191`) leak through with `signInResponse.LoginResponseDTO!.user?.profilePicture` non-null assertions. Drift between backend and these types is a P1 reliability risk.
2. The "single-file" pages (`augment-ai/page.tsx` 4,731 LOC, `projectPlanBuilder.tsx` 8,086 LOC, `tickets-bulk-creation/customBulkCreation.tsx` 5,664 LOC) make adding even a single field a code-archeology project. There is no module boundary, no lazy boundary, no test boundary inside them.

### Performance — **5/10**

**Strengths**

1. `experimental.optimizePackageImports` is configured for MUI, FontAwesome, lodash, date-fns (`next.config.js:122-143`). This neutralizes the worst of the barrel-import cost at build time.
2. Image config uses `formats: ['image/avif', 'image/webp']` (`next.config.js:157`).

**Weaknesses**

1. Despite `optimizePackageImports`, the codebase still does **destructured barrel imports** of MUI everywhere — `import { Box, Card, Stack, Tabs, Tab, ... } from '@mui/material'` (`src/app/dashboard/audit-log/page.tsx:12-27` after refactor; `augment-ai/page.tsx:9-40` imports 30+ MUI components in one statement). The optimizer mitigates this, but you are at its mercy. *(Note: `@mui/icons-material` imports are all deep paths — verified May 12, 2026. The original "11 barrel files" count was incorrect.)*
2. **No `next/dynamic` discipline.** `augment-ai/page.tsx:4` imports `dynamic` but the entire 4,731-line component is itself eagerly imported. There is no per-route code splitting beyond what App Router does for free.
3. Heavy dependency footprint: `devexpress-gantt`, `dhtmlx-gantt`, `devexpress-diagram`, `apexcharts`, `echarts`, `mapbox-gl`, `@react-google-maps/api`, `react-leaflet` — the app bundles four chart libraries and three map libraries (`package.json`). Even unused, these inflate `node_modules` and the dev cold-start, and risk tree-shake misses. *(Auth provider bloat resolved — ~~`firebase`, `aws-amplify`, `@auth0/auth0-spa-js`~~ removed May 12, 2026, -260 deps.)*
4. ~~`console.log('Current AT', token)` (`unified-token-refresh-manager.ts:116`) — fires every 30s. Dead in prod due to `removeConsole`, alive everywhere else.~~ ✅ **Fixed** — removed.

---

## Part 3 — Technical Deep Checks

| # | Question | Answer |
|---|---|---|
| 1 | Is App Router used as RSC-first, or `'use client'` at root? | **'use client' at root.** `src/layouts/root/root.tsx:1` is `'use client'`; 130+ dashboard pages are `'use client'` (Grep over `src/app/dashboard/**/page.tsx`). RSC-first: **No.** |
| 2 | Are Server Actions used? | **No.** Grep for `'use server'` / `"use server"` in `src/`: zero matches. |
| 3 | MUI SSR cache (Emotion/Pigment) configured for FOUC/hydration? | Partial. `NextAppDirEmotionCacheProvider` from `tss-react/next/appDir` wraps the tree (`src/layouts/root/root.tsx:231`). However the *root* `RootLayout` is a Client Component (`'use client'`), and the `<html>`/`<body>` use `suppressHydrationWarning` (`src/app/layout.tsx:78-79`) which **silences** hydration mismatches rather than preventing them. `style-src 'unsafe-inline'` is required for Emotion (`next.config.js:64`) — but moot because the CSP isn't applied. |
| 4 | Are `@mui/icons-material` imports barrel or individual? | **All individual (verified May 12, 2026).** All 174 files that import from `@mui/icons-material` use deep paths (`import AddIcon from '@mui/icons-material/Add'`). The only barrel import was in `login-form.tsx` and is commented out. The original "11 barrel files" count was a grep over-match. `@mui/material` barrel imports (`import { Box, Stack } from '@mui/material'`) are widespread (100+ files) but mitigated by `optimizePackageImports` (`next.config.js:124`). |
| 5 | Single source of truth for types from .NET OpenAPI? | **No.** No OpenAPI/Swagger generator in `package.json`. `src/types/*.ts` (61 files) are all handwritten. Fields use `LoginResponseDTO!.user?.profilePicture` non-null bangs (`src/app/auth/login/page.tsx:184`) which is the typical symptom of handwritten DTOs drifting from the wire shape. |

---

## Part 4 — Threat Model: Top 6 Realistic Attack Vectors

| # | Vector | Description | Mitigation (file:line) | Gap | Recommended Fix | Severity | **Status** |
|---|---|---|---|---|---|---|---|
| 1 | **Refresh-token theft via XSS-amplified API** | Any XSS (stored, reflected, or via a vulnerable third-party script) calls `fetch('/api/auth/get-refresh-token')` and exfiltrates the refresh token. The cookie is `httpOnly`, but you wrote a JSON endpoint that returns its value. | "httpOnly + sameSite=strict" cookie set in `src/app/api/auth/set-refresh-token/route.ts:29-35` | ~~The **`/api/auth/get-refresh-token` route** (`src/app/api/auth/get-refresh-token/route.ts:7-26`) hands the token back to JS. Defeats the entire mitigation.~~ | ~~**Delete `GET /api/auth/get-refresh-token`.** Refresh must be performed *server-side* in a Route Handler that reads the cookie itself, calls the .NET refresh endpoint, sets a new cookie, and returns only the new access token. The client never sees the refresh token.~~ | **Critical** | ✅ **FIXED (May 12, 2026)** — `GET /api/auth/get-refresh-token` deleted. Replaced with `POST /api/auth/refresh-session` (`src/app/api/auth/refresh-session/route.ts`) which reads the httpOnly cookie server-side, calls the backend, rotates the cookie, and returns only `{ accessToken, expiresAt }`. Client services (`refresh-token-cookie-service.ts`, `unified-token-refresh-manager.ts`) and `auth-store.ts` updated to use the new endpoint. `getRefreshToken()` method removed from the store interface. |
| 2 | **SSRF + Token leak via image proxy** | `/api/proxy-image?url=<arbitrary>&token=<bearer>` will fetch any URL server-side with the user's bearer attached. No URL allowlist. The bearer is in the query string → access logs, history, Referer. Response is cached with `public, immutable, max-age=1y` regardless of who requested it — cache poisoning across tenants. | None for the URL. Bearer is required, but is supplied by the caller (`src/app/api/proxy-image/route.ts:27-32`). | (a) No allowlist on `imageUrl`. (b) Token in query string. (c) `Cache-Control: public, max-age=31536000, immutable` on a per-user-authenticated payload (`route.ts:87`). | (a) Strict allowlist of upstream hosts (`*.augmentgroup.ai`). (b) Read access token from a signed, short-lived cookie or session, **not** a query param. (c) `Cache-Control: private, no-store` for authenticated images. (d) Rebuild: client requests `/api/proxy-image?path=/storage/x.png` only; the route reads cookie + tenant from headers. | **Critical** | ❌ **OPEN** — no allowlist, token in query param, public cache-control unchanged |
| 3 | **Refresh token sent as cross-origin header to orchestrator** | `streamChat` and chat-history endpoints attach `X-Refresh-Token` to every fetch to `NEXT_PUBLIC_ORCHESTRATOR_URL` (`src/app/api/orchestrator/index.ts:115-117, 205-211`). Refresh tokens leave the browser as a CORS-exposable header. | None. CORS preflight is the only gate. | If the orchestrator domain is ever compromised, mis-CNAMED, or its CORS is widened, refresh tokens leak en masse. The token is also visible in DevTools Network panel for any session-watching attacker with screen access. | Orchestrator should accept access tokens only. If session bridging is required, do it server-side at the orchestrator backend, not from JS. | **Critical** | ✅ **FIXED** — orchestrator now sends `Authorization: Bearer` only |
| 4 | **No CSP / security headers in prod** | `getSecurityHeaders()` and `securityHeaders` are defined and computed (`next.config.js:43-104`) but never returned from an `async headers()` block in the **active** `nextConfig` (`next.config.js:106-187`). The `headers()` function lives in the commented-out config (`next.config.js:260-266`). | DOMPurify exists for HTML rendering (`src/components/safe-html.tsx`). | No `Content-Security-Policy`, no `Strict-Transport-Security`, no `X-Content-Type-Options`, no `X-Frame-Options`, no `Referrer-Policy` from the Next layer. (May exist at proxy — verify.) | Add `async headers() { return [{ source: '/(.*)' , headers: securityHeaders }]; }` to the active config. Test the existing `script-src 'self' 'strict-dynamic'` — it will break unless nonce-based hashing is wired in. | **Critical** | ✅ **FIXED** — `async headers()` block is active at `next.config.js:190-197`. CSP refined to add `https://www.google.com` + `https://www.gstatic.com` to `script-src`, `script-src-elem`, `connect-src`, and `frame-src` for reCAPTCHA Enterprise (PR #604). |
| 5 | **Tenant confusion on logout / re-login** | TanStack Query cache only clears on tenant change *if previous tenant was non-empty* (`src/providers/query-provider.tsx:39`). On logout `tenantId` becomes `''`, so the early-return skips clearing. Other Zustand stores (`useChatStore`, `useKanbanStore`, `useAugmentAiStore`, `useMailStore`, `useNotificationStore`, `useAppStore`) have no cross-store purge on logout (`auth-store.ts:155-202`). | `clearAuth` clears `useAuthStore` + auth cookies + app-specific localStorage. | ~~The next user logging in on the same browser session inherits the previous user's cached query data, kanban state, chat history, notifications.~~ | ~~Drop the `!== ''` guard. Purge non-auth Zustand stores on logout.~~ | **High** | ✅ **FIXED (May 12, 2026)** — query cache guard removed; `clearAuth()` now resets all 7 non-auth Zustand stores (chat, kanban, mail, calendar, augment-ai, notification → full reset; app → clears tenant/notifications, preserves theme/sidebar). No user data carries over between sessions. |
| 6 | **Open redirect via `returnTo`** | `auth/login/page.tsx:117-127` validates the `returnTo` URL with `new URL(rawReturnTo, window.location.origin)`. **Mitigated correctly** for absolute URLs and protocol-relative `//evil.com` (caught by `pathname.startsWith('//')` check). | `src/app/auth/login/page.tsx:120-126` performs origin check + double-slash check. | The check rejects only `//`. Inputs like `/\\evil.com` are normalized by some browsers; the parser strips backslashes inconsistently. The `auth-guard.tsx:36` builds the `returnTo` from `window.location.pathname` (safe because `pathname` is host-stripped) — but external return URLs from email links could still reach the login. | Normalize and re-check after `new URL`: `if (parsed.host !== window.location.host) reject;`. Allowlist destination paths; reject any path containing `\` or non-ASCII control chars. | **Medium** | ❌ **OPEN** — no additional normalization or backslash rejection added |

(Bonus #7 — kept under the limit but worth flagging.)
~~**Mock auth code with hardcoded secret in production bundle.** `src/lib/utils/jwt.ts:2` exposes `JWT_SECRET = 'devias-top-secret-key'`. `src/app/api/auth/index.ts:79,118` use it to sign mock tokens. The real login flow doesn't call this, but the symbols are still tree-shake-reachable via `auth-provider.tsx:188-206`. **Severity: Medium-High** (depends on whether anyone ever wired the legacy `useAuth().signIn` to a button — Grep suggests no, but the surface exists).~~

> ✅ **Fully resolved (May 12, 2026):** Hardcoded `JWT_SECRET` replaced with env-based secret. Mock `signIn`/`signUp`/`me` methods, `assertMockAuthEnabled()`, all mock helpers, and `auth-provider.tsx` (sole caller) fully deleted. No mock auth code remains in the codebase. Attack surface eliminated.

---

## Part 5 — Recommendations

### Quick Wins (<1 day each)

1. ✅ ~~**Delete `src/app/api/auth/get-refresh-token/route.ts`** and rewrite refresh logic to be server-only. The client should call `POST /api/auth/refresh`, which reads the cookie server-side and returns only `{ accessToken, expiresAt }`. Update `unifiedTokenRefreshManager._doTokenRefresh` to call that single endpoint. **Highest ROI security fix in this codebase.**~~ **Done (May 12, 2026)** — endpoint deleted. `POST /api/auth/refresh-session` reads the httpOnly cookie server-side, calls the backend, rotates the cookie, returns only `{ accessToken, expiresAt }`. `refresh-token-cookie-service.ts` rewritten with `refreshSession()` method. `unified-token-refresh-manager.ts` and `auth-store.ts` updated. `getRefreshToken()` removed from the store.
2. ✅ ~~**Wire `securityHeaders` into the active `nextConfig`.** Add the `async headers()` block from the commented config (`next.config.js:260-266`) to the active export, then verify staging doesn't break under `script-src 'self' 'strict-dynamic'`.~~ **Done** — `async headers()` block is now active at `next.config.js:190-197`.
3. ❌ **Lock down `/api/proxy-image`**: add upstream host allowlist, change `Cache-Control` to `private, no-store` for authenticated paths, move the bearer from query param to a server-derived auth header (read the cookie), drop the `token` query param entirely.
4. ✅ ~~**Fix the logout state-purge gap.** In `useAuthStore.clearAuth` (`auth-store.ts:143-176`), call `queryClient.clear()` (export the singleton from `query-provider`), and call each store's reset function. Drop the `prevTenantRef.current !== ''` guard in `query-provider.tsx:39`.~~ **Done (May 12, 2026):** Query cache guard removed. `clearAuth()` clears auth cookies, app-specific localStorage keys, Zustand persistence, and now resets all 7 non-auth stores: chat, kanban, mail, calendar, augment-ai, notification (full reset), app (clears tenant/notifications, preserves theme/sidebar). Logout consolidated to single `auth.signOut()` call. No user data carries over.
5. ✅ ~~**Remove `console.log("Current AT", token)`** from `src/lib/services/unified-token-refresh-manager.ts:116`.~~ **Done** — token-leaking log removed; remaining logs are sanitized.
6. ✅ ~~**Fix `src/layouts/dashboard/layout.tsx:34-38`** — replace `useAuthStore.getState()` synchronous early-return-`undefined` with a proper `if (!isAuthenticated) return null;` after a hook subscription.~~ **Done (May 12, 2026)** — replaced with `useAuthStore()` hook + `return null`.
7. ✅ ~~**Stop forwarding `X-Refresh-Token` from `orchestrator/index.ts`.** If session continuity is needed, implement it server-side.~~ **Done** — orchestrator now sends `Authorization: Bearer` only.

### Medium-Term (1–6 weeks)

1. ✅ ~~**Demolish the legacy auth provider.** Delete `src/providers/auth/jwt/auth-provider.tsx`, `src/lib/hooks/use-auth.ts`, and the mock `authApi.signIn`/`signUp`/`me` block in `src/app/api/auth/index.ts:60-160`. Make Zustand `useAuthStore` the **only** auth source. Replace every `const { user } = useAuth()` consumer with `useAuthStore(s => s.user)`.~~ **Done (May 12, 2026)** — `src/providers/auth/jwt/` directory deleted. `src/lib/hooks/use-auth.ts` deleted. Mock methods + helpers removed from `auth/index.ts`. All 14 consumers migrated to `useAuthStore`/`useAuth` from auth-store. `Roles` enum replaced with plain string comparisons.
2. ❌ **Generate types from the .NET OpenAPI spec.** Add `openapi-typescript` to dev deps, wire a `pnpm run codegen` step that writes to `src/types/api/generated/`, and migrate handwritten types in passes (start with `src/types/auth.ts`, `user.ts`, `tickets.ts`). **Not started** — no codegen dependencies added; `src/types/` remains 100% handwritten.
3. ⚠️ **Introduce Zod validators at API boundaries.** `zod` is already in `package.json`. Validate every `apiClient.get`/`post` response shape **at parse time**, not via `as any` (e.g. `src/app/api/auth/index.ts:165` does `handleApiCall<any>`). Drop the `!` non-null assertions on DTOs. **Partial** — Zod schemas adopted for form/input validation (`src/lib/utils/validation.ts` has auth, user, and field schemas). API response validation not yet adopted.
4. ⚠️ **Break up the god components.** Start with `augment-ai/page.tsx` (4,731 LOC) and `customBulkCreation.tsx` (5,664 LOC). Extract the existing custom hooks (`useDashboardState`, `useDashboardFilters`, `useFileDetection`) into separate files (currently they're co-located). Move per-tab UI into lazy-loaded subcomponents via `next/dynamic`. **Partial** — `projectPlanBuilder.tsx` reduced from 8,086 to ~1,837 LOC with 13+ extracted subcomponents. `augment-ai/page.tsx` has 20+ extracted components in subdirectory. **Remaining:** `customBulkCreation.tsx` (5,664 LOC) and `custom-filter-view.tsx` (5,025 LOC) are still monolithic.
5. ❌ **Centralize `fetch()` calls.** All direct `fetch()` (orchestrator, refresh-token-cookie-service, proxy-image, image-proxy util, augment-ai API) bypass the axios interceptor stack — they don't get tenant ID, correlation ID, rate-limit, retry. Either route them through `apiClient` or build a minimal `safeFetch` wrapper that injects the same headers. **Not started** — 24+ direct `fetch()` calls remain; no wrapper created.
6. ❌ **Replace Formik with React Hook Form everywhere.** Login uses Formik (`src/app/auth/login/page.tsx:150`); the deprecated stub `login-form.tsx` was being migrated to RHF + Zod (`src/components/forms/login-form.tsx:1-300` is fully commented). Pick one. RHF + Zod is the modern path and is already in deps (`@hookform/resolvers`, `zod`). **Not started** — login still uses Formik + Yup. Commented-out RHF migration not completed.
7. ❌ **Pin Node engine and add `engines` field.** Add `"engines": { "node": ">=20.18 <21" }` to `package.json` so `next build` doesn't silently work on a different runtime in CI vs prod. **Not started** — no `engines` field, `.nvmrc`, or `.node-version` file.

### Strategic (quarter+)

1. **Migrate read-heavy pages to Server Components.** Pages that don't have streaming/real-time UX (audit-log, user listings, asset listings, role permissions) can lose `'use client'` and fetch via the .NET API server-side. This requires moving auth from Zustand to a server-side cookie session (which the refresh-token rework above sets up). Target: cut client JS by ≥30% on these routes.
2. **Extract a Design System package.** `src/custom-components/` has 50+ components; the abstraction surface justifies a separate workspace package (e.g. `packages/design-system`). The `"ui": "*"` workspace dep already exists (`package.json:146`) — promote real components into it.
3. **Introduce Server Actions for mutations.** All write paths currently go through axios from the client with bearer header. Server Actions allow cookie-based auth, native form integration, and remove the need for `csrf` exposure on the client. Start with low-risk mutations (preferences, profile settings).
4. **Adopt `@mui/material-pigment-css` (or wait for the official MUI v6 zero-runtime path)** to eliminate the `style-src 'unsafe-inline'` requirement. CSP becomes meaningfully strict only after this.
5. ✅ ~~**Single auth strategy.** `package.json` ships Auth0, Firebase, AWS Amplify, and JWT (`@auth0/auth0-spa-js`, `firebase`, `aws-amplify`, `@aws-amplify/auth`). Pick one. The current code only meaningfully uses JWT. Removing the others reclaims ~20MB of `node_modules` and a non-trivial bundle slice.~~ **Done (May 12, 2026):** All four unused auth packages removed (`@auth0/auth0-spa-js`, `firebase`, `aws-amplify`, `@aws-amplify/auth`) — 260 transitive deps eliminated. Dead config exports (`amplifyConfig`, `auth0Config`, `firebaseConfig`), dead path entries, `IssuerGuard`, `Issuer` enum, `AuthIssuer` component, and 3 provider logo SVGs all deleted. JWT is the sole auth strategy.

---

### Final Call — Is the rendering strategy correct for this app?

**No.** The traffic profile here is an authenticated, multi-tenant, internal-facing enterprise admin dashboard with heavy data grids, charts, real-time SSE/SignalR, and admin-style write workflows. A correct rendering strategy for that profile is:

- **RSC-first** for read-heavy listing pages (assets, locations, users, tickets, audit log) — they are tabular, filterable, server-state-dominant, and benefit from server-side pagination already (`audit-log/page.tsx:756-757`).
- **Client islands** for grids, charts, SSE chat, drag-and-drop kanban.
- **Streaming + Suspense** for the dashboard home cards.

What you have instead is **a pure CSR SPA with App Router file conventions and `'use client'` at the root**. The `force-dynamic` flag (`src/app/layout.tsx:15`) is required only because the root layout reads cookies — and the root layout reads cookies because it tries to restore settings (`src/app/layout.tsx:46-66`) that could trivially be a client-side hydration concern. **The current setup pays the latency cost of dynamic rendering and gets none of the RSC benefits.**

Justification from code:

- Zero `'use server'` actions, 130+ `'use client'` pages.
- Every API call originates from the browser via axios with `Bearer` token headers (`src/lib/api/client.ts:79-82`), so server-side data fetching would require auth refactor anyway — which is exactly what you should do (recommendation §Strategic-1).
- `dynamic = 'force-dynamic'` at the root means **no static generation, no edge caching, no ISR**. There is no perf upside to the current arrangement.

**The rendering strategy is wrong, and it is wrong in the direction that costs you both build/runtime efficiency and architectural leverage.**

---

## Executive Summary (for the CTO)

Augment-UI is an ambitious multi-tenant enterprise SaaS frontend that has outgrown its Devias-template origins without ever architecturally graduating from them. It is structurally a CSR SPA wearing App Router clothes — 130+ pages are `'use client'`, the root layout is `'use client'`, no Server Components or Server Actions are in use, and the cookie-reading root layout forces dynamic rendering with none of the corresponding RSC benefits.

### Progress Since Initial Audit (May 8 → May 11, 2026)

**Significant wins:**
- ✅ **Security headers are now active** — CSP, HSTS, X-Frame-Options, Permissions-Policy applied via `async headers()` in `next.config.js`.
- ✅ **Orchestrator no longer forwards refresh tokens** cross-origin — only `Authorization: Bearer` is sent.
- ✅ **Hardcoded JWT secret eliminated** — replaced with env-based + `crypto.randomUUID()` fallback.
- ✅ **Mock auth fully removed** — `signIn`/`signUp`/`me` methods, `assertMockAuthEnabled()`, all helpers, and `auth-provider.tsx` deleted. No mock auth code ships.
- ✅ **Token logging removed** — `console.log("Current AT", token)` deleted from refresh manager.
- ✅ **Package manager migrated** from npm to pnpm.
- ⚠️ **God components partially refactored** — `projectPlanBuilder.tsx` reduced from 8,086 → ~1,837 LOC; `augment-ai/page.tsx` has 20+ extracted subcomponents.
- ✅ **Dual auth demolished** — legacy `AuthProvider`, `AuthConsumer`, `AuthContext`, `useAuth` hook fully deleted. Zustand `useAuthStore` is the sole auth source. All 14 consumers migrated. `Roles` enum replaced with plain string comparisons.
- ⚠️ **Zod adoption started** — form/input validation schemas in place; API response validation not yet adopted.

**Additional wins (May 12, 2026):**
- ✅ **Dashboard layout hooks violation fixed** — `useAuthStore.getState()` replaced with `useAuthStore()` hook subscription; early `return;` changed to `return null`.
- ✅ **Logout race condition eliminated** — all cleanup consolidated into `clearAuth()` in `auth-store.ts`. `account-popover.tsx` logout reduced to single `auth.signOut()` → redirect → toast.
- ✅ **Full state purge on logout** — `prevTenantRef.current !== ''` guard removed from `query-provider.tsx` (query cache clears). `clearAuth()` now resets all 7 non-auth Zustand stores. No user data carries over between sessions.
- ✅ **Refresh-token endpoint eliminated** — `GET /api/auth/get-refresh-token` (the #1 critical finding) deleted. Replaced with server-side `POST /api/auth/refresh-session` (`src/app/api/auth/refresh-session/route.ts`) that reads the httpOnly cookie, calls the backend, rotates the cookie, and returns only `{ accessToken, expiresAt }`. `refresh-token-cookie-service.ts` rewritten (`getRefreshToken()` → `refreshSession()`), `unified-token-refresh-manager.ts` updated (no longer fetches raw token), `auth-store.ts` simplified (`getRefreshToken` removed from interface, `initialize()` uses `refreshSession()` directly). Security score updated 4→5.

**Additional wins (May 12, 2026 — reCAPTCHA CSP fix):**
- ✅ **CSP refined for reCAPTCHA Enterprise** (PR #604) — `https://www.google.com` and `https://www.gstatic.com` added to `script-src`, `script-src-elem`, `connect-src`, and `frame-src` in `next.config.js`. Captcha no longer blocked by CSP.

**Additional wins (May 12, 2026 — auth consolidation + store purge):**
- ✅ **Unused auth providers purged** — `@auth0/auth0-spa-js`, `firebase`, `aws-amplify`, `@aws-amplify/auth` removed (-260 transitive deps). Dead config exports, path entries, `IssuerGuard`, `Issuer` enum, `AuthIssuer` component, and 3 logo SVGs deleted. JWT is the sole auth strategy.
- ✅ **All Zustand stores now purge on logout** — `clearAuth()` resets chat, kanban, mail, calendar, augment-ai, and notification stores to initial state. App store clears tenant/notifications but preserves theme/sidebar device preferences. No user data carries over between sessions.

**Still critical / open:**
- ❌ **`/api/proxy-image` is still an unrestricted SSRF + token-leak primitive** — no allowlist, token in query param, aggressive public caching.
- ❌ **No OpenAPI codegen** — types remain 100% handwritten.
- ❌ **No Node engine pinning**, no Formik → RHF migration, no `fetch()` consolidation.

**Revised priority order:** (1) lock down the image proxy, then continue with the strategic rendering shift and remaining medium-term recommendations.

---

## Open Questions

1. ✅ ~~**CSP/header policy at the edge.** Is there a reverse proxy (CloudFront, Nginx, Azure Front Door) injecting CSP/HSTS upstream of the Next.js app? If yes, the missing `headers()` block is reduced from "Critical" to "High". If not, this is exposed.~~ **Resolved** — `async headers()` is now active in the Next.js config, so the app itself serves security headers regardless of proxy.
2. ✅ ~~**Is the legacy `useAuth().signIn` hook ever actually called from a UI button?** Grep shows it imported broadly via `useAuth()`, but I couldn't find a real `signIn(email, password)` call site outside the mock provider. Confirm before deleting `src/app/api/auth/index.ts:60-160`.~~ **Resolved (May 12, 2026):** `useAuth()` hook, `AuthProvider`, `AuthContext`, and mock `signIn`/`signUp`/`me` all deleted. No call sites existed outside the mock provider — confirmed by successful compilation after removal.
3. **Backend OpenAPI availability.** Does the .NET service publish a stable OpenAPI/Swagger document at a known URL? Required for the codegen recommendation.
4. **`localStorage`-only persistence intentional?** `safeLocalGetItem` / `safeLocalSetItem` (`auth-store.ts:61-89`) write to `localStorage`. There is a one-time `sessionStorage` migration window expiring 2026-06-04 (`auth-store.ts:93,331`). Are non-essential cookies / cookie-blocker behavior intentional with `src/lib/utils/cookie-blocker.ts`?
5. **Path casing collisions.** Glob results show duplicates like `src\app\dashboard\tickets\page.tsx` and `src/app/dashboard/tickets/page.tsx` from the OS-level enumeration. If both physically exist on a case-sensitive filesystem (Linux CI), Next.js will resolve only one — this is a source of "works in dev on Windows, broken in prod on Linux" bugs. Verify with `git ls-files | grep -i 'page.tsx$' | sort -f | uniq -di`.
6. **CI enforcement.** `precommit`/`prepush` in `package.json:24-25` reference `npm run security:check` and `security:check:full`, but those scripts are not defined in the file. Confirm whether they exist via Husky / `lint-staged` config or are dead references.
7. **MUI X license.** `MuiXLicense.tsx` mounts a license — but `src/layouts/root/root.tsx:10-11` has commented-out X Pickers imports labeled "expired license". Confirm whether the production license is valid; otherwise DataGrid Premium / Pickers will throw watermarks at runtime.
8. **`reactStrictMode: false`.** `next.config.js:110` still disables strict mode. Was this a deliberate hedge against double-rendering bugs in the god components, or oversight? Strict mode would surface several of the issues above (the dashboard layout `getState()` early-return, in particular). ❌ **Still false.**
