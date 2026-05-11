'use client';

import React, { useState } from 'react';
import Markdown from 'react-markdown';
import {
  Box,
  Typography,
  CircularProgress,
  Collapse,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faBrain } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { ExecutionMode } from '../../types/orchestrator';

const KNOWN_STATUSES = [
  'Running tools...',
  'Processing confirmed action...',
  'Processing...',
];

interface ThinkingIndicatorProps {
  content: string;
  theme: Theme;
  /** true = still streaming thinking content (show spinner). false/undefined = finished. */
  isLive?: boolean;
  /** Drives the spinner color — pink for orchestrate, blue for copilot. */
  executionMode?: ExecutionMode;
  /** When true the parent message is still streaming — hides the border. */
  isStreaming?: boolean;
  /** Extra content rendered inside the collapsible area, after the thinking text. */
  children?: React.ReactNode;
}

const ThinkingIndicator: React.FC<ThinkingIndicatorProps> = ({
  content,
  theme,
  isLive,
  executionMode,
  isStreaming,
  children,
}) => {
  const [expanded, setExpanded] = useState(false);
  const isKnownStatus = KNOWN_STATUSES.includes(content);
  const accent =
    executionMode === 'copilot'
      ? theme.palette.info.main
      : theme.palette.primary.main;

  // Known status — just spinner + label (inline, no collapsible)
  if (isKnownStatus) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1 }}>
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
          {content}
        </Typography>
      </Box>
    );
  }

  // LLM reasoning — collapsible block inside the bubble
  return (
    <Box>
      <Box
        onClick={() => setExpanded((p) => !p)}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          py: 1,
          cursor: 'pointer',
          background: alpha(theme.palette.action.hover, 0.02),
          borderTop: isStreaming ? 'none' : `4px solid ${alpha(theme.palette.text.secondary, 0.2)}`,
          borderBottom: expanded
            ? `1px solid ${alpha(theme.palette.text.secondary, 0.2)}`
            : isStreaming ? 'none' : `4px solid ${alpha(theme.palette.text.secondary, 0.2)}`,
          transition: 'border-color 0.2s ease',
          '&:hover': { background: alpha(theme.palette.action.hover, 0.04) },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, }}>
          {isLive ? (
            <CircularProgress
              size={14}
              thickness={6}
              sx={{ color: theme.palette.text.secondary }}
            />
          ) : (
            <FontAwesomeIcon
              icon={faBrain as IconProp}
              style={{ fontSize: 16, color: theme.palette.text.secondary }}
            />
          )}
          <Typography
            variant="body2"
            sx={{
              fontSize: 16,
              fontWeight: 600,
              color: 'text.secondary',
            }}
          >
            {isLive ? 'Thinking\u2026' : 'Thought process'}
          </Typography>
        </Box>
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
        <Box
          sx={{
            px: 2,
            pt: 1.5,
            pb: 1.5,
            fontSize: 14,
            color: theme.palette.text.secondary,
            lineHeight: 1.6,
            '& p': { m: 0, mb: 1, '&:last-child': { mb: 0 } },
            '& pre': {
              p: 1,
              borderRadius: 1,
              overflow: 'auto',
              background: alpha(theme.palette.text.primary, 0.04),
            },
            '& code': { fontSize: 14 },
            '& ul, & ol': { m: 0, pl: 2.5 },
          }}
        >
          <Markdown>{content}</Markdown>
        </Box>
        {children}
      </Collapse>
    </Box>
  );
};

export default React.memo(ThinkingIndicator);
