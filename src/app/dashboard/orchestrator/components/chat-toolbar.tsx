'use client';

import React from 'react';
import {
  Box,
  Typography,
  IconButton,
  Chip,
  Tooltip,
  Stack,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faConnectdevelop } from '@fortawesome/free-brands-svg-icons';
import { faClockRotateLeft } from '@fortawesome/pro-light-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import { faClock, faPlus } from '@fortawesome/pro-regular-svg-icons';

interface ChatToolbarProps {
  theme: Theme;
  messagesRemaining: number | null;
  quotaColor: string;
  tokensUsed: number;
  tokenLimit: number;
  onToggleHistory: () => void;
  isHistoryOpen: boolean;
  onNewConversation: () => void;
}

const ChatToolbar: React.FC<ChatToolbarProps> = ({
  theme,
  messagesRemaining,
  quotaColor,
  tokensUsed,
  tokenLimit,
  onToggleHistory,
  isHistoryOpen,
  onNewConversation,
}) => {
  const tokenPct = Math.min(100, Math.round((tokensUsed / tokenLimit) * 100));
  const tokenColor =
    tokenPct >= 100
      ? theme.palette.error.main
      : tokenPct >= 80
        ? theme.palette.warning.main
        : theme.palette.success.main;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        py: 2,
        flexShrink: 0,
      }}
    >
      {/* Quota + Token chips */}
      <Stack direction="row" gap={1.5} alignItems="center">
        {messagesRemaining !== null && (
          <Chip
            size="small"
            label={`Requests : ${messagesRemaining} left`}
            sx={{
              height: 32,
              px: 1,
              fontSize: 14,
              fontWeight: 600,
              background: alpha(quotaColor, 0.1),
              color: quotaColor,
            }}
          />
        )}
        <Chip
          size="small"
          label={`Tokens : ${(Math.min(tokensUsed, tokenLimit) / 1000).toFixed(1)}k / ${(tokenLimit / 1000).toFixed(0)}k`}
          sx={{
            height: 32,
            px: 1,
            fontSize: 14,
            fontWeight: 600,
            background: alpha(tokenColor, 0.1),
            color: tokenColor,
          }}
        />
      </Stack>

      {/* Actions */}
      <Stack direction="row" gap={1} alignItems="center">
        <Tooltip title="New conversation">
          <IconButton sx={{ color: 'primary.main', fontSize: '24px' }} onClick={onNewConversation} size="small">
            <FontAwesomeIcon icon={faPlus} />
          </IconButton>
        </Tooltip>

        <Tooltip title={isHistoryOpen ? 'Close history' : 'Conversation history'}>
          <IconButton
            onClick={onToggleHistory}
            size="small"
            sx={{
              color: 'primary.main',
              '&:hover': {
                color: 'primary.main',
                background: alpha(theme.palette.primary.main, 0.08),
              },
            }}
          >
            <FontAwesomeIcon icon={faClock} style={{ fontSize: '22px' }} />
          </IconButton>
        </Tooltip>
      </Stack>
    </Box>
  );
};

export default React.memo(ChatToolbar);
