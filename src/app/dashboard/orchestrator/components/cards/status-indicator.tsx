'use client';

import React from 'react';
import {
  Box,
  Typography,
  CircularProgress,
  type Theme,
} from '@mui/material';
import type { ExecutionMode, StatusEventData } from '../../types/orchestrator';

const STATE_LABELS: Record<string, string> = {
  calling_tool: 'Calling tool',
  executing_tool: 'Executing tool',
  awaiting_confirmation: 'Awaiting confirmation',
  executing_command: 'Executing confirmed action',
  cancelling: 'Stopping',
};

/** Props for the lightweight status badge showing current tool execution state. */
interface StatusIndicatorProps {
  status: StatusEventData;
  theme: Theme;
  /** Drives spinner color — pink for orchestrate, blue for copilot. */
  executionMode?: ExecutionMode;
}

const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status, theme, executionMode }) => {
  const label = STATE_LABELS[status.state] || status.state;
  const accent = (executionMode === 'copilot'
    ? theme.palette.info
    : theme.palette.primary
  ).main;

  const text = `${label}${status.tool ? `: ${status.tool}` : ''}`;

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 1.5, py: 1.5 }}>
      <CircularProgress size={14} thickness={5} sx={{ color: accent }} />
      <Typography
        variant="body2"
        sx={{
          fontSize: 14,
          fontWeight: 500,
          fontStyle: 'italic',
          color: theme.palette.text.secondary,
        }}
      >
        {text}
        <Box
          component="span"
          sx={{
            '&::after': {
              content: '"..."',
              display: 'inline-block',
              width: '1.5em',
              textAlign: 'left',
              '@keyframes dots': {
                '0%': { content: '""' },
                '25%': { content: '"."' },
                '50%': { content: '".."' },
                '75%, 100%': { content: '"..."' },
              },
              animation: 'dots 1.2s steps(1) infinite',
            },
          }}
        />
      </Typography>
    </Box>
  );
};

export default React.memo(StatusIndicator);
