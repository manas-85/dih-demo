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
import {
  faCheck,
  faCircleCheck,
  faCircle,
  faRocket,
  faGear,
  faShieldCheck,
  faCircleExclamation,
  faBell,
} from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import { SELECTED_FIELDS, AVAILABLE_FIELDS, type WizardStep } from '../utils/wizard-data';

// ---------------------------------------------------------------------------
// Step icons
// ---------------------------------------------------------------------------

const STEP_ICONS: IconProp[] = [
  faRocket as IconProp,
  faGear as IconProp,
  faCircle as IconProp,
  faShieldCheck as IconProp,
  faCircleExclamation as IconProp,
  faBell as IconProp,
  faCircleCheck as IconProp,
];

// ---------------------------------------------------------------------------
// Sub-components for panel content
// ---------------------------------------------------------------------------

const StatusChip: React.FC<{
  color: string;
  label: string;
  badge?: string;
  theme: Theme;
}> = ({ color, label, badge, theme }) => (
  <Chip
    size="small"
    label={
      <Stack direction="row" alignItems="center" gap={0.75}>
        <Box sx={{ width: 8, height: 8, borderRadius: '50%', background: color, flexShrink: 0 }} />
        <span>{label}</span>
        {badge && (
          <Box
            component="span"
            sx={{
              fontSize: 10,
              fontWeight: 700,
              color: alpha(theme.palette.text.secondary, 0.7),
              textTransform: 'uppercase',
              letterSpacing: 0.5,
            }}
          >
            {badge}
          </Box>
        )}
      </Stack>
    }
    sx={{
      height: 30,
      fontSize: 12,
      fontWeight: 500,
      background: alpha(color, 0.08),
      border: `1px solid ${alpha(color, 0.25)}`,
      color: theme.palette.text.primary,
      '& .MuiChip-label': { px: 1 },
    }}
  />
);

