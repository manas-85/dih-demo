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

/** Props for the thinking indicator showing markdown reasoning content with an expandable toggle. */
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

  if (isKnownStatus || isLive) {
    const label = isKnownStatus ? content.replace(/\.{3}$/, '') : 'Thinking';
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          py: 1.5,
          px: 1.5,
        }}
      >
        <CircularProgress size={14} thickness={5} sx={{ color: accent }} />
        <Typography
          variant="body2"
          sx={{
            fontSize: 14,
            fontWeight: 500,
            fontStyle: 'italic',
            color: 'text.secondary',
            '& .dots': {
              '@keyframes dotPulse': {
                '0%': { content: '""' },
                '25%': { content: '"."' },
                '50%': { content: '".."' },
                '75%': { content: '"..."' },
              },
            },
          }}
        >
          {label}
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
  }

  return (
    <Box
      sx={{
        borderTop: isStreaming ? 'none' : `1px solid ${alpha(theme.palette.text.secondary, 0.15)}`,
        background: 'transparent',
        transition: 'background 0.25s ease',
      }}
    >
      {/* Clickable header */}
      <Box
        onClick={() => setExpanded((p) => !p)}
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          py: 1.25,
          cursor: 'pointer',
          transition: 'background 0.2s ease',
          '&:hover': { background: alpha(accent, 0.06) },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {isLive ? (
            <CircularProgress
              size={14}
              thickness={6}
              sx={{ color: accent }}
            />
          ) : (
            <FontAwesomeIcon
              icon={faBrain as IconProp}
              style={{ fontSize: 16, color: accent }}
            />
          )}
          <Typography
            variant="body2"
            sx={{
              fontSize: 14,
              fontWeight: 600,
              color: accent,
            }}
          >
            {isLive ? 'Thinking…' : 'Thought process'}
          </Typography>
        </Box>
        <FontAwesomeIcon
          icon={faChevronDown as IconProp}
          style={{
            fontSize: 12,
            color: accent,
            opacity: expanded ? 1 : 0.5,
            transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease, opacity 0.2s ease',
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
            fontStyle: 'italic',
            color: theme.palette.text.secondary,
            lineHeight: 1.7,
            borderTop: `1px solid ${alpha(accent, 0.15)}`,
            '& p': { m: 0, mb: 1, '&:last-child': { mb: 0 } },
            '& pre': {
              p: 1,
              borderRadius: 1,
              overflow: 'auto',
              background: alpha(theme.palette.text.primary, 0.04),
              border: `1px solid ${theme.palette.divider}`,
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
