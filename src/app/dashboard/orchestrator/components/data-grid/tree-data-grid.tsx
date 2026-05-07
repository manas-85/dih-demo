'use client';

import React, { useMemo, useCallback, useRef } from 'react';
import { Box, alpha, useTheme } from '@mui/material';
import {
  DataGridPremium,
  GridToolbarContainer,
  GridToolbarQuickFilter,
  useGridApiContext,
  useGridSelector,
  gridFilteredDescendantCountLookupSelector,
  type GridColDef,
  type GridGroupingColDefOverride,
  type GridRenderCellParams,
} from '@mui/x-data-grid-premium';
import { useGridRootProps } from '@mui/x-data-grid-pro/hooks/utils/useGridRootProps';
import { useChatAction } from './chat-action-context';

/**
 * Module: TreeDataGrid
 *
 * Hierarchical data grid for the orchestrator chat, built on MUI X DataGrid
 * Premium `treeData` mode. Renders grouped/nested rows with collapsible sections,
 * mode-aware theming (orchestrate vs copilot), and ref-stabilised data to
 * preserve expand/collapse state during chat scroll.
 *
 * Consumed by `SmartDataTable` (auto-detected grouping) and `DynamicComponentRenderer`
 * (explicit `NestedDataTableCard` / `TreeDataGrid` backend component names).
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface TreeTableColumn {
  /** Column field key matching a property on each row object. */
  key: string;
  /** Human-readable header label rendered in the grid. */
  label: string;
}

/** Props accepted by the TreeDataGrid component. */
export interface TreeDataGridProps {
  /** Optional title shown in the search toolbar placeholder. */
  title?: string;
  /** Column definitions — `key` maps to row fields, `label` is the header text. */
  columns: TreeTableColumn[];
  /** Row data — each row must include `id` and `hierarchy` (path segments). */
  rows: TreeRow[];
  /** MUI X expansion depth on first render. `-1` = expand all, `0` = collapse all. */
  defaultExpandedDepth?: number;
}

