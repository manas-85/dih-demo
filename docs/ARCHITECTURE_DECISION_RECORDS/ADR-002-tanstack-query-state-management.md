# ADR-002: TanStack Query for Server State Management

## Status
Accepted

## Context

The Augment UI project experienced significant architectural issues with state management, particularly around server-side data handling. Multiple pages exhibited the same anti-patterns that led to bugs, performance issues, and unmaintainable code.

### Problems Identified

1. **Manual Data Fetching Anti-patterns**
   - `useEffect` + `axios` for every API call
   - `isFetchingRef` hacks to prevent duplicate requests
   - Manual `isLoading` state management
   - No request deduplication across components

2. **State Duplication**
   - User data existed in 3+ places: Zustand store, local `useState`, API response
   - No single source of truth for server data
   - Sync issues between different state locations

3. **Type Safety Issues**
   - Duplicate `User` interfaces across files
   - Heavy use of `(user as any).phoneNo` type casts
   - `[key: string]: any` index signatures bypassing TypeScript

4. **No Caching Strategy**
   - Every page navigation triggered fresh API calls
   - No background refresh capability
   - No stale-while-revalidate pattern

5. **Error Handling**
   - No error boundaries (crashes showed white screen)
   - Inconsistent error handling across pages
   - Console.log statements instead of proper error handling

### Scope of Impact

| Area | Files Affected |
|------|---------------|
| `types/user.ts` imports | 17 files |
| `useAuthStore`/`useAuth` usage | 50 files |
| Direct `User` interface refs | 12 files |
| Pages with manual fetching | 5+ major pages |

## Decision

We have implemented a comprehensive state management architecture using TanStack Query for server state and Zustand for client state.

### 1. State Separation: Server vs Client

**Implementation:**
We separated state into two categories with different management strategies:

| State Type | Tool | Examples |
|------------|------|----------|
| Server State | TanStack Query | User profiles, grid data, filter options |
| Client State | Zustand | Auth tokens, UI preferences, form drafts |

**Rationale:**
Server state has different characteristics than client state: it's owned by the server, can become stale, needs caching, and requires synchronization. TanStack Query is purpose-built for these concerns, while Zustand excels at simple client-side state.

### 2. Query Hook Pattern

**Implementation:**
Created dedicated hooks for each data domain following a consistent pattern:

```typescript
// src/lib/hooks/use-user-grid.ts

// Query key factory for cache management
export const userGridKeys = {
  all: ['users'] as const,
  lists: () => [...userGridKeys.all, 'list'] as const,
  list: (params: UserGridParams) => [...userGridKeys.lists(), params] as const,
  count: () => [...userGridKeys.all, 'count'] as const,
  filterOptions: () => [...userGridKeys.all, 'filterOptions'] as const,
};

// Query hook
export function useUserGrid(params: UserGridParams) {
  return useQuery({
    queryKey: userGridKeys.list(params),
    queryFn: () => userApi.GetUserGridList(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    placeholderData: keepPreviousData, // Prevents loading flash on pagination
  });
}
```

**Rationale:**
- Query key factories ensure consistent cache keys across the app
- `staleTime` reduces unnecessary API calls
- `placeholderData: keepPreviousData` prevents UI flicker during pagination

### 3. Mutation Hook Pattern

**Implementation:**
Created mutation hooks that automatically invalidate relevant caches:

```typescript
// src/lib/hooks/use-user-mutations.ts

export function useDeleteUsers() {
  const queryClient = useQueryClient();
  const { invalidateUserGrid, invalidateUserCount } = useUserGridCache();

  return useMutation({
    mutationFn: async (userIds: string[]) => {
      // Delete users...
    },
    onSuccess: () => {
      // Invalidate both grid and count caches
      invalidateUserGrid();
      invalidateUserCount();
    },
  });
}
```

**Rationale:**
- Mutations automatically keep caches in sync
- No manual refetch logic needed in components
- Consistent error handling through mutation callbacks

### 4. Cache Invalidation Strategy

**Implementation:**
Created a centralized cache management hook:

```typescript
// src/lib/hooks/use-user-grid.ts

export function useUserGridCache() {
  const queryClient = useQueryClient();

  return {
    invalidateUserGrid: () => {
      queryClient.invalidateQueries({ queryKey: userGridKeys.all });
    },
    invalidateUserCount: () => {
      queryClient.invalidateQueries({ queryKey: userGridKeys.count() });
    },
  };
}
```

