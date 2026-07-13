'use client';

import { Box, Card, Chip, Stack, Typography, useTheme } from '@mui/material';
import { DashboardPageShell } from '@/components/dashboard/page-layout';
import { dashboardElevatedCardSx, dashboardSectionTitleSx } from '@/components/dashboard/page-layout/tokens';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';

const ASSETS = [
  { name: 'NorthStar Tower — NYC', type: 'Office', status: 'Active', occupancy: 94, noi: '$12.4M', capex: '$1.2M' },
  { name: 'Meridian Logistics Hub', type: 'Industrial', status: 'Active', occupancy: 100, noi: '$8.7M', capex: '$340K' },
  { name: 'Cascade Data Center', type: 'Data Center', status: 'Active', occupancy: 88, noi: '$22.1M', capex: '$4.5M' },
  { name: 'Summit Retail Portfolio', type: 'Retail', status: 'Under Review', occupancy: 72, noi: '$5.3M', capex: '$890K' },
  { name: 'BluePeak Solar Farm', type: 'Energy', status: 'Active', occupancy: 100, noi: '$3.8M', capex: '$210K' },
  { name: 'Vantage Residential', type: 'Multifamily', status: 'Stabilizing', occupancy: 81, noi: '$6.1M', capex: '$1.8M' },
  { name: 'Apex Fiber Network', type: 'Telecom', status: 'Active', occupancy: 96, noi: '$15.2M', capex: '$2.1M' },
];

const KPIS = [
  { label: 'Portfolio AUM', value: '$4.2B', delta: '+$320M YTD' },
  { label: 'Avg. Occupancy', value: '91%', delta: '+2.4% vs prior' },
  { label: 'Total NOI', value: '$73.6M', delta: 'On track' },
  { label: 'CapEx Pipeline', value: '$11.1M', delta: '3 projects pending' },
];

export default function AssetOpsPage() {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  return (
    <DashboardPageShell header={{ title: 'Asset Ops' }}>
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
            <Typography sx={dashboardSectionTitleSx}>Portfolio Assets</Typography>
          </Box>
          <Stack>
            {ASSETS.map((a, i) => (
              <Stack
                key={a.name}
                direction="row"
                alignItems="center"
                spacing={2}
                sx={{
                  px: 2.5,
                  py: 1.25,
                  borderBottom: i < ASSETS.length - 1 ? `1px solid ${theme.palette.divider}` : 'none',
                  bgcolor: i % 2 === 1 ? colors.tableZebra : 'transparent',
                }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 13, fontWeight: 700, color: colors.textPrimary }} noWrap>{a.name}</Typography>
                </Box>
                <Chip label={a.type} size="small" variant="outlined" sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 11, fontWeight: 600, minWidth: 80, borderColor: colors.accent, color: colors.accent }} />
                <Chip
                  label={a.status}
                  size="small"
                  sx={{
                    fontFamily: DIH_FONT_FAMILY, fontSize: 11, fontWeight: 700, minWidth: 90,
                    bgcolor: a.status === 'Active' ? `${colors.primary}18` : a.status === 'Under Review' ? '#f59e0b18' : `${colors.accent}18`,
                    color: a.status === 'Active' ? colors.primary : a.status === 'Under Review' ? '#f59e0b' : colors.accent,
                    border: `1px solid ${a.status === 'Active' ? colors.primary : a.status === 'Under Review' ? '#f59e0b' : colors.accent}`,
                  }}
                />
                <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 13, fontWeight: 700, color: a.occupancy >= 90 ? colors.primary : colors.accent, width: 45, textAlign: 'center' }}>{a.occupancy}%</Typography>
                <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 13, color: colors.textPrimary, width: 70, textAlign: 'right' }}>{a.noi}</Typography>
                <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 12, color: colors.textSecondary, width: 60, textAlign: 'right' }}>{a.capex}</Typography>
              </Stack>
            ))}
          </Stack>
        </Card>
      </Stack>
    </DashboardPageShell>
  );
}
