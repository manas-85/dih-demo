'use client';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Chip,
  Collapse,
  LinearProgress,
  alpha,
  type Theme,
} from '@mui/material';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import MarkdownBody from '../shared/markdown-body';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faXmark, faClock, faChevronDown } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { ConfirmationEventData, ExecutionMode } from '../../types/orchestrator';
import { cardWrapperSx } from '../shared/shared-styles';
import { fluid } from '@/lib/utils/fluid';
import {
  COUNTDOWN_INTERVAL_MS,
  TIMER_CRITICAL_SECONDS,
  TIMER_WARNING_SECONDS,
  CONFIRMATION_TTL_SECONDS,
} from '../../constants';

function deriveTimerColor(secondsLeft: number | null, theme: Theme): string {
  if (secondsLeft != null && secondsLeft <= TIMER_CRITICAL_SECONDS) return theme.palette.error.main;
  if (secondsLeft != null && secondsLeft <= TIMER_WARNING_SECONDS) return theme.palette.warning.main;
  return theme.palette.success.main;
}

/** Props for the confirmation card displayed when the orchestrator requests user approval before executing tool calls. */
interface ConfirmationCardProps {
  /** The confirmation payload from the SSE `confirmation` event. */
  confirmation: ConfirmationEventData;
  /** Callback fired when the user approves the pending action. */
  onConfirm: () => void;
  /** Callback fired when the user declines the pending action. */
  onDecline: () => void;
  /** Whether this confirmation is the currently actionable one (not yet confirmed/declined). */
  isActive: boolean;
  /** MUI theme instance for palette access. */
  theme: Theme;
  /** Epoch ms when this confirmation expires. */
  expiresAt?: number | null;
  /** Override flag — true when the TTL has already elapsed server-side. */
  isExpired?: boolean;
  /** Drives the Confirm button accent — pink for orchestrate, blue for copilot. */
  executionMode?: ExecutionMode;
}

