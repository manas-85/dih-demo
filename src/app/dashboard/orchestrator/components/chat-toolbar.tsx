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
import {
  faClock,
  faPlus,
  faComments,
  faWandMagicSparkles,
  faXmark,
  faSidebar,
  faSidebarFlip,
  faRotateLeft,
} from '@fortawesome/pro-regular-svg-icons';
import type { ChatMode } from '../types/orchestrator';

interface ChatToolbarProps {
  theme: Theme;
  messagesRemaining: number | null;
  quotaColor: string;
  mode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
  onToggleHistory: () => void;
  isHistoryOpen: boolean;
  onNewConversation: () => void;
  /** Hide the Chat/Wizard mode toggle chip. */
  hideModeToggle?: boolean;
  /** Hide the conversation history button. */
  hideHistory?: boolean;
  /** Hide the "+" new-conversation button. */
  hideNewConversation?: boolean;
  /** Render a close (X) button — used when embedded in another page. */
  onClose?: () => void;
  /** Context panel toggle — shows the sidebar button when provided. */
  onToggleContextPanel?: () => void;
  isContextPanelOpen?: boolean;
  /** Reset callback — shows the rotate-left reset button when provided. */
  onReset?: () => void;
  /** Tooltip text for the reset button. Default: "Reset". */
  resetTooltip?: string;
}

const ChatToolbar: React.FC<ChatToolbarProps> = ({
  theme,
  messagesRemaining,
  quotaColor,
  mode,
  onModeChange,
  onToggleHistory,
  isHistoryOpen,
  onNewConversation,
  hideModeToggle,
  hideHistory,
  hideNewConversation,
  onClose,
  onToggleContextPanel,
  isContextPanelOpen,
  onReset,
  resetTooltip = 'Reset',
}) => {
  const iconButtonSx = {
    color: 'text.secondary',
    '&:hover': {
      color: 'primary.main',
      background: alpha(theme.palette.primary.main, 0.08),
    },
  };
  const isWizard = mode === 'wizard';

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
      {/* Quota chip */}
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
      </Stack>

      {/* Actions */}
      <Stack direction="row" gap={1} alignItems="center">
        {!hideModeToggle && (
          <Tooltip title={isWizard ? 'Switch to Chat mode' : 'Switch to Wizard mode'}>
            <Chip
              size="small"
              icon={<FontAwesomeIcon icon={isWizard ? faWandMagicSparkles : faComments} style={{ fontSize: 14 }} />}
              label={isWizard ? 'Wizard' : 'Chat'}
              onClick={() => onModeChange(isWizard ? 'chat' : 'wizard')}
              sx={{
                height: 32,
                px: 0.5,
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                background: alpha(theme.palette.primary.main, isWizard ? 0.15 : 0.08),
                color: theme.palette.primary.main,
                border: `1px solid ${alpha(theme.palette.primary.main, isWizard ? 0.3 : 0.15)}`,
                '& .MuiChip-icon': { color: theme.palette.primary.main },
                '&:hover': { background: alpha(theme.palette.primary.main, 0.2) },
              }}
            />
          </Tooltip>
        )}

        {!hideNewConversation && (
          <Tooltip title="New conversation">
            <IconButton size="small" onClick={onNewConversation} sx={iconButtonSx}>
              <FontAwesomeIcon icon={faPlus} style={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        )}

        {onReset && (
          <Tooltip title={resetTooltip}>
            <IconButton size="small" onClick={onReset} sx={iconButtonSx}>
              <FontAwesomeIcon
                icon={faRotateLeft as IconProp}
                style={{ fontSize: 18 }}
              />
            </IconButton>
          </Tooltip>
        )}

        {!hideHistory && (
          <Tooltip title={isHistoryOpen ? 'Close history' : 'Conversation history'}>
            <IconButton onClick={onToggleHistory} size="small" sx={iconButtonSx}>
              <FontAwesomeIcon icon={faClock} style={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        )}

        {onToggleContextPanel && (
          <Tooltip title={isContextPanelOpen ? 'Hide context panel' : 'Show context panel'}>
            <IconButton
              onClick={onToggleContextPanel}
              size="small"
              sx={iconButtonSx}
            >
              <FontAwesomeIcon
                icon={(isContextPanelOpen ? faSidebarFlip : faSidebar) as IconProp}
                style={{ fontSize: 18 }}
              />
            </IconButton>
          </Tooltip>
        )}

        {onClose && (
          <Tooltip title="Close">
            <IconButton
              onClick={onClose}
              size="small"
              sx={{
                color: 'text.secondary',
                '&:hover': {
                  color: 'error.main',
                  background: alpha(theme.palette.error.main, 0.08),
                },
              }}
            >
              <FontAwesomeIcon icon={faXmark} style={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        )}
      </Stack>
    </Box>
  );
};

export default React.memo(ChatToolbar);
