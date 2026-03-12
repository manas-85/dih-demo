---
name: scaffold-api
description:
  Scaffold a full API integration layer for a new domain entity. Generates four files — DTO types, API service class,
  grid query hook, and mutations hook — following exact project conventions.
argument-hint: <module-name> [--fields <field1:type,field2:type,...>] [--actions <delete,deactivate,reactivate,...>]
---

# Scaffold API — DTO Types + API Service + React Query Hooks

You are scaffolding a complete API integration layer in the Augment-UI project. Given a module name, you generate **three files** that wire together a fully functional data-fetching layer following existing codebase conventions exactly.

## Input

Parse `$ARGUMENTS` to extract:

- **module-name** (required, positional): The name of the module in kebab-case (e.g., `work-orders`, `material-requests`). If the user provides PascalCase or camelCase, convert to kebab-case automatically.
- **--fields**: Optional. Comma-separated `fieldName:type` pairs for the DTO (e.g., `name:string,status:string,priority:number`). If omitted, generate sensible defaults (`id`, `name`, `description`, `status`, `createdAt`, `updatedAt`).
- **--actions**: Optional. Comma-separated list of bulk mutation actions to generate beyond the default `delete` (e.g., `deactivate,reactivate,archive`). If omitted, only generate `delete`.

## Naming Conventions

Derive all names from the module name:

| Artifact           | Convention                                | Example (`work-orders`)                         |
| ------------------ | ----------------------------------------- | ----------------------------------------------- |
| DTO file           | `src/types/<kebabName>.ts`                | `src/types/work-orders.ts`                      |
| API service file   | `src/app/api/<kebabName>/index.ts`        | `src/app/api/work-orders/index.ts`              |
| Grid hook file     | `src/lib/hooks/use-<kebabName>-grid.ts`   | `src/lib/hooks/use-work-orders-grid.ts`         |
| Mutations hook     | `src/lib/hooks/use-<kebabName>-mutations.ts` | `src/lib/hooks/use-work-orders-mutations.ts` |
| PascalCase name    | Kebab → PascalCase                        | `WorkOrders`                                    |
| Singular name      | Remove trailing "s" if plural             | `WorkOrder`                                     |
| camelCase name     | Kebab → camelCase                         | `workOrders`                                    |
| Singular camel     | Kebab → singular camelCase                | `workOrder`                                     |

## Step 1: Validate and Prepare

1. **Check if any target files already exist** — look for files at all target paths. If any exist, STOP and warn the user:

   ```
   ⚠ The following files already exist:
     - src/types/work-orders.ts
   Overwrite? (y/n)
   ```

   Wait for confirmation before proceeding.

2. **Derive names:**
   - `kebabName` = module name in kebab-case (e.g., `work-orders`)
   - `PascalName` = PascalCase (e.g., `WorkOrders`)
   - `SingularPascal` = singular PascalCase (e.g., `WorkOrder`)
   - `camelName` = camelCase (e.g., `workOrders`)
   - `singularCamel` = singular camelCase (e.g., `workOrder`)

3. **Parse fields** from `--fields` or use defaults:
   ```
   id: string
   name: string
   description: string | null
   status: string
   createdAt: string
   updatedAt: string
   ```

4. **Parse actions** from `--actions` or default to `['delete']`.

## Step 2: Generate DTO Types File

**Path:** `src/types/<kebabName>.ts`

```typescript
// ──────────────────────────────────────────────
// <PascalName> Types
// ──────────────────────────────────────────────

/** Core <SingularPascal> entity */
export interface <SingularPascal> {
  <fields from --fields or defaults>
}

/** Grid row DTO — extends entity with any display-only fields */
export interface <SingularPascal>GridDTO extends <SingularPascal> {
  // Add grid-specific computed/display fields here
}

/** Request payload for fetching <PascalName> grid data */
export interface Get<PascalName>GridRequest {
  page: number;
  pageSize: number;
  searchQuery?: string;
  sortModel?: Array<{ field: string; sort: 'asc' | 'desc' }>;
  filterQuery?: {
    items?: Array<{
      field: string;
      operator: string;
      value: string | string[];
    }>;
    logicOperator?: 'and' | 'or';
  };
}

/** Response payload for <PascalName> grid data */
export interface Get<PascalName>GridResponse {
  data: <SingularPascal>GridDTO[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** Request payload for creating a <SingularPascal> */
export interface Create<SingularPascal>Request {
  <fields excluding id, createdAt, updatedAt>
}

/** Request payload for updating a <SingularPascal> */
export interface Update<SingularPascal>Request {
  id: string;
  <fields excluding id, createdAt, updatedAt>
}
```