**Where to call invalidation:**
- After creating a user: `invalidateUserGrid()` + `invalidateUserCount()`
- After deleting a user: `invalidateUserGrid()` + `invalidateUserCount()`
- After updating a user: `invalidateUserGrid()` (count unchanged)

### 5. Browser HTTP Cache Prevention

**Implementation:**
Added `Cache-Control: no-cache` header to API calls where real-time data is critical:

```typescript
// src/app/api/Users/index.ts

async GetUserCount(): Promise<UserStatsWidgetDTO> {
  return handleApiCall<UserStatsWidgetDTO>(() =>
    axios.get(apiURL, {
      timeout: parseInt(environmentTimeout),
      headers: {
        ...getHeaders(),
        'Cache-Control': 'no-cache', // Prevents browser disk cache
      },
    })
  );
}
```

**Rationale:**
There are TWO separate cache layers:

| Cache Layer | What It Does | How to Bypass |
|-------------|--------------|---------------|
| TanStack Query | JavaScript in-memory cache | `invalidateQueries()` |
| Browser HTTP Cache | Disk cache for HTTP responses | `Cache-Control: no-cache` header |

Even when TanStack Query invalidates and refetches, the browser can return cached data from disk. The header prevents this.

### 6. Consolidated State Hook Pattern

**Implementation:**
For complex pages with many state variables, created consolidated state hooks:

```typescript
// src/lib/hooks/use-user-grid-state.ts

export function useUserGridState() {
  // Pagination
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(25);

  // Sorting
  const [sortModel, setSortModel] = useState<GridSortModel>([]);

  // Filtering
  const [filterModel, setFilterModel] = useState<GridFilterModel>({ items: [] });

  // Search
  const [searchQuery, setSearchQuery] = useState('');

  // Computed query params for TanStack Query
  const queryParams = useMemo(() => ({
    page: page + 1,
    pageSize,
    sortField: sortModel[0]?.field,
    sortOrder: sortModel[0]?.sort,
    filters: filterModel.items,
    search: searchQuery,
  }), [page, pageSize, sortModel, filterModel, searchQuery]);

  return {
    // State values
    page, pageSize, sortModel, filterModel, searchQuery,
    // Setters
    setPage, setPageSize, setSortModel, setFilterModel, setSearchQuery,
    // Computed
    queryParams,
  };
}
```

**Rationale:**
- Reduces component complexity (50 useState hooks → 1 hook call)
- Encapsulates related state logic
- Makes state dependencies explicit through `queryParams`

### 7. Error Boundary Pattern

**Implementation:**
Added Next.js App Router error boundaries to all major pages:

```typescript
// src/app/dashboard/user-group/listings/users/error.tsx
'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Box>
      <Typography>Something went wrong</Typography>
      <Button onClick={reset}>Try Again</Button>
      <Button href="/dashboard">Go to Dashboard</Button>
    </Box>
  );
}
```

**Rationale:**
- Crashes show friendly error UI instead of white screen
- Users can recover without full page refresh
- Error details logged for debugging

### 8. Centralized Message Constants

**Implementation:**
Created constant files for all user-facing messages:

```typescript
// src/lib/constants/user-messages.ts

export const USER_MESSAGES = {
  DELETE_SUCCESS: 'User deleted successfully',
  DELETE_ERROR: 'Failed to delete user',
  UPDATE_SUCCESS: 'User updated successfully',
  // ...
} as const;
```

**Rationale:**
- Single source of truth for messages
- Easy to update messages in one place
- Prepares codebase for i18n/translations

## Consequences

### Positive

1. **Code Reduction**
   - Users listing page: 3,529 lines → ~800 lines (77% reduction)
   - 50 useState hooks → ~15 hooks
   - 30 console statements → 0

2. **Performance Improvement**
   - Repeat page visits use cached data (0ms if < 5 min old)
   - Background refresh on window focus
   - No duplicate requests (automatic deduplication)
   - Pagination doesn't flash/reset (keepPreviousData)

3. **Developer Experience**
   - Consistent patterns across all pages
   - TanStack Query DevTools for debugging
   - Type-safe data access (no more `as any` casts)
   - Clear separation of concerns

4. **Reliability**
   - Automatic retry on failed requests
   - Error boundaries catch crashes gracefully
   - No more `isFetchingRef` hacks

