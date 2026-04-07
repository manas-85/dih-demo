'use client';

import React, { useState, useCallback } from 'react';
import {
  Box,
  Stack,
  Typography,
  IconButton,
  InputBase,
  Paper,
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
} from '@fortawesome/pro-regular-svg-icons';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { useCarousel } from 'src/app/dashboard/augment-ai/hooks/use-carousel';

interface Suggestion {
  label: string;
  icon: IconDefinition;
  color: string;
  query: string;
}

const CAROUSEL_TEXTS = ['workflows', 'operations', 'command'];
const CAROUSEL_ITEM_HEIGHT_SM = 30;
const CAROUSEL_ITEM_HEIGHT_LG = 48;

const SUGGESTIONS: Suggestion[] = [
  { label: 'Show emergency tickets', icon: faBolt, color: '#3b82f6', query: 'Show me open emergency tickets at Anaheim' },
  { label: 'Create a digital media asset', icon: faCube, color: '#8b5cf6', query: 'Create a digital media asset called Test Router at Anaheim' },
  { label: 'Browse Anaheim locations', icon: faLocationDot, color: '#10b981', query: 'Show me all Anaheim locations' },
  { label: 'Overdue maintenance', icon: faWrench, color: '#ef4444', query: 'Show overdue maintenance tasks' },
  { label: 'Schema Aware Form', icon: faClipboardList, color: '#f97316', query: 'I need to create a new digital media asset schema aware form' },
  { label: 'Get advice', icon: faLightbulb, color: '#06b6d4', query: 'Get advice' },
];

interface LandingHeroProps {
  onSubmit: (text: string) => void;
  theme: Theme;
  isMobile: boolean;
}

const LandingHero: React.FC<LandingHeroProps> = ({ onSubmit, theme, isMobile }) => {
  const [value, setValue] = useState('');
  const itemHeight = isMobile ? CAROUSEL_ITEM_HEIGHT_SM : CAROUSEL_ITEM_HEIGHT_LG;
  const { trackRef } = useCarousel(CAROUSEL_TEXTS, 3000, itemHeight);

  const handleSubmit = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
    setValue('');
  }, [value, onSubmit]);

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
      {/* Headline with carousel */}
      <Stack direction="row" justifyContent="center" alignItems="center" gap={1.5} sx={{ mb: 4 }}>
        <Typography
          variant={isMobile ? 'h5' : 'h3'}
          sx={{
            fontWeight: 400,
            lineHeight: 1.25,
            background: `linear-gradient(90deg, ${theme.palette.primary.main}, #a855f7)`,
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
                    background: `linear-gradient(90deg, ${theme.palette.primary.main}, #a855f7)`,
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

      {/* Search input */}
      <Paper
        elevation={0}
        sx={{
          display: 'flex',
          alignItems: 'flex-end',
          width: '100%',
          maxWidth: 680,
          p: '12px 12px 12px 20px',
          borderRadius: 4,
          border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
          background: theme.palette.background.paper,
          boxShadow: `0 4px 24px ${alpha(theme.palette.text.primary, 0.06)}`,
          transition: 'border-color 0.2s, box-shadow 0.2s',
          '&:focus-within': {
            borderColor: theme.palette.primary.main,
            boxShadow: `0 4px 24px ${alpha(theme.palette.primary.main, 0.10)}`,
          },
          mb: 4,
        }}
      >
        <InputBase
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="How can i help you today?"
          multiline
          maxRows={4}
          sx={{
            flex: 1,
            fontSize: 15,
            lineHeight: 1.6,
            '& .MuiInputBase-input': {
              p: '6px 0',
              '&::placeholder': { color: theme.palette.text.disabled, opacity: 1 },
            },
          }}
        />
        <IconButton
          onClick={handleSubmit}
          disabled={!value.trim()}
          size="small"
          sx={{
            width: 40,
            height: 40,
            borderRadius: 2.5,
            ml: 1,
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
          <FontAwesomeIcon icon={faArrowUp} style={{ fontSize: 15 }} />
        </IconButton>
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
        {SUGGESTIONS.map((s) => (
          <Box
            key={s.label}
            onClick={() => onSubmit(s.query)}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              px: 1.75,
              py: 0.9,
              borderRadius: 6,
              border: `1px solid ${alpha(theme.palette.divider, 0.6)}`,
              background: theme.palette.background.paper,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              '&:hover': {
                borderColor: s.color,
                background: alpha(s.color, 0.06),
                boxShadow: `0 2px 8px ${alpha(s.color, 0.10)}`,
              },
            }}
          >
            <Box
              sx={{
                width: 24,
                height: 24,
                borderRadius: 1.5,
                background: alpha(s.color, 0.12),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <FontAwesomeIcon icon={s.icon} style={{ fontSize: 12, color: s.color }} />
            </Box>
            <Typography
              variant="body2"
              sx={{ fontSize: 13, fontWeight: 500, color: theme.palette.text.primary, whiteSpace: 'nowrap' }}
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
