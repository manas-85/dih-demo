'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Box,
  IconButton,
  Chip,
  Tooltip,
  Typography,
  InputBase,
  MenuItem,
  SvgIcon,
  Stack,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faConnectdevelop } from '@fortawesome/free-brands-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import {
  faXmark,
  faSidebar,
  faSidebarFlip,
  faPlus,
  faRobot,
  faChevronDown,
  faStar,
  faPenToSquare,
  faTrash,
} from '@fortawesome/pro-regular-svg-icons';
import CustomMenuButton from '@/custom-components/custom-menu-button/custom-menu-button';
import type { ExecutionMode } from '../../types/orchestrator';

/** Module: ChatToolbar — top toolbar for the orchestrator chat with quota display, execution-mode toggle, history, context panel, and reset controls. */

/** Props for the ChatToolbar component. */
interface ChatToolbarProps {
  theme: Theme;
  messagesRemaining: number | null;
  quotaColor: string;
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
  /** Current execution mode used for palette styling even when the chip is hidden. */
  activeExecutionMode?: ExecutionMode;
  /** Switch the execution mode. */
  onExecutionModeChange?: (mode: ExecutionMode) => void;
  /** Disable the execution-mode toggle (e.g. mid-batch). */
  executionModeLocked?: boolean;
  /** Active conversation title shown next to the execution-mode chip. */
  conversationTitle?: string | null;
  /** Called when user submits a new title via inline edit. */
  onRenameConversation?: (newTitle: string) => void;
  /** Called when user clicks "Rename" in the menu — opens a dialog. */
  onOpenRenameDialog?: () => void;
  /** Called when user selects "Delete" from the conversation menu. */
  onDeleteConversation?: () => void;
}

/** Toolbar rendered above the chat message area. Displays quota chip, execution-mode toggle (Copilot/Orchestrate), and action buttons (history, context panel, reset, close). Memoized via React.memo. */
const ChatToolbar: React.FC<ChatToolbarProps> = ({
  theme,
  messagesRemaining,
  quotaColor,
  hideQuota,
  onClose,
  onToggleContextPanel,
  isContextPanelOpen,
  onReset,
  resetTooltip = 'New Chat',
  executionMode,
  activeExecutionMode,
  onExecutionModeChange,
  executionModeLocked,
  conversationTitle,
  onRenameConversation,
  onOpenRenameDialog,
  onDeleteConversation,
}) => {
  const resolvedMode = executionMode ?? activeExecutionMode;
  const isOrchestrate = resolvedMode === 'orchestrate';
  const showExecutionToggle = !!executionMode && !!onExecutionModeChange;
  const execPalette = isOrchestrate
    ? theme.palette.primary
    : theme.palette.info;
  const iconButtonSx = {
    color: 'text.secondary',
    '&:hover': {
      color: execPalette.main,
      background: alpha(execPalette.main, 0.08),
    },
  };

  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState('');
  const [titleWidth, setTitleWidth] = useState<number | undefined>(undefined);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const startEditing = useCallback(() => {
    if (titleRef.current) {
      setTitleWidth(titleRef.current.offsetWidth);
    }
    setEditValue(conversationTitle ?? '');
    setIsEditing(true);
  }, [conversationTitle]);

  const commitEdit = useCallback(() => {
    setIsEditing(false);
    const trimmed = editValue.trim();
    if (trimmed && trimmed !== conversationTitle) {
      onRenameConversation?.(trimmed);
    }
  }, [editValue, conversationTitle, onRenameConversation]);

  const cancelEdit = useCallback(() => {
    setIsEditing(false);
  }, []);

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
                  style={{ fontSize: 16 }}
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
        {conversationTitle && (
          <Stack direction="row" alignItems="center" gap={0.25}>
            {isEditing ? (
              <InputBase
                inputRef={inputRef}
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={commitEdit}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitEdit();
                  if (e.key === 'Escape') cancelEdit();
                }}
                sx={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: 'text.primary',
                  width: titleWidth ?? 'auto',
                  minWidth: 60,
                  maxWidth: 280,
                  '& input': {
                    p: 0,
                    height: 'auto',
                    lineHeight: 1.5,
                  },
                }}
              />
            ) : (
              <Typography
                ref={titleRef}
                onClick={startEditing}
                sx={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: 'text.primary',
                  maxWidth: 280,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  cursor: 'text',
                  borderRadius: 0.5,
                  '&:hover': {
                    background: alpha(theme.palette.common.black, 0.04),
                  },
                }}
              >
                {conversationTitle}
              </Typography>
            )}
            <CustomMenuButton
              isIconButton
              buttonIcon={faChevronDown as IconProp}
              iconButtonColor="text.secondary"
              buttonIconSizeXS={12}
              buttonIconSizeLG={12}
              menuIconSizeXS={12}
              menuIconSizeLG={16}
              menuItems={[
                {
                  title: 'Star',
                  icon: faStar as IconProp,
                  onClick: () => {},
                },
                {
                  title: 'Rename',
                  icon: faPenToSquare as IconProp,
                  onClick: () => onOpenRenameDialog?.(),
                },
                { title: 'divider', onClick: () => {} },
                {
                  title: 'custom',
                  onClick: () => {},
                  content: (
                    <MenuItem
                      onClick={() => onDeleteConversation?.()}
                      sx={{ minWidth: 210, color: 'error.main' }}
                    >
                      <Stack direction="row" spacing={1} alignItems="center">
                        <SvgIcon sx={{ fontSize: 16, color: 'error.main' }}>
                          <FontAwesomeIcon icon={faTrash as IconProp} />
                        </SvgIcon>
                        <Typography sx={{ fontWeight: 500, fontSize: 14 }}>
                          Delete
                        </Typography>
                      </Stack>
                    </MenuItem>
                  ),
                },
              ]}
            />
          </Stack>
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
        {onReset && (
          <Tooltip title={resetTooltip}>
            <IconButton size="small" onClick={onReset} sx={iconButtonSx}>
              <FontAwesomeIcon
                icon={faPlus as IconProp}
                style={{ fontSize: 18 }}
              />
            </IconButton>
          </Tooltip>
        )}

        {onToggleContextPanel && (
          <Tooltip title={isContextPanelOpen ? 'Hide context panel' : 'Show context panel'}>
            <IconButton
              onClick={onToggleContextPanel}
              size="small"
              sx={isContextPanelOpen
                ? { color: execPalette.main, background: alpha(execPalette.main, 0.08), '&:hover': { background: alpha(execPalette.main, 0.14) } }
                : iconButtonSx}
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
