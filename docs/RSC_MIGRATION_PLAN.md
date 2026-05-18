# React Server Components Migration Plan

> **Goal:** Convert read-only listing routes from client-rendered pages to Server Component pages that fetch data server-side, eliminating the client-side fetch waterfall and reducing shipped JavaScript.
>
> **Target JS reduction:** ≥30% across migrated routes combined.

---

## Table of Contents

- [Overview](#overview)
- [Architecture Pattern](#architecture-pattern)
- [Target Routes](#target-routes)
- [Phase 0 — Server-Side Auth Foundation](#phase-0--server-side-auth-foundation)
- [Phase 1 — Audit Log](#phase-1--audit-log)
- [Phase 2 — Role Listings](#phase-2--role-listings)
- [Phase 3 — User Listings](#phase-3--user-listings)
- [Phase 4 — Asset Listings](#phase-4--asset-listings)
- [Phase 5 — Cleanup & Optimization](#phase-5--cleanup--optimization)
- [Corner Cases & Hydration Safety](#corner-cases--hydration-safety)
- [Risk Register](#risk-register)
- [Validation Checklist](#validation-checklist)

---

## Overview

### Why This Migration

Currently, all target pages follow this pattern:

```
Browser → Download JS → React hydrates → Auth store initializes → Axios API call → Loading spinner → Render data
```

After migration:

```
Server reads cookies → Fetches data → Streams pre-rendered HTML with data → React hydrates (data already present)
```

**Benefits:**
- Time-to-first-meaningful-paint reduced by 1–3 seconds (no client-side fetch waterfall)
- No loading spinners on initial page load
- Page shell + initial fetch logic removed from client JS bundle
- Server-side auth guard (no flash of unauthorized content)

### What This Is NOT

- This does **not** remove `'use client'` entirely from these pages
- MUI DataGrid, `useState`, `useEffect`, event handlers all require client components
- Interactive features (pagination, filters, drawers, mutations) remain client-side

---

## Architecture Pattern

Every migrated page follows a **Server Component shell → Client Component view** split:

```
src/app/dashboard/<route>/
  page.tsx              ← Server Component (async, fetches data, guards auth)
  <route>-view.tsx      ← Client Component ('use client', receives initialData as props)
  actions.ts            ← Server-only data fetchers (import 'server-only')
```

```tsx
// page.tsx — Server Component (NO 'use client')
import { getData } from './actions';
import { RouteView } from './route-view';

export default async function RoutePage() {
  const initialData = await getData();
  return <RouteView initialData={initialData} />;
}
```

```tsx
// route-view.tsx — Client Component
'use client';

export function RouteView({ initialData }) {
  const [data, setData] = useState(initialData.items);
  // No initial loading spinner — data arrives with HTML
  // Subsequent fetches (pagination, filters) still happen client-side
}
```

---

## Target Routes

| Route | Page File | Lines | Complexity | Migration Order |
|-------|-----------|-------|-----------|-----------------|
| Audit Log | `src/app/dashboard/audit-log/page.tsx` | 867 | Low | 1st |
| Role Listings | `src/app/dashboard/user-group/listings/roles/page.tsx` | Medium | Low | 2nd |
| User Listings | `src/app/dashboard/user-group/listings/users/page.tsx` | Large | Medium | 3rd |
| Asset Management | `src/app/dashboard/assets/asset-listing/asset-management/page.tsx` | 31,867 | High | 4th (requires pre-refactor) |

---

## Phase 0 — Server-Side Auth Foundation

> **Prerequisite for all subsequent phases. The entire migration depends on this.**

### 0.1 — Current State (What Already Exists)

The cookie infrastructure is ~80% ready:

| Component | Status | Location |
|-----------|--------|----------|
| `access-token` httpOnly cookie (15 min TTL) | Exists | `src/app/api/auth/set-access-token/route.ts` |
| `refresh-token` httpOnly cookie (7 day TTL) | Exists | `src/app/api/auth/set-refresh-token/route.ts` |
| `x-tenant-id` httpOnly cookie | Exists | Set alongside access-token |
| Server-side refresh endpoint | Exists | `src/app/api/auth/refresh-session/route.ts` |
| Middleware cookie check | Exists | `middleware.ts` (checks `refresh-token` presence) |
| Unified token refresh manager | Exists | `src/lib/services/unified-token-refresh-manager.ts` |

### 0.2 — Create `src/lib/api/server-client.ts`

A server-only fetch wrapper analogous to the client-side `apiClient` (`src/lib/api/client.ts`):

```ts
// src/lib/api/server-client.ts
import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export class ServerFetchError extends Error {
  constructor(public status: number, public body: string) {
    super(`Server fetch failed: ${status}`);
  }
}

export async function serverFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('access-token')?.value;
  const tenantId = cookieStore.get('x-tenant-id')?.value;

  if (!accessToken) {
    redirect('/auth/login');
  }

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}${endpoint}`,
    {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
        'X-Tenant-Id': tenantId ?? '',
        'X-Correlation-ID': crypto.randomUUID(),
        ...options.headers,
      },
      cache: 'no-store',
    }
  );

  if (res.status === 401) {
    redirect('/auth/login');
    // Middleware proactive refresh (0.4) should prevent this path
  }

  if (!res.ok) {
    throw new ServerFetchError(res.status, await res.text());
  }

  return res.json();
}
```

**Install dependency:**

```bash
pnpm add server-only
```

### 0.3 — Cookie Refresh Problem

Server Components **cannot set cookies**. If the access token expires mid-SSR, the server can't write a new one back. This must be solved before any page migration.

**Solution: Proactive middleware refresh + extended TTL**

| Approach | Description |
|----------|-------------|
| Middleware proactive refresh | Middleware checks JWT expiry on every request. If < 2 min remaining, calls `/api/auth/refresh-session`, sets new cookie in `NextResponse` |
| Extended access token TTL | Bump from 15 min → 30–60 min to reduce mid-SSR expiry probability to near zero |

Both should be applied together.

### 0.4 — Update `middleware.ts` with Proactive Token Refresh

**File:** `middleware.ts`

Add before the existing route checks:

```ts
import { jwtDecode } from 'jwt-decode';

// --- Proactive token refresh ---
const accessToken = request.cookies.get('access-token')?.value;
if (accessToken) {
  try {
    const decoded = jwtDecode<{ exp?: number }>(accessToken);
    const expiresIn = (decoded.exp ?? 0) * 1000 - Date.now();

    if (expiresIn < 2 * 60 * 1000) {
      // Token expires within 2 minutes — refresh proactively
      const refreshRes = await fetch(
        new URL('/api/auth/refresh-session', request.url),
        {
          method: 'POST',
          headers: {
            Cookie: request.headers.get('cookie') ?? '',
          },
        }
      );

      if (refreshRes.ok) {
        const { accessToken: newToken } = await refreshRes.json();
        const response = NextResponse.next();
        response.cookies.set('access-token', newToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'strict',
          maxAge: 60 * 60, // 1 hour
        });
        return response;
      }
    }
  } catch {
    // Invalid/malformed token — fall through to existing auth check
  }
}
```

**Install dependency:**

```bash
pnpm add jwt-decode
```

> Check if `jwt-decode` is already in `package.json` before installing.

### 0.5 — Extend Access Token TTL

Coordinate with the .NET backend team to extend the access token lifetime from 15 minutes to 30–60 minutes. Update the cookie `maxAge` in:

- `src/app/api/auth/set-access-token/route.ts`
- `middleware.ts` (the proactive refresh path above)

### 0.6 — Validation

| Test | Expected |
|------|----------|
| Call `serverFetch('/api/v1/audit/history')` in a Server Component with valid cookies | Returns data successfully |
| Call with expired access-token cookie (but valid refresh-token) | Middleware refreshes token before page renders |
| Call with no cookies | Redirects to `/auth/login` |
| Call with expired refresh-token | Redirects to `/auth/login` |
| Verify `server-client.ts` throws build error if imported in a client component | `import 'server-only'` guard works |

---

## Phase 1 — Audit Log

> **Why first:** No React Query, no Zustand, no bulk mutations, no drawers. Pure read-only data display with server-side pagination. Self-contained 867-line page. Ideal proof-of-concept.

### Current State

| Aspect | Detail |
|--------|--------|
| Page file | `src/app/dashboard/audit-log/page.tsx` (867 lines, `'use client'`) |
| Layout | `src/app/dashboard/audit-log/layout.tsx` → `src/layouts/audit/layout.tsx` |
| API service | `src/app/api/audit/index.ts` — `AuditApi.GetAuditHistory()` |
| API endpoint | `GET /api/v1/audit/history` with query params |
| Data fetching | Direct Axios calls via `apiClient` (no React Query) |
| Auth guard | `AdminPermissionGuard` checks `user.isSystemAdmin` |
| Interactivity | Server-side pagination, date filters (server-side), action filters (client-side), tab switching, CSV/print/Excel export |
| Zustand usage | **None** — state is all local `useState` |
| Existing error/loading | `error.tsx`, `loading.tsx` present |

### Migration Steps

#### 1.1 — Create server-side data fetcher

**New file:** `src/app/dashboard/audit-log/actions.ts`

```ts
import 'server-only';
import { serverFetch } from '@/lib/api/server-client';
import type { AuditHistoryResponse, AuditHistoryParams } from '@/types/audit-logs';

export async function getAuditHistory(
  params: AuditHistoryParams = {}
): Promise<AuditHistoryResponse> {
  const query = new URLSearchParams();
  if (params.tabId != null) query.set('tabId', String(params.tabId));
  if (params.pageNumber) query.set('pageNumber', String(params.pageNumber));
  if (params.pageSize) query.set('pageSize', String(params.pageSize));
  if (params.startDate) query.set('startDate', params.startDate);
  if (params.endDate) query.set('endDate', params.endDate);

  return serverFetch<AuditHistoryResponse>(
    `/api/v1/audit/history?${query.toString()}`
  );
}
```

#### 1.2 — Split page into Server Component + Client View

**Rename** existing `page.tsx` → `audit-log-view.tsx` and modify:

```tsx
// src/app/dashboard/audit-log/audit-log-view.tsx
'use client';

import type { AuditHistoryResponse } from '@/types/audit-logs';
// ... all existing imports ...

interface AuditLogViewProps {
  initialData: AuditHistoryResponse;
}

export function AuditLogView({ initialData }: AuditLogViewProps) {
  const [auditData, setAuditData] = useState(initialData.items);
  const [allAuditData, setAllAuditData] = useState(initialData.items);
  const [totalCount, setTotalCount] = useState(initialData.totalCount);
  const [loading, setLoading] = useState(false); // false — data already present

  // REMOVE: initial useEffect that calls fetchAuditHistory on mount
  // KEEP:   all subsequent fetch logic (pagination, tab switch, date filter)

  // ... rest of existing logic unchanged ...
}
```

**Create** new `page.tsx` as Server Component:

```tsx
// src/app/dashboard/audit-log/page.tsx — NO 'use client'
import { cookies } from 'next/headers';
import { jwtDecode } from 'jwt-decode';
import { redirect } from 'next/navigation';
import { getAuditHistory } from './actions';
import { AuditLogView } from './audit-log-view';

export default async function AuditLogPage() {
  // Server-side admin guard (replaces AdminPermissionGuard)
  const cookieStore = await cookies();
  const token = cookieStore.get('access-token')?.value;

  if (!token) redirect('/auth/login');

  const decoded = jwtDecode<{ isSystemAdmin?: boolean }>(token);
  if (!decoded.isSystemAdmin) {
    redirect('/errors/not-authorized');
  }

  // Server-side initial data fetch
  const initialData = await getAuditHistory({
    tabId: 0,
    pageNumber: 1,
    pageSize: 100,
  });

  return <AuditLogView initialData={initialData} />;
}
```

#### 1.3 — File structure after migration

```
src/app/dashboard/audit-log/
  page.tsx              ← Server Component (~30 lines)
  audit-log-view.tsx    ← Client Component (existing logic)
  actions.ts            ← Server-only data fetcher
  layout.tsx            ← Unchanged
  error.tsx             ← Unchanged (catches server-side errors too)
  loading.tsx           ← Unchanged (shows during server fetch via Suspense)
```

#### 1.4 — Changes to client component

| What | Change |
|------|--------|
| Initial `useState` for data | Initialize from `initialData` prop instead of empty array |
| Initial `loading` state | Set to `false` (data arrives with HTML) |
| Initial `useEffect` fetch | **Remove** — no longer needed for first load |
| `AdminPermissionGuard` wrapper | **Remove** — handled in Server Component |
| Subsequent pagination/tab/filter fetches | **Unchanged** — still call `auditApi.GetAuditHistory()` client-side |
| `useMounted()` guard | Evaluate if still needed; likely removable for initial render |
| `useUI()` / `NavInfo` setup | **Unchanged** — stays in client component |
| Export (CSV/Print/Excel) | **Unchanged** — client-side operation |

#### 1.5 — Corner cases

| Case | Handling |
|------|----------|
| User lands with expired access token | Middleware proactive refresh (Phase 0.4) |
| User lands with expired refresh token | `serverFetch` → redirect to `/auth/login` |
| Pagination after initial load | Client component calls API directly (existing behavior) |
| Tab switching (All Logs / Login / Security) | Client component calls API with `tabId` param (existing behavior) |
| Date filter change | Client component calls API with `startDate/endDate` (existing behavior) |
| Action filter (Create/Export/Update) | Client-side filtering of existing data (existing behavior) |
| `loading.tsx` behavior | Shows during server-side data fetch (Next.js Suspense boundary) |
| `error.tsx` behavior | Catches server-side fetch errors + client-side errors |

#### 1.6 — Validation

- [ ] Page renders with data immediately (no loading spinner on initial load)
- [ ] Paginate → data updates correctly
- [ ] Switch tabs (All Logs / Login History / Security Activity) → data updates
- [ ] Apply date filter (Today, Yesterday, Last 7 days, etc.) → data updates
- [ ] Apply action filter (Create, Export, etc.) → data filters client-side
- [ ] Export CSV → downloads correctly
- [ ] Print → opens print dialog
- [ ] Non-admin user → redirected to not-authorized page
- [ ] No cookies (incognito) → redirected to login
- [ ] No hydration mismatch errors in console
- [ ] `npm run build` succeeds with no type errors

---

## Phase 2 — Role Listings

> **Why next:** Simpler than users/assets. No widgets, no bulk mutations beyond delete.

### Current State

| Aspect | Detail |
|--------|--------|
| Page file | `src/app/dashboard/user-group/listings/roles/page.tsx` (`'use client'`) |
| API service | `src/app/api/roles/index.ts` — `RolesApi.getRoles()` |
| API endpoint | `GET /api/v1/roles` |
| Data fetching | Via API service class |
| Interactivity | Row selection, bulk delete, row menu (edit/assign/delete), clickable chips → detail drawer |
| Detail drawer | `src/sections/dashboard/roles/role-detail-drawer.tsx` — fetches on demand |
| Widgets | `src/sections/dashboard/roles/role-stats-widgets.tsx` |

### Migration Steps

#### 2.1 — Create server-side data fetcher

**New file:** `src/app/dashboard/user-group/listings/roles/actions.ts`

```ts
import 'server-only';
import { serverFetch } from '@/lib/api/server-client';

export async function getRoles() {
  return serverFetch<Role[]>('/api/v1/roles');
}
```

#### 2.2 — Split page

```
src/app/dashboard/user-group/listings/roles/
  page.tsx            ← Server Component (fetches roles list)
  roles-view.tsx      ← Client Component (DataGrid + drawers + delete)
  actions.ts          ← Server-only data fetcher
```

**Server Component page:**

```tsx
// page.tsx — NO 'use client'
import { getRoles } from './actions';
import { RolesView } from './roles-view';

export default async function RolesPage() {
  const initialRoles = await getRoles();
  return <RolesView initialRoles={initialRoles} />;
}
```

#### 2.3 — Changes to client component

| What | Change |
|------|--------|
| Initial data state | Initialize from `initialRoles` prop |
| Initial fetch `useEffect` | **Remove** |
| Role detail drawer | **Unchanged** — fetches permissions/users on demand client-side |
| Bulk delete | **Unchanged** — client-side mutation |
| Role count widget | Compute from `initialRoles.length` or pass count as separate prop |
| Imperative drawer ref | **Unchanged** — internal to client component |
| Export | **Unchanged** |

#### 2.4 — Corner cases

| Case | Handling |
|------|----------|
| Role detail drawer opens | Fetches role permissions/users client-side on demand — unchanged |
| Delete role → list refresh | Client-side mutation invalidates and re-fetches — unchanged |
| Empty state (no roles) | `role-empty-state.tsx` still renders client-side — unchanged |

#### 2.5 — Validation

- [ ] Page renders with roles data immediately
- [ ] Click role row → detail drawer opens with permissions/users
- [ ] Delete role → list updates
- [ ] Bulk delete → list updates
- [ ] Role count widget shows correct number
- [ ] No hydration mismatches

---

## Phase 3 — User Listings

> **Medium complexity.** Uses TanStack React Query, has stat widgets, bulk operations with progress tracking, debounced search.

### Current State

| Aspect | Detail |
|--------|--------|
| Page file | `src/app/dashboard/user-group/listings/users/page.tsx` (`'use client'`) |
| API service | `src/app/api/Users/index.ts` |
| Data fetching | TanStack React Query — `useUserGrid()`, `useUserCount()` |
| Hooks | `useUserGridState()`, `useUserDialogs()`, `useUserColumns()`, `useDebouncedCallback()` |
| Mutations | `useDeleteUsers()`, `useDeactivateUsers()`, `useReactivateUsers()`, `useUnlockUsers()`, `useResendActivation()`, `useResetUserPasswords()` |
| Widgets | `user-stats-widgets.tsx` — Total, Active, Pending, Deactivated (clickable filters) |
| Interactivity | Debounced search (500ms), filter model, pagination, density selector, checkbox multi-select, widget filters, row-level action menu, bulk action menu |

### Migration Steps

#### 3.1 — Create server-side data fetchers

**New file:** `src/app/dashboard/user-group/listings/users/actions.ts`

```ts
import 'server-only';
import { serverFetch } from '@/lib/api/server-client';

export async function getUserGridData(params: {
  pageNumber: number;
  pageSize: number;
}) {
  return serverFetch<UserGridResponse>('/api/v1/users/grid', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function getUserCount() {
  return serverFetch<UserCountResponse>('/api/v1/users/count');
}
```

#### 3.2 — Split page with parallel fetches

**Server Component page:**

```tsx
// page.tsx — NO 'use client'
import { getUserGridData, getUserCount } from './actions';
import { UsersView } from './users-view';

export default async function UsersPage() {
  const [initialGrid, initialCount] = await Promise.all([
    getUserGridData({ pageNumber: 1, pageSize: 25 }),
    getUserCount(),
  ]);

  return (
    <UsersView
      initialGridData={initialGrid}
      initialCount={initialCount}
    />
  );
}
```

#### 3.3 — React Query `initialData` integration

The client component passes server-fetched data to React Query as `initialData`:

```tsx
// users-view.tsx
'use client';

export function UsersView({ initialGridData, initialCount }) {
  const { data: gridData } = useUserGrid(queryParams, {
    initialData: initialGridData, // TanStack Query hydrates with this
  });

  const { data: countData } = useUserCount({
    initialData: initialCount,
  });

  // After staleTime expires, React Query background-refetches automatically
  // All pagination, search, filter interactions trigger React Query refetches as before
}
```

> **Important:** Verify that `useUserGrid` and `useUserCount` hooks accept an `initialData` option. If they wrap `useQuery`, it's built-in. If they have a custom wrapper, add the passthrough.

#### 3.4 — Changes to client component

| What | Change |
|------|--------|
| Initial data loading | Hydrated from `initialData` — no spinner |
| React Query hooks | Add `initialData` option passthrough |
| Debounced search | **Unchanged** — client-side |
| Widget click → filter → refetch | **Unchanged** — React Query refetch |
| Bulk operations (delete, deactivate, etc.) | **Unchanged** — client-side mutations |
| Bulk user creation drawer | **Unchanged** |
| Progress tracking | **Unchanged** |
| Filter persistence (localStorage) | **Unchanged** — client reads on mount |

#### 3.5 — Corner cases

| Case | Handling |
|------|----------|
| `initialData` goes stale | React Query's `staleTime` handles this — refetches in background after expiry |
| Client-side navigation to users page | React Query fires its own fetch (server component doesn't re-run on client nav). `initialData` only applies on first server render |
| Widget counts vs grid data mismatch | Both fetched in parallel on server with `Promise.all` — consistent snapshot |
| Bulk action completes → cache invalidation | React Query `invalidateQueries` triggers refetch — unchanged |
| Search with special characters | Debounced input → React Query fetch — unchanged |

#### 3.6 — Validation

- [ ] Page renders with user grid + stat widgets immediately
- [ ] Search → results update after 500ms debounce
- [ ] Click widget (Active/Pending/Deactivated) → grid filters
- [ ] Paginate → next page loads
- [ ] Sort by column → data re-sorts
- [ ] Bulk select → bulk action menu appears
- [ ] Delete/deactivate/reactivate/unlock → progress bar → list updates
- [ ] Bulk create drawer → form works
- [ ] CSV export → downloads
- [ ] No hydration mismatches

---

## Phase 4 — Asset Listings

> **Most complex.** The asset management page is 31,867 lines. Requires a prerequisite refactor before RSC migration.

### Current State

| Aspect | Detail |
|--------|--------|
| Page file | `src/app/dashboard/assets/asset-listing/asset-management/page.tsx` (**31,867 lines**, `'use client'`) |
| Layout | `src/layouts/assets/tab-layout-listing.tsx` — tab navigation (Asset Register, Move Request, Material Request) |
| API service | `src/app/api/assets/index.ts` — `AssetsMainApi` |
| API endpoints | `POST /api/v1/assets/grid`, `GET /api/v1/assets/grid/filter-options`, etc. |
| Data fetching | Direct Axios calls (no React Query) |
| Interactivity | Advanced filter panel, debounced search, server-side pagination, multi-select, context menu, drawers (create/edit), bulk delete, Excel import, async export job polling, light gallery (images) |
| Custom hooks | `usePersistentDataGridState()`, `useAssetExport()`, `useAssetFormValidation()`, `useFilterPanel()`, `useDebouncedCallback()`, `useDialog()` |

### Phase 4a — Prerequisite: Decompose the Monolith

> **Do this FIRST. Do NOT attempt RSC migration on a 31K-line file.**

Break the page into logical sub-components:

```
src/app/dashboard/assets/asset-listing/asset-management/
  page.tsx                        ← Will become Server Component
  asset-management-view.tsx       ← Main client orchestrator (~500 lines)
  components/
    asset-grid.tsx                ← DataGrid + columns + cell rendering
    asset-filters.tsx             ← Filter panel + filter state
    asset-toolbar.tsx             ← Toolbar (export, print, bulk actions)
    asset-creation-drawer.tsx     ← Create/edit asset drawer
    asset-delete-dialog.tsx       ← Delete confirmation dialogs
    asset-widgets.tsx             ← Stat cards (Warehouse, Damaged, etc.)
    asset-import-drawer.tsx       ← Excel bulk import
  hooks/
    use-asset-grid-state.ts       ← Consolidated grid state
    use-asset-data.ts             ← Data fetching + state
    use-asset-export.ts           ← Already exists
    use-asset-mutations.ts        ← Create, update, delete operations
```

**Refactor rules:**
- Each sub-component should be independently testable
- Props-based communication (no implicit shared state)
- This refactor must be completed, tested, and merged **before** Phase 4b begins
- Do NOT change any behavior during refactor — pure structural change

### Phase 4b — RSC Migration

#### 4b.1 — Create server-side data fetchers

**New file:** `src/app/dashboard/assets/asset-listing/asset-management/actions.ts`

```ts
import 'server-only';
import { serverFetch } from '@/lib/api/server-client';

export async function getAssetsGrid(params: AssetGridRequest) {
  return serverFetch<AssetGridResponse>('/api/v1/assets/grid', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function getGridFilterOptions() {
  return serverFetch<FilterOptions>('/api/v1/assets/grid/filter-options');
}
```

#### 4b.2 — Server Component page

```tsx
// page.tsx — NO 'use client'
import { getAssetsGrid, getGridFilterOptions } from './actions';
import { AssetManagementView } from './asset-management-view';

export default async function AssetManagementPage() {
  const [initialGrid, filterOptions] = await Promise.all([
    getAssetsGrid({ pageNumber: 1, pageSize: 100 }),
    getGridFilterOptions(),
  ]);

  return (
    <AssetManagementView
      initialData={initialGrid}
      filterOptions={filterOptions}
    />
  );
}
```

#### 4b.3 — Changes to client component

| What | Change |
|------|--------|
| Initial data state | Initialize from `initialData` prop |
| Initial fetch `useEffect` | **Remove** |
| Filter options fetch | Passed as prop from server — no client fetch needed |
| Subsequent pagination/filter/search | **Unchanged** — client-side API calls |
| Asset creation drawer | **Unchanged** |
| Bulk delete | **Unchanged** |
| Excel import | **Unchanged** |
| Async export polling | **Unchanged** |
| Light gallery | **Unchanged** |
| `usePersistentDataGridState` | **Unchanged** — reads localStorage client-side |
| `AbortController` | **Unchanged** — client-side request management |

#### 4b.4 — Sibling pages (same pattern)

Apply the same split to:

| Page | Key difference |
|------|---------------|
| Asset Movement (`asset-movement/page.tsx`) | Different API endpoint, simpler grid |
| Asset Dashboard (`dashboard/page.tsx`) | ApexCharts is client-only — server fetches chart data, client renders charts |

#### 4b.5 — Corner cases

| Case | Handling |
|------|----------|
| Tab navigation between Asset Register / Move Request / Material Request | `tab-layout-listing.tsx` uses `usePathname()` + `useRouter()` — remains client-side. Each tab page independently does server fetch |
| Persistent filter state across reloads | `usePersistentDataGridState` reads localStorage on mount — unchanged |
| Responsive breakpoints | `useMediaQuery` in client component — unchanged |
| Export job polling (60 attempts, 2s interval) | Client-side — unchanged |
| File upload (bulk import) | Client-side — unchanged |
| Image light gallery | Client-side — unchanged |

#### 4b.6 — Validation

- [ ] Asset register page renders with grid data immediately
- [ ] Advanced filters panel works
- [ ] Search (Enter key) → results update
- [ ] Paginate → next page loads
- [ ] Sort by column → data re-sorts
- [ ] Create asset drawer → form submits → grid updates
- [ ] Delete asset(s) → confirmation → grid updates
- [ ] Excel import → processes file → grid updates
- [ ] Export → progress notification → file downloads
- [ ] Tab switching (Register / Move / Material) → each tab loads data
- [ ] No hydration mismatches

---

## Phase 5 — Cleanup & Optimization

### 5.1 — Remove Dead Code

After each page migration, remove:

- Initial `useEffect(() => { fetchData() }, [])` patterns
- Initial loading skeleton/spinner logic (data arrives with HTML)
- `useMounted()` guards that only existed for initial fetch SSR safety
- `AdminPermissionGuard` wrapper (audit-log — moved to server)
- Unused imports

### 5.2 — Bundle Analysis

Run before and after each phase:

```bash
npm run analyze
```

Track:

| Metric | How to measure |
|--------|---------------|
| Total client JS per route | Webpack Bundle Analyzer output |
| First Contentful Paint (FCP) | Lighthouse / Chrome DevTools |
| Largest Contentful Paint (LCP) | Lighthouse / Chrome DevTools |
| Time to Interactive (TTI) | Lighthouse / Chrome DevTools |

**JS reduction sources:**
- Server Component page shells don't ship JS
- `import 'server-only'` modules tree-shaken from client bundle
- Initial data fetch logic removed from client
- Auth guard logic removed from client (audit-log)

### 5.3 — Optional: Streaming with Suspense

For routes with slow API responses, wrap the data-fetching Server Component in Suspense to stream the page shell immediately:

```tsx
// page.tsx
import { Suspense } from 'react';
import { AuditLogSkeleton } from './loading';

export default function AuditLogPage() {
  return (
    <Suspense fallback={<AuditLogSkeleton />}>
      <AuditLogDataLoader />
    </Suspense>
  );
}

async function AuditLogDataLoader() {
  const data = await getAuditHistory({ tabId: 0, pageNumber: 1, pageSize: 100 });
  return <AuditLogView initialData={data} />;
}
```

This sends the page shell (header, sidebar, tabs) instantly and fills in the data grid when the API responds.

---

## Corner Cases & Hydration Safety

### Hydration Mismatch Prevention

Server-rendered HTML must exactly match client hydration. These patterns cause mismatches and must be handled:

| Pattern | Problem | Fix |
|---------|---------|-----|
| `Date.now()` / `new Date()` in render | Different timestamp on server vs client | Move to `useEffect` or pass from server as prop |
| `localStorage.getItem()` in render | `localStorage` doesn't exist on server | Read in `useEffect`, initialize with default |
| `window.innerWidth` / `useMediaQuery()` in initial render | `window` doesn't exist on server | Use MUI's `useMediaQuery` with `noSsr: true` option or default value |
| `Math.random()` / `crypto.randomUUID()` in render | Different values server vs client | Move to `useEffect` or use deterministic IDs |
| Conditional rendering based on auth state | Server may have different auth view than client | Auth check happens in Server Component before client renders |

### Client-Side Navigation

When users navigate between pages using Next.js `<Link>` or `router.push()`:

- The Server Component does **not** re-execute (it only runs on full page load / hard navigation)
- React Query (Phase 3) handles this gracefully — fires its own fetch on mount
- For direct Axios pages (Phase 1, 4), the client component must still have fetch logic for non-initial loads

### Concurrent Access

- `serverFetch` is stateless — reads cookies per-request, no shared mutable state
- Safe for concurrent server renders

---

## Risk Register

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Access token expires during SSR | Page render fails (401) | Low (with mitigation) | Middleware proactive refresh (Phase 0.4) + extended TTL (Phase 0.5) |
| Hydration mismatch | React console errors, broken UI | Medium | Audit all browser-only APIs; move behind `useEffect` |
| Cookie not forwarded in deployment | All server fetches fail (401) | Medium | Test cookie forwarding in Docker/Vercel deployment early |
| DataGrid flickers on hydration | Visual regression | Low | Pass `initialData` so client state matches server HTML |
| 31K-line asset page monolith | Merge conflicts, regressions | High | Refactor FIRST (Phase 4a), migrate SECOND (Phase 4b) |
| Client navigation skips Server Component | Stale data on client nav | Medium | React Query `staleTime` + client-side fetch fallback |
| Multi-tenant cookie race | Wrong tenant data shown | Low | `x-tenant-id` cookie set atomically with access token |
| Backend token TTL change rejected | Can't extend access token TTL | Medium | Rely more heavily on middleware proactive refresh |

---

## Validation Checklist

### Per-Phase Checklist (run for each migrated route)

- [ ] `npm run build` passes with no type errors
- [ ] `npm run lint` passes
- [ ] Page renders with data on initial load (no loading spinner)
- [ ] All interactive features work (pagination, filters, search, mutations)
- [ ] No hydration mismatch warnings in browser console
- [ ] Error boundary (`error.tsx`) catches server-side fetch errors
- [ ] Loading state (`loading.tsx`) shows during server fetch
- [ ] Unauthenticated user → redirected to login
- [ ] Unauthorized user (where applicable) → redirected to not-authorized
- [ ] Client-side navigation to page works (React Query refetch or client fetch)
- [ ] Hard refresh (Ctrl+F5) works
- [ ] Works in incognito/private browsing
- [ ] Bundle size reduced (check with `npm run analyze`)

### Final Checklist (after all phases)

- [ ] All 4 routes migrated and passing per-phase checklist
- [ ] Combined client JS reduction ≥30% across migrated routes
- [ ] FCP/LCP improved (Lighthouse comparison before/after)
- [ ] No regressions in non-migrated pages
- [ ] Token refresh flow works end-to-end (middleware proactive + fallback)
- [ ] Docker deployment tested with cookie forwarding
- [ ] Dead code removed (Phase 5.1)

---

## Appendix: Key Files Reference

### Auth System

| File | Purpose |
|------|---------|
| `src/lib/stores/auth-store.ts` | Zustand auth store (tokens, user, state) |
| `src/lib/services/unified-token-refresh-manager.ts` | Background token refresh (30s interval) |
| `src/lib/services/refresh-token-cookie-service.ts` | Set/clear/refresh via httpOnly cookie |
| `src/lib/services/access-token-cookie-service.ts` | Set/clear access token + tenant ID cookies |
| `src/lib/services/request-queue-manager.ts` | Queue 401 requests during refresh |
| `src/lib/api/client.ts` | Axios client with auth interceptors |
| `src/lib/api/safe-fetch.ts` | Fetch wrapper with auth headers |
| `src/app/api/auth/refresh-session/route.ts` | Server-side token refresh endpoint |
| `src/app/api/auth/set-access-token/route.ts` | Set access-token + x-tenant-id cookies |
| `src/app/api/auth/set-refresh-token/route.ts` | Set refresh-token cookie |
| `middleware.ts` | Route protection, cookie presence check |

### Target Pages

| Route | Page File | API Service |
|-------|-----------|-------------|
| Audit Log | `src/app/dashboard/audit-log/page.tsx` | `src/app/api/audit/index.ts` |
| Roles | `src/app/dashboard/user-group/listings/roles/page.tsx` | `src/app/api/roles/index.ts` |
| Users | `src/app/dashboard/user-group/listings/users/page.tsx` | `src/app/api/Users/index.ts` |
| Assets | `src/app/dashboard/assets/asset-listing/asset-management/page.tsx` | `src/app/api/assets/index.ts` |

### New Files (to be created)

| File | Phase | Purpose |
|------|-------|---------|
| `src/lib/api/server-client.ts` | 0 | Server-only fetch wrapper with cookie auth |
| `src/app/dashboard/audit-log/actions.ts` | 1 | Server-side audit data fetcher |
| `src/app/dashboard/audit-log/audit-log-view.tsx` | 1 | Client component (renamed from page.tsx) |
| `src/app/dashboard/user-group/listings/roles/actions.ts` | 2 | Server-side roles data fetcher |
| `src/app/dashboard/user-group/listings/roles/roles-view.tsx` | 2 | Client component (renamed from page.tsx) |
| `src/app/dashboard/user-group/listings/users/actions.ts` | 3 | Server-side users data fetcher |
| `src/app/dashboard/user-group/listings/users/users-view.tsx` | 3 | Client component (renamed from page.tsx) |
| `src/app/dashboard/assets/asset-listing/asset-management/actions.ts` | 4b | Server-side assets data fetcher |
| `src/app/dashboard/assets/asset-listing/asset-management/asset-management-view.tsx` | 4b | Client component (from refactored page) |
