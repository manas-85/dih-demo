'use client';

import { Box, Card, Chip, Stack, Typography, useTheme } from '@mui/material';
import { DashboardPageShell } from '@/components/dashboard/page-layout';
import { dashboardElevatedCardSx, dashboardSectionTitleSx } from '@/components/dashboard/page-layout/tokens';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';

const RELATIONSHIPS = [
  { name: 'Blackstone Real Estate', type: 'Co-Investor', strength: 92, deals: 4, lastTouch: '2 days ago' },
  { name: 'KKR Infrastructure', type: 'LP', strength: 88, deals: 3, lastTouch: '5 days ago' },
  { name: 'Brookfield Asset Mgmt', type: 'Strategic', strength: 85, deals: 6, lastTouch: '1 week ago' },
  { name: 'Goldman Sachs PE', type: 'Co-Investor', strength: 78, deals: 2, lastTouch: '3 days ago' },
  { name: 'Morgan Stanley Infra', type: 'LP', strength: 74, deals: 5, lastTouch: '2 weeks ago' },
  { name: 'Macquarie Capital', type: 'Strategic', strength: 71, deals: 3, lastTouch: '4 days ago' },
  { name: 'AMP Capital', type: 'LP', strength: 68, deals: 1, lastTouch: '1 month ago' },
  { name: 'IFM Investors', type: 'Co-Investor', strength: 65, deals: 2, lastTouch: '3 weeks ago' },
];

const KPIS = [
  { label: 'Active Relationships', value: '148', delta: '+12 this quarter' },
  { label: 'Avg. Strength Score', value: '76', delta: '+3 vs last quarter' },
  { label: 'Pending Intros', value: '23', delta: '8 high priority' },
  { label: 'Coverage Gaps', value: '5', delta: '2 critical sectors' },
];

export default function RelationshipsPage() {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  return (
    <DashboardPageShell header={{ title: 'Relationships' }}>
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
            <Typography sx={dashboardSectionTitleSx}>Key Relationships</Typography>
          </Box>
          <Stack>
            {RELATIONSHIPS.map((r, i) => (
              <Stack
                key={r.name}
                direction="row"
                alignItems="center"
                spacing={2}
                sx={{
                  px: 2.5,
                  py: 1.25,
                  borderBottom: i < RELATIONSHIPS.length - 1 ? `1px solid ${theme.palette.divider}` : 'none',
                  bgcolor: i % 2 === 1 ? colors.tableZebra : 'transparent',
                  '&:hover': { bgcolor: colors.tableZebra },
                }}
              >
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 13, fontWeight: 700, color: colors.textPrimary }} noWrap>{r.name}</Typography>
                </Box>
                <Chip label={r.type} size="small" variant="outlined" sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 11, fontWeight: 600, borderColor: colors.accent, color: colors.accent }} />
                <Box sx={{ width: 70, textAlign: 'center' }}>
                  <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 13, fontWeight: 700, color: r.strength >= 80 ? colors.primary : colors.accent }}>{r.strength}%</Typography>
                </Box>
                <Box sx={{ width: 50, textAlign: 'center' }}>
                  <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 12, color: colors.textSecondary }}>{r.deals} deals</Typography>
                </Box>
                <Box sx={{ width: 90, textAlign: 'right' }}>
                  <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 12, color: colors.textSecondary }}>{r.lastTouch}</Typography>
                </Box>
              </Stack>
            ))}
          </Stack>
        </Card>
      </Stack>
    </DashboardPageShell>
  );
}
