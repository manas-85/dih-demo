'use client';

import { useMemo, useState } from 'react';
import { Box, Button, Card, CardContent, Checkbox, FormControl, ListItemText, MenuItem, Select, Stack, Typography, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { SelectChangeEvent } from '@mui/material/Select';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowDownToLine } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

import {
  DashboardGlobalSearch,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardElevatedCardSx,
  dashboardSidebarSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import { StyledDataGrid } from 'src/custom-components/reusable-functions/functions';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import type { WorkbenchDealDetail } from './workbench-deal-detail-data';
import { filterAuditEvents, getWorkbenchDealAudit, type AuditActorType, type AuditCategory } from './workbench-deal-audit-data';
import { createAuditColumns, getScrollableAuditGridSx } from './workbench-deal-audit-theme';

const captionSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  lineHeight: 1.4,
} as const;

const actionButtonSx = {
  borderRadius: '6px',
  boxShadow: 'none',
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.button,
  fontWeight: 600,
  lineHeight: 1.25,
  minHeight: 36,
  px: 1.75,
  py: 0.75,
  textTransform: 'none',
} as const;

const kpiGridSx = {
  display: 'grid',
  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4, minmax(0, 1fr))' },
  gap: 1.25,
  width: '100%',
  minWidth: 0,
} as const;

const ACTOR_FILTERS: { key: AuditActorType; label: string }[] = [
  { key: 'agent', label: 'Agent' },
  { key: 'human', label: 'Human' },
  { key: 'rule', label: 'Rule' },
  { key: 'system', label: 'System' },
];

const CATEGORY_FILTERS: { key: AuditCategory; label: string }[] = [
  { key: 'facts', label: 'Facts' },
  { key: 'discrepancies', label: 'Discrepancies' },
  { key: 'findings', label: 'Findings' },
  { key: 'memo', label: 'Memo' },
  { key: 'activity', label: 'Activity' },
];

