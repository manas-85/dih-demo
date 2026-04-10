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
import type { ToolCallEventData, ToolResultEventData } from '../types/orchestrator';

interface ToolCallCardProps {
  toolCalls: ToolCallEventData[];
  toolResults: ToolResultEventData[];
  theme: Theme;
}

const ToolCallCard: React.FC<ToolCallCardProps> = ({ toolCalls, toolResults, theme }) => {
  if (toolCalls.length === 0) return null;

  const completedIds = new Set(toolResults.map((r) => r.call_id));
  const allDone = toolCalls.every((tc) => completedIds.has(tc.call_id));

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
          {toolCalls.length} tool call{toolCalls.length !== 1 ? 's' : ''}
        </Typography>
      </Stack>

      {/* One chip per tool name */}
      {toolCalls.map((tc, idx) => (
        <Chip
          key={tc.call_id ?? idx}
          size="small"
          label={tc.name}
          sx={{
            height: 22,
            fontSize: 12,
            fontWeight: 600,
            background: alpha(theme.palette.primary.main, 0.1),
            color: theme.palette.primary.main,
          }}
        />
      ))}
    </Box>
  );
};

export default React.memo(ToolCallCard);