/** A single row in the tree grid. `hierarchy` defines its position in the tree. */
interface TreeRow {
  /** Unique row identifier. */
  id: string | number;
  /** Ordered path segments defining the row's position, e.g. `["Category", "Item"]`. */
  hierarchy: string[];
  /** Arbitrary data columns — keys must match `TreeTableColumn.key`. */
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// Search toolbar — matches the MarkdownDataGrid style
// ---------------------------------------------------------------------------

function SearchToolbar({ title }: { title?: string }) {
  const theme = useTheme();
  return (
    <GridToolbarContainer
      sx={{
        p: 1.5,
        flexDirection: 'column',
        alignItems: 'stretch',
        gap: 1,
        borderBottom: `1px solid ${alpha(theme.palette.divider, 0.4)}`,
      }}
    >
      <GridToolbarQuickFilter
        debounceMs={200}
        variant="outlined"
        size="small"
        placeholder={title ? `Search ${title}` : 'Search…'}
        sx={{
          width: '100%',
          '& .MuiInputBase-root': {
            fontSize: 14,
            borderRadius: 1.5,
          },
        }}
      />
    </GridToolbarContainer>
  );
}

// ---------------------------------------------------------------------------
// Column-width estimation (shared logic with markdown-data-grid)
// ---------------------------------------------------------------------------

const CHAR_PX = 8;
const HEADER_CHAR_PX = 7.5;
const CELL_PADDING = 40;
const MIN_COL_WIDTH = 100;

function estimateColumnWidth(header: string, values: string[]): number {
  const headerW = header.length * HEADER_CHAR_PX + CELL_PADDING;
  const maxValueW = values.reduce(
    (max, v) => Math.max(max, v.length * CHAR_PX + CELL_PADDING),
    0,
  );
  return Math.max(Math.ceil(Math.max(headerW, maxValueW)), MIN_COL_WIDTH);
}

// ---------------------------------------------------------------------------
// Hierarchy uniqueness — MUI X requires every row's full path to be distinct.
// LLM-generated rows occasionally collide (same group+leaf for two rows), so
// we disambiguate by appending the row id (and a counter on top of that for
// the unlikely id-collision case) to the leaf segment. Built once per `rows`
// reference so getTreeDataPath stays a pure lookup.
// ---------------------------------------------------------------------------

function buildUniqueHierarchies(
  rows: TreeRow[],
): Map<string | number, string[]> {
  const seen = new Set<string>();
  const map = new Map<string | number, string[]>();

  for (const row of rows) {
    const original = row.hierarchy ?? [];
    let path = original;
    let key = path.join('\0');

    if (seen.has(key) && path.length > 0) {
      const last = path[path.length - 1];
      const head = path.slice(0, -1);
      path = [...head, `${last} (#${row.id})`];
      key = path.join('\0');
      let counter = 2;
      while (seen.has(key)) {
        path = [...head, `${last} (#${row.id}-${counter})`];
        key = path.join('\0');
        counter++;
      }
    }

    seen.add(key);
    map.set(row.id, path);
  }
  return map;
}

// ---------------------------------------------------------------------------
// Pre-compute which rows are parents (have children in the tree)
// ---------------------------------------------------------------------------

function buildParentPathSet(
  rows: TreeRow[],
  hierarchyMap: Map<string | number, string[]>,
): Set<string> {
  const parents = new Set<string>();
  for (const row of rows) {
    const path = hierarchyMap.get(row.id) ?? row.hierarchy ?? [];
    for (let i = 1; i < path.length; i++) {
      parents.add(path.slice(0, i).join('\0'));
    }
  }
  return parents;
}

// ---------------------------------------------------------------------------
// Custom grouping cell — count hidden by default, visible on row hover
// ---------------------------------------------------------------------------

/**
 * Replaces the default MUI grouping cell to show: native expand/collapse caret,
 * uppercase group label, and a hover-only descendant count ("TITLE — count").
 * Uses `useGridRootProps` to access MUI's slot icons so the caret stays native.
 */
function GroupingCell(params: GridRenderCellParams) {
  const { id, field, rowNode } = params;
  const apiRef = useGridApiContext();
  const rootProps = useGridRootProps();

  if (rowNode.type !== 'group') return null;

  // Cast required — MUI's public GridRowNode union doesn't expose `childrenExpanded`
  // or `groupingKey` directly; only the internal GridGroupNode has them.
  const node = rowNode as any;
  const lookup = useGridSelector(apiRef, gridFilteredDescendantCountLookupSelector);
  const count = lookup[id] ?? 0;

  const Icon = node.childrenExpanded
    ? rootProps.slots.treeDataCollapseIcon
    : rootProps.slots.treeDataExpandIcon;

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    apiRef.current.setRowChildrenExpansion(id, !node.childrenExpanded);
    apiRef.current.setCellFocus(id, field);
  };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', ml: node.depth * 2 }}>
      {count > 0 && (
        <Box
          component="span"
          sx={{ display: 'inline-flex', mr: 0.5 }}
        >
          <rootProps.slots.baseIconButton
            size="small"
            onClick={handleToggle}
            tabIndex={-1}
            aria-label={
              node.childrenExpanded
                ? apiRef.current.getLocaleText('treeDataCollapse')
                : apiRef.current.getLocaleText('treeDataExpand')
            }
          >
            <Icon fontSize="inherit" />
          </rootProps.slots.baseIconButton>
        </Box>
      )}
      <Box component="span" sx={{ textTransform: 'uppercase', fontWeight: 700 }}>
        {node.groupingKey}
      </Box>
      {count > 0 && (
        <Box
          component="span"
          className="group-count"
          sx={{ ml: 0.75, fontWeight: 600 }}
        >
          — {count}
        </Box>
      )}
    </Box>
  );
}

