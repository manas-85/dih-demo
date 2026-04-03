'use client';

import React from 'react';
import {
  Box,
  Typography,
  Button,
  Chip,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faXmark } from '@fortawesome/pro-regular-svg-icons';
import type { ConfirmationEventData } from '../types/orchestrator';

interface ConfirmationCardProps {
  confirmation: ConfirmationEventData;
  onConfirm: () => void;
  onDecline: () => void;
  isActive: boolean;
  theme: Theme;
}

const ConfirmationCard: React.FC<ConfirmationCardProps> = ({
  confirmation,
  onConfirm,
  onDecline,
  isActive,
  theme,
}) => {
  const badgeColor = isActive
    ? theme.palette.warning.main
    : theme.palette.success.main;

  const hasFields = confirmation.fields && confirmation.fields.length > 0;

  return (
    <Box
      sx={{
        mt: 1.5,
        borderRadius: 2.5,
        border: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
        overflow: 'hidden',
        background: theme.palette.background.paper,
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
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: badgeColor,
            }}
          />
          <Typography variant="body2" fontWeight={600}>
            {confirmation.title || 'Action Confirmation'}
          </Typography>
        </Box>
        <Chip
          size="small"
          label={isActive ? 'awaiting confirmation' : 'confirmed'}
          sx={{
            height: 22,
            fontSize: 11,
            fontWeight: 600,
            fontFamily: 'monospace',
            background: alpha(badgeColor, 0.12),
            color: badgeColor,
          }}
        />
      </Box>

      {/* Fields table */}
      {hasFields && (
        <Box sx={{ py: 1 }}>
          {confirmation.fields!.map((f, i) => (
            <Box
              key={i}
              sx={{
                px: 2,
                py: 0.6,
                display: 'flex',
                alignItems: 'baseline',
                gap: 1,
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  width: 110,
                  flexShrink: 0,
                  textAlign: 'right',
                  fontFamily: 'monospace',
                  fontSize: 11,
                  color: theme.palette.text.secondary,
                }}
              >
                {f.label}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: theme.palette.text.primary,
                }}
              >
                {f.value}
              </Typography>
              {f.resolved && (
                <Typography
                  variant="caption"
                  sx={{
                    fontSize: 10,
                    fontFamily: 'monospace',
                    color: theme.palette.success.main,
                  }}
                >
                  ✓ resolved{f.raw ? ` from "${f.raw}"` : ''}
                </Typography>
              )}
              {f.code && (
                <Typography
                  variant="caption"
                  sx={{
                    fontSize: 10,
                    fontFamily: 'monospace',
                    color: theme.palette.text.disabled,
                  }}
                >
                  {f.code}
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      )}

      {/* Prompt text */}
      <Box sx={{ px: 2, py: 1.25 }}>
        <Typography
          variant="body2"
          sx={{ lineHeight: 1.6, color: theme.palette.text.secondary }}
        >
          {confirmation.prompt}
        </Typography>
      </Box>

      {/* Actions */}
      {isActive && (
        <Box
          sx={{
            px: 2,
            py: 1.5,
            borderTop: `1px solid ${theme.palette.divider}`,
            display: 'flex',
            gap: 1,
            justifyContent: 'flex-end',
          }}
        >
          <Button
            variant="outlined"
            size="small"
            onClick={onDecline}
            startIcon={
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 12 }} />
            }
            sx={{
              borderRadius: 1.5,
              textTransform: 'none',
              fontSize: 12,
              fontWeight: 600,
              borderColor: theme.palette.divider,
              color: theme.palette.text.secondary,
            }}
          >
            Decline
          </Button>
          <Button
            variant="contained"
            size="small"
            onClick={onConfirm}
            startIcon={
              <FontAwesomeIcon icon={faCheck} style={{ fontSize: 12 }} />
            }
            sx={{
              borderRadius: 1.5,
              textTransform: 'none',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            Confirm
          </Button>
        </Box>
      )}
    </Box>
  );
};

export default React.memo(ConfirmationCard);
