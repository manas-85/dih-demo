'use client';

import React, { useState, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react';
import {
  Box,
  CircularProgress,
  IconButton,
  InputBase,
  Tooltip,
  Typography,
  Chip,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowUp,
  faPlus,
  faRobot,
  faXmark,
} from '@fortawesome/pro-regular-svg-icons';
import { faStop } from '@fortawesome/pro-solid-svg-icons';
import { faConnectdevelop } from '@fortawesome/free-brands-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { ExecutionMode } from '../../types/orchestrator';
import { ATTACH_LIMIT_MESSAGE, getFileTypeMeta, type PendingAttachment } from '../../hooks/use-orchestrator-uploads';
import { FileIcon } from '@/components/file-icon';
import { MODE_LABEL_VISIBILITY_MS } from '../../constants';
import { chat } from '../shared/responsive-containers';
import { fluid } from '@/lib/utils/fluid';


/** MIME types the orchestrator document-QA feature accepts. */
export const ORCHESTRATOR_ACCEPT = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'text/csv': ['.csv'],
  'text/plain': ['.txt'],
  'text/markdown': ['.md'],
};

export interface PromptInputHandle {
  setValue: (text: string) => void;
  appendValue: (text: string) => void;
  focus: () => void;
}

interface AttachmentChipProps {
  attachment: PendingAttachment;
  onRemove?: (id: string) => void;
  theme: Theme;
}

const AttachmentChip: React.FC<AttachmentChipProps> = ({ attachment, onRemove, theme }) => {
  const ext = attachment.filename.split('.').pop()?.toLowerCase() || '';
  const meta = getFileTypeMeta(ext, theme);
  const isUploading =
    attachment.status === 'queued' || attachment.status === 'uploading';
  const isError = attachment.status === 'error';

  const card = (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 1.5,
        py: 1,
        borderRadius: 2,
        backgroundColor: alpha(theme.palette.text.primary, 0.06),
        border: `1px solid ${isError ? theme.palette.error.main : alpha(theme.palette.divider, 0.3)}`,
        position: 'relative',
        maxWidth: 280,
      }}
    >
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: 1.5,
          backgroundColor: isError ? theme.palette.error.main : meta.color,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          position: 'relative',
          '& img': { width: 24, height: 24, filter: 'brightness(0) invert(1)' },
        }}
      >
        <FileIcon extension={ext} />
        {isUploading && (
          <CircularProgress
            size={44}
            thickness={3}
            sx={{
              position: 'absolute',
              top: -2,
              left: -2,
              color: theme.palette.primary.main,
            }}
          />
        )}
      </Box>
      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
        <Typography
          variant="body2"
          sx={{
            fontWeight: 600,
            color: theme.palette.text.primary,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {attachment.filename}
        </Typography>
        <Typography
          variant="caption"
          sx={{
            color: isError
              ? theme.palette.error.main
              : theme.palette.text.secondary,
          }}
        >
          {isError
            ? (attachment.errorMessage ?? 'Upload failed')
            : (attachment.result?.summary ?? meta.label)}
        </Typography>
      </Box>
      {onRemove && (
        <IconButton
          size="small"
          onClick={() => onRemove(attachment.id)}
          sx={{
            position: 'absolute',
            top: -8,
            right: -8,
            width: 20,
            height: 20,
            backgroundColor:
              theme.palette.mode === 'dark'
                ? theme.palette.grey[700]
                : theme.palette.grey[300],
            color: theme.palette.text.primary,
            '&:hover': {
              backgroundColor:
                theme.palette.mode === 'dark'
                  ? theme.palette.grey[600]
                  : theme.palette.grey[400],
            },
          }}
        >
          <FontAwesomeIcon
            icon={faXmark as IconProp}
            style={{ fontSize: 10 }}
          />
        </IconButton>
      )}
    </Box>
  );

  if (isError) {
    return (
      <Tooltip title={attachment.errorMessage ?? 'Upload failed'}>
        {card}
      </Tooltip>
    );
  }

  if (attachment.result?.truncated) {
    return (
      <Tooltip title="Large document — only part was included. Consider uploading a narrower section.">
        {card}
      </Tooltip>
    );
  }

  return card;
};

