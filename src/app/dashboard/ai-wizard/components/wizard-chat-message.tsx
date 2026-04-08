'use client';

import React from 'react';
import {
  Box,
  Typography,
  Chip,
  Button,
  Stack,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faGear,
  faCircleExclamation,
} from '@fortawesome/pro-regular-svg-icons';
import { faConnectdevelop } from '@fortawesome/free-brands-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { WizardMsg } from '../utils/wizard-data';

interface WizardChatMessageProps {
  msg: WizardMsg;
  theme: Theme;
}

const WizardChatMessage: React.FC<WizardChatMessageProps> = ({ msg, theme }) => {
  // User bubble — matches Orchestrator user-bubble.tsx
  if (msg.type === 'user') {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2.5 }}>
        <Box
          sx={{
            maxWidth: '70%',
            px: 2,
            py: 1.25,
            borderRadius: '16px 16px 4px 16px',
            background: theme.palette.primary.main,
            color: theme.palette.primary.contrastText,
            fontSize: 14,
            lineHeight: 1.6,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          {msg.text}
        </Box>
      </Box>
    );
  }

  // Assistant bubble — matches Orchestrator assistant-bubble.tsx
  if (msg.type === 'assistant') {
    return (
      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', mb: 2.5 }}>
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: '50%',
            background: alpha(theme.palette.primary.main, 0.2),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            mt: 0.25,
          }}
        >
          <FontAwesomeIcon
            icon={faConnectdevelop as IconProp}
            spin
            style={{ fontSize: 20, color: 'inherit', animationDuration: '5s' }}
          />
        </Box>
        <Box
          sx={{
            maxWidth: '85%',
            px: 2,
            py: 1.25,
            borderRadius: '4px 16px 16px 16px',
            border: `1px solid ${theme.palette.divider}`,
            background: theme.palette.background.paper,
            fontSize: 14,
            lineHeight: 1.6,
            color: theme.palette.text.primary,
          }}
        >
          {msg.text}
        </Box>
      </Box>
    );
  }

  // Tool call indicator — matches Orchestrator status-indicator / tool-call-card
  if (msg.type === 'tool_call') {
    return (
      <Stack
        direction="row"
        alignItems="center"
        gap={1}
        sx={{ pl: 5.5, mb: 1 }}
      >
        <Box
          sx={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            background: theme.palette.success.main,
            flexShrink: 0,
          }}
        />
        <FontAwesomeIcon
          icon={faGear as IconProp}
          style={{ fontSize: 12, color: theme.palette.text.disabled }}
        />
        <Typography
          sx={{ fontSize: 14, color: 'text.secondary', fontStyle: 'italic' }}
        >
          {msg.text}
        </Typography>
      </Stack>
    );
  }

  // Confirmation card — matches Orchestrator confirmation-card.tsx
  if (msg.type === 'confirmation') {
    return (
      <Box sx={{ pl: 5.5, mb: 2.5 }}>
        <Box
          sx={{
            mt: 1.5,
            borderRadius: 2.5,
            border: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
            overflow: 'hidden',
            background: theme.palette.background.paper,
            maxWidth: '90%',
          }}
        >
          {/* Header */}
          <Box
            sx={{
              px: 2,
              py: 1.25,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: `1px solid ${theme.palette.divider}`,
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                color: 'text.primary',
                letterSpacing: 0.8,
                textTransform: 'uppercase',
                fontSize: 14,
              }}
            >
              {msg.title}
            </Typography>
            <Chip
              size="small"
              label={msg.confirmed ? 'Confirmed' : 'Awaiting confirmation'}
              sx={{
                height: 22,
                fontSize: 12,
                fontWeight: 600,
                background: msg.confirmed
                  ? alpha(theme.palette.success.main, 0.1)
                  : alpha(theme.palette.warning.main, 0.1),
                color: msg.confirmed
                  ? theme.palette.success.main
                  : theme.palette.warning.main,
              }}
            />
          </Box>
          {/* Detail */}
          <Box sx={{ px: 2, py: 1.25 }}>
            <Typography
              component="div"
              sx={{
                fontSize: 14,
                color: 'text.secondary',
                lineHeight: 1.6,
                '& b': { color: theme.palette.text.primary, fontWeight: 600 },
              }}
              dangerouslySetInnerHTML={{ __html: msg.detail ?? '' }}
            />
          </Box>
          {/* Action buttons for non-confirmed */}
          {!msg.confirmed && (
            <Box sx={{ px: 2, pb: 1.25, display: 'flex', gap: 1 }}>
              <Button
                size="small"
                variant="contained"
                disableElevation
                sx={{
                  fontSize: 12,
                  fontWeight: 600,
                  textTransform: 'none',
                  borderRadius: 1.5,
                  px: 2,
                }}
              >
                Confirm
              </Button>
              <Button
                size="small"
                variant="outlined"
                sx={{
                  fontSize: 12,
                  fontWeight: 600,
                  textTransform: 'none',
                  borderRadius: 1.5,
                  px: 2,
                  borderColor: theme.palette.divider,
                  color: theme.palette.text.secondary,
                }}
              >
                Decline
              </Button>
            </Box>
          )}
        </Box>
      </Box>
    );
  }

  // Error card — matches Orchestrator error-card.tsx
  if (msg.type === 'error') {
    return (
      <Box sx={{ pl: 5.5, mb: 2.5 }}>
        <Box
          sx={{
            mt: 1.5,
            borderRadius: 2.5,
            border: `1px solid ${alpha(theme.palette.error.main, 0.3)}`,
            background: alpha(theme.palette.error.main, 0.04),
            overflow: 'hidden',
            maxWidth: '90%',
          }}
        >
          <Box
            sx={{
              px: 2,
              py: 1.25,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              borderBottom: `1px solid ${alpha(theme.palette.error.main, 0.15)}`,
            }}
          >
            <FontAwesomeIcon
              icon={faCircleExclamation as IconProp}
              style={{ fontSize: 14, color: theme.palette.error.main }}
            />
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                color: 'error.main',
                fontSize: 14,
              }}
            >
              {msg.title}
            </Typography>
          </Box>
          <Box sx={{ px: 2, py: 1.25 }}>
            <Typography
              component="div"
              sx={{
                fontSize: 14,
                color: 'text.secondary',
                lineHeight: 1.6,
                '& b': { color: theme.palette.text.primary, fontWeight: 600 },
              }}
              dangerouslySetInnerHTML={{ __html: msg.detail ?? '' }}
            />
          </Box>
        </Box>
      </Box>
    );
  }

  return null;
};

export default React.memo(WizardChatMessage);
