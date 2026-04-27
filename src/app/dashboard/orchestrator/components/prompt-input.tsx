'use client';

import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  Box,
  IconButton,
  InputBase,
  Tooltip,
  Chip,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowUp,
  faRobot,
} from '@fortawesome/pro-regular-svg-icons';
import { faStop } from '@fortawesome/pro-solid-svg-icons';
import { faConnectdevelop } from '@fortawesome/free-brands-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type { ExecutionMode } from '../types/orchestrator';

interface PromptInputProps {
  onSubmit: (text: string) => void;
  onStop: () => void;
  isStreaming: boolean;
  disabled?: boolean;
  theme: Theme;
  /** Current execution mode — hides the toggle if omitted. */
  executionMode?: ExecutionMode;
  /** Switch the execution mode. */
  onExecutionModeChange?: (mode: ExecutionMode) => void;
  /** Disable the execution-mode toggle (e.g. mid-batch). */
  executionModeLocked?: boolean;
}

const PromptInput: React.FC<PromptInputProps> = ({
  onSubmit,
  onStop,
  isStreaming,
  disabled,
  theme,
  executionMode,
  onExecutionModeChange,
  executionModeLocked,
}) => {
  const [value, setValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  // Expand the input box on focus, collapse on blur — but only if the user
  // hasn't typed anything. Any non-empty value keeps it expanded.
  const expanded = isFocused || value !== '';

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
    modeLabelTimerRef.current = setTimeout(() => setShowModeLabel(false), 3000);
  }, [executionMode, executionModeLocked, onExecutionModeChange]);

  const handleSubmit = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSubmit(trimmed);
    setValue('');
  }, [value, disabled, onSubmit]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit],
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
      ? (modePalette as any).darkest ?? modePalette.dark
      : modePalette.light;

  return (
    <Box
      sx={{
        position: 'relative',
        p: 1.5,
        pr: expanded ? 1.5 : '140px',
        pb: expanded ? '60px' : 1.5,
        minHeight: expanded ? 140 : 0,
        borderRadius: 3,
        maxWidth: '85%',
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
      <InputBase
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder="Ask anything..."
        multiline
        maxRows={10}
        disabled={isStreaming}
        sx={{
          width: '100%',
          fontSize: 14,
          lineHeight: 1.6,
          '& .MuiInputBase-input': {
            p: '4px 8px',
            '&::placeholder': {
              color: theme.palette.text.disabled,
              opacity: 1,
            },
          },
        }}
      />

      <Box
        sx={{
          position: 'absolute',
          right: 12,
          bottom: 12,
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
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

        {isStreaming ? (
          <IconButton
            onClick={onStop}
            size="small"
            sx={{
              width: 36,
              height: 36,
              p: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 2,
              background: modePalette.main,
              color: '#fff',
              '&:hover': { background: modePalette.dark },
            }}
          >
            <FontAwesomeIcon
              icon={faStop as IconProp}
              style={{ fontSize: 18, lineHeight: 1, display: 'block' }}
            />
          </IconButton>
        ) : (
          <IconButton
            onClick={handleSubmit}
            disabled={!value.trim()}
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
                  ? (modePalette as any).dark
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
    </Box >
  );
};

export default React.memo(PromptInput);
