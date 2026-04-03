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
import { faChevronDown } from '@fortawesome/pro-regular-svg-icons';

const KNOWN_STATUSES = [
  'Running tools...',
  'Processing confirmed action...',
  'Processing...',
];

interface ThinkingIndicatorProps {
  content: string;
  theme: Theme;
}

const ThinkingIndicator: React.FC<ThinkingIndicatorProps> = ({
  content,
  theme,
}) => {
  const [expanded, setExpanded] = useState(false);
  const isKnownStatus = KNOWN_STATUSES.includes(content);

  // Known status — just spinner + label
  if (isKnownStatus) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 0.75 }}>
        <CircularProgress
          size={14}
          thickness={5}
          sx={{ color: theme.palette.primary.main }}
        />
        <Typography
          variant="body2"
          sx={{
            fontSize: 13,
            color: theme.palette.text.secondary,
            fontStyle: 'italic',
          }}
        >
          {content}
        </Typography>
      </Box>
    );
  }

  // LLM reasoning — collapsible
  return (
    <Box sx={{ py: 0.5 }}>
      <Box
        onClick={() => setExpanded((p) => !p)}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          cursor: 'pointer',
          '&:hover': { opacity: 0.8 },
        }}
      >
        <CircularProgress
          size={14}
          thickness={5}
          sx={{ color: theme.palette.primary.main }}
        />
        <Typography
          variant="body2"
          sx={{
            fontSize: 13,
            fontWeight: 500,
            color: theme.palette.text.secondary,
          }}
        >
          Thinking&hellip;
        </Typography>
        <FontAwesomeIcon
          icon={faChevronDown}
          style={{
            fontSize: 10,
            color: theme.palette.text.secondary,
            transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
          }}
        />
      </Box>

      <Collapse in={expanded}>
        <Box
          sx={{
            mt: 1,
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
              fontFamily: 'monospace',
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
