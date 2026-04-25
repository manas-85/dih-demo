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
import { faGear, faCircleCheck } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type {
  ExecutionMode,
  ToolCallEventData,
  ToolResultEventData,
} from '../types/orchestrator';

interface ToolCallCardProps {
  toolCalls: ToolCallEventData[];
  toolResults: ToolResultEventData[];
  theme: Theme;
  /** Drives the tool-name chip color — pink for orchestrate, blue for copilot. */
  executionMode?: ExecutionMode;
}

const ToolCallCard: React.FC<ToolCallCardProps> = ({
  toolCalls,
  toolResults,
  theme,
  executionMode,
}) => {
  if (toolResults.length === 0) return null;

  const allDone = toolCalls.length > 0 && toolCalls.every((tc) => toolResults.some((r) => r.call_id === tc.call_id));
  const accent =
    executionMode === 'copilot'
      ? theme.palette.info.main
      : theme.palette.primary.main;

  return (
    <Box
      sx={{
        px: 2,
        py: 1,
        borderTop: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        flexWrap: 'wrap',
      }}
    >
      {/* Icon + count */}
      <Stack direction="row" alignItems="center" gap={0.75}>
        <FontAwesomeIcon
          icon={(allDone ? faCircleCheck : faGear) as IconProp}
          style={{
            fontSize: 13,
            color: allDone ? theme.palette.success.main : theme.palette.text.secondary,
          }}
        />
        <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'text.secondary' }}>
          {toolResults.length} tool result{toolResults.length !== 1 ? 's' : ''}
        </Typography>
      </Stack>

      {/* One chip per tool result name */}
      {toolResults.map((tr, idx) => (
        <Chip
          key={tr.call_id ?? idx}
          size="small"
          label={tr.name}
          sx={{
            height: 22,
            fontSize: 12,
            fontWeight: 600,
            background: alpha(accent, 0.1),
            color: accent,
            transition: 'background 0.2s ease, color 0.2s ease',
          }}
        />
      ))}
    </Box>
  );
};

export default React.memo(ToolCallCard);
