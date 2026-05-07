'use client';

import React from 'react';
import { Box, type Theme } from '@mui/material';
import type { ExecutionMode } from '../types/orchestrator';

interface UserBubbleProps {
  content: string;
  theme: Theme;
  /** Drives bubble background — pink for orchestrate, blue for copilot. */
  executionMode?: ExecutionMode;
}

const UserBubble: React.FC<UserBubbleProps> = ({ content, theme, executionMode }) => {
  const palette =
    executionMode === 'copilot' ? theme.palette.info : theme.palette.primary;
  return (
    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2.5 }}>
      <Box
        sx={{
          maxWidth: '70%',
          px: 2,
          py: 1.25,
          borderRadius: '16px 16px 4px 16px',
          background: palette.main,
          color: palette.contrastText,
          fontSize: 16,
          // lineHeight: 1.6,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          transition: 'background 0.2s ease',
        }}
      >
        {content}
      </Box>
    </Box>
  );
};

export default React.memo(UserBubble);