### Rules:

- Use `export interface` (not `type` or `class`).
- Mark optional fields with `?`.
- Use `string | null` for nullable fields.
- Include JSDoc comments above each interface.
- Grid request must match the `UserGridParams` shape with `searchQuery`, `sortModel`, `filterQuery`.

## Step 3: Generate API Service File

**Path:** `src/app/api/<kebabName>/index.ts`

```typescript
import axios from 'axios';
import { env } from '@/lib/environment';
import { createMultiOptionAPIString, handleApiCall, handleApiError, getHeaders } from '@/lib/api/helpers';
import type {
  <SingularPascal>,
  Get<PascalName>GridRequest,
  Get<PascalName>GridResponse,
  Create<SingularPascal>Request,
  Update<SingularPascal>Request,
} from '@/types/<kebabName>';

const apiVersion = 'v1';
const environmentTimeout = process.env.NEXT_PUBLIC_API_TIMEOUT || '30000';

class <PascalName>Api {
  /**
   * Fetch paginated <kebabName> grid data
   * POST /api/v1/<kebabName>/grid
   */
  async get<PascalName>Grid(request: Get<PascalName>GridRequest): Promise<Get<PascalName>GridResponse> {
    const baseUrl = env.api().baseUrl;
    const apiURL = createMultiOptionAPIString(baseUrl, '<kebabName>', 'grid', apiVersion);

    const response = await handleApiCall<Get<PascalName>GridResponse>(() =>
      axios.post(apiURL, request, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );

    return response;
  }

  /**
   * Get a single <singularCamel> by ID
   * GET /api/v1/<kebabName>/:id
   */
  async get<SingularPascal>ById(id: string): Promise<<SingularPascal>> {
    const baseUrl = env.api().baseUrl;
    const apiURL = createMultiOptionAPIString(baseUrl, '<kebabName>', id, apiVersion);

    const response = await handleApiCall<<SingularPascal>>(() =>
      axios.get(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );

    return response;
  }

  /**
   * Create a new <singularCamel>
   * POST /api/v1/<kebabName>
   */
  async create<SingularPascal>(request: Create<SingularPascal>Request): Promise<<SingularPascal>> {
    const baseUrl = env.api().baseUrl;
    const apiURL = createMultiOptionAPIString(baseUrl, '<kebabName>', '', apiVersion);

    const response = await handleApiCall<<SingularPascal>>(() =>
      axios.post(apiURL, request, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );

    return response;
  }

  /**
   * Update an existing <singularCamel>
   * PUT /api/v1/<kebabName>/:id
   */
  async update<SingularPascal>(request: Update<SingularPascal>Request): Promise<<SingularPascal>> {
    const baseUrl = env.api().baseUrl;
    const apiURL = createMultiOptionAPIString(baseUrl, '<kebabName>', request.id, apiVersion);

    const response = await handleApiCall<<SingularPascal>>(() =>
      axios.put(apiURL, request, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );

    return response;
  }

  /**
   * Delete a <singularCamel> by ID
   * DELETE /api/v1/<kebabName>/:id
   */
  async delete<SingularPascal>(id: string): Promise<void> {
    const baseUrl = env.api().baseUrl;
    const apiURL = createMultiOptionAPIString(baseUrl, '<kebabName>', id, apiVersion);

    await handleApiCall<void>(() =>
      axios.delete(apiURL, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );
  }

  // ── Per-action methods (if --actions provided) ──
  // For each action like "deactivate", "reactivate", "archive":

  /**
   * <Action> a <singularCamel> by ID
   * PUT /api/v1/<kebabName>/:id/<action>
   */
  async <action><SingularPascal>(id: string): Promise<void> {
    const baseUrl = env.api().baseUrl;
    const apiURL = createMultiOptionAPIString(baseUrl, '<kebabName>', `${id}/<action>`, apiVersion);

    await handleApiCall<void>(() =>
      axios.put(apiURL, null, {
        timeout: parseInt(environmentTimeout),
        headers: getHeaders(),
      })
    );
  }
}

export const <camelName>Api = new <PascalName>Api();
```

