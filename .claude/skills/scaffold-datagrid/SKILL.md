---
name: scaffold-datagrid
description:
  Scaffold a MUI X DataGrid Premium component with toolbar, column definitions, row selection, and bulk actions.
  Wires up to existing TanStack React Query hooks for server-side pagination, sorting, filtering, and search.
argument-hint: <module-name> [--columns <col1:type,col2:type,...>] [--actions <delete,deactivate,...>] [--no-toolbar]
---

# Scaffold DataGrid — MUI X DataGrid Premium Component

You are scaffolding a DataGrid component in the Augment-UI project. Given a module name, you generate a fully wired DataGrid section component that integrates with existing React Query hooks and the API service layer.

## Input

Parse `$ARGUMENTS` to extract:

- **module-name** (required, positional): The name of the module in kebab-case (e.g., `work-orders`). If the user provides PascalCase or camelCase, convert to kebab-case automatically.
- **--columns**: Optional. Comma-separated `columnName:type` pairs for DataGrid columns (e.g., `name:string,status:string,priority:number,createdAt:date`). If omitted, infer from the module's DTO types file at `src/types/<kebabName>.ts`. If that file doesn't exist either, use defaults (`name`, `description`, `status`, `createdAt`).
- **--actions**: Optional. Comma-separated list of bulk action buttons to render in the toolbar (e.g., `delete,deactivate,reactivate`). Default: `delete`.
- **--no-toolbar**: Optional flag. If present, skip generating the custom toolbar component.

## Naming Conventions

| Artifact           | Convention                                              | Example (`work-orders`)                                     |
| ------------------ | ------------------------------------------------------- | ----------------------------------------------------------- |
| DataGrid component | `src/sections/dashboard/<kebab>/<kebab>-data-grid.tsx`  | `src/sections/dashboard/work-orders/work-orders-data-grid.tsx` |
| PascalCase name    | Kebab → PascalCase                                      | `WorkOrders`                                                |
| Singular name      | Remove trailing "s" if plural                           | `WorkOrder`                                                 |
| camelCase name     | Kebab → camelCase                                       | `workOrders`                                                |

## Step 1: Validate and Prepare

1. **Check if the DataGrid component already exists** at the target path. If it does, STOP and warn the user. Wait for confirmation.

2. **Derive names** (same as scaffold-module/scaffold-api).

3. **Check for existing dependencies** — verify these files exist before generating:
   - `src/types/<kebabName>.ts` — DTO types (for column type inference)
   - `src/lib/hooks/use-<kebabName>-grid.ts` — Grid query hook
   - `src/lib/hooks/use-<kebabName>-mutations.ts` — Mutation hooks
   - `src/app/api/<kebabName>/index.ts` — API service

   If any are missing, warn the user and suggest running `/scaffold-api <module-name>` first. Continue only if the user confirms.

4. **Parse columns** from `--columns`, DTO file, or defaults. Map types to DataGrid column types:
   - `string` → `type: 'string'`
   - `number` → `type: 'number'`
   - `date` or `string` fields ending in `At`/`Date` → `type: 'dateTime'`, with `valueGetter` for date parsing
   - `boolean` → `type: 'boolean'`

## Step 2: Generate DataGrid Component

**Path:** `src/sections/dashboard/<kebabName>/<kebabName>-data-grid.tsx`

