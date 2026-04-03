'use client';

import React from 'react';
import {
  Box,
  Typography,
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
}

const DataTableCard: React.FC<DataTableCardProps> = ({ tableData, theme }) => {
  const { title, columns, rows } = tableData;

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
            sx={{ fontWeight: 600, color: theme.palette.text.primary }}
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
                    fontSize: 11,
                    fontFamily: 'monospace',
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
                      fontSize: 13,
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
    </Box>
  );
};

export default React.memo(DataTableCard);
