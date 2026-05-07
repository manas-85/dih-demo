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
import { faLocationDot, faTicket, faCube } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

import { assetTypesApi } from '@/app/api/assets/asset-types';
import { assetsCreationAPI } from '@/app/api/assets/creation-editing';
import { fetchTicketTypes, fetchTicketTypeConfiguration } from '@/app/api/tickets/createTicket';
import { locationsApi } from '@/app/api/locations';
import { LocationTypeAPI } from '@/app/api/locations/types';
import { DataTypeEnum } from '@/types/dataTypeEnum';
import type { FieldInfoModule } from '../types/orchestrator';
import type { Field as LocationField } from '@/types/location-types';

// ---------------------------------------------------------------------------
// Normalized field row for the table
// ---------------------------------------------------------------------------

interface FieldRow {
  name: string;
  dataType: string;
  required: boolean;
  options: string;
}

const DATA_TYPE_LABELS: Record<number, string> = {
  [DataTypeEnum.Text]: 'Text',
  [DataTypeEnum.Date]: 'Date',
  [DataTypeEnum.DateTime]: 'Date & Time',
  [DataTypeEnum.Dropdown]: 'Dropdown',
  [DataTypeEnum.Image]: 'Image',
  [DataTypeEnum.Document]: 'Document',
  [DataTypeEnum.Decimal]: 'Decimal',
  [DataTypeEnum.PhoneNumber]: 'Phone',
  [DataTypeEnum.WholeNumber]: 'Number',
  [DataTypeEnum.Media]: 'Media',
  [DataTypeEnum.Notes]: 'Notes',
  [DataTypeEnum.Longitude]: 'Longitude',
  [DataTypeEnum.Latitude]: 'Latitude',
  [DataTypeEnum.Email]: 'Email',
  [DataTypeEnum.BarCode]: 'Barcode',
};

const MODULE_META: Record<FieldInfoModule, { label: string; color: string; icon: any }> = {
  assets: { label: 'Assets', color: '#8b5cf6', icon: faCube },
  tickets: { label: 'Tickets', color: '#3b82f6', icon: faTicket },
  locations: { label: 'Locations', color: '#10b981', icon: faLocationDot },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface FieldInfoCardProps {
  module: FieldInfoModule;
  theme: Theme;
}

const FieldInfoCard: React.FC<FieldInfoCardProps> = ({ module, theme }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<FieldRow[]>([]);
  const [typeName, setTypeName] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        let rows: FieldRow[] = [];
        let name = '';

        switch (module) {
          case 'assets': {
            const types = await assetTypesApi.getAllAssetTypes();
            if (types.length === 0) throw new Error('No asset types found');
            const firstType = types[0];
            name = firstType.typeName;
            const config = await assetsCreationAPI.getAssetTypeFormConfiguration(firstType.id);
            rows = config.configuredFields
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((f) => ({
                name: f.displayName || f.fieldName,
                dataType: DATA_TYPE_LABELS[f.dataTypeId] || f.dataTypeName || 'Text',
                required: f.isRequired,
                options: f.initialOptions?.map((o: any) => o.displayText || o.label || o.value).join(', ') || '—',
              }));
            break;
          }
          case 'tickets': {
            const types = await fetchTicketTypes();
            if (types.length === 0) throw new Error('No ticket types found');
            const firstType = types[0];
            name = firstType.name;
            const config = await fetchTicketTypeConfiguration(firstType.id);
            rows = (config.configuredFields as any[])
              .sort((a: any, b: any) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
              .map((f: any) => ({
                name: f.displayName || f.fieldName,
                dataType: DATA_TYPE_LABELS[f.dataTypeId] || f.dataTypeName || 'Text',
                required: f.isRequired ?? false,
                options: (f.initialOptions || f.InitialOptions)?.map((o: any) => o.displayText || o.label || o.value).join(', ') || '—',
              }));
            break;
          }
          case 'locations': {
            const types = await locationsApi.getAllLocationTypes();
            if (types.length === 0) throw new Error('No location types found');
            const firstType = types[0];
            const category = firstType.categories?.[0];
            if (!category?.id) throw new Error('No category configuration found');
            name = `${firstType.name} — ${category.name || category.label || 'Default'}`;
            const config = await LocationTypeAPI.FetchCategoryConfigurationData(category.id, true);
            const allFields: LocationField[] = [
              ...(config.standaloneFields ?? []),
              ...(config.sections?.flatMap((s) => s.fields ?? []) ?? []),
            ];
            rows = allFields
              .filter((f) => f.isActive !== false)
              .sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
              .map((f) => ({
                name: f.displayName || f.fieldName || '',
                dataType: DATA_TYPE_LABELS[f.dataType?.id ? parseInt(f.dataType.id) : DataTypeEnum.Text] || f.dataTypeName || 'Text',
                required: f.isRequired ?? false,
                options: f.dropdownSelections?.map((o: any) => o.displayText || o.value).join(', ') || '—',
              }));
            break;
          }
        }

        if (!cancelled) {
          setFields(rows);
          setTypeName(name);
        }
      } catch (err: any) {
        if (!cancelled) setError(err?.message || 'Failed to load fields');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [module]);

  const meta = MODULE_META[module];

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
      {/* Header */}
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="space-between"
        sx={{ px: 2, py: 1.25, borderBottom: `1px solid ${theme.palette.divider}` }}
      >
        <Stack direction="row" alignItems="center" gap={1}>
          <FontAwesomeIcon
            icon={meta.icon as IconProp}
            style={{ fontSize: 14, color: meta.color }}
          />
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
          <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
            Loading {meta.label.toLowerCase()} fields...
          </Typography>
        </Stack>
      )}

      {/* Error */}
      {error && (
        <Box sx={{ px: 2, py: 3, textAlign: 'center' }}>
          <Typography sx={{ fontSize: 14, color: 'error.main' }}>{error}</Typography>
        </Box>
      )}

      {/* Fields table */}
      {!loading && !error && fields.length > 0 && (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, fontSize: 14, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.5, borderBottom: `2px solid ${theme.palette.divider}`, py: 1 }}>
                  Field
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: 14, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.5, borderBottom: `2px solid ${theme.palette.divider}`, py: 1 }}>
                  Type
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: 14, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.5, borderBottom: `2px solid ${theme.palette.divider}`, py: 1 }}>
                  Required
                </TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: 14, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.5, borderBottom: `2px solid ${theme.palette.divider}`, py: 1 }}>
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
                  <TableCell sx={{ fontSize: 14, color: 'text.primary', py: 0.9, borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}` }}>
                    {f.name}
                  </TableCell>
                  <TableCell sx={{ fontSize: 14, color: 'text.secondary', py: 0.9, borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}` }}>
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
                  <TableCell sx={{ fontSize: 14, color: 'text.secondary', py: 0.9, borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`, maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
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
          <Typography sx={{ fontSize: 14, color: 'text.disabled' }}>No fields configured</Typography>
        </Box>
      )}

      {/* Footer */}
      {!loading && !error && fields.length > 0 && (
        <Box sx={{ px: 2, py: 1, borderTop: `1px solid ${theme.palette.divider}` }}>
          <Typography sx={{ fontSize: 14, color: 'text.disabled' }}>
            {fields.length} fields — {fields.filter((f) => f.required).length} required
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default React.memo(FieldInfoCard);
