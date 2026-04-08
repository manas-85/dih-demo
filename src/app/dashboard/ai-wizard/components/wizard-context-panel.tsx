'use client';

import React from 'react';
import {
  Box,
  Typography,
  Chip,
  Stack,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleCheck } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import { SELECTED_FIELDS, AVAILABLE_FIELDS } from '../utils/wizard-data';

// ---------------------------------------------------------------------------
// Sub-components
// ---------------------------------------------------------------------------

const StatusDot: React.FC<{
  color: string;
  label: string;
  badge?: string;
  theme: Theme;
}> = ({ color, label, badge, theme }) => (
  <Stack direction="row" alignItems="center" gap={1} sx={{ py: 0.5 }}>
    <Box
      sx={{
        width: 10,
        height: 10,
        borderRadius: '50%',
        background: color,
        flexShrink: 0,
      }}
    />
    <Typography sx={{ fontSize: 13, color: 'text.primary', fontWeight: 500 }}>
      {label}
    </Typography>
    {badge && (
      <Chip
        size="small"
        label={badge}
        sx={{
          height: 20,
          fontSize: 11,
          fontWeight: 600,
          background: alpha(theme.palette.text.secondary, 0.08),
          color: theme.palette.text.secondary,
        }}
      />
    )}
  </Stack>
);

const RuleRow: React.FC<{
  text: string;
  highlight?: boolean;
  theme: Theme;
}> = ({ text, highlight, theme }) => (
  <Box
    sx={{
      fontSize: 12,
      px: 1.25,
      py: 0.75,
      background: highlight
        ? alpha(theme.palette.success.main, 0.04)
        : theme.palette.background.paper,
      border: `1px solid ${highlight ? theme.palette.success.main : theme.palette.divider}`,
      borderRadius: 1.5,
      mb: 0.75,
      color: theme.palette.text.secondary,
      lineHeight: 1.5,
    }}
  >
    {text}
  </Box>
);

const InfoCard: React.FC<{
  title: string;
  children: React.ReactNode;
  theme: Theme;
}> = ({ title, children, theme }) => (
  <Box
    sx={{
      background: theme.palette.background.paper,
      border: `1px solid ${theme.palette.divider}`,
      borderRadius: 2,
      p: 1.5,
      mb: 1,
    }}
  >
    <Typography
      sx={{ fontSize: 13, fontWeight: 600, color: 'text.primary', mb: 0.5 }}
    >
      {title}
    </Typography>
    {children}
  </Box>
);

// ---------------------------------------------------------------------------
// Panel content renderer
// ---------------------------------------------------------------------------

