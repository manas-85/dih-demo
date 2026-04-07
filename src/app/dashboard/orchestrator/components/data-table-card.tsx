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
  type Theme,
} from '@mui/material';
import type { TableEventData } from '../types/orchestrator';

interface DataTableCardProps {
  tableData: TableEventData;
  theme: Theme;
  /** If provided, shows a "Show all (N)" button at the bottom. */
  totalCount?: number;
  onShowAll?: () => void;
}

const DataTableCard: React.FC<DataTableCardProps> = ({ tableData, theme, totalCount, onShowAll }) => {
  const { title, columns, rows } = tableData;
  const hasMore = totalCount != null && totalCount > rows.length && !!onShowAll;

  return (
    <Box
      sx={{
        mt: 1.5,
        borderRadius: 2.5,
        border: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
        overflow: 'hidden',
        background: theme.palette.background.paper,
      }}
    >
      {/* Title */}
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

      {/* Table */}
      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              {columns.map((col) => (
                <TableCell
                  key={col.key}
                  sx={{
                    fontWeight: 700,
                    fontSize: 12,
                    color: theme.palette.text.secondary,
                    textTransform: 'uppercase',
                    letterSpacing: 0.5,
                    borderBottom: `2px solid ${theme.palette.divider}`,
                    whiteSpace: 'nowrap',
                    py: 1,
                  }}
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
                      fontSize: 14,
                      color: theme.palette.text.primary,
                      py: 0.9,
                      borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                    }}
                  >
                    {row[col.key] ?? '—'}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Show all button */}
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
              fontSize: 14,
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
