'use client';

import React, { useState, useCallback } from 'react';
import { Box, IconButton, InputBase, alpha, type Theme } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowUp, faStop } from '@fortawesome/pro-regular-svg-icons';

interface PromptInputProps {
  onSubmit: (text: string) => void;
  onStop: () => void;
  isStreaming: boolean;
  disabled?: boolean;
  theme: Theme;
}

const PromptInput: React.FC<PromptInputProps> = ({
  onSubmit,
  onStop,
  isStreaming,
  disabled,
  theme,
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

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'flex-end',
        gap: 1,
        p: 1.5,
        borderRadius: 3,
        maxWidth: '900px',
        mx: 'auto',
        border: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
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
              : alpha(theme.palette.action.disabled, 0.1),
            color: value.trim() ? '#fff' : theme.palette.action.disabled,
            '&:hover': {
              background: value.trim()
                ? theme.palette.primary.dark
                : alpha(theme.palette.action.disabled, 0.15),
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
