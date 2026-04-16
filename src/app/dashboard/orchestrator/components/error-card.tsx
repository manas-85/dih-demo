'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  Chip,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTriangleExclamation, faRotateRight } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { ErrorEventData } from '../types/orchestrator';

interface ErrorCardProps {
  error: ErrorEventData;
  theme: Theme;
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
    }, 1000);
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
        borderRadius: 2.5,
        border: `1px solid ${alpha(theme.palette.error.main, 0.3)}`,
        overflow: 'hidden',
        background: alpha(theme.palette.error.main, 0.04),
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: 2,
          py: 1.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1px solid ${alpha(theme.palette.error.main, 0.15)}`,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <FontAwesomeIcon
            icon={faTriangleExclamation as IconProp}
            style={{ fontSize: 14, color: theme.palette.error.main }}
          />
          <Typography variant="body2" fontWeight={600} color="error.main">
            Error
          </Typography>
        </Box>
        {error.messages_remaining != null && (
          <Chip
            size="small"
            label={`${error.messages_remaining} requests left`}
            sx={{
              height: 22,
              fontSize: 12,
              fontWeight: 600,
                            background: alpha(theme.palette.error.main, 0.1),
              color: theme.palette.error.main,
            }}
          />
        )}
      </Box>

      {/* Message */}
      <Box sx={{ px: 2, py: 1.5 }}>
        <Typography variant="body2" sx={{ fontSize: 14, lineHeight: 1.6, color: 'text.primary' }}>
          {error.message}
        </Typography>
      </Box>

      {/* Retry / countdown */}
      {(hasRetry || onRetry) && (
        <Box
          sx={{
            px: 2,
            py: 1.5,
            borderTop: `1px solid ${alpha(theme.palette.error.main, 0.15)}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {hasRetry && countdown > 0 ? (
            <Typography
              variant="caption"
              sx={{ fontSize: 12, color: 'text.secondary' }}
            >
              Retry available in {countdown}s
            </Typography>
          ) : (
            <Typography variant="caption" sx={{ fontSize: 12, color: 'text.disabled' }} />
          )}
          {onRetry && (
            <Button
              size="small"
              variant="outlined"
              disabled={hasRetry && countdown > 0}
              onClick={handleRetry}
              startIcon={<FontAwesomeIcon icon={faRotateRight as IconProp} style={{ fontSize: 12 }} />}
              sx={{
                borderRadius: 1.5,
                textTransform: 'none',
                fontSize: 12,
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
          )}
        </Box>
      )}
    </Box>
  );
};

export default React.memo(ErrorCard);