interface PromptInputProps {
  onSubmit: (text: string) => void;
  onStop: () => void;
  isStreaming: boolean;
  /** True while waiting for the backend cancel handshake to complete. */
  isCancelling?: boolean;
  /** True when the plan is paused (Stop pressed mid-batch). */
  isPlanPaused?: boolean;
  disabled?: boolean;
  theme: Theme;
  /** Current execution mode — hides the toggle if omitted. */
  executionMode?: ExecutionMode;
  /** Switch the execution mode. */
  onExecutionModeChange?: (mode: ExecutionMode) => void;
  /** Disable the execution-mode toggle (e.g. mid-batch). */
  executionModeLocked?: boolean;
  /** Shared input history for Up/Down arrow recall. */
  inputHistory?: React.RefObject<string[]>;
  /** Pending or parsed document attachments to render as chips. */
  attachments?: PendingAttachment[];
  /** Count of attachments still uploading — submit is blocked while > 0. */
  pendingUploadCount?: number;
  /** Invoked when the user picks files via the paperclip button. */
  onAttachFiles?: (files: File[]) => void;
  /** Remove a chip + abort any in-flight upload. */
  onRemoveAttachment?: (id: string) => void;
  /** True when the attachment limit has been reached. */
  attachLimitReached?: boolean;
}

