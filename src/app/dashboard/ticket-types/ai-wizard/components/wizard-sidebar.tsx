'use client';

import React from 'react';
import {
  Box,
  Typography,
  LinearProgress,
  Stack,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck,
  faCircle,
  faRocket,
  faGear,
  faShieldCheck,
  faCircleExclamation,
  faBell,
  faCircleCheck,
} from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { WizardStep } from '../utils/wizard-data';

// ---------------------------------------------------------------------------
// Step icons — one per wizard step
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
// Component
// ---------------------------------------------------------------------------

interface WizardSidebarProps {
  theme: Theme;
  steps: WizardStep[];
  currentStep: number;
  progressPct: number;
  isComplete: boolean;
  onJumpTo: (idx: number) => void;
}

const WizardSidebar: React.FC<WizardSidebarProps> = ({
  theme,
  steps,
  currentStep,
  progressPct,
  isComplete,
  onJumpTo,
}) => {
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box
      sx={{
        width: 230,
        flexShrink: 0,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRight: `1px solid ${theme.palette.divider}`,
        background: isDark
          ? alpha(theme.palette.background.paper, 0.6)
          : alpha(theme.palette.background.paper, 0.8),
        backdropFilter: 'blur(12px)',
      }}
    >
      <Typography
        variant="overline"
        sx={{
          px: 2.5,
          pt: 2.5,
          pb: 1,
          fontSize: 14,
          fontWeight: 600,
          color: 'text.secondary',
          letterSpacing: 0.8,
        }}
      >
        AI-Powered Wizard
      </Typography>

      {/* Step list */}
      <Box sx={{ flex: 1, overflowY: 'auto', px: 0.5 }}>
        {steps.map((st, i) => {
          const isDone = i < currentStep;
          const isActive = i === currentStep;

          return (
            <Box
              key={i}
              onClick={() => onJumpTo(i)}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                px: 1.5,
                py: 1,
                cursor: 'pointer',
                // borderRight: `3px solid ${
                //   isActive ? theme.palette.primary.main : 'transparent'
                // }`,
                color: isDone
                  ? theme.palette.success.main
                  : isActive
                    ? theme.palette.primary.main
                    : theme.palette.text.secondary,
                fontWeight: isActive ? 600 : 400,
                background: isActive
                  ? alpha(theme.palette.primary.main, 0.06)
                  : 'transparent',
                transition: 'all 0.2s ease',
                borderRadius: '12px',
                '&:hover': {
                  background: alpha(theme.palette.action.hover, 0.04),
                  borderRadius: '12px',
                },
              }}
            >
              {/* Step circle */}
              <Box
                sx={{

                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 14,
                  fontWeight: 700,
                  flexShrink: 0,
                  transition: 'all 0.3s ease',
                  ...(isDone
                    ? {
                      background: alpha(theme.palette.success.main, 0.12),
                      color: theme.palette.success.main,
                      border: `1.5px solid ${theme.palette.success.main}`,
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                    }
                    : isActive
                      ? {
                        // background: alpha(theme.palette.primary.main, 0.12),
                        color: theme.palette.primary.main,
                        // border: `1.5px solid ${theme.palette.primary.main}`,
                      }
                      : {
                        background: 'transparent',
                        color: theme.palette.text.disabled,
                        // border: `1.5px solid ${theme.palette.divider}`,
                      }),
                }}
              >
                {isDone ? (
                  <FontAwesomeIcon icon={faCheck} style={{ fontSize: 14 }} />
                ) : (
                  <FontAwesomeIcon
                    icon={STEP_ICONS[i] ?? (faCircle as IconProp)}
                    style={{ fontSize: 18 }}
                  />
                )}
              </Box>

              <Typography
                sx={{ fontSize: 14, fontWeight: 'inherit', color: 'inherit' }}
              >
                {st.label}
              </Typography>
            </Box>
          );
        })}
      </Box>

      {/* Progress footer */}
      {/* <Box
        sx={{
          px: 2.5,
          py: 1.5,
          borderTop: `1px solid ${theme.palette.divider}`,
          flexShrink: 0,
        }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
        >
          <Typography sx={{ fontSize: 14, color: 'text.secondary' }}>
            Progress
          </Typography>
          <Typography
            sx={{ fontSize: 14, color: 'text.secondary', fontWeight: 600 }}
          >
            {progressPct}%
          </Typography>
        </Stack>
        <LinearProgress
          variant="determinate"
          value={progressPct}
          sx={{
            mt: 0.75,
            height: 5,
            borderRadius: 3,
            background: alpha(theme.palette.primary.main, 0.1),
            '& .MuiLinearProgress-bar': {
              borderRadius: 3,
              background: isComplete
                ? theme.palette.success.main
                : theme.palette.primary.main,
              transition: 'transform 0.5s ease',
            },
          }}
        />
      </Box> */}
    </Box>
  );
};

export default React.memo(WizardSidebar);
