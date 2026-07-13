'use client';

import { Box, Card, Chip, LinearProgress, Stack, Typography, useTheme } from '@mui/material';
import { DashboardPageShell } from '@/components/dashboard/page-layout';
import { dashboardElevatedCardSx, dashboardSectionTitleSx } from '@/components/dashboard/page-layout/tokens';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';

const MATTERS = [
  { id: 'LGL-001', title: 'NorthStar Acquisition — SPA Review', status: 'In Review', priority: 'High', counsel: 'K&E', progress: 65 },
  { id: 'LGL-002', title: 'Meridian JV — Operating Agreement', status: 'Drafting', priority: 'Medium', counsel: 'S&C', progress: 30 },
  { id: 'LGL-003', title: 'Apex Fund III — LP Side Letters', status: 'Complete', priority: 'Low', counsel: 'Latham', progress: 100 },
  { id: 'LGL-004', title: 'Summit Portfolio — Regulatory Filing', status: 'Pending', priority: 'High', counsel: 'Davis Polk', progress: 10 },
  { id: 'LGL-005', title: 'Cascade Infra — Lease Assignment', status: 'In Review', priority: 'Medium', counsel: 'Wachtell', progress: 80 },
  { id: 'LGL-006', title: 'Vantage Realty — Title Insurance', status: 'Drafting', priority: 'Low', counsel: 'Skadden', progress: 45 },
  { id: 'LGL-007', title: 'BluePeak Energy — Permits & Zoning', status: 'In Review', priority: 'High', counsel: 'Gibson Dunn', progress: 55 },
];

const KPIS = [
  { label: 'Open Matters', value: '34', delta: '6 due this week' },
  { label: 'Pending Reviews', value: '12', delta: '3 high priority' },
  { label: 'Avg. Cycle Time', value: '18d', delta: '-2d vs target' },
  { label: 'External Counsel', value: '8', delta: '3 active firms' },
];

const STATUS_COLOR: Record<string, string> = {
  'In Review': '#005677',
  Drafting: '#3AC1CD',
  Complete: '#22c55e',
  Pending: '#f59e0b',
};

export default function LegalPage() {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  return (
    <DashboardPageShell header={{ title: 'Legal' }}>
      <Stack spacing={2}>
        <Stack direction="row" spacing={1.5} sx={{ overflowX: 'auto' }}>
          {KPIS.map(k => (
            <Card key={k.label} sx={{ ...dashboardElevatedCardSx, flex: 1, minWidth: 180, p: 2 }}>
              <Typography sx={{ ...dashboardSectionTitleSx, fontSize: 11, mb: 0.5 }}>{k.label}</Typography>
              <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 28, fontWeight: 700, color: colors.textPrimary }}>{k.value}</Typography>
              <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 11, color: colors.textSecondary, mt: 0.25 }}>{k.delta}</Typography>
            </Card>
          ))}
        </Stack>
        <Card sx={{ ...dashboardElevatedCardSx, p: 0 }}>
          <Box sx={{ px: 2.5, py: 1.5, borderBottom: `1px solid ${theme.palette.divider}` }}>
            <Typography sx={dashboardSectionTitleSx}>Active Legal Matters</Typography>
          </Box>
          <Stack>
            {MATTERS.map((m, i) => (
              <Stack
                key={m.id}
                direction="row"
                alignItems="center"
                spacing={2}
                sx={{
                  px: 2.5,
                  py: 1.25,
                  borderBottom: i < MATTERS.length - 1 ? `1px solid ${theme.palette.divider}` : 'none',
                  bgcolor: i % 2 === 1 ? colors.tableZebra : 'transparent',
                }}
              >
                <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 11, color: colors.textSecondary, width: 60 }}>{m.id}</Typography>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 13, fontWeight: 700, color: colors.textPrimary }} noWrap>{m.title}</Typography>
                </Box>
                <Chip label={m.status} size="small" sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 11, fontWeight: 700, bgcolor: `${STATUS_COLOR[m.status]}18`, color: STATUS_COLOR[m.status], border: `1px solid ${STATUS_COLOR[m.status]}`, minWidth: 80 }} />
                <Box sx={{ width: 100, display: 'flex', alignItems: 'center', gap: 1 }}>
                  <LinearProgress variant="determinate" value={m.progress} sx={{ flex: 1, height: 5, borderRadius: 999, bgcolor: colors.progressTrack, '& .MuiLinearProgress-bar': { bgcolor: m.progress === 100 ? '#22c55e' : colors.accent, borderRadius: 999 } }} />
                  <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 11, color: colors.textSecondary, minWidth: 28 }}>{m.progress}%</Typography>
                </Box>
                <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 12, color: colors.textSecondary, width: 70 }}>{m.counsel}</Typography>
              </Stack>
            ))}
          </Stack>
        </Card>
      </Stack>
    </DashboardPageShell>
  );
}
