import { Box, Card, CardContent, Stack, Typography, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';

import { dashboardElevatedCardSx } from 'src/components/dashboard/page-layout';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from 'src/components/dashboard/page-layout';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { SeverityPill } from 'src/components/severity-pill';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import type { DiscrepancyRow } from './workbench-deal-diligence-discrepancies-data';
import { getDiscrepancySeverityPillSx, getDiscrepancyStatusPillSx } from './workbench-deal-diligence-discrepancies-theme';

const captionSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  lineHeight: 1.4,
} as const;

export function DiscrepancyInboxCard({ item }: { item: DiscrepancyRow }) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  return (
    <Card sx={{ ...dashboardElevatedCardSx, display: 'flex', flexDirection: 'column', height: '100%', minWidth: 0, width: '100%' }}>
      <CardContent sx={{ display: 'flex', flex: 1, flexDirection: 'column', p: 1.75, '&:last-child': { pb: 1.75 } }}>
        <Stack alignItems='flex-start' direction='row' justifyContent='space-between' spacing={1}>
          <Stack alignItems='center' direction='row' flexWrap='wrap' gap={0.75} sx={{ minWidth: 0 }} useFlexGap>
            <Typography sx={{ ...captionSx, color: 'text.primary', fontFamily: 'monospace', fontWeight: 700 }}>
              {item.discId}
            </Typography>
            <SeverityPill
              sx={{
                bgcolor: alpha(colors.primary, 0.08),
                border: '1px solid',
                borderColor: alpha(colors.primary, 0.2),
                color: colors.primary,
                fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                fontWeight: 700,
                letterSpacing: '0.04em',
                px: 0.6,
                py: 0.15,
              }}
            >
              {item.type}
            </SeverityPill>
            <SeverityPill
              sx={{
                ...getDiscrepancySeverityPillSx(item.severity, colors, theme),
                borderStyle: 'solid',
                borderWidth: 1,
                fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                fontWeight: 700,
                letterSpacing: '0.04em',
                px: 0.6,
                py: 0.15,
              }}
            >
              {item.severity} SEVERITY
            </SeverityPill>
          </Stack>
          <SeverityPill
            sx={{
              ...getDiscrepancyStatusPillSx(item.status, colors, theme),
              borderStyle: 'solid',
              borderWidth: 1,
              flexShrink: 0,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
              fontWeight: 700,
              letterSpacing: '0.04em',
              px: 0.6,
              py: 0.15,
            }}
          >
            • {item.status}
          </SeverityPill>
        </Stack>

        <Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 700, lineHeight: 1.35, mt: 0.75 }}>
          {item.subject}
        </Typography>
        <Typography sx={{ ...captionSx, color: 'text.secondary', fontWeight: 600, letterSpacing: '0.04em', mt: 0.35 }}>
          {item.workstream} · {item.priorityLevel}
        </Typography>

        {item.resolutionNote ? (
          <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.45, mt: 0.75 }}>{item.resolutionNote}</Typography>
        ) : null}

        <Box sx={{ border: '1px solid', borderColor: 'divider', borderRadius: '8px', mt: 1.25, p: 1 }}>
          <Typography sx={{ ...captionSx, color: 'text.secondary', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            {item.sourceA.label}
          </Typography>
          <Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 700, mt: 0.25 }}>{item.sourceA.value}</Typography>
          <Typography sx={{ ...captionSx, color: 'primary.main', fontWeight: 600, mt: 0.25 }}>{item.sourceA.reference}</Typography>
          {item.acceptedSource === 'A' ? (
            <Typography sx={{ ...captionSx, color: 'success.dark', fontWeight: 700, mt: 0.5 }}>✓ ACCEPTED</Typography>
          ) : null}

          <Typography sx={{ ...captionSx, color: 'text.disabled', my: 0.75, textAlign: 'center' }}>
            vs {item.variance}
          </Typography>

          <Typography sx={{ ...captionSx, color: 'text.secondary', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            {item.sourceB.label}
          </Typography>
          <Typography sx={{ ...captionSx, color: 'text.primary', fontWeight: 700, mt: 0.25 }}>{item.sourceB.value}</Typography>
          <Typography sx={{ ...captionSx, color: 'primary.main', fontWeight: 600, mt: 0.25 }}>{item.sourceB.reference}</Typography>
          {item.acceptedSource === 'B' ? (
            <Typography sx={{ ...captionSx, color: 'success.dark', fontWeight: 700, mt: 0.5 }}>✓ ACCEPTED</Typography>
          ) : null}
        </Box>

        <Typography sx={{ ...captionSx, color: 'text.secondary', lineHeight: 1.45, mt: 1.25 }}>
          {item.footerNote ??
            `Raised by ${item.raisedBy} · ${item.raisedDate} · ${item.linkedFact} · assigned ${item.assignee}`}
        </Typography>
      </CardContent>
    </Card>
  );
}
