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
  faRobot,
} from '@fortawesome/pro-regular-svg-icons';
import type { ChatMode, ExecutionMode } from '../types/orchestrator';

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
  /** Hide the "Requests : N left" quota chip on the toolbar's left side. */
  hideQuota?: boolean;
  /** Render a close (X) button — used when embedded in another page. */
  onClose?: () => void;
  /** Context panel toggle — shows the sidebar button when provided. */
  onToggleContextPanel?: () => void;
  isContextPanelOpen?: boolean;
  /** Reset callback — shows the rotate-left reset button when provided. */
  onReset?: () => void;
  /** Tooltip text for the reset button. Default: "Reset". */
  resetTooltip?: string;
  /** Show the Copilot/Orchestrate execution-mode chip in the left slot. */
  executionMode?: ExecutionMode;
  /** Switch the execution mode. */
  onExecutionModeChange?: (mode: ExecutionMode) => void;
  /** Disable the execution-mode toggle (e.g. mid-batch). */
  executionModeLocked?: boolean;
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
  hideQuota,
  onClose,
  onToggleContextPanel,
  isContextPanelOpen,
  onReset,
  resetTooltip = 'Reset',
  executionMode,
  onExecutionModeChange,
  executionModeLocked,
}) => {
  const iconButtonSx = {
    color: 'text.secondary',
    '&:hover': {
      color: 'primary.main',
      background: alpha(theme.palette.primary.main, 0.08),
    },
  };
  const isWizard = mode === 'wizard';
  const isOrchestrate = executionMode === 'orchestrate';
  const showExecutionToggle = !!executionMode && !!onExecutionModeChange;
  const execPalette = isOrchestrate
    ? theme.palette.primary
    : theme.palette.info;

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
      {/* Left slot: execution-mode chip (Copilot / Orchestrate) and/or
          quota chip. The execution-mode chip lives here when the caller wants
          it on the toolbar instead of inside the prompt input. */}
      <Stack direction="row" gap={1.5} alignItems="center">
        {showExecutionToggle && (
          <Tooltip
            title={
              isOrchestrate
                ? 'Orchestrate — plan then execute. Click to switch to Copilot.'
                : 'Copilot — confirm each action. Click to switch to Orchestrate.'
            }
          >
            <Chip
              size="small"
              icon={
                <FontAwesomeIcon
                  icon={(isOrchestrate ? faConnectdevelop : faRobot) as IconProp}
                  style={{ fontSize: 12 }}
                />
              }
              label={isOrchestrate ? 'Orchestrate' : 'Copilot'}
              onClick={
                executionModeLocked
                  ? undefined
                  : () =>
                      onExecutionModeChange!(
                        isOrchestrate ? 'copilot' : 'orchestrate',
                      )
              }
              sx={{
                height: 32,
                px: 0.5,
                fontSize: 13,
                fontWeight: 600,
                cursor: executionModeLocked ? 'not-allowed' : 'pointer',
                opacity: executionModeLocked ? 0.6 : 1,
                background: alpha(execPalette.main, 0.15),
                color: execPalette.main,
                border: `1px solid ${alpha(execPalette.main, 0.35)}`,
                transition: 'all 0.2s ease',
                '& .MuiChip-icon': {
                  color: execPalette.main,
                  ml: 0.75,
                  mr: -0.25,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: 1,
                },
                '& .MuiChip-label': {
                  display: 'flex',
                  alignItems: 'center',
                  lineHeight: 1,
                  pl: 1,
                  pr: 1,
                },
                '&:hover': executionModeLocked
                  ? undefined
                  : { background: alpha(execPalette.main, 0.22) },
              }}
            />
          </Tooltip>
        )}
        {!hideQuota && messagesRemaining !== null && (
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
