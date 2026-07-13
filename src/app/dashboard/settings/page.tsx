'use client';

import { Box, Card, Chip, Divider, Stack, Switch, Typography, useTheme } from '@mui/material';
import { DashboardPageShell } from '@/components/dashboard/page-layout';
import { dashboardElevatedCardSx, dashboardSectionTitleSx } from '@/components/dashboard/page-layout/tokens';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import { getExecutiveDashboardColors } from '@/components/dashboard/page-layout/executive-dashboard-theme';

interface SettingRow {
  label: string;
  description: string;
  enabled: boolean;
}

const GENERAL: SettingRow[] = [
  { label: 'Dark Mode', description: 'Use dark theme across the platform', enabled: false },
  { label: 'Compact Navigation', description: 'Collapse sidebar labels to icons only', enabled: false },
  { label: 'Real-time Updates', description: 'Push notifications for deal activity', enabled: true },
  { label: 'Email Digest', description: 'Daily summary of platform activity', enabled: true },
];

const SECURITY: SettingRow[] = [
  { label: 'Two-Factor Authentication', description: 'Require 2FA for all team members', enabled: true },
  { label: 'Session Timeout', description: 'Auto-logout after 30 minutes of inactivity', enabled: true },
  { label: 'IP Allowlisting', description: 'Restrict access to approved IP ranges', enabled: false },
  { label: 'Audit Logging', description: 'Track all user actions for compliance', enabled: true },
];

const INTEGRATIONS = [
  { name: 'Microsoft 365', status: 'Connected', color: '#0078d4' },
  { name: 'Bloomberg Terminal', status: 'Connected', color: '#ff6600' },
  { name: 'Salesforce', status: 'Not Connected', color: '#00a1e0' },
  { name: 'DocuSign', status: 'Connected', color: '#ff5722' },
  { name: 'PitchBook', status: 'Connected', color: '#1a237e' },
  { name: 'Slack', status: 'Not Connected', color: '#4a154b' },
];

function SettingsSection({ title, rows }: { title: string; rows: SettingRow[] }) {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  return (
    <Card sx={{ ...dashboardElevatedCardSx, p: 0 }}>
      <Box sx={{ px: 2.5, py: 1.5, borderBottom: `1px solid ${theme.palette.divider}` }}>
        <Typography sx={dashboardSectionTitleSx}>{title}</Typography>
      </Box>
      <Stack divider={<Divider />}>
        {rows.map(r => (
          <Stack key={r.label} direction="row" alignItems="center" sx={{ px: 2.5, py: 1.5 }}>
            <Box sx={{ flex: 1 }}>
              <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 13, fontWeight: 700, color: colors.textPrimary }}>{r.label}</Typography>
              <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 12, color: colors.textSecondary }}>{r.description}</Typography>
            </Box>
            <Switch checked={r.enabled} disabled size="small" />
          </Stack>
        ))}
      </Stack>
    </Card>
  );
}

export default function SettingsPage() {
  const theme = useTheme();
  const colors = getExecutiveDashboardColors(theme);

  return (
    <DashboardPageShell header={{ title: 'Settings' }}>
      <Stack spacing={2}>
        <SettingsSection title="General" rows={GENERAL} />
        <SettingsSection title="Security" rows={SECURITY} />
        <Card sx={{ ...dashboardElevatedCardSx, p: 0 }}>
          <Box sx={{ px: 2.5, py: 1.5, borderBottom: `1px solid ${theme.palette.divider}` }}>
            <Typography sx={dashboardSectionTitleSx}>Integrations</Typography>
          </Box>
          <Stack divider={<Divider />}>
            {INTEGRATIONS.map(ig => (
              <Stack key={ig.name} direction="row" alignItems="center" sx={{ px: 2.5, py: 1.5 }}>
                <Box sx={{ flex: 1 }}>
                  <Typography sx={{ fontFamily: DIH_FONT_FAMILY, fontSize: 13, fontWeight: 700, color: colors.textPrimary }}>{ig.name}</Typography>
                </Box>
                <Chip
                  label={ig.status}
                  size="small"
                  sx={{
                    fontFamily: DIH_FONT_FAMILY, fontSize: 11, fontWeight: 700,
                    bgcolor: ig.status === 'Connected' ? `${colors.primary}18` : 'transparent',
                    color: ig.status === 'Connected' ? colors.primary : colors.textSecondary,
                    border: `1px solid ${ig.status === 'Connected' ? colors.primary : theme.palette.divider}`,
                  }}
                />
              </Stack>
            ))}
          </Stack>
        </Card>
      </Stack>
    </DashboardPageShell>
  );
}
