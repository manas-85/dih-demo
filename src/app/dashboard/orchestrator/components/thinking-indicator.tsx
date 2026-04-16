'use client';

import React, { useState } from 'react';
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
}

const ThinkingIndicator: React.FC<ThinkingIndicatorProps> = ({
  content,
  theme,
  isLive,
}) => {
  const [expanded, setExpanded] = useState(false);
  const isKnownStatus = KNOWN_STATUSES.includes(content);

  // Known status — just spinner + label (inline, no collapsible)
  if (isKnownStatus) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1 }}>
        <CircularProgress
          size={14}
          thickness={5}
          sx={{ color: theme.palette.primary.main }}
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
          borderTop: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
          '&:hover': { background: alpha(theme.palette.action.hover, 0.04) },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, }}>
          {isLive ? (
            <CircularProgress
              size={12}
              thickness={5}
              sx={{ color: theme.palette.text.secondary }}
            />
          ) : (
            <FontAwesomeIcon
              icon={faBrain as IconProp}
              style={{ fontSize: 14, color: theme.palette.text.secondary }}
            />
          )}
          <Typography
            variant="body2"
            sx={{
              fontSize: 14,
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
            mx: 2,
            my: 1.5,
            p: 1.5,
            borderRadius: 1.5,
            background: alpha(theme.palette.text.primary, 0.03),
            border: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
          }}
        >
          <Typography
            variant="body2"
            sx={{
              fontSize: 12,
              color: theme.palette.text.secondary,
              whiteSpace: 'pre-wrap',
              lineHeight: 1.6,
            }}
          >
            {content}
          </Typography>
        </Box>
      </Collapse>
    </Box>
  );
};

export default React.memo(ThinkingIndicator);
