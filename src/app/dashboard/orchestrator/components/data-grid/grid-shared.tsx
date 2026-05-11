'use client';

import React from 'react';
import { alpha, useTheme } from '@mui/material';
import {
  GridToolbarContainer,
  GridToolbarQuickFilter,
} from '@mui/x-data-grid-premium';

// ---------------------------------------------------------------------------
// Lightweight search toolbar shared by MarkdownDataGrid and TreeDataGrid
// ---------------------------------------------------------------------------

export function SearchToolbar({ title }: { title?: string }) {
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

export const CHAR_PX = 8;
export const HEADER_CHAR_PX = 7.5;
export const CELL_PADDING = 40;
export const MIN_COL_WIDTH = 100;

export function estimateColumnWidth(header: string, values: string[]): number {
  const headerW = header.length * HEADER_CHAR_PX + CELL_PADDING;
  const maxValueW = values.reduce(
    (max, v) => Math.max(max, v.length * CHAR_PX + CELL_PADDING),
    0,
  );
  return Math.max(Math.ceil(Math.max(headerW, maxValueW)), MIN_COL_WIDTH);
}