const ConfirmationCard: React.FC<ConfirmationCardProps> = ({
  confirmation,
  onConfirm,
  onDecline,
  isActive,
  theme,
  expiresAt,
  isExpired: isExpiredProp,
  executionMode,
}) => {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const isExpired = isExpiredProp || (secondsLeft !== null && secondsLeft <= 0);
  const accentPalette =
    executionMode === 'copilot' ? theme.palette.info : theme.palette.primary;

  // Countdown timer
  useEffect(() => {
    if (!expiresAt || !isActive) return;
    const tick = () => {
      const remaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
      setSecondsLeft(remaining);
    };
    tick();
    const timer = setInterval(tick, COUNTDOWN_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [expiresAt, isActive]);

  const timerColor = deriveTimerColor(secondsLeft, theme);
  const badgeColor = isExpired ? theme.palette.error.main : isActive ? timerColor : theme.palette.success.main;
  const badgeLabel = isExpired ? 'expired' : isActive ? 'awaiting confirmation' : 'confirmed';

  const totalSeconds = expiresAt ? CONFIRMATION_TTL_SECONDS : 0;
  const progressPct = secondsLeft != null && totalSeconds > 0
    ? (secondsLeft / totalSeconds) * 100
    : 100;

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const hasFields = confirmation.fields && confirmation.fields.length > 0;

  return (
    <Box sx={cardWrapperSx(theme)}>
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
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {isActive && secondsLeft != null && !isExpired && (
            <Chip
              size="small"
              icon={<FontAwesomeIcon icon={faClock as IconProp} style={{ fontSize: 12 }} />}
              label={formatTime(secondsLeft)}
              sx={{
                height: 24,
                fontSize: fluid.font(13, 14),
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                background: alpha(timerColor, 0.1),
                color: timerColor,
                '& .MuiChip-icon': { fontSize: 10, ml: 0.5, display: 'flex', alignItems: 'center' },
                '& .MuiChip-label': { display: 'flex', alignItems: 'center' },
              }}
            />
          )}
          <Chip
            size="small"
            label={badgeLabel}
            sx={{
              height: 24,
              fontSize: fluid.font(13, 14),
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              background: alpha(badgeColor, 0.12),
              color: badgeColor,
              '& .MuiChip-label': { display: 'flex', alignItems: 'center' },
            }}
          />
        </Box>
      </Box>

      {/* Expiry progress bar */}
      {isActive && secondsLeft != null && !isExpired && (
        <LinearProgress
          variant="determinate"
          value={progressPct}
          sx={{
            height: 3,
            background: alpha(theme.palette.divider, 0.3),
            '& .MuiLinearProgress-bar': {
              background: timerColor,
              transition: 'transform 1s linear, background 0.5s ease',
            },
          }}
        />
      )}

      {/* Fields table */}
      {hasFields && (
        <Box sx={{ py: 1 }}>
          {confirmation.fields?.map((f, i) => (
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
                  fontSize: fluid.font(13, 14),
                  color: theme.palette.text.secondary,
                }}
              >
                {f.label}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  fontSize: fluid.font(13, 14),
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
                    fontSize: fluid.font(13, 14),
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
                    fontSize: fluid.font(13, 14),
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

      {/* Prompt text — collapsible. Mirrors the "Thought process" pattern:
          chevron on the right that rotates, divider under the header when
          expanded, and a margin-top breathing room above the content. */}
      <Box
        onClick={() => setDetailsOpen((prev) => !prev)}
        sx={{
          px: 2,
          py: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          userSelect: 'none',
          borderBottom: detailsOpen
            ? `1px solid ${alpha(theme.palette.divider, 0.5)}`
            : 'none',
          transition: 'border-color 0.2s ease',
          '&:hover': { background: alpha(theme.palette.action.hover, 0.04) },
        }}
      >
        <Typography
          variant="caption"
          sx={{ fontSize: fluid.font(13, 14), color: theme.palette.text.secondary, fontWeight: 500 }}
        >
          {detailsOpen ? 'Hide details' : 'Show details'}
        </Typography>
        <FontAwesomeIcon
          icon={faChevronDown as IconProp}
          style={{
            fontSize: 12,
            color: theme.palette.text.disabled,
            transform: detailsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
          }}
        />
      </Box>
      <Collapse in={detailsOpen}>
        <Box
          sx={{
            px: 2,
            pt: 1.5,
            pb: 1.5,
            fontSize: fluid.font(13, 14),
            color: theme.palette.text.secondary,
            '& p, & li': { fontSize: fluid.font(13, 14) },
          }}
        >
          <MarkdownBody>
            <Markdown remarkPlugins={[remarkGfm]}>{confirmation.prompt}</Markdown>
          </MarkdownBody>
        </Box>
      </Collapse>

      {/* Actions */}
      {isActive && !isExpired && (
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
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
            }
            sx={{
              borderRadius: 1.5,
              textTransform: 'none',
              fontSize: fluid.font(13, 14),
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
              <FontAwesomeIcon icon={faCheck} style={{ fontSize: 14 }} />
            }
            sx={{
              borderRadius: 1.5,
              textTransform: 'none',
              fontSize: fluid.font(13, 14),
              fontWeight: 600,
              background: accentPalette.main,
              color: accentPalette.contrastText,
              '&:hover': { background: accentPalette.dark },
            }}
          >
            Confirm
          </Button>
        </Box>
      )}

      {/* Expired notice */}
      {isExpired && (
        <Box
          sx={{
            px: 2,
            py: 1.5,
            borderTop: `1px solid ${alpha(theme.palette.error.main, 0.2)}`,
            background: alpha(theme.palette.error.main, 0.04),
          }}
        >
          <Typography variant="body2" sx={{ fontSize: fluid.font(13, 14), color: 'error.main', fontWeight: 500 }}>
            This action has expired. Please start a new request.
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default React.memo(ConfirmationCard);
