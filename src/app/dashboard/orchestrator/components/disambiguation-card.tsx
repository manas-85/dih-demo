'use client';

import React, { useState, useCallback } from 'react';
import {
  Box,
  Typography,
  Button,
  Chip,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck } from '@fortawesome/pro-regular-svg-icons';
import type {
  DisambiguationEventData,
  DisambiguationOption,
  ExecutionMode,
} from '../types/orchestrator';

interface DisambiguationCardProps {
  disambiguation: DisambiguationEventData;
  onSelect: (option: DisambiguationOption) => void;
  isActive: boolean;
  theme: Theme;
  /** Drives accent color — pink for orchestrate, blue for copilot. */
  executionMode?: ExecutionMode;
}

const DisambiguationCard: React.FC<DisambiguationCardProps> = ({
  disambiguation,
  onSelect,
  isActive,
  theme,
  executionMode,
}) => {
  const accent = (executionMode === 'copilot'
    ? theme.palette.info
    : theme.palette.primary
  ).main;
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleRowClick = useCallback(
    (idx: number) => {
      if (!isActive || submitted) return;
      setSelectedIdx((prev) => (prev === idx ? null : idx));
    },
    [isActive, submitted],
  );

  const handleSubmit = useCallback(() => {
    if (selectedIdx === null) return;
    setSubmitted(true);
    onSelect(disambiguation.options[selectedIdx]);
  }, [selectedIdx, onSelect, disambiguation.options]);

  const resolvedOption =
    submitted && selectedIdx !== null
      ? disambiguation.options[selectedIdx]
      : null;

  return (
    <Box
      sx={{
        mt: 1.5,
        borderRadius: 2.5,
        border: `1px solid ${alpha(theme.palette.divider, 0.8)}`,
        overflow: 'hidden',
        background: theme.palette.background.paper,
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: 2,
          py: 1.25,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Typography
          variant="caption"
          sx={{
                        fontWeight: 600,
            color: theme.palette.text.secondary,
            letterSpacing: 0.5,
            textTransform: 'uppercase',
          }}
        >
          {disambiguation.total_matches} matches &middot; showing top{' '}
          {disambiguation.options.length}
        </Typography>
        <Chip
          size="small"
          label="disambiguation"
          sx={{
            height: 22,
            fontSize: 12,
            fontWeight: 600,
                        background: alpha(theme.palette.warning.main, 0.1),
            color: theme.palette.warning.main,
          }}
        />
      </Box>

      {/* Option rows */}
      <Box>
        {disambiguation.options.map((opt, i) => {
          const isSelected = selectedIdx === i;
          const isDimmed =
            (submitted || selectedIdx !== null) && !isSelected;

          return (
            <Box
              key={opt.code}
              onClick={() => handleRowClick(i)}
              sx={{
                px: 2,
                py: 1.25,
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                cursor: isActive && !submitted ? 'pointer' : 'default',
                borderBottom:
                  i < disambiguation.options.length - 1
                    ? `1px solid ${theme.palette.divider}`
                    : 'none',
                background: isSelected
                  ? alpha(accent, 0.06)
                  : 'transparent',
                opacity: isDimmed ? 0.35 : 1,
                transition: 'all 0.2s ease',
                '&:hover': isActive && !submitted
                  ? {
                      background: isSelected
                        ? alpha(accent, 0.08)
                        : alpha(theme.palette.action.hover, 0.04),
                    }
                  : {},
              }}
            >
              {/* Index / check circle */}
              <Box
                sx={{
                  width: 30,
                  height: 30,
                  borderRadius: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 600,
                  fontSize: 13,
                  flexShrink: 0,
                  transition: 'all 0.2s ease',
                  background: isSelected
                    ? accent
                    : alpha(theme.palette.text.primary, 0.06),
                  color: isSelected
                    ? '#fff'
                    : theme.palette.text.secondary,
                }}
              >
                {isSelected ? (
                  <FontAwesomeIcon icon={faCheck} style={{ fontSize: 13 }} />
                ) : (
                  i + 1
                )}
              </Box>

              {/* Name + code */}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    fontSize: 14,
                    color: theme.palette.text.primary,
                  }}
                >
                  {opt.name}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                                        fontSize: 12,
                    color: theme.palette.text.secondary,
                    mt: 0.25,
                    display: 'block',
                  }}
                >
                  {opt.code} &middot; {opt.city}, {opt.state}
                </Typography>
              </Box>

              {/* Type badge */}
              <Chip
                size="small"
                label={opt.type}
                sx={{
                  height: 22,
                  fontSize: 12,
                  fontWeight: 500,
                                    background: alpha(theme.palette.text.primary, 0.05),
                  color: theme.palette.text.secondary,
                  flexShrink: 0,
                }}
              />
            </Box>
          );
        })}
      </Box>

      {/* Footer — hint or submit button */}
      {isActive && !submitted && (
        <Box
          sx={{
            px: 2,
            py: 1.25,
            borderTop: `1px solid ${theme.palette.divider}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Typography
            variant="caption"
            sx={{
              color: theme.palette.text.disabled,
              fontStyle: 'italic',
              fontSize: 12,
            }}
          >
            Click to select &middot; Or type a more specific name to narrow
            results
          </Typography>

          {selectedIdx !== null && (
            <Button
              variant="contained"
              size="small"
              onClick={handleSubmit}
              sx={{
                ml: 2,
                borderRadius: 1.5,
                textTransform: 'none',
                fontSize: 12,
                fontWeight: 600,
                minWidth: 80,
              }}
            >
              Submit
            </Button>
          )}
        </Box>
      )}

      {/* Resolved footer — shows after submit */}
      {submitted && resolvedOption && (
        <Box
          sx={{
            px: 2,
            py: 1.25,
            borderTop: `1px solid ${theme.palette.divider}`,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            background: alpha(theme.palette.success.main, 0.06),
          }}
        >
          <FontAwesomeIcon
            icon={faCheck}
            style={{ fontSize: 12, color: theme.palette.success.main }}
          />
          <Typography
            variant="caption"
            sx={{ color: theme.palette.success.main, fontSize: 12 }}
          >
            Selected: {resolvedOption.name} ({resolvedOption.code})
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default React.memo(DisambiguationCard);
