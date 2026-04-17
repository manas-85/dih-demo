'use client';

import React from 'react';
import {
  Box,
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
  faArrowLeft,
  faSidebar,
  faSidebarFlip,
  faArrowsRotate,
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
  onClose?: () => void;
  messagesRemaining?: number | null;
  onResetQuota?: () => void;
  /** Hide the step chip until the wizard journey has started. */
  showStepChip?: boolean;
}

const WizardToolbar: React.FC<WizardToolbarProps> = ({
  theme,
  currentStep,
  totalSteps,
  stepLabel,
  onReset,
  onTogglePanel,
  isPanelOpen,
  isMobile,
  onClose,
  messagesRemaining,
  onResetQuota,
  showStepChip = true,
}) => {
  const quotaColor =
    messagesRemaining == null
      ? theme.palette.text.secondary
      : messagesRemaining > 10
        ? theme.palette.success.main
        : messagesRemaining > 0
          ? theme.palette.warning.main
          : theme.palette.error.main;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        py: 2,
        flexShrink: 0,
      }}
    >
      {/* Left: go back + step chip */}
      <Stack direction="row" gap={1} alignItems="center">
        {onClose && (
          <Tooltip title="Go back to listing">
            <IconButton
              size="small"
              onClick={onClose}
              sx={{
                color: 'text.secondary',
                '&:hover': {
                  color: 'primary.main',
                  background: alpha(theme.palette.primary.main, 0.08),
                },
              }}
            >
              <FontAwesomeIcon
                icon={faArrowLeft as IconProp}
                style={{ fontSize: 18 }}
              />
            </IconButton>
          </Tooltip>
        )}
        {showStepChip && (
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
        )}
      </Stack>

      {/* Right: actions */}
      <Stack direction="row" gap={0.5} alignItems="center">

        {/* {messagesRemaining != null && (
          <Chip
            size="small"
            label={`Requests : ${messagesRemaining} left`}
            sx={{
              height: 32,
              px: 1,
              fontSize: 14,
              fontWeight: 600,
              background: alpha(quotaColor, 0.1),
              color: quotaColor,
            }}
          />
        )} */}

        {/* <Tooltip title="Reset Request Count">
          <IconButton
            size="small"
            onClick={onResetQuota}
            sx={{
              color: 'text.secondary',
              '&:hover': {
                color: 'primary.main',
                background: alpha(theme.palette.primary.main, 0.08),
              },
            }}
          >
            <FontAwesomeIcon
              icon={faArrowsRotate as IconProp}
              style={{ fontSize: 18 }}
            />
          </IconButton>
        </Tooltip> */}

        {messagesRemaining != null && (<Tooltip title="Reset wizard">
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
        </Tooltip>)}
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
                icon={(isPanelOpen ? faSidebarFlip : faSidebar) as IconProp}
                style={{ fontSize: 18 }}
              />
            </IconButton>
          </Tooltip>
        )}
      </Stack>
    </Box>
  );
};

export default React.memo(WizardToolbar);
