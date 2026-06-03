'use client';

import React from 'react';
import {
  Box,
  Typography,
  Chip,
  LinearProgress,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck } from '@fortawesome/pro-regular-svg-icons';
import { faSpinner } from '@fortawesome/pro-regular-svg-icons';
import type { ExecutionMode, ProgressEventData } from '../../types/orchestrator';
import { fluid } from '@/lib/utils/fluid';

/** Props for the step-progress card showing the current execution pipeline. */
interface ProgressCardProps {
  progress: ProgressEventData;
  theme: Theme;
  /** Drives accent color — pink for orchestrate, blue for copilot. */
  executionMode?: ExecutionMode;
}

const ProgressCard: React.FC<ProgressCardProps> = ({ progress, theme, executionMode }) => {
  const { title, steps, active_step } = progress;
  const totalSteps = steps.length;
  const completedSteps = active_step + 1; // active_step is 0-based, steps up to it are done
  const isComplete = completedSteps >= totalSteps;
  const percent = Math.round((completedSteps / totalSteps) * 100);
  const accent = (executionMode === 'copilot'
    ? theme.palette.info
    : theme.palette.primary
  ).main;

  return (
    <Box
      sx={{
        mt: 1.5,
        borderRadius: 2.5,
        border: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
        overflow: 'hidden',
        background: theme.palette.background.paper,
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: 2,
          py: 1.25,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Typography
          variant="caption"
          sx={{
            fontWeight: 700,
            color: theme.palette.text.primary,
            letterSpacing: 0.8,
            textTransform: 'uppercase',
            fontSize: fluid.font(13, 14),
          }}
        >
          {title}
        </Typography>
        <Chip
          size="small"
          label={isComplete ? 'complete' : 'in progress'}
          sx={{
            height: 22,
            fontSize: 12,
            fontWeight: 600,
                        background: isComplete
              ? alpha(theme.palette.success.main, 0.1)
              : alpha(theme.palette.warning.main, 0.1),
            color: isComplete
              ? theme.palette.success.main
              : theme.palette.warning.main,
          }}
        />
      </Box>

      {/* Progress bar */}
      <Box sx={{ px: 2, pt: 1.5, pb: 0.5 }}>
        <LinearProgress
          variant="determinate"
          value={percent}
          sx={{
            height: 6,
            borderRadius: 3,
            background: alpha(accent, 0.1),
            '& .MuiLinearProgress-bar': {
              borderRadius: 3,
              background: isComplete
                ? theme.palette.success.main
                : accent,
              transition: 'transform 0.6s ease',
            },
          }}
        />
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            textAlign: 'right',
            mt: 0.5,
            fontSize: fluid.font(13, 14),
                        color: theme.palette.text.secondary,
          }}
        >
          {percent}%
        </Typography>
      </Box>

      {/* Steps */}
      <Box sx={{ px: 1, pb: 1.5 }}>
        {steps.map((step, i) => {
          const isDone = i < completedSteps;
          const isActive = i === active_step && !isComplete;
          const isPending = i > active_step;

          return (
            <Box
              key={i}
              sx={{
                px: 1,
                py: 0.75,
                display: 'flex',
                alignItems: 'center',
                gap: 1.25,
                opacity: isPending ? 0.35 : 1,
                transition: 'opacity 0.4s ease',
              }}
            >
              {/* Step indicator */}
              <Box
                sx={{
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  fontSize: 12,
                  fontWeight: 700,
                  transition: 'all 0.3s ease',
                  background: isDone
                    ? alpha(theme.palette.success.main, 0.12)
                    : isActive
                      ? alpha(accent, 0.12)
                      : 'transparent',
                  color: isDone
                    ? theme.palette.success.main
                    : isActive
                      ? accent
                      : theme.palette.text.disabled,
                  border: `1.5px solid ${
                    isDone
                      ? theme.palette.success.main
                      : isActive
                        ? accent
                        : theme.palette.divider
                  }`,
                }}
              >
                {isDone ? (
                  <FontAwesomeIcon icon={faCheck} style={{ fontSize: 12 }} />
                ) : isActive ? (
                  <FontAwesomeIcon
                    icon={faSpinner}
                    style={{ fontSize: 12 }}
                    className="fa-spin"
                  />
                ) : null}
              </Box>

              {/* Label + detail */}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  component="span"
                  sx={{
                    fontSize: fluid.font(13, 14),
                    fontWeight: 600,
                    color: isDone || isActive
                      ? theme.palette.text.primary
                      : theme.palette.text.disabled,
                  }}
                >
                  {step.label}
                </Typography>
                {(isDone || isActive) && (
                  <Typography
                    component="span"
                    sx={{
                      fontSize: fluid.font(13, 14),
                                            color: theme.palette.text.secondary,
                      ml: 1,
                    }}
                  >
                    {step.detail}
                  </Typography>
                )}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export default React.memo(ProgressCard);
