'use client';

import React from 'react';
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  alpha,
  useTheme,
} from '@mui/material';
import type { TableColumn } from '../../types/orchestrator';
import { cardWrapperSx, tableHeaderCellSx } from '../shared/shared-styles';
import { fluid } from '@/lib/utils/fluid';

/** Props for the flat data table card rendered from SSE `table` events or legacy API responses. */
interface DataTableCardProps {
  title: string;
  columns: TableColumn[];
  rows: Record<string, string | number | boolean | null | undefined>[];
  /** If set and greater than rows.length, shows a "Show all (N)" button when onShowAll is provided. */
  totalCount?: number | null;
  onShowAll?: () => void;
}

const formatCellValue = (value: unknown): string => {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return String(value);
};

const DataTableCard: React.FC<DataTableCardProps> = ({
  title,
  columns,
  rows,
  totalCount,
  onShowAll,
}) => {
  const theme = useTheme();
  const hasMore = totalCount != null && totalCount > rows.length && !!onShowAll;

  return (
    <Box sx={cardWrapperSx(theme)}>
      {title && (
        <Box
          sx={{
            px: 2,
            py: 1.25,
            borderBottom: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Typography
            variant="body2"
            sx={{ fontWeight: 600, fontSize: 16, color: theme.palette.text.primary }}
          >
            {title}
          </Typography>
        </Box>
      )}

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <TableCell
                  key={col.key}
                  sx={tableHeaderCellSx(theme)}
                >
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, i) => (
              <TableRow
                key={i}
                sx={{
                  '&:last-child td': { borderBottom: 0 },
                  '&:hover': {
                    background: alpha(theme.palette.action.hover, 0.04),
                  },
                }}
              >
                {columns.map((col) => (
                  <TableCell
                    key={col.key}
                    sx={{
                      fontSize: fluid.font(13, 14),
                      color: theme.palette.text.primary,
                      py: 0.9,
                      borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                    }}
                  >
                    {formatCellValue(row[col.key])}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {hasMore && (
        <Box
          sx={{
            px: 2,
            py: 1.25,
            borderTop: `1px solid ${theme.palette.divider}`,
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <Button
            size="small"
            onClick={onShowAll}
            sx={{
              textTransform: 'none',
              fontSize: fluid.font(13, 14),
              fontWeight: 600,
              color: theme.palette.primary.main,
              '&:hover': {
                background: alpha(theme.palette.primary.main, 0.06),
              },
            }}
          >
            Show all {totalCount} items
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default React.memo(DataTableCard);
