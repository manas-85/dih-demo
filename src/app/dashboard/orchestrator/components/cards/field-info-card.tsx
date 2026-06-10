'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Stack,
  CircularProgress,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

import type { FieldInfoModule } from '../../types/orchestrator';
import type { FieldInfoRow } from '../../domains/types';
import { useDomainConfig } from '../../domains/context';
import { cardWrapperSx, tableHeaderCellSx } from '../shared/shared-styles';
import { MODULE_FALLBACK_COLOR } from '../../constants';
import { fluid } from '@/lib/utils/fluid';

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/** Props for the field metadata card showing data types, requirements, and options for a domain module. */
interface FieldInfoCardProps {
  /** Module identifier used to look up the adapter in domain config. */
  module: FieldInfoModule;
  /** MUI theme instance for palette access. */
  theme: Theme;
}

const FieldInfoCard: React.FC<FieldInfoCardProps> = ({ module, theme }) => {
  const { modules: domainModules } = useDomainConfig();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<FieldInfoRow[]>([]);
  const [typeName, setTypeName] = useState('');

  const moduleConfig = domainModules.find((m) => m.meta.key === module);
  const meta = moduleConfig?.meta ?? { label: module, color: MODULE_FALLBACK_COLOR, icon: null as never };

  useEffect(() => {
    if (!moduleConfig) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const result = await moduleConfig!.adapter.fetchFieldInfoRows();

        if (!cancelled) {
          setFields(result.rows);
          setTypeName(result.typeName);
        }
      } catch (err: unknown) {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Failed to load fields');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [module, moduleConfig]);

  return (
    <Box sx={cardWrapperSx(theme)}>
      {/* Header */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 2, py: 1.25, borderBottom: `1px solid ${theme.palette.divider}` }}
      >
        <Stack direction="row" alignItems="center" gap={1}>
          {moduleConfig && (
            <FontAwesomeIcon
              icon={meta.icon as IconProp}
              style={{ fontSize: fluid.font(13, 14), color: meta.color }}
            />
          )}
          <Typography sx={{ fontSize: 16, fontWeight: 600, color: 'text.primary' }}>
            {typeName || `${meta.label} Fields`}
          </Typography>
        </Stack>
        <Chip
          size="small"
          label={meta.label}
          sx={{
            height: 24,
            fontSize: 12,
            fontWeight: 700,
            background: alpha(meta.color, 0.12),
            color: meta.color,
            borderRadius: 1,
          }}
        />
      </Stack>

      {/* Loading */}
      {loading && (
        <Stack alignItems="center" gap={1.5} py={4}>
          <CircularProgress size={24} />
          <Typography sx={{ fontSize: fluid.font(13, 14), color: 'text.secondary' }}>
            Loading {meta.label.toLowerCase()} fields...
          </Typography>
        </Stack>
      )}

      {/* Error */}
      {error && (
        <Box sx={{ px: 2, py: 3, textAlign: 'center' }}>
          <Typography sx={{ fontSize: fluid.font(13, 14), color: 'error.main' }}>{error}</Typography>
        </Box>
      )}

      {/* Fields table */}
      {!loading && !error && fields.length > 0 && (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={tableHeaderCellSx(theme)}>
                  Field
                </TableCell>
                <TableCell sx={tableHeaderCellSx(theme)}>
                  Type
                </TableCell>
                <TableCell sx={tableHeaderCellSx(theme)}>
                  Required
                </TableCell>
                <TableCell sx={tableHeaderCellSx(theme)}>
                  Options
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {fields.map((f, i) => (
                <TableRow
                  key={i}
                  sx={{
                    '&:last-child td': { borderBottom: 0 },
                    '&:hover': { background: alpha(theme.palette.action.hover, 0.04) },
                  }}
                >
                  <TableCell sx={{ fontSize: fluid.font(13, 14), color: 'text.primary', py: 0.9, borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}` }}>
                    {f.name}
                  </TableCell>
                  <TableCell sx={{ fontSize: fluid.font(13, 14), color: 'text.secondary', py: 0.9, borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}` }}>
                    {f.dataType}
                  </TableCell>
                  <TableCell sx={{ py: 0.9, borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}` }}>
                    <Chip
                      size="small"
                      label={f.required ? 'Yes' : 'No'}
                      sx={{
                        height: 22,
                        fontSize: 12,
                        fontWeight: 600,
                        background: f.required
                          ? alpha(theme.palette.error.main, 0.1)
                          : alpha(theme.palette.text.disabled, 0.08),
                        color: f.required
                          ? theme.palette.error.main
                          : theme.palette.text.disabled,
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ fontSize: fluid.font(13, 14), color: 'text.secondary', py: 0.9, borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`, maxWidth: { xs: 120, sm: 200 }, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {f.options}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Empty */}
      {!loading && !error && fields.length === 0 && (
        <Box sx={{ px: 2, py: 3, textAlign: 'center' }}>
          <Typography sx={{ fontSize: fluid.font(13, 14), color: 'text.disabled' }}>No fields configured</Typography>
        </Box>
      )}

      {/* Footer */}
      {!loading && !error && fields.length > 0 && (
        <Box sx={{ px: 2, py: 1, borderTop: `1px solid ${theme.palette.divider}` }}>
          <Typography sx={{ fontSize: fluid.font(13, 14), color: 'text.disabled' }}>
            {fields.length} fields — {fields.filter((f) => f.required).length} required
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default React.memo(FieldInfoCard);
