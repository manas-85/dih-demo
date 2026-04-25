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
  faStop,
  faRobot,
  faSitemap,
} from '@fortawesome/pro-regular-svg-icons';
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
        border: `1px solid ${
          theme.palette.mode === 'dark'
            ? theme.palette.primary.darkest
            : theme.palette.primary.light
        }`,
        background: theme.palette.background.paper,
        transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
        '&:focus-within': {
          borderColor: theme.palette.primary.main,
          boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.12)}`,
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
                icon={(isOrchestrate ? faSitemap : faRobot) as IconProp}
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
              background: alpha(
                theme.palette.primary.main,
                isOrchestrate ? 0.15 : 0.08,
              ),
              color: theme.palette.primary.main,
              border: `1px solid ${alpha(
                theme.palette.primary.main,
                isOrchestrate ? 0.35 : 0.18,
              )}`,
              '& .MuiChip-icon': { color: theme.palette.primary.main, ml: 0.5 },
              '&:hover': executionModeLocked
                ? undefined
                : { background: alpha(theme.palette.primary.main, 0.2) },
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
            background: theme.palette.error.main,
            color: '#fff',
            '&:hover': { background: theme.palette.error.dark },
          }}
        >
          <FontAwesomeIcon icon={faStop} style={{ fontSize: 14 }} />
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
            background: value.trim()
              ? theme.palette.primary.main
              : theme.palette.mode === 'dark'
                ? theme.palette.primary.darkest
                : theme.palette.primary.light,
            color: value.trim()
              ? '#fff'
              : theme.palette.mode === 'dark'
                ? theme.palette.primary.light
                : theme.palette.primary.main,
            '&.Mui-disabled': {
              background: theme.palette.mode === 'dark'
                ? theme.palette.primary.darkest
                : theme.palette.primary.light,
              color: theme.palette.mode === 'dark'
                ? theme.palette.primary.light
                : theme.palette.primary.main,
              opacity: 0.85,
            },
            '&:hover': {
              background: value.trim()
                ? theme.palette.primary.dark
                : theme.palette.mode === 'dark'
                  ? theme.palette.primary.darkest
                  : theme.palette.primary.light,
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