```typescript
'use client';

import { type FC, useState, useCallback } from 'react';
import {
  Box,
  Button,
  Card,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
  InputAdornment,
} from '@mui/material';
import {
  DataGridPremium,
  type GridColDef,
  type GridPaginationModel,
  type GridSortModel,
  type GridFilterModel,
  type GridRowSelectionModel,
  GridToolbarContainer,
  GridToolbarColumnsButton,
  GridToolbarFilterButton,
  GridToolbarDensitySelector,
  GridToolbarExport,
} from '@mui/x-data-grid-premium';
import SearchIcon from '@mui/icons-material/Search';
import DeleteIcon from '@mui/icons-material/Delete';
import RefreshIcon from '@mui/icons-material/Refresh';
import AddIcon from '@mui/icons-material/Add';
import { useDebounce } from '@/lib/hooks/use-debounce';
import type { <SingularPascal>GridDTO } from '@/types/<kebabName>';
import { use<PascalName>Grid, use<PascalName>GridCache } from '@/lib/hooks/use-<kebabName>-grid';
import { useDelete<PascalName> } from '@/lib/hooks/use-<kebabName>-mutations';

// ── Column Definitions ──────────────────────────────────────

const columns: GridColDef<<SingularPascal>GridDTO>[] = [
  // For each column from --columns or defaults, generate:
  // string columns:
  {
    field: '<fieldName>',
    headerName: '<Field Display Name>',
    flex: 1,
    minWidth: 150,
  },
  // number columns:
  {
    field: '<fieldName>',
    headerName: '<Field Display Name>',
    type: 'number',
    width: 120,
  },
  // date columns (fields ending in At/Date or type: date):
  {
    field: '<fieldName>',
    headerName: '<Field Display Name>',
    type: 'dateTime',
    width: 180,
    valueGetter: (value: string) => (value ? new Date(value) : null),
  },
  // boolean columns:
  {
    field: '<fieldName>',
    headerName: '<Field Display Name>',
    type: 'boolean',
    width: 120,
  },
  // status columns (field named "status"):
  {
    field: 'status',
    headerName: 'Status',
    width: 140,
    renderCell: (params) => (
      <Typography
        variant='body2'
        sx={{
          px: 1.5,
          py: 0.5,
          borderRadius: 1,
          fontSize: '0.75rem',
          fontWeight: 600,
          backgroundColor: params.value === 'active' ? 'success.lighter' : 'warning.lighter',
          color: params.value === 'active' ? 'success.dark' : 'warning.dark',
        }}
      >
        {params.value}
      </Typography>
    ),
  },
];

// ── Custom Toolbar ──────────────────────────────────────────

interface ToolbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCount: number;
  onDelete: () => void;
  onRefresh: () => void;
  onAdd: () => void;
  isDeleting: boolean;
  // For each --action, add:
  // on<ActionPascal>: () => void;
  // is<ActionPascal>ing: boolean;
}

const CustomToolbar: FC<ToolbarProps> = ({
  searchQuery,
  onSearchChange,
  selectedCount,
  onDelete,
  onRefresh,
  onAdd,
  isDeleting,
}) => (
  <GridToolbarContainer sx={{ p: 2, gap: 1, borderBottom: 1, borderColor: 'divider' }}>
    <Stack direction='row' spacing={1} alignItems='center' sx={{ flex: 1 }}>
      <TextField
        size='small'
        placeholder='Search...'
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position='start'>
              <SearchIcon fontSize='small' />
            </InputAdornment>
          ),
        }}
        sx={{ minWidth: 250 }}
      />

      <GridToolbarColumnsButton />
      <GridToolbarFilterButton />
      <GridToolbarDensitySelector />
      <GridToolbarExport />

      <Tooltip title='Refresh'>
        <IconButton size='small' onClick={onRefresh}>
          <RefreshIcon fontSize='small' />
        </IconButton>
      </Tooltip>
    </Stack>

    <Stack direction='row' spacing={1} alignItems='center'>
      {selectedCount > 0 && (
        <>
          <Typography variant='body2' color='text.secondary'>
            {selectedCount} selected
          </Typography>
          <Button
            size='small'
            color='error'
            variant='outlined'
            startIcon={<DeleteIcon />}
            onClick={onDelete}
            disabled={isDeleting}
          >
            Delete
          </Button>
          {/* For each --action, render an additional action button here */}
        </>
      )}

      <Button variant='contained' startIcon={<AddIcon />} onClick={onAdd}>
        Add <SingularPascal display name>
      </Button>
    </Stack>
  </GridToolbarContainer>
);

// ── DataGrid Component ──────────────────────────────────────

interface <PascalName>DataGridProps {
  title?: string;
}

export const <PascalName>DataGrid: FC<<PascalName>DataGridProps> = ({ title = '<PascalName display>' }) => {
  // ── State ──
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 25 });
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [filterModel, setFilterModel] = useState<GridFilterModel>({ items: [] });
  const [searchInput, setSearchInput] = useState('');
  const searchQuery = useDebounce(searchInput, 300);
  const [rowSelectionModel, setRowSelectionModel] = useState<GridRowSelectionModel>([]);

  // ── Data Fetching ──
  const { data, isLoading, isFetching } = use<PascalName>Grid({
    page: paginationModel.page,
    pageSize: paginationModel.pageSize,
    searchQuery: searchQuery || undefined,
    sortModel: sortModel.length > 0 ? sortModel : undefined,
    filterQuery: filterModel.items.length > 0
      ? {
          items: filterModel.items.map((item) => ({
            field: item.field,
            operator: item.operator,
            value: item.value as string | string[],
          })),
          logicOperator: filterModel.logicOperator as 'and' | 'or' | undefined,
        }
      : undefined,
  });

  // ── Mutations ──
  const { invalidate<PascalName>Grid } = use<PascalName>GridCache();
  const deleteMutation = useDelete<PascalName>();

  // ── Handlers ──
  const handleDelete = useCallback(() => {
    const selectedIds = rowSelectionModel as string[];
    if (selectedIds.length === 0) return;

    deleteMutation.mutate(
      { ids: selectedIds },
      {
        onSuccess: (result) => {
          setRowSelectionModel([]);
          // TODO: show toast notification with result.successCount / result.errorCount
        },
      }
    );
  }, [rowSelectionModel, deleteMutation]);

  const handleRefresh = useCallback(() => {
    invalidate<PascalName>Grid();
  }, [invalidate<PascalName>Grid]);

  const handleAdd = useCallback(() => {
    // TODO: open create dialog or navigate to create page
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearchInput(value);
    setPaginationModel((prev) => ({ ...prev, page: 0 }));
  }, []);

  // ── Render ──
  return (
    <Card>
      <DataGridPremium
        rows={data?.data ?? []}
        columns={columns}
        rowCount={data?.totalCount ?? 0}
        loading={isLoading || isFetching}
        // Pagination
        paginationMode='server'
        paginationModel={paginationModel}
        onPaginationModelChange={setPaginationModel}
        pageSizeOptions={[10, 25, 50, 100]}
        // Sorting
        sortingMode='server'
        sortModel={sortModel}
        onSortModelChange={setSortModel}
        // Filtering
        filterMode='server'
        filterModel={filterModel}
        onFilterModelChange={setFilterModel}
        // Selection
        checkboxSelection
        rowSelectionModel={rowSelectionModel}
        onRowSelectionModelChange={setRowSelectionModel}
        // Toolbar
        slots={{
          toolbar: CustomToolbar,
        }}
        slotProps={{
          toolbar: {
            searchQuery: searchInput,
            onSearchChange: handleSearchChange,
            selectedCount: (rowSelectionModel as string[]).length,
            onDelete: handleDelete,
            onRefresh: handleRefresh,
            onAdd: handleAdd,
            isDeleting: deleteMutation.isPending,
          } as ToolbarProps,
        }}
        // Styling
        getRowId={(row) => row.id}
        autoHeight
        disableRowSelectionOnClick
        sx={{
          border: 'none',
          '& .MuiDataGrid-columnHeaders': {
            backgroundColor: 'action.hover',
          },
          '& .MuiDataGrid-cell:focus': {
            outline: 'none',
          },
          '& .MuiDataGrid-row:hover': {
            cursor: 'pointer',
          },
        }}
      />
    </Card>
  );
};
```

