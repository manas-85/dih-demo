'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { Box, Typography, alpha, useTheme } from '@mui/material';
import {
  DataGridPremium,
  GridToolbarContainer,
  GridToolbarQuickFilter,
  type GridColDef,
} from '@mui/x-data-grid-premium';
import { useChatAction } from './chat-action-context';

// ---------------------------------------------------------------------------
// React-element extraction (used when rendered as a markdown table override)
// ---------------------------------------------------------------------------

function extractText(node: React.ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string') return node;
  if (typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (React.isValidElement(node)) {
    return extractText((node.props as { children?: React.ReactNode }).children);
  }
  return '';
}

function extractTableData(children: React.ReactNode): {
  headers: string[];
  rows: string[][];
} {
  const headers: string[] = [];
  const rows: string[][] = [];

  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    const tag = child.type;

    if (tag === 'thead') {
      React.Children.forEach(
        (child.props as { children?: React.ReactNode }).children,
        (tr) => {
          if (!React.isValidElement(tr)) return;
          React.Children.forEach(
            (tr.props as { children?: React.ReactNode }).children,
            (th) => {
              if (!React.isValidElement(th)) return;
              headers.push(
                extractText(
                  (th.props as { children?: React.ReactNode }).children,
                ).trim(),
              );
            },
          );
        },
      );
    }

    if (tag === 'tbody') {
      React.Children.forEach(
        (child.props as { children?: React.ReactNode }).children,
        (tr) => {
          if (!React.isValidElement(tr)) return;
          const row: string[] = [];
          React.Children.forEach(
            (tr.props as { children?: React.ReactNode }).children,
            (td) => {
              if (!React.isValidElement(td)) return;
              row.push(
                extractText(
                  (td.props as { children?: React.ReactNode }).children,
                ).trim(),
              );
            },
          );
          rows.push(row);
        },
      );
    }
  });

  return { headers, rows };
}

// ---------------------------------------------------------------------------
// Lightweight search toolbar for in-chat DataGrid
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
// Content-aware column width estimation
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
// Component — dual-mode: accepts React children OR structured props
// ---------------------------------------------------------------------------

interface TableColumn {
  key: string;
  label: string;
}

export interface MarkdownDataGridProps {
  title?: string;
  columns?: TableColumn[];
  rows?: Record<string, unknown>[];
  totalCount?: number | null;
  children?: React.ReactNode;
  animate?: boolean;
}

const MarkdownDataGrid: React.FC<MarkdownDataGridProps> = ({
  title,
  columns: propColumns,
  rows: propRows,
  children,
  animate,
}) => {
  const theme = useTheme();
  const chatAction = useChatAction();
  const onSetInputValue = chatAction?.setInputValue;

  const hasStructuredData = !!propColumns && propColumns.length > 0;

  const { headers, dataRows } = useMemo(() => {
    if (hasStructuredData) {
      const h = propColumns!.map((c) => c.label);
      const keys = propColumns!.map((c) => c.key);
      const r = (propRows ?? []).map((row) =>
        keys.map((k) => String(row[k] ?? '—')),
      );
      return { headers: h, dataRows: r };
    }
    const extracted = extractTableData(children);
    return { headers: extracted.headers, dataRows: extracted.rows };
  }, [hasStructuredData, propColumns, propRows, children]);

  const colWidths = useMemo(
    () =>
      headers.map((header, idx) => {
        const values = dataRows.map((row) => row[idx] || '');
        return estimateColumnWidth(header, values);
      }),
    [headers, dataRows],
  );

  const gridColumns = useMemo<GridColDef[]>(
    () =>
      headers.map((header, idx) => {
        const w = colWidths[idx];
        const col: GridColDef = {
          field: `col_${idx}`,
          headerName: header,
          minWidth: w,
          flex: 1,
          sortable: true,
        };
        if (onSetInputValue) {
          col.renderCell = (params) => (
            <Box
              component="span"
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation();
                onSetInputValue(String(params.value));
              }}
              sx={{
                color: theme.palette.text.primary,
                cursor: 'pointer',
                '&:hover': {
                  textDecoration: 'underline',
                },
              }}
            >
              {String(params.value)}
            </Box>
          );
        }
        return col;
      }),
    [headers, colWidths, onSetInputValue, theme.palette.text.primary],
  );

  const gridRows = useMemo(
    () =>
      dataRows.map((row, idx) => {
        const obj: Record<string, unknown> = { id: idx };
        headers.forEach((_, colIdx) => {
          obj[`col_${colIdx}`] = row[colIdx] || '—';
        });
        return obj;
      }),
    [dataRows, headers],
  );

  // Progressive row reveal — rows appear one by one during streaming
  const [visibleRowCount, setVisibleRowCount] = useState(() =>
    animate ? 0 : gridRows.length,
  );

  useEffect(() => {
    if (!animate) {
      setVisibleRowCount(gridRows.length);
      return;
    }
    const total = gridRows.length;
    if (total === 0) return;
    const ms = Math.max(30, Math.floor(800 / total));
    const timer = setInterval(() => {
      setVisibleRowCount((prev) => {
        if (prev + 1 >= total) {
          clearInterval(timer);
          return total;
        }
        return prev + 1;
      });
    }, ms);
    return () => clearInterval(timer);
  }, [animate, gridRows.length]);

  const displayedRows = gridRows.slice(0, visibleRowCount);

  const ROW_HEIGHT = 52;
  const TOOLBAR_HEIGHT = 56;
  const HEADER_HEIGHT = 56;
  const MAX_GRID_HEIGHT = 500;

  const gridHeight = Math.min(
    TOOLBAR_HEIGHT + HEADER_HEIGHT + displayedRows.length * ROW_HEIGHT + 16,
    MAX_GRID_HEIGHT,
  );

  if (headers.length === 0 || gridRows.length === 0) return null;

  return (
    <Box sx={{ width: '100%', mt: 1, mb: 1 }}>
      {title && (
        <Typography variant="subtitle1" sx={{ fontWeight: 600, fontSize: 16, mb: 1 }}>
          {title}
        </Typography>
      )}
      <Box sx={{ height: gridHeight, transition: animate ? 'height 0.15s ease-out' : undefined }}>
        <DataGridPremium
          rows={displayedRows}
          columns={gridColumns}
          hideFooter
          slots={{ toolbar: SearchToolbar }}
          slotProps={{ toolbar: { title } }}
          disableColumnMenu
          disableColumnFilter
          disableColumnSelector
          disableRowSelectionOnClick
          density="standard"
          sx={{
            border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
            borderRadius: 2,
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
                  const name = String(params.row.col_0 ?? '');
                  if (name && name !== '—') onSetInputValue(name);
                }
              : undefined
          }
        />
      </Box>
    </Box>
  );
};

export default React.memo(MarkdownDataGrid);
