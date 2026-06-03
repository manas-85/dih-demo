'use client';

import React, { useState, useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import {
  Box,
  Stack,
  Typography,
  IconButton,
  InputBase,
  Paper,
  Chip,
  Tooltip,
  CircularProgress,
  alpha,
  lighten,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowUp,
  faRobot,
  faPlus,
  faXmark,
} from '@fortawesome/pro-regular-svg-icons';
import { faConnectdevelop } from '@fortawesome/free-brands-svg-icons';
import type { IconDefinition, IconProp } from '@fortawesome/fontawesome-svg-core';
import { useCarousel } from 'src/app/dashboard/augment-ai/hooks/use-carousel';
import type { ExecutionMode } from '../../types/orchestrator';
import { ATTACH_LIMIT_MESSAGE, getFileTypeMeta, type PendingAttachment } from '../../hooks/use-orchestrator-uploads';
import { ORCHESTRATOR_ACCEPT } from './prompt-input';
import { FileIcon } from '@/components/file-icon';
import { useDomainConfig } from '../../domains/context';
import type { Suggestion } from '../../domains/types';
import {
  MODE_LABEL_VISIBILITY_MS,
  CAROUSEL_ROTATION_MS,
} from '../../constants';
import { chat } from '../shared/responsive-containers';
import { fluid } from '@/lib/utils/fluid';

export type { Suggestion };


interface LandingAttachmentCardProps {
  attachment: PendingAttachment;
  onRemove: (id: string) => void;
  theme: Theme;
}

const LandingAttachmentCard: React.FC<LandingAttachmentCardProps> = ({
  attachment,
  onRemove,
  theme,
}) => {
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

interface ChatLandingProps {
  onSubmit: (text: string, actionValue?: string) => void;
  theme: Theme;
  headline?: React.ReactNode;
  suggestions?: Suggestion[];
  executionMode?: ExecutionMode;
  onExecutionModeChange?: (mode: ExecutionMode) => void;
  executionModeLocked?: boolean;
  attachments?: PendingAttachment[];
  pendingUploadCount?: number;
  onAttachFiles?: (files: File[]) => void;
  onRemoveAttachment?: (id: string) => void;
  attachLimitReached?: boolean;
}

const ChatLanding: React.FC<ChatLandingProps> = ({
  onSubmit,
  theme,
  headline,
  suggestions,
  executionMode,
  onExecutionModeChange,
  executionModeLocked,
  attachments,
  pendingUploadCount,
  onAttachFiles,
  onRemoveAttachment,
  attachLimitReached,
}) => {
  const { landing } = useDomainConfig();
  const isOrchestrate = executionMode !== 'copilot';
  const modePalette =
    executionMode === 'copilot' ? theme.palette.info : theme.palette.primary;
  const showModeToggle = !!executionMode && !!onExecutionModeChange;

  // Mode chip is icon-only by default and briefly expands to show its label
  // for 3 seconds after a mode switch — same pattern as PromptInput.
  const [showModeLabel, setShowModeLabel] = useState(false);
  const modeLabelTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    return () => {
      if (modeLabelTimerRef.current) clearTimeout(modeLabelTimerRef.current);
    };
  }, []);
  const handleModeSwitch = useCallback(() => {
    if (executionModeLocked || !onExecutionModeChange) return;
    onExecutionModeChange(isOrchestrate ? 'copilot' : 'orchestrate');
    setShowModeLabel(true);
    if (modeLabelTimerRef.current) clearTimeout(modeLabelTimerRef.current);
    modeLabelTimerRef.current = setTimeout(() => setShowModeLabel(false), MODE_LABEL_VISIBILITY_MS);
  }, [executionModeLocked, isOrchestrate, onExecutionModeChange]);

  const [value, setValue] = useState('');
  const [isMultiLine, setIsMultiLine] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Expand only when the textarea content actually wraps to a 2nd line.
  // Hysteresis: once expanded, stay expanded until the input is fully
  // cleared — otherwise the layout switch (which widens the input area)
  // would let the same text fit on one line and bounce us back to
  // single-line, forming an oscillation loop.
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

  const CAROUSEL_ITEM_HEIGHT = 48;
  const { trackRef } = useCarousel(landing.carouselTexts, CAROUSEL_ROTATION_MS, CAROUSEL_ITEM_HEIGHT);

  const acceptAttribute = Object.values(ORCHESTRATOR_ACCEPT).flat().join(',');
  const handleAttachClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);
  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []);
      if (files.length > 0) onAttachFiles?.(files);
      e.target.value = '';
    },
    [onAttachFiles],
  );

  const hasAttachments = (attachments?.length ?? 0) > 0;
  const submitBlockedByUploads = (pendingUploadCount ?? 0) > 0;

  const handleSubmit = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed || submitBlockedByUploads) return;
    onSubmit(trimmed);
    setValue('');
  }, [value, onSubmit, submitBlockedByUploads]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit],
  );

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
        px: chat.padding,
        pb: 'clamp(32px, 5vw, 64px)',
      }}
    >
      {/* Headline — caller-supplied override, or default morphing carousel */}
      {headline ? (
        <Box sx={{ mb: 'clamp(16px, 2.5vw, 32px)', textAlign: 'center' }}>{headline}</Box>
      ) : (
        <Stack
          direction="row"
          justifyContent="center"
          alignItems="center"
          gap={chat.gap}
          sx={{ mb: 'clamp(16px, 2.5vw, 32px)', flexWrap: 'nowrap', maxWidth: '100%', overflow: 'hidden' }}
        >
          <Typography
            sx={{
              fontSize: chat.headlineFont,
              fontWeight: 400,
              lineHeight: 1.25,
              background: isOrchestrate
                ? `linear-gradient(90deg, ${theme.palette.primary.main}, ${lighten(theme.palette.primary.main, 0.35)})`
                : `linear-gradient(90deg, #3b82f6, #06b6d4)`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Orchestrate
          </Typography>
          <Box
            sx={{
              height: chat.carouselHeight,
              overflow: 'hidden',
              position: 'relative',
            }}
          >
            <Box
              ref={trackRef}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
              }}
            >
              {[...landing.carouselTexts, ...landing.carouselTexts].map((text, index) => (
                <Box
                  key={index}
                  sx={{
                    height: `${CAROUSEL_ITEM_HEIGHT}px`,
                    display: 'flex',
                    alignItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: chat.headlineFont,
                      fontWeight: 400,
                      lineHeight: 1.25,
                      background: isOrchestrate
                ? `linear-gradient(90deg, ${theme.palette.primary.main}, ${lighten(theme.palette.primary.main, 0.35)})`
                : `linear-gradient(90deg, #3b82f6, #06b6d4)`,
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    {text}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>
        </Stack>
      )}

      {/* Search input — single-row by default; expands to a column layout
          (input full-width, action group at bottom-right) once the textarea
          content wraps to a 2nd line. */}
      <Paper
        elevation={0}
        sx={{
          position: 'relative',
          width: '100%',
          maxWidth: chat.landingInputMax,
          p: fluid.space(8, 12),
          ...(isMultiLine && { pb: '60px' }),
          borderRadius: 3,
          border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
          background: theme.palette.background.paper,
          boxShadow: `0 4px 24px ${alpha(theme.palette.text.primary, 0.06)}`,
          transition:
            'padding 0.25s ease, border-color 0.2s, box-shadow 0.2s',
          '&:focus-within': {
            borderColor: modePalette.main,
            boxShadow: `0 4px 24px ${alpha(modePalette.main, 0.10)}`,
          },
          mb: 'clamp(16px, 2.5vw, 32px)',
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
              gap: 1,
              mb: 1,
              px: 0.5,
            }}
          >
            {attachments!.map((att) => (
              <LandingAttachmentCard
                key={att.id}
                attachment={att}
                onRemove={onRemoveAttachment!}
                theme={theme}
              />
            ))}
          </Box>
        )}

        {/* Single-line: all elements in one flex row for perfect centering.
            Multi-line: input takes full width, buttons drop to an absolute
            bottom bar. */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0 }}>
          {onAttachFiles && !isMultiLine && (
            <Tooltip title={attachLimitReached ? ATTACH_LIMIT_MESSAGE : 'Attach a document (PDF, Word, Excel, CSV, Text)'}>
              <span>
              <IconButton
                onClick={handleAttachClick}
                disabled={attachLimitReached}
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

          <Box sx={{ flex: 1, minWidth: 0, position: 'relative' }}>
            <InputBase
              autoFocus
              inputRef={textareaRef}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={handleKeyDown}
              multiline
              maxRows={value ? 6 : 1}
              sx={{
                width: '100%',
                fontSize: 16,
                lineHeight: 1.6,
                '& .MuiInputBase-input': {
                  p: '4px 8px',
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
            {!value && (
              <Typography
                noWrap
                component="span"
                sx={{
                  position: 'absolute',
                  left: 8,
                  right: 0,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                  color: theme.palette.text.disabled,
                  fontSize: 16,
                  lineHeight: 1.6,
                }}
              >
                Describe your workflow
              </Typography>
            )}
          </Box>

          {!isMultiLine && (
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
                          fontSize: showModeLabel ? 14 : 20,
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
                      background: showModeLabel
                        ? alpha(modePalette.main, 0.15)
                        : 'transparent',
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

              <IconButton
                onClick={handleSubmit}
                disabled={!value.trim() || submitBlockedByUploads}
                size="small"
                sx={{
                  width: 36,
                  height: 36,
                  p: 0,
                  ml:1,
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: '50%',
                  background: value.trim()
                    ? modePalette.main
                    : alpha(theme.palette.action.disabled, 0.1),
                  color: value.trim() ? '#fff' : theme.palette.action.disabled,
                  '&:hover': {
                    background: value.trim()
                      ? modePalette.dark
                      : alpha(theme.palette.action.disabled, 0.15),
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                <FontAwesomeIcon
                  icon={faArrowUp}
                  style={{ fontSize: 16, lineHeight: 1, display: 'block' }}
                />
              </IconButton>
            </>
          )}
        </Box>

        {/* Multi-line bottom bar — attach left, actions right */}
        {isMultiLine && (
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
                  onClick={handleAttachClick}
                  disabled={attachLimitReached}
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
                      background: showModeLabel
                        ? alpha(modePalette.main, 0.15)
                        : 'transparent',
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
                  borderRadius: '50%',
                  background: value.trim()
                    ? modePalette.main
                    : alpha(theme.palette.action.disabled, 0.1),
                  color: value.trim() ? '#fff' : theme.palette.action.disabled,
                  '&:hover': {
                    background: value.trim()
                      ? modePalette.dark
                      : alpha(theme.palette.action.disabled, 0.15),
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                <FontAwesomeIcon
                  icon={faArrowUp}
                  style={{ fontSize: 16, lineHeight: 1, display: 'block' }}
                />
              </IconButton>
            </Box>
          </Box>
        )}
      </Paper>

      {/* Suggestion chips */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: chat.gap,
          justifyContent: 'center',
          maxWidth: chat.suggestionsMax,
          px: fluid.space(4, 0),
        }}
      >
        {(suggestions ?? landing.chatSuggestions).map((s) => (
          <Box
            key={s.label}
            onClick={() => onSubmit(s.query, s.actionValue)}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.25,
              px: fluid.space(6, 8),
              py: fluid.space(6, 8),
              borderRadius: 2,
              border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
              background: theme.palette.background.paper,
              cursor: 'pointer',
              flexShrink: 0,
              transition: 'all 0.15s ease',
              '&:hover': {
                background: alpha(theme.palette.text.secondary, 0.2),
                boxShadow: `0 2px 8px ${alpha(theme.palette.text.secondary, 0.10)}`,
              },
            }}
          >
            <Box
              sx={{
                width: 24,
                height: 24,
                borderRadius: 1.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <FontAwesomeIcon icon={(s.icon || faRobot) as IconProp} style={{ fontSize: 14, color: theme.palette.text.secondary }} />
            </Box>
            <Typography
              variant="body2"
              sx={{ fontSize: fluid.font(13, 14), fontWeight: 500, color: theme.palette.text.secondary, whiteSpace: 'nowrap' }}
            >
              {s.label}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default React.memo(ChatLanding);
