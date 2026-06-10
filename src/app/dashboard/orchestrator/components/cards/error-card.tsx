'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faRotateRight } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { ErrorEventData } from '../../types/orchestrator';
import { COUNTDOWN_INTERVAL_MS } from '../../constants';

/** Props for the error card that displays backend errors with an optional retry countdown. */
interface ErrorCardProps {
  /** Error payload from the SSE `error` event. */
  error: ErrorEventData;
  /** MUI theme instance for palette access. */
  theme: Theme;
  /** Callback fired when the user clicks Retry (disabled while countdown is active). */
  onRetry?: () => void;
}

const ErrorCard: React.FC<ErrorCardProps> = ({ error, theme, onRetry }) => {
  const [countdown, setCountdown] = useState(error.retry_after_seconds ?? 0);
  const hasRetry = (error.retry_after_seconds ?? 0) > 0;

  useEffect(() => {
    if (!hasRetry || countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, COUNTDOWN_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [hasRetry, countdown]);

  const handleRetry = useCallback(() => {
    if (countdown > 0) return;
    onRetry?.();
  }, [countdown, onRetry]);

  return (
    <Box
      sx={{
        mt: 1.5,
        borderRadius: '4px 16px 16px 16px',
        background: theme.palette.background.paper,
        border: `1px solid ${theme.palette.divider}`,
        overflow: 'hidden',
      }}
    >
      {/* Title */}
      <Box
        sx={{
          px: 2,
          py: 1.25,
          borderBottom: `2px solid ${theme.palette.error.main}`,
        }}
      >
        <Typography sx={{ fontSize: 14, fontWeight: 700, color: 'text.primary' }}>
          Error
        </Typography>
      </Box>

      {/* Message */}
      <Box sx={{ px: 2, py: 1.25 }}>
        <Typography sx={{ fontSize: 14, lineHeight: 1.7, color: 'text.primary' }}>
          {error.message}
        </Typography>
      </Box>

      {/* Retry */}
      {onRetry && (
        <Box
          sx={{
            px: 2,
            py: 1.25,
            borderTop: `1px solid ${theme.palette.divider}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 1.5,
          }}
        >
          {hasRetry && countdown > 0 && (
            <Typography variant="caption" sx={{ fontSize: 14, color: 'text.secondary' }}>
              Retry available in {countdown}s
            </Typography>
          )}
          <Button
            size="small"
            variant="outlined"
            disabled={hasRetry && countdown > 0}
            onClick={handleRetry}
            startIcon={<FontAwesomeIcon icon={faRotateRight as IconProp} style={{ fontSize: 12 }} />}
            sx={{
              borderRadius: 1.5,
              textTransform: 'none',
              fontSize: 14,
              fontWeight: 600,
              borderColor: theme.palette.error.main,
              color: theme.palette.error.main,
              '&:hover': {
                borderColor: theme.palette.error.dark,
                background: alpha(theme.palette.error.main, 0.06),
              },
              '&.Mui-disabled': {
                borderColor: theme.palette.divider,
                color: theme.palette.text.disabled,
              },
            }}
          >
            Retry
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default React.memo(ErrorCard);
