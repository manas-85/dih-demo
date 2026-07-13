'use client';

import { Box, Card, Chip, Stack, Typography, useTheme } from '@mui/material';
import { DashboardPageShell } from '@/components/dashboard/page-layout';
import { dashboardElevatedCardSx, dashboardSectionTitleSx } from '@/components/dashboard/page-layout/tokens';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';

const SIGNALS = [
  { source: 'Bloomberg', headline: 'US Infrastructure spending bill clears Senate committee', sector: 'Policy', age: '2h', impact: 'High' },
  { source: 'Reuters', headline: 'Data center demand surges 34% YoY in APAC region', sector: 'Data Center', age: '4h', impact: 'High' },
  { source: 'PitchBook', headline: 'Renewable energy M&A activity hits 5-year high', sector: 'Energy', age: '6h', impact: 'Medium' },
  { source: 'CBRE', headline: 'Industrial vacancy rates drop below 4% in tier-1 markets', sector: 'Industrial', age: '1d', impact: 'Medium' },
  { source: 'WSJ', headline: 'Fed signals steady rates through Q3 — infra cap rates stable', sector: 'Macro', age: '1d', impact: 'High' },
  { source: 'Preqin', headline: 'Infrastructure fundraising exceeds $180B globally in H1', sector: 'Capital Markets', age: '2d', impact: 'Medium' },
  { source: 'S&P Global', headline: 'Fiber network valuations rise 12% on subscriber growth', sector: 'Telecom', age: '3d', impact: 'Low' },
  { source: 'McKinsey', headline: 'AI-driven asset management adoption accelerates in PE', sector: 'Technology', age: '5d', impact: 'Medium' },
];

const KPIS = [
  { label: 'Signals Today', value: '47', delta: '+8 vs avg' },
  { label: 'High Impact', value: '12', delta: '5 actionable' },
  { label: 'Sectors Tracked', value: '14', delta: '3 trending up' },
  { label: 'Sources Active', value: '28', delta: 'All synced' },
];

const IMPACT_COLOR: Record<string, string> = { High: '#ef4444', Medium: '#f59e0b', Low: '#22c55e' };

export default function MarketIntelPage() {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  return (
    <DashboardPageShell header={{ title: 'Market Intel' }}>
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
            <Typography sx={dashboardSectionTitleSx}>Market Signals</Typography>
          </Box>
          <Stack>
            {SIGNALS.map((s, i) => (
              <Stack
                key={i}
                direction="row"
                alignItems="center"
                spacing={2}
                sx={{
                  px: 2.5,
                  py: 1.25,
                  borderBottom: i < SIGNALS.length - 1 ? `1px solid ${theme.palette.divider}` : 'none',
                  bgcolor: i % 2 === 1 ? colors.tableZebra : 'transparent',
                }}
              >
                <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 11, fontWeight: 700, color: colors.accent, width: 75 }}>{s.source}</Typography>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 13, color: colors.textPrimary }} noWrap>{s.headline}</Typography>
                </Box>
                <Chip label={s.sector} size="small" variant="outlined" sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 11, fontWeight: 600, borderColor: colors.accent, color: colors.accent }} />
                <Chip label={s.impact} size="small" sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 11, fontWeight: 700, minWidth: 60, bgcolor: `${IMPACT_COLOR[s.impact]}18`, color: IMPACT_COLOR[s.impact], border: `1px solid ${IMPACT_COLOR[s.impact]}` }} />
                <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 12, color: colors.textSecondary, width: 30, textAlign: 'right' }}>{s.age}</Typography>
              </Stack>
            ))}
          </Stack>
        </Card>
      </Stack>
    </DashboardPageShell>
  );
}
