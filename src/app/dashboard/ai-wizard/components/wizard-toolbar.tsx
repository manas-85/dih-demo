'use client';

import React from 'react';
import {
  Box,
  Typography,
  IconButton,
  Chip,
  Tooltip,
  Stack,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faWandMagicSparkles,
  faRotateLeft,
  faExpand,
  faCompress,
} from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

interface WizardToolbarProps {
  theme: Theme;
  currentStep: number;
  totalSteps: number;
  stepLabel: string;
  progressPct: number;
  isComplete: boolean;
  onReset: () => void;
  onTogglePanel: () => void;
  isPanelOpen: boolean;
  isMobile: boolean;
}

const WizardToolbar: React.FC<WizardToolbarProps> = ({
  theme,
  currentStep,
  totalSteps,
  stepLabel,
  progressPct,
  isComplete,
  onReset,
  onTogglePanel,
  isPanelOpen,
  isMobile,
}) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      py: 2,
      flexShrink: 0,
    }}
  >
    {/* Left: step + progress chips */}
    <Stack direction="row" gap={1.5} alignItems="center">
      <Chip
        size="small"
        icon={
          <FontAwesomeIcon
            icon={faWandMagicSparkles as IconProp}
            style={{ fontSize: 14 }}
          />
        }
        label={`Step ${currentStep + 1} of ${totalSteps}: ${stepLabel}`}
        sx={{
          height: 32,
          px: 1,
          fontSize: 14,
          fontWeight: 600,
          background: alpha(theme.palette.primary.main, 0.1),
          color: theme.palette.primary.main,
          '& .MuiChip-icon': { color: theme.palette.primary.main },
        }}
      />
      {/* <Chip
        size="small"
        label={isComplete ? 'Complete' : `${progressPct}%`}
        sx={{
          height: 32,
          px: 1,
          fontSize: 14,
          fontWeight: 600,
          background: isComplete
            ? alpha(theme.palette.success.main, 0.1)
            : alpha(theme.palette.warning.main, 0.1),
          color: isComplete
            ? theme.palette.success.main
            : theme.palette.warning.main,
        }}
      /> */}
    </Stack>

    {/* Right: actions */}
    <Stack direction="row" gap={0.5} alignItems="center">
      <Tooltip title="Reset wizard">
        <IconButton
          size="small"
          onClick={onReset}
          sx={{
            color: 'text.secondary',
            '&:hover': {
              color: 'primary.main',
              background: alpha(theme.palette.primary.main, 0.08),
            },
          }}
        >
          <FontAwesomeIcon
            icon={faRotateLeft as IconProp}
            style={{ fontSize: 18 }}
          />
        </IconButton>
      </Tooltip>
      {!isMobile && (
        <Tooltip title={isPanelOpen ? 'Hide panel' : 'Show panel'}>
          <IconButton
            size="small"
            onClick={onTogglePanel}
            sx={{
              color: 'text.secondary',
              '&:hover': {
                color: 'primary.main',
                background: alpha(theme.palette.primary.main, 0.08),
              },
            }}
          >
            <FontAwesomeIcon
              icon={(isPanelOpen ? faCompress : faExpand) as IconProp}
              style={{ fontSize: 18 }}
            />
          </IconButton>
        </Tooltip>
      )}
    </Stack>
  </Box>
);

export default React.memo(WizardToolbar);
