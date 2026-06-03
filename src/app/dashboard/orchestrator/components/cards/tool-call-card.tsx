'use client';

import React, { useMemo } from 'react';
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
} from '../../types/orchestrator';
import { fluid } from '@/lib/utils/fluid';

/** Props for the tool execution card displaying tool names, arguments, and JSON results. */
interface ToolCallCardProps {
  toolCalls: ToolCallEventData[];
  toolResults: ToolResultEventData[];
  theme: Theme;
  /** Drives the tool-name chip color — pink for orchestrate, blue for copilot. */
  executionMode?: ExecutionMode;
  /** When true the parent message is still streaming — hides the border. */
  isStreaming?: boolean;
}

const ToolCallCard: React.FC<ToolCallCardProps> = ({
  toolCalls,
  toolResults,
  theme,
  executionMode,
  isStreaming,
}) => {
  if (toolResults.length === 0) return null;

  const allDone = toolCalls.length > 0 && toolCalls.every((tc) => toolResults.some((r) => r.call_id === tc.call_id));
  const accent =
    executionMode === 'copilot'
      ? theme.palette.info.main
      : theme.palette.primary.main;

  const grouped = useMemo(
    () => toolResults.reduce<{ name: string; count: number }[]>((acc, tr) => {
      const existing = acc.find((g) => g.name === tr.name);
      if (existing) {
        existing.count += 1;
      } else {
        acc.push({ name: tr.name, count: 1 });
      }
      return acc;
    }, []),
    [toolResults],
  );

  const statusColor = allDone ? theme.palette.success.main : accent;

  return (
    <Box
      sx={{
        px: 2,
        py: 1.5,
        borderTop: isStreaming ? 'none' : `1px solid ${alpha(theme.palette.text.secondary,0.2)}`,
        background: 'transparent',
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        flexWrap: 'wrap',
        transition: 'all 0.3s ease',
      }}
    >
      {/* Icon + count */}
      <Stack direction="row" alignItems="center" gap={0.75}>
        <FontAwesomeIcon
          icon={(allDone ? faCircleCheck : faGear) as IconProp}
          style={{
            fontSize: 16,
            color: statusColor,
          }}
        />
        <Typography sx={{ fontSize: fluid.font(13, 14), fontWeight: 600, color: statusColor }}>
          {toolResults.length} tool result{toolResults.length !== 1 ? 's' : ''}
        </Typography>
      </Stack>

      {/* One chip per unique tool name, with count when > 1 */}
      {grouped.map((g) => (
        <Chip
          key={g.name}
          size="small"
          label={g.count > 1 ? `${g.name} × ${g.count}` : g.name}
          sx={{
            height: 22,
            fontSize: 12,
            fontWeight: 600,
            background: alpha(accent, 0.1),
            color: accent,
            border: `1px solid ${alpha(accent, 0.2)}`,
            borderRadius: '6px',
            '& .MuiChip-label': { px: 1 },
            transition: 'all 0.2s ease',
          }}
        />
      ))}
    </Box>
  );
};

export default React.memo(ToolCallCard);
