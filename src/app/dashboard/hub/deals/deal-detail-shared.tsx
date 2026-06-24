'use client';

import { useEffect } from 'react';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Link from '@mui/material/Link';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { Box, Card, Stack, Typography, useTheme } from '@mui/material';
import { useChartColors } from '@/lib/hooks/use-chart-colors';
import {
  getMilestoneNodeColor,
  getRiskBlockColor,
  getStatusBadgeStyle,
  pageTopDividerInsetSx,
} from '@/lib/theme/dashboard-module-theme';
import type { GridColDef, GridRenderCellParams, GridValidRowModel } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircle } from '@fortawesome/pro-light-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { RouterLink } from 'src/components/router-link';
import { StyledDataGrid, CustomNoRowsOverlay } from 'src/custom-components/reusable-functions/functions';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import type { DealRiskScore } from './deal-detail-data';
import type { DealDetailBadge, DealFundingFacility, DealMilestoneItem } from './deal-detail-profiles';

export const PANEL_SCROLL_HEIGHT = 320;

const MILESTONE_TIMELINE_AXIS_WIDTH = 20;
const MILESTONE_NODE_ICON_SIZE = 10;

function isMilestoneBadgeStatus(status: string): boolean {
  const key = status.toUpperCase().replace(/\s+/g, '_');
  return key === 'COMPLETE' || key === 'PENDING';
}

export function createTextColumns<T extends { id: number }>(
  columns: {
    field: keyof T & string;
    headerName: string;
    width?: number;
    minWidth?: number;
    renderCell?: (params: GridRenderCellParams<T>) => React.ReactNode;
  }[]
): GridColDef<T>[] {
  return columns.map(column => {
    const minWidth = column.minWidth ?? 110;
    const width = column.width ?? minWidth;

    return {
      field: column.field,
      headerName: column.headerName,
      width,
      minWidth,
      sortable: false,
      display: 'flex',
      renderCell: column.renderCell,
    };
  });
}

function sumDealGridColumnWidths<T extends GridValidRowModel>(columns: GridColDef<T>[]): number {
  return columns.reduce((total, column) => {
    const width = typeof column.width === 'number' ? column.width : column.minWidth;
    return total + (typeof width === 'number' ? width : 110);
  }, 0);
}

export function GridStatusBadge({ label }: { label: string }) {
  const theme = useTheme();
  const style = getStatusBadgeStyle(theme, label);

  return (
    <Box
      component='span'
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 24,
        px: 1,
        borderRadius: '6px',
        border: '1px solid',
        borderColor: style.border,
        bgcolor: style.bg,
        color: style.color,
        fontSize: '10px',
        fontWeight: 700,
        letterSpacing: 0.4,
        whiteSpace: 'nowrap',
      }}
    >
      {label}
    </Box>
  );
}

export function HeaderBadge({ badge }: { badge: DealDetailBadge }) {
  const theme = useTheme();
  const style = getStatusBadgeStyle(theme, badge.label);

  if (badge.variant === 'filled') {
    return (
      <Box
        component='span'
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          height: 26,
          px: 1.25,
          borderRadius: '6px',
          border: '1px solid',
          borderColor: style.border,
          bgcolor: style.bg,
          color: style.color,
          fontSize: '11px',
          fontWeight: 700,
          letterSpacing: 0.5,
          whiteSpace: 'nowrap',
        }}
      >
        {badge.label}
      </Box>
    );
  }

  return (
    <Box
      component='span'
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 26,
        px: 1.25,
        borderRadius: '6px',
        border: '1px solid',
        borderColor: style.border,
        color: style.color,
        fontSize: '11px',
        fontWeight: 700,
        letterSpacing: 0.5,
        whiteSpace: 'nowrap',
      }}
    >
      {badge.label}
    </Box>
  );
}

export function DealDetailBreadcrumb({
  parentLabel,
  parentHref,
  currentLabel,
}: {
  parentLabel: string;
  parentHref: string;
  currentLabel: string;
}) {
  return (
    <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize='small' />}>
      <Link
        color='text.primary'
        component={RouterLink}
        href={parentHref}
        variant='h2'
        sx={{ textDecoration: 'none', textTransform: 'none', fontWeight: 500, fontSize: '20px' }}
      >
        {parentLabel}
      </Link>
      <Typography color='text.primary' fontWeight={700} sx={{ fontSize: '20px' }}>
        {currentLabel}
      </Typography>
    </Breadcrumbs>
  );
}

export function useDealDetailNav({
  parentLabel,
  parentHref,
  currentLabel,
  subTitle,
}: {
  parentLabel: string;
  parentHref: string;
  currentLabel: string;
  subTitle: string;
}) {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <DealDetailBreadcrumb parentLabel={parentLabel} parentHref={parentHref} currentLabel={currentLabel} />
          }
          showProjectInfo={true}
          subTitle={subTitle}
        />
      );
    }
  }, [currentLabel, isMounted, parentHref, parentLabel, setComponent, subTitle]);
}

