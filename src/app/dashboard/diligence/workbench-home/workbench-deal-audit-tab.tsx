'use client';

import { useMemo, useState } from 'react';
import { Box, Button, Card, CardContent, Stack, Typography, useTheme } from '@mui/material';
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
import {
  filterAuditEvents,
  getWorkbenchDealAudit,
  type AuditActorType,
  type AuditCategory,
} from './workbench-deal-audit-data';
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

const ACTOR_FILTERS: { key: 'all' | AuditActorType; label: string }[] = [
  { key: 'all', label: 'All actors' },
  { key: 'agent', label: 'Agent' },
  { key: 'human', label: 'Human' },
  { key: 'rule', label: 'Rule' },
  { key: 'system', label: 'System' },
];

const CATEGORY_FILTERS: { key: 'all' | AuditCategory; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'facts', label: 'Facts' },
  { key: 'discrepancies', label: 'Discrepancies' },
  { key: 'findings', label: 'Findings' },
  { key: 'memo', label: 'Memo' },
  { key: 'activity', label: 'Activity' },
];

function FilterPill({ label, isActive, onClick }: { label: string; isActive: boolean; onClick: () => void }) {
  return (
    <Button
      onClick={onClick}
      sx={{
        ...actionButtonSx,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: isActive ? 'primary.main' : 'divider',
        borderRadius: '999px',
        color: isActive ? 'primary.main' : 'text.secondary',
        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
        fontWeight: 600,
        minHeight: 30,
        px: 1.25,
        py: 0.25,
        textTransform: 'none',
        '&:hover': {
          bgcolor: 'background.paper',
          borderColor: 'primary.main',
          boxShadow: 'none',
        },
      }}
      variant='outlined'
    >
      {label}
    </Button>
  );
}

export function WorkbenchDealAuditTab({ detail }: { detail: WorkbenchDealDetail }) {
  const theme = useTheme();
  const audit = useMemo(() => getWorkbenchDealAudit(detail), [detail]);
  const [actorFilter, setActorFilter] = useState<'all' | AuditActorType>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | AuditCategory>('all');
  const [query, setQuery] = useState('');

  const filteredEvents = useMemo(
    () => filterAuditEvents(audit.events, actorFilter, categoryFilter, query),
    [actorFilter, audit.events, categoryFilter, query]
  );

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
                <Typography sx={{ ...captionSx, color: 'text.secondary', display: 'block', lineHeight: 1.4, mt: 0.75 }}>
                  {kpi.sub}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>

        <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.5 }}>{audit.actorSummary}</Typography>

        <Stack
          alignItems={{ xs: 'stretch', lg: 'center' }}
          direction={{ xs: 'column', lg: 'row' }}
          flexWrap='wrap'
          gap={1}
          useFlexGap
        >
          <Stack alignItems='center' direction='row' flexWrap='wrap' gap={0.75} sx={{ minWidth: 0 }} useFlexGap>
            {ACTOR_FILTERS.map(filter => (
              <FilterPill
                key={filter.key}
                isActive={actorFilter === filter.key}
                label={filter.label}
                onClick={() => setActorFilter(filter.key)}
              />
            ))}

            <Box
              sx={{
                alignSelf: 'center',
                bgcolor: 'divider',
                display: { xs: 'none', sm: 'block' },
                flexShrink: 0,
                height: 20,
                mx: 0.25,
                width: '1px',
              }}
            />

            {CATEGORY_FILTERS.map(filter => (
              <FilterPill
                key={filter.key}
                isActive={categoryFilter === filter.key}
                label={filter.label}
                onClick={() => setCategoryFilter(filter.key)}
              />
            ))}

            <Box sx={{ minWidth: { xs: '100%', sm: 220 }, maxWidth: { sm: 320 }, width: { xs: '100%', sm: 320 } }}>
              <DashboardGlobalSearch
                fullWidth
                onChange={setQuery}
                placeholder='Filter events...'
                sx={{ maxWidth: '100%' }}
                value={query}
                variant='header'
              />
            </Box>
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

        <Stack
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent='space-between'
          spacing={0.5}
        >
          <Typography sx={{ ...dashboardSidebarSectionTitleSx, color: 'primary.main' }}>
            Audit trail · {detail.deal}
          </Typography>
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
