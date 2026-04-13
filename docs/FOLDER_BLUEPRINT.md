# Folder Blueprint (Next.js + MUI)

This blueprint defines the target module structure for this repository so new features follow one consistent pattern.

## Principles

- Keep `src/app/**/page.tsx` as orchestration only.
- Put reusable feature UI in `src/sections/**`.
- Keep server state in React Query hooks under `src/lib/hooks/**`.
- Use one API service pattern under `src/lib/api/**`.
- Keep DTO and domain contracts in `src/types/**`.
- Reserve global stores (`src/lib/stores/**`) for cross-route app state only.

## Target Top-Level Structure

```text
src/
  app/                     # Routes, layouts, route-only wrappers
  sections/                # Feature UI components (domain grouped)
  lib/
    api/                   # Axios services per domain
    hooks/                 # React Query hooks per domain
    stores/                # Zustand/global app state
    utils/                 # Pure helpers/transforms
    config/                # Runtime/config constants
    services/              # Infra services (token refresh, websocket, etc.)
  components/              # Shared generic UI (non-domain)
  custom-components/       # App-specific shared composites (grid/dialog wrappers)
  providers/               # Global providers (query/auth/settings/theme)
  layouts/                 # App shell layouts
  theme/                   # MUI theme, tokens, overrides
  types/                   # DTOs, request/response, domain types
```

## Feature Module Blueprint

For any new domain module (example: `asset-types`), use this shape:

```text
src/
  app/dashboard/asset-types/
    page.tsx                       # Route composition only
    create/page.tsx                # Route composition only
    [id]/page.tsx                  # Route composition only

  sections/dashboard/asset-types/
    asset-types-page.tsx           # Main page UI container
    asset-types-grid.tsx           # Grid/presentation
    asset-type-form.tsx            # Create/edit form
    asset-type-detail-drawer.tsx   # Details/drawer UI
    index.ts                       # Explicit exports only

  lib/api/
    asset-types.ts                 # API service methods

  lib/hooks/
    use-asset-types-grid.ts        # Query for listings
    use-asset-type-mutations.ts    # Create/update/delete mutations
    use-asset-type-detail.ts       # Detail query (if needed)

  types/
    asset-type.ts                  # DTOs/domain types
```

## Responsibilities By Layer

- `app/**/page.tsx`
  - Reads route params/search params.
  - Applies route-level guards.
  - Renders section entry component.
  - No direct axios/fetch calls.

- `sections/**`
  - MUI composition and user interaction flow.
  - Calls hooks from `lib/hooks`.
  - No backend URL knowledge.

- `lib/hooks/**`
  - Owns `useQuery` / `useMutation`.
  - Owns query keys and invalidation.
  - Calls service functions from `lib/api`.

- `lib/api/**`
  - Owns endpoint paths and request/response mapping.
  - Uses shared API client/interceptors.
  - No React component logic.

- `types/**`
  - Pure DTO/domain contracts.
  - Shared across API/hooks/sections.

## Naming Conventions

- File names: keep current repo convention (kebab-case).
- Hooks: `use-<domain>-<purpose>.ts`.
- APIs: `<domain>.ts` service file in `lib/api`.
- Types: `<domain>.ts` in `types`.
- Query keys: tuple-style constants per domain hook file.

## Query Key Pattern

Use predictable keys so invalidation remains easy:

```ts
export const assetTypeKeys = {
  all: ['asset-types'] as const,
  list: (params: unknown) => ['asset-types', 'list', params] as const,
  detail: (id: string) => ['asset-types', 'detail', id] as const,
};
```

## Minimal File Templates

### 1) `src/lib/api/asset-types.ts`