function AuditFilterSelect<T extends string>({
  allLabel,
  value,
  options,
  onChange,
  minWidth = 140,
}: {
  allLabel: string;
  value: T[];
  options: { key: T; label: string }[];
  onChange: (value: T[]) => void;
  minWidth?: number;
}) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const filterFontSize = EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption;
  const controlBg = isDark ? alpha(theme.palette.common.white, 0.1) : alpha(theme.palette.common.white, 0.9);
  const controlBorder = isDark ? alpha(theme.palette.common.white, 0.2) : alpha(theme.palette.common.black, 0.12);
  const controlFontSx = {
    fontFamily: DIH_FONT_FAMILY,
    fontSize: `${filterFontSize} !important`,
    fontWeight: 500,
    lineHeight: 1.25,
  } as const;

  const labelsByValue = useMemo(() => new Map(options.map(option => [option.key, option.label])), [options]);

  const handleChange = (event: SelectChangeEvent<T[]>) => {
    const nextValue = event.target.value;
    const normalized = typeof nextValue === 'string' ? (nextValue.split(',') as T[]) : (nextValue as T[]);

    if (normalized.includes('__all__' as T)) {
      onChange([]);
      return;
    }

    onChange(normalized);
  };

  return (
    <FormControl sx={{ flexShrink: 0, minWidth: { xs: '100%', sm: minWidth }, width: { xs: '100%', sm: minWidth } }}>
      <Select
        displayEmpty
        multiple
        inputProps={{
          style: {
            fontFamily: DIH_FONT_FAMILY,
            fontSize: filterFontSize,
            fontWeight: 500,
          },
        }}
        MenuProps={{
          PaperProps: {
            sx: {
              '& .MuiMenuItem-root': {
                fontFamily: DIH_FONT_FAMILY,
                fontSize: `${filterFontSize} !important`,
                fontWeight: 500,
                minHeight: 30,
                py: 0.5,
              },
            },
          },
        }}
        onChange={handleChange}
        renderValue={selectedValues => {
          if (!selectedValues || selectedValues.length === 0) {
            return allLabel;
          }
          return selectedValues.map(selectedValue => labelsByValue.get(selectedValue as T) ?? selectedValue).join(', ');
        }}
        value={value}
        sx={{
          bgcolor: controlBg,
          borderRadius: '8px',
          boxShadow: `0 1px 2px ${alpha(theme.palette.common.black, isDark ? 0.28 : 0.08)}`,
          color: 'text.primary',
          height: 36,
          minWidth: 0,
          ...controlFontSx,
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: controlBorder,
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: alpha(theme.palette.primary.main, 0.55),
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: 'primary.main',
            borderWidth: 1,
          },
          '& .MuiSelect-select': {
            ...controlFontSx,
            boxSizing: 'border-box',
            display: 'block',
            minHeight: 'unset !important',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            py: 0.625,
            pl: 1.25,
            pr: 3.25,
            width: '100%',
          },
          '& .MuiInputBase-input': {
            ...controlFontSx,
          },
          '& .MuiSelect-icon': {
            color: 'text.secondary',
            fontSize: '0.75rem !important',
            right: 8,
            top: 'calc(50% - 0.4em)',
          },
        }}
        variant='outlined'
      >
        <MenuItem value='__all__'>
          <Checkbox checked={value.length === 0} size='small' sx={{ p: 0.5, mr: 0.75 }} />
          <ListItemText primary={allLabel} primaryTypographyProps={{ sx: controlFontSx }} />
        </MenuItem>
        {options.map(option => (
          <MenuItem
            key={option.key}
            sx={{
              ...controlFontSx,
              fontWeight: value.includes(option.key) ? 600 : 500,
            }}
            value={option.key}
          >
            <Checkbox checked={value.includes(option.key)} size='small' sx={{ p: 0.5, mr: 0.75 }} />
            <ListItemText primary={option.label} primaryTypographyProps={{ sx: controlFontSx }} />
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}

export function WorkbenchDealAuditTab({ detail }: { detail: WorkbenchDealDetail }) {
  const theme = useTheme();
  const audit = useMemo(() => getWorkbenchDealAudit(detail), [detail]);
  const [actorFilter, setActorFilter] = useState<AuditActorType[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<AuditCategory[]>([]);
  const [query, setQuery] = useState('');

  const filteredEvents = useMemo(() => filterAuditEvents(audit.events, actorFilter, categoryFilter, query), [actorFilter, audit.events, categoryFilter, query]);

  const columns = useMemo(() => createAuditColumns(theme), [theme]);
  const gridSx = useMemo(() => getScrollableAuditGridSx(theme), [theme]);

  return (
    <Stack sx={{ flex: 1, minHeight: 0, overflow: 'hidden' }} spacing={1.5}>
      <Stack spacing={1.5} sx={{ flexShrink: 0 }}>
        <Box sx={kpiGridSx}>
          {audit.kpis.map(kpi => (
            <Card key={kpi.key} sx={{ ...dashboardElevatedCardSx, borderTop: '4px solid', borderTopColor: kpi.accent, height: '100%' }}>
              <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                <Typography
                  sx={{
                    ...captionSx,
                    color: 'text.secondary',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                  }}
                >
                  {kpi.label}
                </Typography>
                <Typography
                  sx={{
                    color: kpi.valueColor ?? 'primary.main',
                    fontFamily: DIH_FONT_FAMILY,
                    fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.kpiValue,
                    fontWeight: 700,
                    lineHeight: 1.1,
                    mt: 0.75,
                  }}
                >
                  {kpi.value}
                </Typography>
                <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block', lineHeight: 1.4, mt: 0.75 }}>{kpi.sub}</Typography>
              </CardContent>
            </Card>
          ))}
        </Box>

        <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5 }}>{audit.actorSummary}</Typography>

        <Stack alignItems={{ xs: 'stretch', lg: 'center' }} direction={{ xs: 'column', lg: 'row' }} flexWrap='wrap' gap={1} useFlexGap>
          <Stack
            alignItems={{ xs: 'stretch', sm: 'center' }}
            direction={{ xs: 'column', sm: 'row' }}
            flexWrap='wrap'
            gap={0.75}
            sx={{ flex: { lg: 1 }, minWidth: 0 }}
            useFlexGap
          >
            <Box sx={{ minWidth: { xs: '100%', sm: 220 }, maxWidth: { sm: 320 }, width: { xs: '100%', sm: 320 } }}>
              <DashboardGlobalSearch
                fullWidth
                onChange={setQuery}
                placeholder='Search events'
                sx={{
                  maxWidth: '100%',
                  '& .MuiOutlinedInput-root': {
                    bgcolor: theme => (theme.palette.mode === 'dark' ? alpha(theme.palette.common.white, 0.1) : alpha(theme.palette.common.white, 0.9)),
                    boxShadow: theme => `0 1px 2px ${alpha(theme.palette.common.black, theme.palette.mode === 'dark' ? 0.28 : 0.08)}`,
                    '& .MuiOutlinedInput-notchedOutline': {
                      border: theme =>
                        `1px solid ${theme.palette.mode === 'dark' ? alpha(theme.palette.common.white, 0.2) : alpha(theme.palette.common.black, 0.12)}`,
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: theme => alpha(theme.palette.primary.main, 0.55),
                    },
                  },
                }}
                value={query}
                variant='header'
              />
            </Box>

            <AuditFilterSelect allLabel='All Actors' minWidth={148} onChange={setActorFilter} options={ACTOR_FILTERS} value={actorFilter} />

            <AuditFilterSelect allLabel='All Entities' minWidth={168} onChange={setCategoryFilter} options={CATEGORY_FILTERS} value={categoryFilter} />
          </Stack>

          <Button
            startIcon={<FontAwesomeIcon icon={faArrowDownToLine as IconProp} style={{ fontSize: 12 }} />}
            sx={{
              ...actionButtonSx,
              alignSelf: { xs: 'flex-start', lg: 'center' },
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              flexShrink: 0,
              ml: { lg: 'auto' },
              whiteSpace: 'nowrap',
              '&:hover': { bgcolor: 'primary.dark', boxShadow: 'none' },
            }}
            variant='contained'
          >
            Export log
          </Button>
        </Stack>

        <Stack alignItems={{ xs: 'flex-start', sm: 'center' }} direction={{ xs: 'column', sm: 'row' }} justifyContent='space-between' spacing={0.5}>
          <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>Audit trail · {detail.deal}</Typography>
          <Typography sx={{ ...captionSx, color: 'text.secondary' }}>
            Showing {filteredEvents.length} of {audit.totalEvents} events · most recent first · click an entity for its lineage
          </Typography>
        </Stack>
      </Stack>

      <Card
        sx={{
          ...dashboardElevatedCardSx,
          display: 'flex',
          flex: 1,
          flexDirection: 'column',
          minHeight: 0,
          minWidth: 0,
          overflow: 'hidden',
          width: '100%',
        }}
      >
        <Box sx={{ flex: 1, minHeight: 0, minWidth: 0, overflowX: 'auto', WebkitOverflowScrolling: 'touch', width: '100%' }}>
          <StyledDataGrid
            columnHeaderHeight={36}
            columns={columns}
            disableColumnFilter
            disableColumnMenu
            disableColumnSelector
            disableRowSelectionOnClick
            hideFooter
            rowHeight={56}
            rows={filteredEvents}
            sx={gridSx}
          />
        </Box>

        <Stack
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          direction={{ xs: 'column', sm: 'row' }}
          flexShrink={0}
          justifyContent='space-between'
          spacing={1}
          sx={{ borderTop: '1px solid', borderColor: 'divider', px: 1.5, py: 1 }}
        >
          <Typography sx={{ ...captionSx, color: 'text.secondary' }}>
            {audit.totalEvents} events · {audit.agentCount} agent / {audit.humanCount} human / {audit.ruleCount} rule · source: append-only event log
          </Typography>
        </Stack>
      </Card>
    </Stack>
  );
}