### Rules:

- Use the same Axios + helper pattern found in the codebase (`handleApiCall`, `handleApiError`, `getHeaders`, `createMultiOptionAPIString`).
- If those helpers do NOT exist in the codebase, fall back to using `apiClient` from `@/lib/api/client.ts` instead.
- Import types from the generated DTO file.
- Export a singleton instance as `<camelName>Api`.
- Include JSDoc comments with HTTP method and endpoint path.
- Generate one action method per `--actions` entry.

## Step 4: Generate Grid Query Hook

**Path:** `src/lib/hooks/use-<kebabName>-grid.ts`

Follow the exact pattern from `use-user-grid.ts`:

```typescript
import { useQuery, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { <camelName>Api } from '@/app/api/<kebabName>';
import type { Get<PascalName>GridRequest, Get<PascalName>GridResponse } from '@/types/<kebabName>';

/**
 * Query key factory for <kebabName> grid related queries
 * Provides consistent, hierarchical keys for cache management
 */
export const <camelName>GridKeys = {
  all: ['<kebabName>-grid'] as const,
  list: (params: Get<PascalName>GridRequest) => [...<camelName>GridKeys.all, 'list', params] as const,
  detail: (id: string) => [...<camelName>GridKeys.all, 'detail', id] as const,
  filterOptions: () => [...<camelName>GridKeys.all, 'filter-options'] as const,
};

/**
 * Hook for fetching paginated <kebabName> grid data with search, sort, and filter support
 *
 * @param params - Grid parameters including page, pageSize, search, sort, and filter
 * @param options - Additional query options
 * @returns TanStack Query result with <kebabName> grid data
 *
 * @example
 * const { data, isLoading } = use<PascalName>Grid({
 *   page: 0,
 *   pageSize: 25,
 *   searchQuery: 'search term',
 *   sortModel: [{ field: 'createdAt', sort: 'desc' }]
 * });
 */
export function use<PascalName>Grid(params: Get<PascalName>GridRequest, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: <camelName>GridKeys.list(params),
    queryFn: async (): Promise<Get<PascalName>GridResponse> => {
      const response = await <camelName>Api.get<PascalName>Grid(params);
      return response;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: options?.enabled !== false,
    placeholderData: keepPreviousData,
  });
}

/**
 * Hook for fetching a single <singularCamel> by ID
 *
 * @param id - Entity ID
 * @param options - Additional query options
 * @returns TanStack Query result with <singularCamel> data
 */
export function use<SingularPascal>(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: <camelName>GridKeys.detail(id),
    queryFn: () => <camelName>Api.get<SingularPascal>ById(id),
    staleTime: 5 * 60 * 1000,
    enabled: !!id && options?.enabled !== false,
  });
}

/**
 * Hook to get cache helpers for manual cache operations
 * Useful for invalidating or updating cache after mutations
 *
 * @example
 * const { invalidate<PascalName>Grid } = use<PascalName>GridCache();
 * invalidate<PascalName>Grid();
 */
export function use<PascalName>GridCache() {
  const queryClient = useQueryClient();

  return {
    /** Invalidate all <kebabName> grid queries */
    invalidate<PascalName>Grid: () => {
      queryClient.invalidateQueries({ queryKey: <camelName>GridKeys.all });
    },

    /** Invalidate only the list queries */
    invalidate<PascalName>List: () => {
      queryClient.invalidateQueries({ queryKey: [...<camelName>GridKeys.all, 'list'] });
    },

    /** Invalidate a single entity detail query */
    invalidate<SingularPascal>Detail: (id: string) => {
      queryClient.invalidateQueries({ queryKey: <camelName>GridKeys.detail(id) });
    },
  };
}
```

