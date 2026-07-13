'use client';

import { Box, Card, Chip, Stack, Switch, Typography, useTheme } from '@mui/material';
import { DashboardPageShell } from '@/components/dashboard/page-layout';
import { dashboardElevatedCardSx, dashboardSectionTitleSx } from '@/components/dashboard/page-layout/tokens';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';

const WORKFLOWS = [
  { name: 'Deal Intake Pipeline', trigger: 'New filing detected', steps: 8, runs: 342, status: 'Active', lastRun: '12 min ago' },
  { name: 'MNPI Compliance Check', trigger: 'Contact linked to deal', steps: 5, runs: 1204, status: 'Active', lastRun: '3 min ago' },
  { name: 'LP Report Generator', trigger: 'Monthly schedule', steps: 12, runs: 24, status: 'Active', lastRun: '2 days ago' },
  { name: 'Due Diligence Routing', trigger: 'Review request submitted', steps: 6, runs: 89, status: 'Active', lastRun: '1h ago' },
  { name: 'Investor Onboarding', trigger: 'New investor added', steps: 10, runs: 18, status: 'Paused', lastRun: '1 week ago' },
  { name: 'Data Room Provisioning', trigger: 'Deal stage = IC', steps: 4, runs: 31, status: 'Active', lastRun: '4h ago' },
  { name: 'Portfolio Alert Digest', trigger: 'Daily 8:00 AM ET', steps: 7, runs: 180, status: 'Active', lastRun: '6h ago' },
  { name: 'Vendor Risk Assessment', trigger: 'Supplier added to deal', steps: 9, runs: 56, status: 'Draft', lastRun: 'Never' },
  { name: 'IC Memo Assembler', trigger: 'IC meeting scheduled', steps: 15, runs: 12, status: 'Active', lastRun: '3 days ago' },
  { name: 'Exit Checklist Runner', trigger: 'Deal stage = Exit', steps: 20, runs: 4, status: 'Active', lastRun: '2 weeks ago' },
  { name: 'NDA Auto-Tracker', trigger: 'NDA document uploaded', steps: 3, runs: 267, status: 'Active', lastRun: '25 min ago' },
  { name: 'Board Deck Compiler', trigger: 'Quarterly schedule', steps: 11, runs: 8, status: 'Paused', lastRun: '1 month ago' },
];

const KPIS = [
  { label: 'Active Workflows', value: '12', delta: '10 running' },
  { label: 'Total Runs', value: '2,235', delta: '+340 this month' },
  { label: 'Avg. Run Time', value: '4.2s', delta: '-0.8s vs prior' },
  { label: 'Error Rate', value: '0.3%', delta: '2 failures this week' },
];

export default function WorkflowStudioPage() {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  return (
    <DashboardPageShell header={{ title: 'Workflow Studio' }}>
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
            <Typography sx={dashboardSectionTitleSx}>Workflows</Typography>
          </Box>
          <Stack>
            {WORKFLOWS.map((w, i) => (
              <Stack
                key={w.name}
                direction="row"
                alignItems="center"
                spacing={2}
                sx={{
                  px: 2.5,
                  py: 1,
                  borderBottom: i < WORKFLOWS.length - 1 ? `1px solid ${theme.palette.divider}` : 'none',
                  bgcolor: i % 2 === 1 ? colors.tableZebra : 'transparent',
                }}
              >
                <Switch size="small" checked={w.status === 'Active'} disabled sx={{ '& .Mui-checked': { color: colors.primary } }} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 13, fontWeight: 700, color: colors.textPrimary }} noWrap>{w.name}</Typography>
                  <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 11, color: colors.textSecondary }} noWrap>{w.trigger}</Typography>
                </Box>
                <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 12, color: colors.textSecondary, width: 55 }}>{w.steps} steps</Typography>
                <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 12, color: colors.textSecondary, width: 60 }}>{w.runs} runs</Typography>
                <Chip
                  label={w.status}
                  size="small"
                  sx={{
                    fontFamily: DIH_FONT_FAMILY, fontSize: 11, fontWeight: 700, minWidth: 65,
                    bgcolor: w.status === 'Active' ? `${colors.primary}18` : w.status === 'Paused' ? '#f59e0b18' : `${colors.accent}18`,
                    color: w.status === 'Active' ? colors.primary : w.status === 'Paused' ? '#f59e0b' : colors.accent,
                    border: `1px solid ${w.status === 'Active' ? colors.primary : w.status === 'Paused' ? '#f59e0b' : colors.accent}`,
                  }}
                />
                <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 11, color: colors.textSecondary, width: 80, textAlign: 'right' }}>{w.lastRun}</Typography>
              </Stack>
            ))}
          </Stack>
        </Card>
      </Stack>
    </DashboardPageShell>
  );
}
