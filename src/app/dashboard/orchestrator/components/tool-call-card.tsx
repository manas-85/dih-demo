'use client';

import React, { useState } from 'react';
import {
  Box,
  Typography,
  Chip,
  Collapse,
  Stack,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faGear, faCircleCheck } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { ToolCallEventData, ToolResultEventData } from '../types/orchestrator';

interface ToolCallCardProps {
  toolCalls: ToolCallEventData[];
  toolResults: ToolResultEventData[];
  theme: Theme;
}

const ToolCallCard: React.FC<ToolCallCardProps> = ({ toolCalls, toolResults, theme }) => {
  const [expanded, setExpanded] = useState(false);

  if (toolCalls.length === 0) return null;

  const resultMap = new Map(toolResults.map((r) => [r.call_id, r]));

  return (
    <Box
      sx={{
        overflow: 'hidden',
      }}
    >
      {/* Toggle header */}
      <Box
        onClick={() => setExpanded((p) => !p)}
        sx={{
          px: 2,
          py: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          borderTop: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
          '&:hover': { background: alpha(theme.palette.action.hover, 0.04) },
        }}
      >
        <Stack direction="row" alignItems="center" gap={1}>
          <FontAwesomeIcon
            icon={faGear as IconProp}
            style={{ fontSize: 14, color: theme.palette.text.secondary }}
          />
          <Typography sx={{ fontSize: 14, fontWeight: 600, color: 'text.secondary' }}>
            {toolCalls.length} tool call{toolCalls.length !== 1 ? 's' : ''}
          </Typography>
        </Stack>
        <FontAwesomeIcon
          icon={faChevronDown as IconProp}
          style={{
            fontSize: 12,
            color: theme.palette.text.disabled,
            transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
          }}
        />
      </Box>

      <Collapse in={expanded}>
        <Box sx={{ borderTop: `1px solid ${theme.palette.divider}` }}>
          {toolCalls.map((tc) => {
            const result = resultMap.get(tc.call_id);
            let parsedContent: any = null;
            if (result) {
              try { parsedContent = JSON.parse(result.content); } catch { parsedContent = result.content; }
            }

            return (
              <Box
                key={tc.call_id}
                sx={{
                  px: 2,
                  py: 1.25,
                  borderBottom: `1px solid ${alpha(theme.palette.divider, 0.4)}`,
                  '&:last-child': { borderBottom: 'none' },
                }}
              >
                <Stack direction="row" alignItems="center" gap={1} mb={0.75}>
                  <Chip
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
                  {result && (
                    <FontAwesomeIcon
                      icon={faCircleCheck as IconProp}
                      style={{ fontSize: 12, color: theme.palette.success.main }}
                    />
                  )}
                </Stack>

                {/* Args */}
                <Typography
                  component="pre"
                  sx={{
                    fontSize: 12,
                    color: 'text.secondary',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-all',
                    lineHeight: 1.5,
                    m: 0,
                    p: 1,
                    borderRadius: 1,
                    background: alpha(theme.palette.text.primary, 0.03),
                  }}
                >
                  {JSON.stringify(tc.args, null, 2)}
                </Typography>

                {/* Result */}
                {result && (
                  <Box sx={{ mt: 1 }}>
                    <Typography sx={{ fontSize: 12, fontWeight: 600, color: 'success.main', mb: 0.5 }}>
                      Result
                    </Typography>
                    <Typography
                      component="pre"
                      sx={{
                        fontSize: 12,
                        color: 'text.secondary',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-all',
                        lineHeight: 1.5,
                        m: 0,
                        p: 1,
                        borderRadius: 1,
                        background: alpha(theme.palette.success.main, 0.04),
                      }}
                    >
                      {typeof parsedContent === 'string'
                        ? parsedContent
                        : JSON.stringify(parsedContent, null, 2)}
                    </Typography>
                  </Box>
                )}
              </Box>
            );
          })}
        </Box>
      </Collapse>
    </Box>
  );
};

export default React.memo(ToolCallCard);