### Column Generation Rules:

When generating column definitions:

1. **`id` field** — skip (used as row ID, not displayed as column).
2. **`name` / `title` fields** — `flex: 1, minWidth: 200`.
3. **`description` fields** — `flex: 1.5, minWidth: 250`.
4. **`status` fields** — render with colored chip/badge, `width: 140`.
5. **Date fields** (`createdAt`, `updatedAt`, or any `*At`/`*Date` field) — `type: 'dateTime'`, `width: 180`, with `valueGetter` for date parsing.
6. **Number fields** — `type: 'number'`, `width: 120`.
7. **Boolean fields** — `type: 'boolean'`, `width: 120`.
8. **All other string fields** — `flex: 1, minWidth: 150`.

### Toolbar Rules:

- Always include search, column visibility, filter, density, and export buttons.
- Show bulk action buttons only when rows are selected.
- Include a refresh button.
- Include an "Add" button.
- For each `--actions` entry, add an action button with appropriate icon and color.

## Step 3: Verify Imports Exist

After generating the component, verify:

1. The DTO type (`<SingularPascal>GridDTO`) exists in `src/types/<kebabName>.ts`.
2. The grid hook (`use<PascalName>Grid`) exists in `src/lib/hooks/use-<kebabName>-grid.ts`.
3. The mutations hook (`useDelete<PascalName>`) exists in `src/lib/hooks/use-<kebabName>-mutations.ts`.
4. MUI X DataGrid Premium is installed (`@mui/x-data-grid-premium` in `package.json`).

If any dependency is missing, warn the user and suggest which skill to run first.

## Step 4: Output Summary

```
## DataGrid Scaffolded: <PascalName>

✅ Created:

| File | Path |
|------|------|
| DataGrid Component | `src/sections/dashboard/<kebabName>/<kebabName>-data-grid.tsx` |

### Features
- ✅ Server-side pagination, sorting, and filtering
- ✅ Full-text search
- ✅ Checkbox row selection
- ✅ Bulk delete (with progress tracking)
<for each --action>
- ✅ Bulk <action>
</for each>
- ✅ Custom toolbar with column visibility, density, export
- ✅ Refresh button
- ✅ Add button (wired to TODO handler)
- ✅ Loading states

### Columns Generated
| Field | Type | Width |
|-------|------|-------|
<for each column>
| <fieldName> | <type> | <width or flex> |
</for each>

### Usage
```typescript
import { <PascalName>DataGrid } from '@/sections/dashboard/<kebabName>/<kebabName>-data-grid';

// In your page component:
<<PascalName>DataGrid />
```

### Next Steps
1. Replace the existing list component in your page with `<<PascalName>DataGrid />`.
2. Implement the `handleAdd` callback (open dialog or navigate).
3. Add row click navigation to a detail page if needed.
4. Customize column `renderCell` for any special display logic.
5. Add toast notifications in mutation `onSuccess` callbacks.
```

## Important Rules

- **Never overwrite existing files** without user confirmation.
- **Follow existing codebase conventions exactly** — single quotes in JSX, `FC` typed components, `sx` prop styling.
- **Use path aliases** (`@/`) for all imports.
- **All generated code must be valid TypeScript** — properly typed columns, no `any` types.
- **Server-side pagination/sorting/filtering** — never use client-side mode for these.
- **Do not modify any existing files** — only create the DataGrid component file.
- **Column definitions must be `const` outside the component** for render performance.
- **Use `useCallback`** for all event handlers.
- **Use `useMemo`** only where genuinely needed (not for static values).
- **Match MUI X DataGrid Premium API** — use `slots`/`slotProps` (not deprecated `components`/`componentsProps`).