## Step 5: Generate Mutations Hook

**Path:** `src/lib/hooks/use-<kebabName>-mutations.ts`

Follow the exact pattern from `use-user-mutations.ts`:

```typescript
import { useMutation } from '@tanstack/react-query';
import { <camelName>Api } from '@/app/api/<kebabName>';
import { use<PascalName>GridCache } from './use-<kebabName>-grid';
import type { Create<SingularPascal>Request, Update<SingularPascal>Request } from '@/types/<kebabName>';

/**
 * Result type for bulk operations
 */
export interface BulkOperationResult {
  successCount: number;
  errorCount: number;
  errors: string[];
}

/**
 * Hook for creating a new <singularCamel>
 *
 * @example
 * const create<SingularPascal> = useCreate<SingularPascal>();
 * await create<SingularPascal>.mutateAsync({ name: 'New Item' });
 */
export function useCreate<SingularPascal>() {
  const { invalidate<PascalName>Grid } = use<PascalName>GridCache();

  return useMutation({
    mutationFn: (request: Create<SingularPascal>Request) => <camelName>Api.create<SingularPascal>(request),
    onSuccess: () => {
      invalidate<PascalName>Grid();
    },
  });
}

/**
 * Hook for updating an existing <singularCamel>
 *
 * @example
 * const update<SingularPascal> = useUpdate<SingularPascal>();
 * await update<SingularPascal>.mutateAsync({ id: '123', name: 'Updated' });
 */
export function useUpdate<SingularPascal>() {
  const { invalidate<PascalName>Grid } = use<PascalName>GridCache();

  return useMutation({
    mutationFn: (request: Update<SingularPascal>Request) => <camelName>Api.update<SingularPascal>(request),
    onSuccess: () => {
      invalidate<PascalName>Grid();
    },
  });
}

/**
 * Hook for deleting multiple <kebabName>
 * Performs sequential deletion with progress tracking
 *
 * @example
 * const delete<PascalName> = useDelete<PascalName>();
 * const result = await delete<PascalName>.mutateAsync({
 *   ids: ['id1', 'id2'],
 *   onProgress: (progress) => setProgress(progress)
 * });
 */
export function useDelete<PascalName>() {
  const { invalidate<PascalName>Grid } = use<PascalName>GridCache();

  return useMutation({
    mutationFn: async ({
      ids,
      onProgress,
    }: {
      ids: string[];
      onProgress?: (progress: { current: number; total: number; percent: number }) => void;
    }): Promise<BulkOperationResult> => {
      let successCount = 0;
      let errorCount = 0;
      const errors: string[] = [];

      for (let i = 0; i < ids.length; i++) {
        try {
          await <camelName>Api.delete<SingularPascal>(ids[i]);
          successCount++;
        } catch (error: any) {
          errorCount++;
          const errorMessage = error?.message || error?.error || 'Unknown error occurred';
          errors.push(`ID ${ids[i]}: ${errorMessage}`);
        }

        onProgress?.({
          current: i + 1,
          total: ids.length,
          percent: ((i + 1) / ids.length) * 100,
        });
      }

      return { successCount, errorCount, errors };
    },
    onSuccess: () => {
      invalidate<PascalName>Grid();
    },
  });
}

// ── Per-action mutation hooks (generated from --actions) ──
// For each action like "deactivate", "reactivate", "archive", generate:

/**
 * Hook for <action> multiple <kebabName>
 *
 * @example
 * const <action><PascalName> = use<ActionPascal><PascalName>();
 * await <action><PascalName>.mutateAsync({
 *   ids: ['id1', 'id2']
 * });
 */
export function use<ActionPascal><PascalName>() {
  const { invalidate<PascalName>Grid } = use<PascalName>GridCache();

  return useMutation({
    mutationFn: async ({
      ids,
      onProgress,
    }: {
      ids: string[];
      onProgress?: (progress: { current: number; total: number; percent: number }) => void;
    }): Promise<BulkOperationResult> => {
      let successCount = 0;
      let errorCount = 0;
      const errors: string[] = [];

      for (let i = 0; i < ids.length; i++) {
        try {
          await <camelName>Api.<action><SingularPascal>(ids[i]);
          successCount++;
        } catch (error: any) {
          errorCount++;
          const errorMessage = error?.message || error?.error || 'Unknown error occurred';
          errors.push(`ID ${ids[i]}: ${errorMessage}`);
        }

        onProgress?.({
          current: i + 1,
          total: ids.length,
          percent: ((i + 1) / ids.length) * 100,
        });
      }

      return { successCount, errorCount, errors };
    },
    onSuccess: () => {
      invalidate<PascalName>Grid();
    },
  });
}
```

