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
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowUp,
  faBolt,
  faCube,
  faLocationDot,
  faWrench,
  faLightbulb,
  faClipboardList,
  faRobot,
  faPlus,
  faXmark,
} from '@fortawesome/pro-regular-svg-icons';
import { faConnectdevelop } from '@fortawesome/free-brands-svg-icons';
import type { IconDefinition, IconProp } from '@fortawesome/fontawesome-svg-core';
import { useCarousel } from 'src/app/dashboard/augment-ai/hooks/use-carousel';
import type { ExecutionMode } from '../../types/orchestrator';
import { ATTACH_LIMIT_MESSAGE, type PendingAttachment } from '../../hooks/use-orchestrator-uploads';
import { ORCHESTRATOR_ACCEPT } from './prompt-input';
import { FileIcon } from '@/components/file-icon';

export interface Suggestion {
  label: string;
  icon?: IconDefinition;
  query: string;
  /** Optional discriminator forwarded to onSubmit so the host can react
   *  differently to specific chips (e.g. wizard create/edit entry points). */
  actionValue?: string;
}

const FILE_TYPE_META: Record<string, { color: string; label: string }> = {
  xlsx: { color: '#4CAF50', label: 'Spreadsheet' },
  xls: { color: '#4CAF50', label: 'Spreadsheet' },
  csv: { color: '#4CAF50', label: 'Spreadsheet' },
  docx: { color: '#2196F3', label: 'Document' },
  doc: { color: '#2196F3', label: 'Document' },
};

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
  const meta = FILE_TYPE_META[ext] || {
    color: theme.palette.grey[500],
    label: ext.toUpperCase() || 'File',
  };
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
          {meta.label}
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

  return card;
};

const CAROUSEL_TEXTS = ['workflows', 'operations', 'command'];
const CAROUSEL_ITEM_HEIGHT_SM = 30;
const CAROUSEL_ITEM_HEIGHT_LG = 48;

const SUGGESTIONS: Suggestion[] = [
  { label: 'Show emergency tickets', icon: faBolt, query: 'Show me open emergency tickets at Anaheim' },
  { label: 'Create a digital media asset', icon: faCube, query: 'Create a digital media asset called Test Router at Anaheim' },
  { label: 'Browse Anaheim locations', icon: faLocationDot, query: 'Show me all Anaheim locations' },
  { label: 'Overdue maintenance', icon: faWrench, query: 'Show overdue maintenance tasks' },
  { label: 'Schema Aware Form', icon: faClipboardList, query: 'I need to create a new digital media asset schema aware form' },
  { label: 'Mock Up', icon: faLightbulb, query: 'Mock Ups' },
];

interface LandingHeroProps {
  onSubmit: (text: string, actionValue?: string) => void;
  theme: Theme;
  isMobile: boolean;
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

const LandingHero: React.FC<LandingHeroProps> = ({
  onSubmit,
  theme,
  isMobile,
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
  // Mode-driven palette matches PromptInput: pink (primary) for Orchestrate,
  // blue (info) for Copilot. Falls back to primary when no mode is supplied.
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
    modeLabelTimerRef.current = setTimeout(() => setShowModeLabel(false), 3000);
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

  const itemHeight = isMobile ? CAROUSEL_ITEM_HEIGHT_SM : CAROUSEL_ITEM_HEIGHT_LG;
  const { trackRef } = useCarousel(CAROUSEL_TEXTS, 3000, itemHeight);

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
        px: isMobile ? 2 : 3,
        pb: 8,
      }}
    >
      {/* Headline — caller-supplied override, or default morphing carousel */}
      {headline ? (
        <Box sx={{ mb: 4, textAlign: 'center' }}>{headline}</Box>
      ) : (
        <Stack direction="row" justifyContent="center" alignItems="center" gap={1.5} sx={{ mb: 4 }}>
          <Typography
            variant={isMobile ? 'h5' : 'h3'}
            sx={{
              fontWeight: 400,
              lineHeight: 1.25,
              background: isOrchestrate
                ? `linear-gradient(90deg, ${theme.palette.primary.main}, #a855f7)`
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
              height: isMobile ? `${CAROUSEL_ITEM_HEIGHT_SM}px` : `${CAROUSEL_ITEM_HEIGHT_LG}px`,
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
              {[...CAROUSEL_TEXTS, ...CAROUSEL_TEXTS].map((text, index) => (
                <Box
                  key={index}
                  sx={{
                    height: isMobile ? `${CAROUSEL_ITEM_HEIGHT_SM}px` : `${CAROUSEL_ITEM_HEIGHT_LG}px`,
                    display: 'flex',
                    alignItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Typography
                    variant={isMobile ? 'h5' : 'h3'}
                    sx={{
                      fontWeight: 400,
                      lineHeight: 1.25,
                      background: isOrchestrate
                ? `linear-gradient(90deg, ${theme.palette.primary.main}, #a855f7)`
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
          maxWidth: 680,
          p: 1.5,
          pb: isMultiLine ? '60px' : 1.5,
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
          mb: 4,
        }}
      >
        {/* Hidden file input — opened by the + button. */}
        <input
          ref={fileInputRef}
          type="file"
          multiple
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
            <Tooltip title={attachLimitReached ? ATTACH_LIMIT_MESSAGE : 'Attach a document (xlsx, docx, csv)'}>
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

          <InputBase
            autoFocus
            inputRef={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe your workflow"
            multiline
            maxRows={6}
            sx={{
              flex: 1,
              fontSize: 16,
              lineHeight: 1.6,
              '& .MuiInputBase-input': {
                p: '4px 8px',
                '&::placeholder': { color: theme.palette.text.disabled, opacity: 1 },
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
              <Tooltip title={attachLimitReached ? ATTACH_LIMIT_MESSAGE : 'Attach a document (xlsx, docx, csv)'}>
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
          gap: 1,
          justifyContent: 'center',
          maxWidth: 720,
        }}
      >
        {(suggestions ?? SUGGESTIONS).map((s) => (
          <Box
            key={s.label}
            onClick={() => onSubmit(s.query, s.actionValue)}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.25,
              px: 1,
              py: 1,
              borderRadius: 2,
              border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
              background: theme.palette.background.paper,
              cursor: 'pointer',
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
              sx={{ fontSize: 14, fontWeight: 500, color: theme.palette.text.secondary, whiteSpace: 'nowrap' }}
            >
              {s.label}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export default React.memo(LandingHero);