const PanelContent: React.FC<{ content: string; theme: Theme }> = ({
  content,
  theme,
}) => {
  if (content === 'basics') {
    return (
      <>
        <InfoCard title="Maintenance Request" theme={theme}>
          <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.6 }}>
            Category: Operations
            <br />
            Description: Tracks field maintenance and repair work orders
          </Typography>
        </InfoCard>
        <Typography
          sx={{
            fontSize: 12,
            color: theme.palette.primary.main,
            cursor: 'pointer',
            fontWeight: 500,
            '&:hover': { textDecoration: 'underline' },
          }}
        >
          Edit manually &#8599;
        </Typography>
      </>
    );
  }

  if (content === 'fields') {
    return (
      <>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
          {SELECTED_FIELDS.map((f) => (
            <Chip
              key={f}
              label={f}
              size="small"
              sx={{
                height: 26,
                fontSize: 12,
                fontWeight: 500,
                border: `1px solid ${theme.palette.primary.main}`,
                color: theme.palette.primary.main,
                background: alpha(theme.palette.primary.main, 0.06),
              }}
            />
          ))}
        </Box>
        <Typography
          sx={{ mt: 1.5, fontSize: 12, color: 'text.secondary', fontWeight: 500 }}
        >
          Available but not selected:
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 0.75 }}>
          {AVAILABLE_FIELDS.map((f) => (
            <Chip
              key={f}
              label={f}
              size="small"
              variant="outlined"
              sx={{
                height: 26,
                fontSize: 12,
                fontWeight: 500,
                borderColor: theme.palette.divider,
                color: theme.palette.text.secondary,
              }}
            />
          ))}
        </Box>
      </>
    );
  }

  if (content === 'statuses') {
    return (
      <>
        <StatusDot color="#2970FF" label="Open" badge="Initial" theme={theme} />
        <StatusDot color="#F79009" label="In Progress" theme={theme} />
        <StatusDot color="#B54708" label="Pending Review" theme={theme} />
        <StatusDot color="#F04438" label="On Hold" theme={theme} />
        <StatusDot color="#10B981" label="Completed" badge="Final" theme={theme} />
        <StatusDot color="#D92D20" label="Cancelled" badge="Final" theme={theme} />
        <Typography
          sx={{ mt: 1.5, fontSize: 12, fontWeight: 600, color: 'text.primary' }}
        >
          Auto-detected rule:
        </Typography>
        <RuleRow text="Completed: Supervisor only" theme={theme} />
      </>
    );
  }

  if (content === 'rules4') {
    return (
      <>
        <RuleRow text="RBAC: Technician = Create + View only" theme={theme} />
        <RuleRow text="Transition → Completed: Supervisor only" theme={theme} />
        <RuleRow text="Cost estimate: hidden from Technician" theme={theme} />
        <RuleRow text="Equipment section: locked at Completed" theme={theme} />
        <Typography
          sx={{
            mt: 1.5,
            fontSize: 12,
            color: theme.palette.primary.main,
            cursor: 'pointer',
            fontWeight: 500,
            '&:hover': { textDecoration: 'underline' },
          }}
        >
          View full rule matrix &#8599;
        </Typography>
      </>
    );
  }

  if (content === 'rules5') {
    return (
      <>
        <RuleRow text="RBAC: Technician = Create + View only" theme={theme} />
        <RuleRow text="Transition → Completed: Supervisor only" theme={theme} />
        <RuleRow text="Cost estimate: hidden from Technician" theme={theme} />
        <RuleRow text="Cost estimate: hidden from Viewer" highlight theme={theme} />
        <RuleRow text="Equipment section: locked at Completed" theme={theme} />
        <Typography sx={{ mt: 1, fontSize: 12, color: 'text.secondary' }}>
          Conflict resolved: 2 visibility rules coexist
        </Typography>
      </>
    );
  }

  if (content === 'notifs') {
    const notifs = [
      {
        trigger: 'Pending Review',
        audience: 'To: Supervisors + Assigned',
        channels: 'Via: Email, In-app',
      },
      {
        trigger: 'Completed',
        audience: 'To: Creator',
        channels: 'Via: Email, In-app, Push',
      },
    ];
    return (
      <>
        {notifs.map((n) => (
          <InfoCard key={n.trigger} title={n.trigger} theme={theme}>
            <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.6 }}>
              {n.audience}
              <br />
              {n.channels}
            </Typography>
          </InfoCard>
        ))}
      </>
    );
  }

  if (content === 'summary') {
    return (
      <>
        <InfoCard title="Maintenance Request" theme={theme}>
          <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.6 }}>
            Category: Operations
            <br />9 fields &middot; 6 statuses &middot; 7 rules &middot; 2 notifications
          </Typography>
        </InfoCard>
        <InfoCard title="What this means" theme={theme}>
          <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.8 }}>
            &bull; Technicians: create + view only
            <br />
            &bull; Cost estimate hidden from Tech + Viewer
            <br />
            &bull; Equipment locked after completion
            <br />
            &bull; Only Supervisors can close tickets
            <br />
            &bull; Supervisors notified at Pending Review
            <br />
            &bull; Creator notified at Completed
          </Typography>
        </InfoCard>
        <Box
          sx={{
            mt: 1,
            px: 1.5,
            py: 1,
            background: alpha(theme.palette.success.main, 0.08),
            borderRadius: 1.5,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <FontAwesomeIcon
            icon={faCircleCheck as IconProp}
            style={{ fontSize: 14, color: theme.palette.success.main }}
          />
          <Typography sx={{ fontSize: 12, color: 'success.main', fontWeight: 600 }}>
            Published and live
          </Typography>
        </Box>
      </>
    );
  }

  return null;
};

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

interface WizardContextPanelProps {
  open: boolean;
  theme: Theme;
  panelTitle: string;
  panelContent: string;
}

const PANEL_WIDTH = 300;

const WizardContextPanel: React.FC<WizardContextPanelProps> = ({
  open,
  theme,
  panelTitle,
  panelContent,
}) => {
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box
      sx={{
        width: open ? PANEL_WIDTH : 0,
        minWidth: open ? PANEL_WIDTH : 0,
        flexShrink: 0,
        height: '100%',
        overflow: 'hidden',
        transition:
          'width 0.3s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        borderLeft: open ? `1px solid ${theme.palette.divider}` : 'none',
      }}
    >
      <Box
        sx={{
          width: PANEL_WIDTH,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: isDark
            ? alpha(theme.palette.background.paper, 0.6)
            : alpha(theme.palette.background.paper, 0.8),
          backdropFilter: 'blur(12px)',
        }}
      >
        {/* Header */}
        <Box sx={{ px: 2.5, pt: 2.5, pb: 1.5 }}>
          <Typography
            variant="overline"
            sx={{
              fontSize: 11,
              fontWeight: 600,
              color: 'text.secondary',
              letterSpacing: 0.8,
            }}
          >
            {panelTitle}
          </Typography>
        </Box>

        {/* Scrollable content */}
        <Box
          sx={{
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            px: 2.5,
            pb: 2,
            '&::-webkit-scrollbar': { width: 4 },
            '&::-webkit-scrollbar-thumb': {
              borderRadius: 2,
              background: alpha(theme.palette.text.primary, 0.1),
            },
            '&::-webkit-scrollbar-track': { background: 'transparent' },
          }}
        >
          <PanelContent content={panelContent} theme={theme} />
        </Box>
      </Box>
    </Box>
  );
};

export default React.memo(WizardContextPanel);