const RuleRow: React.FC<{
  text: string;
  highlight?: boolean;
  theme: Theme;
}> = ({ text, highlight, theme }) => (
  <Box
    sx={{
      fontSize: 12,
      px: 1.5,
      py: 1,
      background: highlight
        ? alpha(theme.palette.success.main, 0.04)
        : theme.palette.background.paper,
      border: `1px solid ${highlight ? theme.palette.success.main : theme.palette.divider}`,
      borderRadius: 1.5,
      mb: 1,
      color: theme.palette.text.secondary,
      lineHeight: 1.5,
      display: 'flex',
      alignItems: 'center',
      gap: 1,
    }}
  >
    <FontAwesomeIcon
      icon={faShieldCheck as IconProp}
      style={{ fontSize: 12, color: highlight ? theme.palette.success.main : theme.palette.text.disabled, flexShrink: 0 }}
    />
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
      <InfoCard title="Maintenance Request" theme={theme}>
        <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.6 }}>
          Category: Operations
          <br />
          Description: Tracks field maintenance and repair work orders
        </Typography>
      </InfoCard>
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
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 2 }}>
          <StatusChip color="#2970FF" label="Open" badge="Initial" theme={theme} />
          <StatusChip color="#F79009" label="In Progress" theme={theme} />
          <StatusChip color="#B54708" label="Pending Review" theme={theme} />
          <StatusChip color="#F04438" label="On Hold" theme={theme} />
          <StatusChip color="#10B981" label="Completed" badge="Final" theme={theme} />
          <StatusChip color="#D92D20" label="Cancelled" badge="Final" theme={theme} />
        </Box>
        <Typography
          sx={{ fontSize: 12, fontWeight: 600, color: 'text.primary', mb: 1 }}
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
      </>
    );
  }

  if (content === 'notifs') {
    return (
      <>
        {[
          { trigger: 'Pending Review', audience: 'To: Supervisors + Assigned', channels: 'Via: Email, In-app' },
          { trigger: 'Completed', audience: 'To: Creator', channels: 'Via: Email, In-app, Push' },
        ].map((n) => (
          <InfoCard key={n.trigger} title={n.trigger} theme={theme}>
            <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.6 }}>
              {n.audience}<br />{n.channels}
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
            Category: Operations<br />
            9 fields &middot; 6 statuses &middot; 7 rules &middot; 2 notifications
          </Typography>
        </InfoCard>
        <InfoCard title="What this means" theme={theme}>
          <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.8 }}>
            &bull; Technicians: create + view only<br />
            &bull; Cost estimate hidden from Tech + Viewer<br />
            &bull; Equipment locked after completion<br />
            &bull; Only Supervisors can close tickets<br />
            &bull; Supervisors notified at Pending Review<br />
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
// Main component — stepper on top + context content below
// ---------------------------------------------------------------------------

interface WizardContextPanelProps {
  open: boolean;
  theme: Theme;
  steps: WizardStep[];
  currentStep: number;
  panelTitle: string;
  panelContent: string;
  /** Context content only shows after the step's chat finishes streaming. */
  isStepComplete: boolean;
}

const WizardContextPanel: React.FC<WizardContextPanelProps> = ({
  open,
  theme,
  steps,
  currentStep,
  panelTitle,
  panelContent,
  isStepComplete,
}) => {
  const isDark = theme.palette.mode === 'dark';
  const isLastStep = currentStep === steps.length - 1;

  return (
    <Box
      sx={{
        width: open ? '22%' : 0,
        minWidth: open ? 280 : 0,
        maxWidth: 400,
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
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          background: isDark
            ? alpha(theme.palette.background.paper, 0.6)
            : alpha(theme.palette.background.paper, 0.8),
          backdropFilter: 'blur(12px)',
        }}
      >
        {/* ---- Step tracker (top section) ---- */}
        <Box
          sx={{
            px: 2.5,
            pt: 2,
            pb: 2,
            borderBottom: `1px solid ${theme.palette.divider}`,
            flexShrink: 0,
          }}
        >
          <Typography
            variant="overline"
            sx={{
              fontSize: 12,
              fontWeight: 600,
              color: 'text.secondary',
              letterSpacing: 1,
              mb: 1,
              display: 'block',
            }}
          >
            Steps to follow
          </Typography>

          {/* Vertical stepper with connector lines */}
          {steps.map((st, i) => {
            const isDone = i < currentStep || (isLastStep && i === currentStep);
            const isActive = i === currentStep && !isLastStep;
            const isPending = i > currentStep;

            return (
              <Box key={i} sx={{ display: 'flex', gap: 1.5 }}>
                {/* Icon column + connector line */}
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  {/* Step circle */}
                  <Box
                    sx={{
                      width: 28,
                      height: 28,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      flexShrink: 0,
                      transition: 'all 0.3s ease',
                      ...(isDone
                        ? {
                            background: alpha(theme.palette.success.main, 0.15),
                            color: theme.palette.success.main,
                            border: `2px solid ${theme.palette.success.main}`,
                          }
                        : isActive
                          ? {
                              background: alpha(theme.palette.primary.main, 0.15),
                              color: theme.palette.primary.main,
                              border: `2px solid ${theme.palette.primary.main}`,
                            }
                          : {
                              background: 'transparent',
                              color: theme.palette.text.disabled,
                              border: `2px solid ${alpha(theme.palette.divider, 0.6)}`,
                            }),
                    }}
                  >
                    {isDone ? (
                      <FontAwesomeIcon icon={faCheck} style={{ fontSize: 13 }} />
                    ) : (
                      <FontAwesomeIcon
                        icon={STEP_ICONS[i] ?? (faCircle as IconProp)}
                        style={{ fontSize: 13 }}
                      />
                    )}
                  </Box>

                  {/* Connector line (skip for last step) */}
                  {i < steps.length - 1 && (
                    <Box
                      sx={{
                        width: 2,
                        flex: 1,
                        minHeight: 16,
                        background: isDone
                          ? theme.palette.success.main
                          : alpha(theme.palette.divider, 0.4),
                        transition: 'background 0.3s ease',
                      }}
                    />
                  )}
                </Box>

                {/* Label */}
                <Box sx={{ py: 0.25, pb: i < steps.length - 1 ? 1.5 : 0 }}>
                  <Typography
                    sx={{
                      fontSize: 14,
                      fontWeight: isActive ? 600 : isDone ? 500 : 400,
                      lineHeight: '28px',
                      color: isDone
                        ? theme.palette.success.main
                        : isActive
                          ? theme.palette.primary.main
                          : theme.palette.text.disabled,
                      transition: 'color 0.3s ease',
                    }}
                  >
                    {st.label}
                  </Typography>
                </Box>
              </Box>
            );
          })}
        </Box>

        {/* ---- Context content (only after step chat completes) ---- */}
        {isStepComplete && (
          <>
            <Box sx={{ px: 2.5, pt: 2, flexShrink: 0 }}>
              <Typography
                variant="overline"
                sx={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: 'text.secondary',
                  letterSpacing: 1,
                  mb: 1,
                  display: 'block',
                }}
              >
                {panelTitle}
              </Typography>
            </Box>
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
          </>
        )}
      </Box>
    </Box>
  );
};

export default React.memo(WizardContextPanel);
