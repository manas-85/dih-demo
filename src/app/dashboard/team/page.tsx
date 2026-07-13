'use client';

import { Box, Card, Chip, Stack, Typography, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { DashboardPageShell } from '@/components/dashboard/page-layout';
import { dashboardElevatedCardSx, dashboardSectionTitleSx } from '@/components/dashboard/page-layout/tokens';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';

const MEMBERS = [
  { name: 'Sara Chen', role: 'Managing Director', dept: 'Investments', status: 'Online', deals: 8, reviews: 12 },
  { name: 'James Rivera', role: 'VP, Acquisitions', dept: 'Investments', status: 'Online', deals: 5, reviews: 24 },
  { name: 'Emily Nakamura', role: 'Associate', dept: 'Diligence', status: 'Online', deals: 3, reviews: 47 },
  { name: 'Michael Torres', role: 'VP, Legal', dept: 'Legal', status: 'Away', deals: 6, reviews: 18 },
  { name: 'Priya Patel', role: 'Director, Asset Mgmt', dept: 'Asset Ops', status: 'Online', deals: 4, reviews: 9 },
  { name: 'David Kim', role: 'Associate', dept: 'Investments', status: 'Offline', deals: 2, reviews: 31 },
  { name: 'Rachel Adams', role: 'VP, IR', dept: 'Investor Relations', status: 'Online', deals: 0, reviews: 6 },
  { name: 'Tom Brennan', role: 'Analyst', dept: 'Diligence', status: 'Online', deals: 1, reviews: 52 },
  { name: 'Lisa Wong', role: 'Director, Compliance', dept: 'Legal', status: 'Away', deals: 0, reviews: 14 },
  { name: 'Alex Martinez', role: 'VP, Operations', dept: 'Asset Ops', status: 'Offline', deals: 3, reviews: 8 },
];

const KPIS = [
  { label: 'Team Members', value: '24', delta: '18 active today' },
  { label: 'Active Deals', value: '32', delta: 'Across 4 teams' },
  { label: 'Reviews Completed', value: '221', delta: 'This month' },
  { label: 'Avg. Workload', value: '4.2', delta: 'deals per person' },
];

const STATUS_DOT: Record<string, string> = { Online: '#22c55e', Away: '#f59e0b', Offline: '#94a3b8' };

export default function TeamPage() {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  return (
    <DashboardPageShell header={{ title: 'Team' }}>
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
            <Typography sx={dashboardSectionTitleSx}>Team Directory</Typography>
          </Box>
          <Stack>
            {MEMBERS.map((m, i) => (
              <Stack
                key={m.name}
                direction="row"
                alignItems="center"
                spacing={2}
                sx={{
                  px: 2.5,
                  py: 1.25,
                  borderBottom: i < MEMBERS.length - 1 ? `1px solid ${theme.palette.divider}` : 'none',
                  bgcolor: i % 2 === 1 ? colors.tableZebra : 'transparent',
                }}
              >
                <Box sx={{ alignItems: 'center', bgcolor: alpha(colors.highlight, 0.12), borderRadius: '50%', color: colors.primary, display: 'flex', fontFamily: DIH_FONT_FAMILY, fontSize: 12, fontWeight: 700, height: 32, justifyContent: 'center', width: 32 }}>
                  {m.name.split(' ').map(n => n[0]).join('')}
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Stack direction="row" alignItems="center" spacing={0.75}>
                    <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: STATUS_DOT[m.status] }} />
                    <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 13, fontWeight: 700, color: colors.textPrimary }} noWrap>{m.name}</Typography>
                  </Stack>
                  <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 11, color: colors.textSecondary, pl: 1.75 }}>{m.role}</Typography>
                </Box>
                <Chip label={m.dept} size="small" variant="outlined" sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 11, fontWeight: 600, borderColor: colors.accent, color: colors.accent }} />
                <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 12, color: colors.textSecondary, width: 55 }}>{m.deals} deals</Typography>
                <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 12, color: colors.textSecondary, width: 75 }}>{m.reviews} reviews</Typography>
              </Stack>
            ))}
          </Stack>
        </Card>
      </Stack>
    </DashboardPageShell>
  );
}