// ---------------------------------------------------------------------------
// Ref-stabilise an array: return the previous reference when the content
// hasn't actually changed. Prevents the DataGrid from treating identical
// data as "new" and resetting internal state (e.g. group expansion).
// ---------------------------------------------------------------------------

/**
 * Returns the previous array reference when row IDs haven't changed.
 * Prevents DataGrid from treating identical data as "new" and resetting
 * internal state (expand/collapse) on every parent re-render.
 */
function useStableRows(rows: TreeRow[]): TreeRow[] {
  const ref = useRef(rows);
  const prev = ref.current;
  if (
    prev === rows ||
    (prev.length === rows.length && prev.every((r, i) => r.id === rows[i].id))
  ) {
    return prev;
  }
  ref.current = rows;
  return rows;
}

/** Same stabilisation as `useStableRows`, keyed on column `key` fields. */
function useStableColumns(columns: TreeTableColumn[]): TreeTableColumn[] {
  const ref = useRef(columns);
  const prev = ref.current;
  if (
    prev === columns ||
    (prev.length === columns.length && prev.every((c, i) => c.key === columns[i].key))
  ) {
    return prev;
  }
  ref.current = columns;
  return columns;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

const MAX_GRID_HEIGHT = 500;

/**
 * Hierarchical data grid rendered inside orchestrator chat bubbles.
 *
 * Uses MUI X DataGrid Premium `treeData` mode with a custom grouping cell
 * (uppercase labels, hover-only counts, native expand/collapse icons).
 * Group row colour adapts to execution mode — `primary.main` for orchestrate,
 * `info.dark`/`info.main` for copilot depending on light/dark theme.
 *
 * @param props.columns - Column definitions mapping to row data fields.
 * @param props.rows - Hierarchical row data; each row needs `id` and `hierarchy`.
 * @param props.defaultExpandedDepth - `-1` expands all, `0` collapses all.
 */
const TreeDataGrid: React.FC<TreeDataGridProps> = ({
  title,
  columns: rawColumns,
  rows: rawRows,
  defaultExpandedDepth = -1,
}) => {
  const theme = useTheme();
  const chatAction = useChatAction();
  const onSetInputValue = chatAction?.setInputValue;
  const isOrchestrate = chatAction?.executionMode !== 'copilot';
  const isDark = theme.palette.mode === 'dark';

  // Mode-aware group label colour: orchestrate = brand pink, copilot = info blue.
  // Copilot uses info.dark on light themes for contrast, info.main on dark themes.
  const groupRowColor = isOrchestrate
    ? theme.palette.primary.main
    : isDark
      ? theme.palette.info.main
      : theme.palette.info.dark;

  const rows = useStableRows(rawRows);
  const columns = useStableColumns(rawColumns);

  const uniqueHierarchies = useMemo(() => buildUniqueHierarchies(rows), [rows]);

  const getTreeDataPath = useCallback(
    (row: TreeRow) => uniqueHierarchies.get(row.id) ?? row.hierarchy ?? [],
    [uniqueHierarchies],
  );

  const parentPaths = useMemo(
    () => buildParentPathSet(rows, uniqueHierarchies),
    [rows, uniqueHierarchies],
  );

  const gridColumns = useMemo<GridColDef[]>(
    () =>
      columns.map((col) => {
        const values = rows.map((r) => String(r[col.key] ?? ''));
        const w = estimateColumnWidth(col.label, values);
        const gridCol: GridColDef = {
          field: col.key,
          headerName: col.label,
          minWidth: w,
          flex: 1,
          sortable: true,
        };
        if (onSetInputValue) {
          gridCol.renderCell = (params: GridRenderCellParams) => {
            const val = String(params.value ?? '');
            if (!val || val === '—') return val;
            return (
              <Box
                component="span"
                onClick={(e: React.MouseEvent) => {
                  e.stopPropagation();
                  onSetInputValue(val);
                }}
                sx={{
                  color: theme.palette.text.primary,
                  cursor: 'pointer',
                  '&:hover': { textDecoration: 'underline' },
                }}
              >
                {val}
              </Box>
            );
          };
        }
        return gridCol;
      }),
    [columns, rows, onSetInputValue, theme.palette.text.primary],
  );

  const groupingColDef = useMemo<GridGroupingColDefOverride>(
    () => ({
      headerName: title ?? 'Section',
      minWidth: 180,
      flex: 1,
      renderCell: (params: GridRenderCellParams) => <GroupingCell {...params} />,
    }),
    [title],
  );

  if (columns.length === 0 || rows.length === 0) return null;

  return (
    <Box sx={{ width: '100%', mt: 1, mb: 1 }}>
      <Box sx={{ height: MAX_GRID_HEIGHT }}>
        <DataGridPremium
          treeData
          rows={rows}
          columns={gridColumns}
          getTreeDataPath={getTreeDataPath as any}
          groupingColDef={groupingColDef}
          defaultGroupingExpansionDepth={defaultExpandedDepth}
          hideFooter
          slots={{ toolbar: SearchToolbar }}
          slotProps={{ toolbar: { title } }}
          disableColumnMenu
          disableColumnFilter
          disableColumnSelector
          disableRowSelectionOnClick
          density="standard"
          getRowClassName={(params) => {
            const row = params.row as TreeRow;
            if (!row.hierarchy) return 'tree-group-row';
            return parentPaths.has(row.hierarchy.join('\0')) ? 'tree-group-row' : '';
          }}
          sx={{
            border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
            borderRadius: 2,
            '& .MuiDataGrid-virtualScroller': {
              '&::-webkit-scrollbar': { width: 6 },
              '&::-webkit-scrollbar-thumb': {
                borderRadius: 3,
                background: alpha(theme.palette.text.primary, 0.12),
              },
              '&::-webkit-scrollbar-track': { background: 'transparent' },
            },
            '& .MuiDataGrid-columnHeaders': {
              background: alpha(theme.palette.action.hover, 0.5),
              borderBottom: `1px solid ${theme.palette.divider}`,
            },
            '& .MuiDataGrid-columnHeaderTitle': {
              fontSize: 16,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
              color: theme.palette.text.secondary,
            },
            '& .MuiDataGrid-cell': {
              fontSize: 16,
              borderBottom: `1px solid ${alpha(theme.palette.divider, 0.4)}`,
            },
            '& .tree-group-row': {
              background: theme.palette.background.paper,
              '& .MuiDataGrid-cell': {
                fontWeight: 700,
                color: groupRowColor,
                textTransform: 'uppercase',
              },
              '& .group-count': {
                opacity: 0,
                transition: 'opacity 0.2s',
              },
            },
            '& .tree-group-row:hover .group-count': {
              opacity: 1,
            },
            '& .MuiDataGrid-row': {
              cursor: onSetInputValue ? 'pointer' : 'default',
              '&:hover': {
                background: alpha(theme.palette.text.secondary, 0.1),
              },
            },
          }}
          onRowClick={
            onSetInputValue
              ? (params) => {
                  const row = params.row as TreeRow;
                  const name = row.hierarchy?.[row.hierarchy.length - 1];
                  if (name) onSetInputValue(name);
                }
              : undefined
          }
        />
      </Box>
    </Box>
  );
};

export default React.memo(TreeDataGrid, (prev, next) => {
  if (prev.title !== next.title) return false;
  if (prev.defaultExpandedDepth !== next.defaultExpandedDepth) return false;
  if (prev.columns.length !== next.columns.length) return false;
  if (prev.rows.length !== next.rows.length) return false;
  for (let i = 0; i < prev.rows.length; i++) {
    if (prev.rows[i].id !== next.rows[i].id) return false;
  }
  for (let i = 0; i < prev.columns.length; i++) {
    if (prev.columns[i].key !== next.columns[i].key) return false;
  }
  return true;
});