### Negative

1. **Learning Curve**
   - Team must learn TanStack Query concepts
   - Query key management requires discipline
   - Cache invalidation timing can be tricky

2. **Migration Overhead**
   - Existing pages need refactoring
   - Must maintain backward compatibility during transition
   - Testing required for each migrated page

3. **Bundle Size**
   - TanStack Query adds ~12KB gzipped
   - Additional hooks add minor overhead

### Neutral

1. **DevTools Dependency**
   - React Query DevTools essential for debugging
   - Only available in development mode

2. **Pattern Enforcement**
   - Requires code review to ensure patterns followed
   - New team members need onboarding

## Implementation Checklist for New Pages

When creating new pages or refactoring existing ones:

### 1. Create Query Hooks
```
src/lib/hooks/use-{domain}.ts
- Query key factory
- useQuery hooks for fetching
- useMutation hooks for updates
- useCache hook for invalidation
```

### 2. Create State Hook (if complex)
```
src/lib/hooks/use-{domain}-state.ts
- Consolidated state management
- Computed queryParams
```

### 3. Create Error Boundary
```
src/app/{path}/error.tsx
- Friendly error UI
- Recovery options
```

### 4. Create Message Constants
```
src/lib/constants/{domain}-messages.ts
- All user-facing messages
```

### 5. Update Page Component
```
- Replace useEffect + axios with useQuery
- Replace manual updates with useMutation
- Use consolidated state hook
- Remove console statements
- Use message constants
```

### 6. Add Cache Invalidation
```
- Call invalidate functions after mutations
- Add Cache-Control header if real-time data needed
```

## Files Created/Modified

### New Hooks (6 files)
| File | Purpose |
|------|---------|
| `src/lib/hooks/use-user-grid.ts` | Grid queries, count, filter options, cache |
| `src/lib/hooks/use-user-mutations.ts` | Delete, deactivate, reactivate, unlock mutations |
| `src/lib/hooks/use-user-grid-state.ts` | Consolidated grid state |
| `src/lib/hooks/use-user-details.ts` | User details queries and mutations |
| `src/lib/hooks/use-user-profile.ts` | Current user profile with auth store sync |
| `src/lib/hooks/use-workspaces.ts` | Workspaces list query |

### New Error Boundaries (4 files)
| File | Purpose |
|------|---------|
| `src/app/dashboard/account/error.tsx` | Account page |
| `src/app/dashboard/profile-settings/error.tsx` | Profile settings |
| `src/app/dashboard/user-group/listings/users/error.tsx` | Users listing |
| `src/app/dashboard/user-group/user-details/error.tsx` | User details |

### New Constants (2 files)
| File | Purpose |
|------|---------|
| `src/lib/constants/profile-messages.ts` | Profile-related messages |
| `src/lib/constants/user-messages.ts` | User management messages |

### Modified Pages (5 files)
| File | Changes |
|------|---------|
| `src/app/dashboard/account/page.tsx` | TanStack Query, removed manual fetching |
| `src/app/dashboard/profile-settings/page.tsx` | TanStack Query, removed manual fetching |
| `src/app/dashboard/user-group/listings/users/page.tsx` | Major refactor with all patterns |
| `src/app/dashboard/user-group/user-details/page.tsx` | TanStack Query hooks |
| `src/app/dashboard/user-group/create-user/page.tsx` | Cache invalidation |

### Modified API (1 file)
| File | Changes |
|------|---------|
| `src/app/api/Users/index.ts` | Cache-Control header on GetUserCount |

## Related Documentation

- [TanStack Query Documentation](https://tanstack.com/query/latest)
- [Zustand Documentation](https://zustand-demo.pmnd.rs/)
- [Next.js Error Handling](https://nextjs.org/docs/app/building-your-application/routing/error-handling)

## Linear Tickets

| Ticket | Title |
|--------|-------|
| AUG-405 | Type System Consolidation |
| AUG-406 | API Layer Cleanup |
| AUG-407 | State Management (TanStack Query + Zustand) |
| AUG-412 | Error Handling (Error Boundary) |
| AUG-413 | Code Quality & Cleanup |
| AUG-414 | Profile Settings Page Refactor |
| AUG-415 | Fix Widget Count Cache Invalidation |
| AUG-416 | Users Listing Page - Major Refactor |