## Step 6: Verify Imports Exist

After generating all files, verify that imported utilities actually exist in the codebase:

1. Check if `@/lib/environment` or `env` utility exists.
2. Check if API helpers exist (`handleApiCall`, `getHeaders`, `createMultiOptionAPIString`).
3. Check if `@tanstack/react-query` is installed in `package.json`.

If any import does NOT exist:

- Replace with a valid alternative from the codebase, OR
- Add a `// TODO: create this utility` comment on the import line.

## Step 7: Output Summary

After generating all files, display:

```
## API Integration Scaffolded: <PascalName>

✅ Created files:

| File | Path |
|------|------|
| DTO Types | `src/types/<kebabName>.ts` |
| API Service | `src/app/api/<kebabName>/index.ts` |
| Grid Hook | `src/lib/hooks/use-<kebabName>-grid.ts` |
| Mutations Hook | `src/lib/hooks/use-<kebabName>-mutations.ts` |

### Generated Hooks
- `use<PascalName>Grid(params)` — paginated grid data with search/sort/filter
- `use<SingularPascal>(id)` — single entity by ID
- `use<PascalName>GridCache()` — cache invalidation helpers
- `useCreate<SingularPascal>()` — create mutation
- `useUpdate<SingularPascal>()` — update mutation
- `useDelete<PascalName>()` — bulk delete with progress
<for each --action>
- `use<ActionPascal><PascalName>()` — bulk <action> with progress
</for each>

### Usage Example
```typescript
import { use<PascalName>Grid } from '@/lib/hooks/use-<kebabName>-grid';
import { useDelete<PascalName> } from '@/lib/hooks/use-<kebabName>-mutations';

const { data, isLoading } = use<PascalName>Grid({ page: 0, pageSize: 25 });
const deleteMutation = useDelete<PascalName>();
```

### Next Steps
1. Customize the `<SingularPascal>GridDTO` with display-specific fields.
2. Add any data transforms in the grid hook's `queryFn` if needed.
3. Wire up to a DataGrid component (use `/scaffold-datagrid`).
```

## Important Rules

- **Never overwrite existing files** without user confirmation.
- **Follow existing codebase conventions exactly** — match the patterns in `use-user-grid.ts` and `use-user-mutations.ts`.
- **Use path aliases** (`@/`) for all imports — never use relative paths.
- **All generated code must be valid TypeScript** — no `any` types (except in catch blocks matching existing pattern), no missing generics.
- **Kebab-case for file names**, PascalCase for component/class names, camelCase for variables/instances.
- **Do not modify any existing files** — only create new ones.
- **If `--fields` is provided**, parse it correctly: `name:string,status:string` → `{ name: string; status: string; }`.
- **If `--actions` is provided**, generate one API method + one mutation hook per action.
- **Check for helper existence** before using them in the API service — fall back to `apiClient` if helpers don't exist.
- **Query key factory must use `as const`** for type-safe cache keys.
- **BulkOperationResult interface** should be defined in the mutations file, matching the existing pattern.
- **This skill overlaps with `/scaffold-module`** on DTO types and API service. If you've already run `/scaffold-module`, this skill will detect the existing files and ask before overwriting.
