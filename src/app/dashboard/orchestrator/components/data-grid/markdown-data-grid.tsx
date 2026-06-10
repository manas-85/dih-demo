'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { Box, Typography, alpha, useTheme, type SxProps, type Theme } from '@mui/material';
import {
  DataGridPremium,
  type GridColDef,
} from '@mui/x-data-grid-premium';
import { useChatAction } from '../chat/chat-action-context';
import { SearchToolbar, estimateColumnWidth } from './grid-shared';
import {
  GRID_ROW_HEIGHT,
  GRID_TOOLBAR_HEIGHT,
  GRID_HEADER_HEIGHT,
  GRID_MAX_HEIGHT,
  ROW_REVEAL_MIN_FRAME_MS,
  ROW_REVEAL_BUDGET_MS,
} from '../../constants';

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
// Clickable cell — extracted to module scope so renderCell references are
// stable across useMemo recomputations.
// ---------------------------------------------------------------------------

interface ClickableCellProps {
  value: string;
  textColor: string;
  onSetInputValue: (v: string) => void;
}

const clickableCellSx: SxProps<Theme> = {
  cursor: 'pointer',
  '&:hover': { textDecoration: 'underline' },
};

const ClickableCell = React.memo(function ClickableCell({
  value,
  textColor,
  onSetInputValue,
}: ClickableCellProps) {
  return (
    <Box
      component="span"
      onClick={(e: React.MouseEvent) => {
        e.stopPropagation();
        onSetInputValue(String(value));
      }}
      sx={{ ...clickableCellSx, color: textColor }}
    >
      {String(value)}
    </Box>
  );
});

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

  const textColor = theme.palette.text.primary;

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
          const setInput = onSetInputValue;
          const color = textColor;
          col.renderCell = (params) => (
            <ClickableCell
              value={String(params.value)}
              textColor={color}
              onSetInputValue={setInput}
            />
          );
        }
        return col;
      }),
    [headers, colWidths, onSetInputValue, textColor],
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
    const ms = Math.max(ROW_REVEAL_MIN_FRAME_MS, Math.floor(ROW_REVEAL_BUDGET_MS / total));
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

  const gridHeight = Math.min(
    GRID_TOOLBAR_HEIGHT + GRID_HEADER_HEIGHT + displayedRows.length * GRID_ROW_HEIGHT + 16,
    GRID_MAX_HEIGHT,
  );

  if (headers.length === 0 || gridRows.length === 0) return null;

  return (
    <Box sx={{ width: '100%', mt: 1, mb: 1 }}>
      {title && (
        <Typography variant="subtitle1" sx={{ fontWeight: 600, fontSize: 16, mb: 1 }}>
          {title}
        </Typography>
      )}
      <Box sx={{ height: gridHeight, maxHeight: 'min(500px, 60dvh)', transition: animate ? 'height 0.15s ease-out' : undefined }}>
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
