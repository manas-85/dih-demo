'use client';

import React, { useState, useCallback } from 'react';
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
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        p: 1.5,
        borderRadius: 3,
        maxWidth: '85%',
        mx: 'auto',
        border: `1px solid ${idleBorder}`,
        background: theme.palette.background.paper,
        transition: 'border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease',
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
        placeholder="Ask anything..."
        multiline
        maxRows={6}
        disabled={isStreaming}
        sx={{
          flex: 1,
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
                style={{ fontSize: 12 }}
              />
            }
            label={isOrchestrate ? 'Orchestrate' : 'Copilot'}
            onClick={
              executionModeLocked
                ? undefined
                : () =>
                    onExecutionModeChange!(isOrchestrate ? 'copilot' : 'orchestrate')
            }
            sx={{
              height: 30,
              px: 0.5,
              fontSize: 12,
              fontWeight: 600,
              cursor: executionModeLocked ? 'not-allowed' : 'pointer',
              opacity: executionModeLocked ? 0.6 : 1,
              background: alpha(modePalette.main, 0.15),
              color: modePalette.main,
              border: `1px solid ${alpha(modePalette.main, 0.35)}`,
              transition: 'all 0.2s ease',
              '& .MuiChip-icon': {
                color: modePalette.main,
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
                : { background: alpha(modePalette.main, 0.22) },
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
            borderRadius: 2,
            background: modePalette.main,
            color: '#fff',
            '&:hover': { background: modePalette.dark },
          }}
        >
          <FontAwesomeIcon icon={faStop as IconProp} style={{ fontSize: 18 }} />
        </IconButton>
      ) : (
        <IconButton
          onClick={handleSubmit}
          disabled={!value.trim()}
          size="small"
          sx={{
            width: 36,
            height: 36,
            borderRadius: 2,
            background: value.trim() ? modePalette.main : idleBorder,
            color: value.trim()
              ? '#fff'
              : theme.palette.mode === 'dark'
                ? modePalette.light
                : modePalette.main,
            '&.Mui-disabled': {
              background: idleBorder,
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
          <FontAwesomeIcon icon={faArrowUp} style={{ fontSize: 14 }} />
        </IconButton>
      )}
    </Box>
  );
};

export default React.memo(PromptInput);