export function DealDetailPageShell({ badges, children }: { badges?: React.ReactNode; children: React.ReactNode }) {
  const theme = useTheme();

  return (
    <Stack spacing={2} sx={{ px: { xs: 1.5, md: 2.5 }, py: 2 }}>
      <Box
        sx={{
          ...pageTopDividerInsetSx,
          mb: 2,
        }}
      />
      {badges ? (
        <Stack direction='row' justifyContent='flex-end' flexWrap='wrap' useFlexGap spacing={1}>
          {badges}
        </Stack>
      ) : null}
      {children}
    </Stack>
  );
}

export function DealDetailSection({
  icon,
  title,
  subtitle,
  flush = false,
  fillHeight = false,
  children,
}: {
  icon: IconDefinition;
  title: string;
  subtitle: string;
  flush?: boolean;
  fillHeight?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Card
      sx={{
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
        overflow: 'hidden',
        ...(fillHeight ? { height: '100%', width: '100%', display: 'flex', flexDirection: 'column' } : {}),
      }}
    >
      <Box sx={{ px: 2.5, py: 2, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
        <Stack direction='row' spacing={1.25} alignItems='flex-start'>
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: 1,
              bgcolor: 'primary.lighter',
              color: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <FontAwesomeIcon icon={icon} style={{ fontSize: 14 }} />
          </Box>
          <Box>
            <Typography variant='subtitle1' color='primary.main' fontWeight={700}>
              {title}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              {subtitle}
            </Typography>
          </Box>
        </Stack>
      </Box>
      <Box
        sx={{
          p: flush ? 0 : 2.5,
          minWidth: 0,
          ...(fillHeight ? { flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 } : {}),
        }}
      >
        {children}
      </Box>
    </Card>
  );
}

export function DealSectionGrid<T extends { id: number }>({
  rows,
  columns,
  emptyMessage,
  minHeight = 220,
}: {
  rows: T[];
  columns: GridColDef<T>[];
  emptyMessage: string;
  minHeight?: number;
}) {
  const tableMinWidth = sumDealGridColumnWidths(columns);

  return (
    <Box
      sx={{
        width: '100%',
        minWidth: 0,
        overflowX: 'auto',
        WebkitOverflowScrolling: 'touch',
      }}
    >
      <Box sx={{ height: minHeight, minWidth: tableMinWidth }}>
        <StyledDataGrid
          rows={rows}
          columns={columns}
          sx={{
            ...dataGridStylesListView,
            minWidth: tableMinWidth,
            border: 'none',
            '& .MuiDataGrid-columnHeaderTitle': { overflow: 'visible', textOverflow: 'clip' },
          }}
          hideFooter
          disableRowSelectionOnClick
          disableColumnMenu
          disableColumnFilter
          slots={{
            noRowsOverlay: () => <CustomNoRowsOverlay text={emptyMessage} description={null} />,
          }}
        />
      </Box>
    </Box>
  );
}

export function FundingStackBar({ facilities }: { facilities: DealFundingFacility[] }) {
  const facilityColors = useChartColors(facilities.length);
  const sized = facilities.filter(f => f.amountMm > 0);
  const total = sized.reduce((sum, f) => sum + f.amountMm, 0);

  if (total === 0) return null;

  return (
    <Box sx={{ px: 2.5, pt: 2, pb: 1 }}>
      <Box sx={{ display: 'flex', height: 14, borderRadius: 1, overflow: 'hidden', bgcolor: 'action.hover' }}>
        {sized.map((facility, index) => (
          <Box
            key={facility.id}
            title={`${facility.provider}: ${facility.amount}`}
            sx={{
              width: `${(facility.amountMm / total) * 100}%`,
              bgcolor: facilityColors[index] ?? facility.color,
              minWidth: facility.amountMm > 0 ? 4 : 0,
            }}
          />
        ))}
      </Box>
      <Stack direction='row' flexWrap='wrap' useFlexGap spacing={1.5} sx={{ mt: 1.5 }}>
        {sized.map((facility, index) => (
          <Stack key={facility.id} direction='row' spacing={0.75} alignItems='center'>
            <Box sx={{ width: 10, height: 10, borderRadius: 0.5, bgcolor: facilityColors[index] ?? facility.color, flexShrink: 0 }} />
            <Typography variant='caption' color='text.secondary'>
              {facility.provider} ({facility.amount})
            </Typography>
          </Stack>
        ))}
      </Stack>
    </Box>
  );
}

export function RiskScoreBlocks({ risks }: { risks: DealRiskScore[] }) {
  const theme = useTheme();

  return (
    <Stack spacing={1.25} sx={{ p: 2.5, height: PANEL_SCROLL_HEIGHT, overflow: 'auto' }}>
      {risks.map(risk => {
        const isOverall = risk.dimension.includes('OVERALL');
        const blockColor = getRiskBlockColor(theme, risk.score);

        return (
          <Stack key={risk.id} direction='row' alignItems='center' justifyContent='space-between' spacing={2}>
            <Typography variant='body2' color='text.primary' fontWeight={isOverall ? 700 : 500} sx={{ flex: 1 }}>
              {risk.dimension}
            </Typography>
            <Stack direction='row' spacing={0.5} alignItems='center'>
              {Array.from({ length: 5 }).map((_, index) => (
                <Box
                  key={index}
                  sx={{
                    width: 10,
                    height: 10,
                    borderRadius: 0.5,
                    bgcolor: index < risk.score ? blockColor : 'action.hover',
                  }}
                />
              ))}
              <Typography variant='caption' color='text.secondary' fontWeight={700} sx={{ ml: 0.5, minWidth: 12 }}>
                {risk.score}
              </Typography>
            </Stack>
          </Stack>
        );
      })}
      {risks.length === 0 ? (
        <Typography variant='body2' color='text.secondary'>
          No risk scores recorded.
        </Typography>
      ) : null}
    </Stack>
  );
}

export function MilestoneTimeline({ milestones }: { milestones: DealMilestoneItem[] }) {
  const theme = useTheme();

  if (milestones.length === 0) {
    return (
      <Typography variant='body2' color='text.secondary' sx={{ px: 2.5, py: 2 }}>
        No milestones recorded.
      </Typography>
    );
  }

  return (
    <Box sx={{ height: PANEL_SCROLL_HEIGHT, overflow: 'auto', py: 1, px: 2.5 }}>
      <Box sx={{ position: 'relative' }}>
        <Box
          sx={{
            position: 'absolute',
            left: MILESTONE_TIMELINE_AXIS_WIDTH / 2,
            transform: 'translateX(-50%)',
            top: MILESTONE_NODE_ICON_SIZE,
            bottom: MILESTONE_NODE_ICON_SIZE,
            width: '1px',
            bgcolor: 'divider',
          }}
        />
        <Stack spacing={0}>
          {milestones.map(milestone => {
            const nodeColor = getMilestoneNodeColor(theme, milestone.status);

            return (
              <Stack
                key={milestone.id}
                direction='row'
                spacing={1.5}
                alignItems='flex-start'
                sx={{ py: 1.25 }}
              >
                <Box
                  sx={{
                    width: MILESTONE_TIMELINE_AXIS_WIDTH,
                    flexShrink: 0,
                    display: 'flex',
                    justifyContent: 'center',
                    pt: 0.35,
                  }}
                >
                  <Box
                    sx={{
                      zIndex: 1,
                      color: nodeColor,
                      bgcolor: 'background.paper',
                      lineHeight: 0,
                      display: 'flex',
                    }}
                  >
                    <FontAwesomeIcon icon={faCircle} style={{ fontSize: MILESTONE_NODE_ICON_SIZE }} />
                  </Box>
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant='body2' color='text.primary' fontWeight={600} noWrap title={milestone.title}>
                    {milestone.title}
                  </Typography>
                  <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap' useFlexGap sx={{ mt: 0.5 }}>
                    <Typography variant='caption' color='text.secondary'>
                      {milestone.dueDate}
                    </Typography>
                    {isMilestoneBadgeStatus(milestone.status) ? (
                      <GridStatusBadge label={milestone.status} />
                    ) : (
                      <Typography variant='caption' color='text.secondary'>
                        {milestone.status}
                      </Typography>
                    )}
                    <Typography variant='caption' color='text.secondary'>
                      {milestone.category}
                    </Typography>
                  </Stack>
                </Box>
              </Stack>
            );
          })}
        </Stack>
      </Box>
    </Box>
  );
}

export function MetricCard({
  label,
  value,
  subtext,
  accent,
}: {
  label: string;
  value: string;
  subtext?: string;
  accent: string;
}) {
  return (
    <Card
      sx={{
        p: 2,
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
        borderTop: `3px solid ${accent}`,
        height: '100%',
      }}
    >
      <Typography variant='caption' color='text.secondary' fontWeight={700} sx={{ letterSpacing: 0.4 }}>
        {label.toUpperCase()}
      </Typography>
      <Typography variant='h6' color='text.primary' fontWeight={700} sx={{ mt: 1 }}>
        {value}
      </Typography>
      {subtext ? (
        <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
          {subtext}
        </Typography>
      ) : null}
    </Card>
  );
}
