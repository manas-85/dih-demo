---
name: scaffold-module
description:
  Scaffold a new module with a page, component, DTO types file, and API service file. Generates all four files following project conventions (Next.js App
  Router, MUI, Axios, TypeScript).
argument-hint: <module-name> [--path <app-path>] [--fields <field1:type,field2:type,...>]
---

# Scaffold Module — Page + Component + DTO + API Service

You are scaffolding a new module in the Augment-UI project. Given a module name, you generate four files that follow the existing codebase conventions exactly.

## Input

Parse `$ARGUMENTS` to extract:

- **module-name** (required, positional): The name of the module in kebab-case (e.g., `work-orders`, `material-requests`, `inspections`). If the user provides
  PascalCase or camelCase, convert to kebab-case automatically.
- **--path**: Optional. The app directory path under `src/app/` where the page should live. Defaults to `src/app/dashboard/<module-name>`.
- **--fields**: Optional. Comma-separated list of `fieldName:type` pairs for the DTO (e.g., `name:string,description:string,status:string,createdAt:string`). If
  omitted, generate sensible defaults (`id`, `name`, `description`, `createdAt`, `updatedAt`).

## Naming Conventions

Derive all names from the module name:

| Artifact         | Convention                                          | Example (module: `work-orders`)                           |
| ---------------- | --------------------------------------------------- | --------------------------------------------------------- |
| Page file        | `src/app/dashboard/<module>/page.tsx`               | `src/app/dashboard/work-orders/page.tsx`                  |
| Component file   | `src/sections/dashboard/<module>/<module>-list.tsx` | `src/sections/dashboard/work-orders/work-orders-list.tsx` |
| DTO file         | `src/types/<module>.ts`                             | `src/types/work-orders.ts`                                |
| API service file | `src/app/api/<module>/index.ts`                     | `src/app/api/work-orders/index.ts`                        |
| PascalCase name  | Kebab → PascalCase                                  | `WorkOrders`                                              |
| Singular name    | Remove trailing "s" if plural                       | `WorkOrder`                                               |

## Step 1: Validate and Prepare

1. **Check if the module already exists** — look for existing files at the target paths. If any exist, STOP and warn the user:

   ```
   ⚠ The following files already exist:
     - src/app/dashboard/work-orders/page.tsx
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
   createdAt: string
   updatedAt: string
   ```

## Step 2: Generate DTO Types File

**Path:** `src/types/<kebabName>.ts`

Generate the DTO file with these interfaces:

```typescript
// ──────────────────────────────────────────────
// <PascalName> Types
// ──────────────────────────────────────────────

/** Core <SingularPascal> entity */
export interface <SingularPascal> {
  <fields from --fields or defaults>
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
  data: <SingularPascal>[];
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

- Use `export interface` (not `type` or `class`) for all DTOs.
- Mark optional fields with `?`.
- Use `string | null` for nullable fields.
- Include JSDoc comments above each interface.

## Step 3: Generate API Service File

**Path:** `src/app/api/<kebabName>/index.ts`

Generate the service class following the project pattern:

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
}

export const <camelName>Api = new <PascalName>Api();
```

### Rules:

- Use the same Axios + helper pattern found in the codebase (`handleApiCall`, `handleApiError`, `getHeaders`, `createMultiOptionAPIString`).
- If those helpers do NOT exist in the codebase, fall back to using `apiClient` from `@/lib/api/client.ts` instead.
- Import types from the generated DTO file.
- Export a singleton instance.
- Include JSDoc comments with HTTP method and endpoint path.

## Step 4: Generate Component File (Section)

**Path:** `src/sections/dashboard/<kebabName>/<kebabName>-list.tsx`

Generate the list component:

```typescript
'use client';

import { type FC, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Stack,
  Typography,
  CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import type { <SingularPascal> } from '@/types/<kebabName>';

interface <PascalName>ListProps {
  title?: string;
}

export const <PascalName>List: FC<<PascalName>ListProps> = ({ title = '<PascalName>' }) => {
  const [items, setItems] = useState<<SingularPascal>[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  return (
    <Card>
      <CardHeader
        title={title}
        action={
          <Button variant='contained' startIcon={<AddIcon />}>
            Add <SingularPascal display name>
          </Button>
        }
      />
      <CardContent>
        {isLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : items.length === 0 ? (
          <Typography color='text.secondary' sx={{ textAlign: 'center', py: 4 }}>
            No <kebabName display> found.
          </Typography>
        ) : (
          <Stack spacing={2}>
            {items.map((item) => (
              <Card key={item.id} variant='outlined'>
                <CardContent>
                  <Typography variant='subtitle1'>{item.name}</Typography>
                  {item.description && (
                    <Typography variant='body2' color='text.secondary'>
                      {item.description}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            ))}
          </Stack>
        )}
      </CardContent>
    </Card>
  );
};
```

### Rules:

- Use `'use client'` directive.
- Named export with `FC` type.
- Props interface defined above the component.
- Import types from the generated DTO file.
- Use MUI components with `sx` prop styling.
- Use single quotes for JSX string attributes.
- Include loading and empty states.

## Step 5: Generate Page File

**Path:** `src/app/dashboard/<kebabName>/page.tsx`

Generate the page:

```typescript
'use client';

import { Box, Container, Stack, Typography } from '@mui/material';
import { Seo } from '@/components/seo';
import { usePageView } from '@/lib/hooks/use-page-view';
import { <PascalName>List } from '@/sections/dashboard/<kebabName>/<kebabName>-list';

const Page = () => {
  usePageView();

  return (
    <>
      <Seo title='<PascalName display>' />
      <Box component='main' sx={{ flexGrow: 1, py: 4 }}>
        <Container maxWidth='xl'>
          <Stack spacing={4}>
            <Typography variant='h4'><PascalName display></Typography>
            <<PascalName>List />
          </Stack>
        </Container>
      </Box>
    </>
  );
};

export default Page;
```

### Rules:

- Default export for Next.js page.
- Use `Seo` component for page title.
- Use `usePageView` hook.
- Import the generated component from `@/sections/`.
- Keep the page thin — delegate logic to the section component.

## Step 6: Verify Imports Exist

After generating all files, verify that imported utilities/components actually exist in the codebase:

1. Check if `@/components/seo` exists:
   ```bash
   find src/components -name "seo*" -type f
   ```
2. Check if `@/lib/hooks/use-page-view` exists.
3. Check if API helpers exist (`handleApiCall`, `getHeaders`, etc.).
4. Check if `@/lib/environment` or `env` utility exists.

If any import does NOT exist:

- Replace with a valid alternative from the codebase, OR
- Add a `// TODO: create this utility` comment on the import line.

## Step 7: Output Summary

After generating all files, display:

````
## Module Scaffolded: <PascalName>

✅ Created 4 files:

| File | Path |
|------|------|
| DTO Types | `src/types/<kebabName>.ts` |
| API Service | `src/app/api/<kebabName>/index.ts` |
| Component | `src/sections/dashboard/<kebabName>/<kebabName>-list.tsx` |
| Page | `src/app/dashboard/<kebabName>/page.tsx` |

### Next Steps
1. Add a route path to `src/paths.ts`:
   ```typescript
   <camelName>: {
     index: '/dashboard/<kebabName>',
   },
````

2. Add navigation entry in sidebar config if needed.
3. Wire up TanStack Query hooks for data fetching in the component.
4. Customize the list component with a DataGrid or table as needed.

```

## Important Rules

- **Never overwrite existing files** without user confirmation.
- **Follow existing codebase conventions exactly** — single quotes in JSX, named exports for components, default export for pages.
- **Use path aliases** (`@/`) for all imports — never use relative paths.
- **All generated code must be valid TypeScript** — no `any` types, no missing generics.
- **Kebab-case for file names**, PascalCase for component/class names, camelCase for variables/instances.
- **Do not add routes to paths.ts automatically** — just recommend it in the summary.
- **Do not modify any existing files** — only create new ones.
- **If `--fields` is provided**, parse it correctly: `name:string,status:string` → `{ name: string; status: string; }`.
- **Check for helper existence** before using them in the API service — fall back to `apiClient` if helpers don't exist.
- **If you need React Query hooks** (grid queries, mutations, cache helpers), use `/scaffold-api` instead of this skill for the DTO and API service files. This skill generates a simpler standalone module without query hooks.
```