```ts
import { apiClient } from '@/lib/api/client';
import type { AssetTypeDTO, AssetTypeListParams, AssetTypeListResponse, UpsertAssetTypePayload } from '@/types/asset-type';

export const assetTypesApi = {
  async list(params: AssetTypeListParams): Promise<AssetTypeListResponse> {
    const { data } = await apiClient.get('/asset-types', { params });
    return data;
  },

  async detail(id: string): Promise<AssetTypeDTO> {
    const { data } = await apiClient.get(`/asset-types/${id}`);
    return data;
  },

  async create(payload: UpsertAssetTypePayload): Promise<AssetTypeDTO> {
    const { data } = await apiClient.post('/asset-types', payload);
    return data;
  },

  async update(id: string, payload: UpsertAssetTypePayload): Promise<AssetTypeDTO> {
    const { data } = await apiClient.put(`/asset-types/${id}`, payload);
    return data;
  },
};
```

### 2) `src/lib/hooks/use-asset-types-grid.ts`

```ts
import { useQuery } from '@tanstack/react-query';
import { assetTypesApi } from '@/lib/api/asset-types';
import type { AssetTypeListParams } from '@/types/asset-type';

export const assetTypeKeys = {
  all: ['asset-types'] as const,
  list: (params: AssetTypeListParams) => ['asset-types', 'list', params] as const,
};

export function useAssetTypesGrid(params: AssetTypeListParams) {
  return useQuery({
    queryKey: assetTypeKeys.list(params),
    queryFn: () => assetTypesApi.list(params),
    keepPreviousData: true,
  });
}
```

### 3) `src/lib/hooks/use-asset-type-mutations.ts`

```ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { assetTypesApi } from '@/lib/api/asset-types';
import type { UpsertAssetTypePayload } from '@/types/asset-type';
import { assetTypeKeys } from './use-asset-types-grid';

export function useAssetTypeMutations() {
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (payload: UpsertAssetTypePayload) => assetTypesApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: assetTypeKeys.all });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpsertAssetTypePayload }) => assetTypesApi.update(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: assetTypeKeys.all });
    },
  });

  return { createMutation, updateMutation };
}
```

### 4) `src/sections/dashboard/asset-types/asset-types-page.tsx`

```tsx
'use client';

import { Stack } from '@mui/material';
import { useAssetTypesGrid } from '@/lib/hooks/use-asset-types-grid';
import { AssetTypesGrid } from './asset-types-grid';

export function AssetTypesPage() {
  const { data, isLoading } = useAssetTypesGrid({ page: 1, pageSize: 25 });

  return (
    <Stack spacing={2}>
      <AssetTypesGrid rows={data?.items ?? []} loading={isLoading} />
    </Stack>
  );
}
```

### 5) `src/app/dashboard/asset-types/page.tsx`

```tsx
import { AssetTypesPage } from '@/sections/dashboard/asset-types/asset-types-page';

export default function Page() {
  return <AssetTypesPage />;
}
```

## MUI-Specific Rules

- Prefer MUI primitives first (`Box`, `Stack`, `Card`, `Typography`) with `sx`.
- Reuse existing shared grid/dialog wrappers from `custom-components` instead of re-inventing table/form shell logic.
- Keep design tokens and component overrides in `src/theme/**`, not inside feature files.
- Co-locate grid column definitions in section components unless shared by multiple pages.
- Ensure DataGrid interactions (pagination/sort/filter/search) are driven from query params/state in hooks.

## Migration Path For Existing Mixed Patterns

- Step 1: New modules must follow this blueprint (no exceptions).
- Step 2: When touching legacy modules, move API calls from `page.tsx` into `lib/hooks` first.
- Step 3: Extract oversized page UI into `sections/**`.
- Step 4: Collapse duplicated API clients into shared `lib/api/client` usage.
- Step 5: Add lightweight tests at hook and section level for each migrated module.

## Definition of Done (Per New Module)

- Route page file is under 80 lines and orchestration-only.
- At least one query hook and one mutation hook exist in `lib/hooks`.
- API endpoints live in one `lib/api/<domain>.ts` file.
- Domain DTO/types live in `types/<domain>.ts`.
- Main UI entry component lives in `sections/dashboard/<domain>/`.
- Query keys are centralized and used for invalidation.
