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
};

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

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.75 }}>
      <CircularProgress
        size={14}
        thickness={5}
        sx={{ color: accent }}
      />
      <Typography
        variant="body2"
        sx={{
          fontSize: 14,
          color: theme.palette.text.secondary,
          fontStyle: 'italic',
        }}
      >
        {label}
        {status.tool ? `: ${status.tool}` : ''}
        &hellip;
      </Typography>
    </Box>
  );
};

export default React.memo(StatusIndicator);
