'use client';

import React, { useMemo } from 'react';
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

function SearchToolbar() {
  const theme = useTheme();
  return (
    <GridToolbarContainer
      sx={{
        px: 1.5,
        py: 1,
        borderBottom: `1px solid ${alpha(theme.palette.divider, 0.4)}`,
      }}
    >
      <GridToolbarQuickFilter
        debounceMs={200}
        variant="outlined"
        size="small"
        placeholder="Search…"
        sx={{
          width: '100%',
          '& .MuiInputBase-root': {
            fontSize: 13,
            borderRadius: 1.5,
          },
        }}
      />
    </GridToolbarContainer>
  );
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
  onSendQuery?: (query: string) => void;
}

const MarkdownDataGrid: React.FC<MarkdownDataGridProps> = ({
  title,
  columns: propColumns,
  rows: propRows,
  children,
  onSendQuery: onSendQueryProp,
}) => {
  const theme = useTheme();
  const chatAction = useChatAction();
  const onSendQuery = onSendQueryProp ?? chatAction?.sendQuery;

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

  const gridColumns = useMemo<GridColDef[]>(
    () =>
      headers.map((header, idx) => {
        const maxLen = Math.max(
          header.length,
          ...dataRows.map((r) => (r[idx] || '—').length),
        );
        const col: GridColDef = {
          field: `col_${idx}`,
          headerName: header,
          flex: Math.max(maxLen, 1),
          minWidth: 80,
          sortable: false,
        };
        if (idx === 0 && onSendQuery) {
          col.renderCell = (params) => (
            <Box
              component="span"
              onClick={(e: React.MouseEvent) => {
                e.stopPropagation();
                onSendQuery(String(params.value));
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
    [headers, dataRows, onSendQuery, theme.palette.text.primary],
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

  if (headers.length === 0 || gridRows.length === 0) return null;

  return (
    <Box sx={{ width: '100%', mt: 1, mb: 1 }}>
      {title && (
        <Typography
          variant="body2"
          sx={{
            fontWeight: 600,
            fontSize: 16,
            color: theme.palette.text.primary,
            mb: 1,
          }}
        >
          {title}
        </Typography>
      )}
      <Box sx={{ height: 400 }}>
        <DataGridPremium
          rows={gridRows}
          columns={gridColumns}
          hideFooter
          slots={{ toolbar: SearchToolbar }}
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
              fontSize: 13,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
              color: theme.palette.text.secondary,
            },
            '& .MuiDataGrid-cell': {
              fontSize: 14,
              borderBottom: `1px solid ${alpha(theme.palette.divider, 0.4)}`,
            },
            '& .MuiDataGrid-row': {
              cursor: onSendQuery ? 'pointer' : 'default',
              '&:hover': {
                background: alpha(theme.palette.primary.main, 0.04),
              },
            },
          }}
          onRowClick={
            onSendQuery
              ? (params) => {
                  const name = String(params.row.col_0 ?? '');
                  if (name && name !== '—') onSendQuery(name);
                }
              : undefined
          }
        />
      </Box>
    </Box>
  );
};

export default React.memo(MarkdownDataGrid);