const PromptInput = React.forwardRef<PromptInputHandle, PromptInputProps>(({
  onSubmit,
  onStop,
  isStreaming,
  isCancelling,
  isPlanPaused,
  disabled,
  theme,
  executionMode,
  onExecutionModeChange,
  executionModeLocked,
  inputHistory,
  attachments,
  pendingUploadCount,
  onAttachFiles,
  onRemoveAttachment,
  attachLimitReached,
}, ref) => {
  const [value, setValue] = useState('');
  const [isMultiLine, setIsMultiLine] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const localHistoryRef = useRef<string[]>([]);
  const historyRef = inputHistory ?? localHistoryRef;
  const historyIndexRef = useRef(-1);
  const draftRef = useRef('');

  useImperativeHandle(ref, () => ({
    setValue: (text: string) => setValue(text),
    appendValue: (text: string) => {
      const el = textareaRef.current;
      const cursor = el ? el.selectionStart : undefined;

      setValue((prev) => {
        if (prev.includes(text)) return prev;

        if (!prev.trim()) return text;

        if (cursor !== undefined && cursor < prev.length) {
          const before = prev.slice(0, cursor);
          const after = prev.slice(cursor);
          const needsBefore = before.length > 0 && !before.endsWith(' ');
          const needsAfter = after.length > 0 && !after.startsWith(' ');
          return `${before}${needsBefore ? ' ' : ''}${text}${needsAfter ? ' ' : ''}${after}`;
        }

        return `${prev.trimEnd()} ${text}`;
      });

      if (el && cursor !== undefined) {
        const newPos = cursor + text.length + 1;
        requestAnimationFrame(() => {
          el.setSelectionRange(newPos, newPos);
        });
      }
    },
    focus: () => textareaRef.current?.focus(),
  }));

  // Expand only when the textarea content actually wraps to a 2nd line —
  // focus alone never expands. Hysteresis: once we enter multi-line mode we
  // stay until the input is fully cleared, otherwise the layout switch
  // (column = wider input) would let the same text fit on one line and
  // bounce us back to single-line, forming an oscillation loop.
  useLayoutEffect(() => {
    if (value === '') {
      if (isMultiLine) setIsMultiLine(false);
      return;
    }
    if (isMultiLine) return;
    const el = textareaRef.current;
    if (!el) return;
    const styles = window.getComputedStyle(el);
    const lineHeight = parseFloat(styles.lineHeight);
    const paddingY =
      parseFloat(styles.paddingTop || '0') + parseFloat(styles.paddingBottom || '0');
    if (!Number.isFinite(lineHeight) || lineHeight <= 0) return;
    if (el.scrollHeight - paddingY > lineHeight * 1.5) setIsMultiLine(true);
  }, [value, isMultiLine]);

  const expanded = isMultiLine;

  // The mode chip shows just an icon by default; switching modes briefly
  // expands the chip to reveal the label for 3 seconds, then collapses back.
  const [showModeLabel, setShowModeLabel] = useState(false);
  const modeLabelTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (modeLabelTimerRef.current) clearTimeout(modeLabelTimerRef.current);
    };
  }, []);

  const handleModeSwitch = useCallback(() => {
    if (executionModeLocked || !onExecutionModeChange) return;
    onExecutionModeChange(executionMode === 'orchestrate' ? 'copilot' : 'orchestrate');
    setShowModeLabel(true);
    if (modeLabelTimerRef.current) clearTimeout(modeLabelTimerRef.current);
    modeLabelTimerRef.current = setTimeout(() => setShowModeLabel(false), MODE_LABEL_VISIBILITY_MS);
  }, [executionMode, executionModeLocked, onExecutionModeChange]);

  const submitBlockedByUploads = (pendingUploadCount ?? 0) > 0;
  const handleSubmit = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed || disabled || submitBlockedByUploads) return;
    if (!inputHistory) historyRef.current.push(trimmed);
    historyIndexRef.current = -1;
    draftRef.current = '';
    onSubmit(trimmed);
    setValue('');
  }, [value, disabled, submitBlockedByUploads, onSubmit, inputHistory, historyRef]);

  // Hidden <input type="file"> driven by the paperclip button. We use a ref
  // instead of useDropzone because the page-level FileDropOverlay already
  // owns drag-drop; this hidden input only services the click-to-pick path.
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const acceptAttribute = Object.values(ORCHESTRATOR_ACCEPT).flat().join(',');
  const handlePaperclipClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);
  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []);
      if (files.length > 0) onAttachFiles?.(files);
      // Reset so picking the same file twice in a row re-fires onChange.
      e.target.value = '';
    },
    [onAttachFiles],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
        return;
      }

      const history = historyRef.current;
      if (!history.length) return;

      const setCursorToStart = () => {
        requestAnimationFrame(() => {
          const el = textareaRef.current;
          if (el) el.setSelectionRange(0, 0);
        });
      };

      if (e.key === 'ArrowUp') {
        const el = textareaRef.current;
        if (el && el.selectionStart !== 0) return;
        e.preventDefault();
        if (historyIndexRef.current === -1) {
          draftRef.current = value;
          historyIndexRef.current = history.length - 1;
        } else if (historyIndexRef.current > 0) {
          historyIndexRef.current--;
        }
        setValue(history[historyIndexRef.current]);
        setCursorToStart();
      }

      if (e.key === 'ArrowDown') {
        if (historyIndexRef.current === -1) return;
        const el = textareaRef.current;
        if (el && el.selectionStart !== el.value.length) return;
        e.preventDefault();
        if (historyIndexRef.current < history.length - 1) {
          historyIndexRef.current++;
          setValue(history[historyIndexRef.current]);
          setCursorToStart();
        } else {
          historyIndexRef.current = -1;
          setValue(draftRef.current);
        }
      }
    },
    [handleSubmit, value],
  );

  const showModeToggle = executionMode && onExecutionModeChange;
  const isOrchestrate = executionMode === 'orchestrate';

  // Mode-driven palette: pink (primary) for Orchestrate, blue (info) for Copilot.
  // Falls back to standard palette fields when custom shades (`darkest`) are
  // missing on the info palette.
  const modePalette = isOrchestrate
    ? theme.palette.primary
    : theme.palette.info;
  const idleBorder =
    theme.palette.mode === 'dark'
      ? modePalette.darkest ?? modePalette.dark
      : modePalette.light;

  const hasAttachments = (attachments?.length ?? 0) > 0;

  return (
    <Box
      sx={{
        position: 'relative',
        p: fluid.space(8, 12),
        pb: expanded ? '60px' : fluid.space(8, 12),
        minHeight: expanded ? 140 : 0,
        borderRadius: fluid.size(20, 24),
        maxWidth: chat.chatInputMax,
        mx: 'auto',
        border: `1px solid ${idleBorder}`,
        background: theme.palette.background.paper,
        transition:
          'min-height 0.25s ease, padding 0.25s ease, border-color 0.2s ease, box-shadow 0.2s ease',
        '&:focus-within': {
          borderColor: modePalette.main,
          boxShadow: `0 0 0 2px ${alpha(modePalette.main, 0.12)}`,
        },
      }}
    >
      {/* Hidden file input — opened by the + button. */}
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptAttribute}
        onChange={handleFileInputChange}
        style={{ display: 'none' }}
      />

      {hasAttachments && (
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 0.75,
            mb: 1,
            px: 0.5,
          }}
        >
          {attachments!.map((att) => (
            <AttachmentChip
              key={att.id}
              attachment={att}
              onRemove={onRemoveAttachment}
              theme={theme}
            />
          ))}
        </Box>
      )}

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {onAttachFiles && !expanded && (
          <Tooltip title={attachLimitReached ? ATTACH_LIMIT_MESSAGE : 'Attach a document (PDF, Word, Excel, CSV, Text)'}>
            <span>
              <IconButton
                onClick={handlePaperclipClick}
                disabled={disabled || attachLimitReached}
                size="small"
                sx={{
                  width: 32,
                  height: 32,
                  flexShrink: 0,
                  color: theme.palette.text.secondary,
                  '&:hover': {
                    color: modePalette.main,
                    background: alpha(modePalette.main, 0.08),
                  },
                }}
              >
                <FontAwesomeIcon
                  icon={faPlus as IconProp}
                  style={{ fontSize: 16 }}
                />
              </IconButton>
            </span>
          </Tooltip>
        )}

        <InputBase
          autoFocus
          inputRef={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isStreaming ? 'Queue another workflow' : isPlanPaused ? 'Plan paused — use Resume or Drop above' : 'Describe your workflow'}
          multiline
          maxRows={10}
          disabled={disabled}
          sx={{
            flex: 1,
            fontSize: 16,
            lineHeight: 1.6,
            '& .MuiInputBase-input': {
              p: '4px 8px',
              '&::placeholder': {
                color: theme.palette.text.disabled,
                opacity: 1,
              },
              '&::-webkit-scrollbar': { width: 6 },
              '&::-webkit-scrollbar-thumb': {
                borderRadius: 3,
                background: alpha(theme.palette.text.primary, 0.2),
                '&:hover': { background: alpha(theme.palette.text.primary, 0.32) },
              },
              '&::-webkit-scrollbar-track': { background: 'transparent' },
              scrollbarWidth: 'thin',
              scrollbarColor: `${alpha(theme.palette.text.primary, 0.2)} transparent`,
            },
          }}
        />

        {!expanded && (
          <>
            {showModeToggle && (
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
                      spin={isOrchestrate}
                      style={{
                        fontSize: showModeLabel ? 12 : 20,
                        transition: 'font-size 0.25s ease',
                        animationDuration: '6s',
                      }}
                    />
                  }
                  label={isOrchestrate ? 'Orchestrate' : 'Copilot'}
                  onClick={executionModeLocked ? undefined : handleModeSwitch}
                  sx={{
                    height: 30,
                    px: showModeLabel ? 0.5 : 0,
                    fontSize: 12,
                    fontWeight: 600,
                    flexShrink: 0,
                    cursor: executionModeLocked ? 'not-allowed' : 'pointer',
                    opacity: executionModeLocked ? 0.6 : 1,
                    background: showModeLabel ? alpha(modePalette.main, 0.15) : 'transparent',
                    color: modePalette.main,
                    border: `1px solid ${showModeLabel ? alpha(modePalette.main, 0.35) : 'transparent'}`,
                    overflow: 'hidden',
                    transition:
                      'background 0.2s ease, border-color 0.2s ease, padding 0.25s ease, max-width 0.25s ease',
                    '& .MuiChip-icon': {
                      color: modePalette.main,
                      ml: showModeLabel ? 0.75 : 0,
                      mr: showModeLabel ? -0.25 : 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      lineHeight: 1,
                      transition: 'margin 0.25s ease',
                    },
                    '& .MuiChip-label': {
                      display: 'flex',
                      alignItems: 'center',
                      lineHeight: 1,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      pl: showModeLabel ? 1 : 0,
                      pr: showModeLabel ? 1 : 0,
                      maxWidth: showModeLabel ? 200 : 0,
                      opacity: showModeLabel ? 1 : 0,
                      transition:
                        'max-width 0.25s ease, opacity 0.2s ease, padding 0.25s ease',
                    },
                    '&:hover': executionModeLocked
                      ? undefined
                      : {
                        background: showModeLabel
                          ? alpha(modePalette.main, 0.22)
                          : alpha(modePalette.main, 0.1),
                      },
                  }}
                />
              </Tooltip>
            )}

            {isStreaming && !value.trim() ? (
              <Tooltip title={isCancelling ? 'Stopping…' : 'Stop'} placement="top">
                <span>
                  <IconButton
                    onClick={onStop}
                    disabled={isCancelling}
                    size="small"
                    sx={{
                      width: 36,
                      height: 36,
                      p: 0,
                      flexShrink: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 2,
                      background: isCancelling ? alpha(modePalette.main, 0.5) : modePalette.main,
                      color: '#fff',
                      '&:hover': { background: isCancelling ? undefined : modePalette.dark },
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {isCancelling ? (
                      <CircularProgress size={16} thickness={5} sx={{ color: '#fff' }} />
                    ) : (
                      <FontAwesomeIcon
                        icon={faStop as IconProp}
                        style={{ fontSize: 18, lineHeight: 1, display: 'block' }}
                      />
                    )}
                  </IconButton>
                </span>
              </Tooltip>
            ) : (
              <IconButton
                onClick={handleSubmit}
                disabled={!value.trim() || submitBlockedByUploads}
                size="small"
                sx={{
                  width: 36,
                  height: 36,
                  p: 0,
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 2,
                  background: value.trim() ? modePalette.main : idleBorder,
                  color: value.trim()
                    ? '#fff'
                    : theme.palette.mode === 'dark'
                      ? modePalette.light
                      : modePalette.main,
                  '&.Mui-disabled': {
                    background: theme.palette.mode === 'dark'
                      ? modePalette.dark
                      : modePalette.light,
                    color:
                      theme.palette.mode === 'dark'
                        ? modePalette.light
                        : modePalette.main,
                    opacity: 0.85,
                  },
                  '&:hover': {
                    background: value.trim() ? modePalette.dark : idleBorder,
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                <FontAwesomeIcon
                  icon={faArrowUp}
                  style={{ fontSize: 18, lineHeight: 1, display: 'block' }}
                />
              </IconButton>
            )}
          </>
        )}
      </Box>

      {/* Multi-line bottom bar — attach left, actions right */}
      {expanded && (
        <Box
          sx={{
            position: 'absolute',
            left: 12,
            right: 12,
            bottom: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {onAttachFiles ? (
            <Tooltip title={attachLimitReached ? ATTACH_LIMIT_MESSAGE : 'Attach a document (PDF, Word, Excel, CSV, Text)'}>
              <span>
                <IconButton
                  onClick={handlePaperclipClick}
                  disabled={disabled || attachLimitReached}
                  size="small"
                  sx={{
                    width: 32,
                    height: 32,
                    color: theme.palette.text.secondary,
                    '&:hover': {
                      color: modePalette.main,
                      background: alpha(modePalette.main, 0.08),
                    },
                  }}
                >
                  <FontAwesomeIcon
                    icon={faPlus as IconProp}
                    style={{ fontSize: 16 }}
                  />
                </IconButton>
              </span>
            </Tooltip>
          ) : (
            <span />
          )}

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {showModeToggle && (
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
                      spin={isOrchestrate}
                      style={{
                        fontSize: showModeLabel ? 12 : 20,
                        transition: 'font-size 0.25s ease',
                        animationDuration: '6s',
                      }}
                    />
                  }
                  label={isOrchestrate ? 'Orchestrate' : 'Copilot'}
                  onClick={executionModeLocked ? undefined : handleModeSwitch}
                  sx={{
                    height: 30,
                    px: showModeLabel ? 0.5 : 0,
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: executionModeLocked ? 'not-allowed' : 'pointer',
                    opacity: executionModeLocked ? 0.6 : 1,
                    background: showModeLabel ? alpha(modePalette.main, 0.15) : 'transparent',
                    color: modePalette.main,
                    border: `1px solid ${showModeLabel ? alpha(modePalette.main, 0.35) : 'transparent'}`,
                    overflow: 'hidden',
                    transition:
                      'background 0.2s ease, border-color 0.2s ease, padding 0.25s ease, max-width 0.25s ease',
                    '& .MuiChip-icon': {
                      color: modePalette.main,
                      ml: showModeLabel ? 0.75 : 0,
                      mr: showModeLabel ? -0.25 : 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      lineHeight: 1,
                      transition: 'margin 0.25s ease',
                    },
                    '& .MuiChip-label': {
                      display: 'flex',
                      alignItems: 'center',
                      lineHeight: 1,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      pl: showModeLabel ? 1 : 0,
                      pr: showModeLabel ? 1 : 0,
                      maxWidth: showModeLabel ? 200 : 0,
                      opacity: showModeLabel ? 1 : 0,
                      transition:
                        'max-width 0.25s ease, opacity 0.2s ease, padding 0.25s ease',
                    },
                    '&:hover': executionModeLocked
                      ? undefined
                      : {
                        background: showModeLabel
                          ? alpha(modePalette.main, 0.22)
                          : alpha(modePalette.main, 0.1),
                      },
                  }}
                />
              </Tooltip>
            )}

            {isStreaming && !value.trim() ? (
              <Tooltip title={isCancelling ? 'Stopping…' : 'Stop'} placement="top">
                <span>
                  <IconButton
                    onClick={onStop}
                    disabled={isCancelling}
                    size="small"
                    sx={{
                      width: 36,
                      height: 36,
                      p: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: 2,
                      background: isCancelling ? alpha(modePalette.main, 0.5) : modePalette.main,
                      color: '#fff',
                      '&:hover': { background: isCancelling ? undefined : modePalette.dark },
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {isCancelling ? (
                      <CircularProgress size={16} thickness={5} sx={{ color: '#fff' }} />
                    ) : (
                      <FontAwesomeIcon
                        icon={faStop as IconProp}
                        style={{ fontSize: 18, lineHeight: 1, display: 'block' }}
                      />
                    )}
                  </IconButton>
                </span>
              </Tooltip>
            ) : (
              <IconButton
                onClick={handleSubmit}
                disabled={!value.trim() || submitBlockedByUploads}
                size="small"
                sx={{
                  width: 36,
                  height: 36,
                  p: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: 2,
                  background: value.trim() ? modePalette.main : idleBorder,
                  color: value.trim()
                    ? '#fff'
                    : theme.palette.mode === 'dark'
                      ? modePalette.light
                      : modePalette.main,
                  '&.Mui-disabled': {
                    background: theme.palette.mode === 'dark'
                      ? modePalette.dark
                      : modePalette.light,
                    color:
                      theme.palette.mode === 'dark'
                        ? modePalette.light
                        : modePalette.main,
                    opacity: 0.85,
                  },
                  '&:hover': {
                    background: value.trim() ? modePalette.dark : idleBorder,
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                <FontAwesomeIcon
                  icon={faArrowUp}
                  style={{ fontSize: 18, lineHeight: 1, display: 'block' }}
                />
              </IconButton>
            )}
          </Box>
        </Box>
      )}
    </Box>
  );
});

PromptInput.displayName = 'PromptInput';

export default React.memo(PromptInput);
