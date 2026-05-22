'use client';

import React from 'react';
import {
  Box,
  Typography,
  Chip,
  Button,
  alpha,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTag,
  faUser,
  faClock,
} from '@fortawesome/pro-regular-svg-icons';
import type { ResultCardEventData } from '../../types/orchestrator';

type ChipColor = 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';

const PRIORITY_COLOR: Record<string, ChipColor> = {
  high: 'error',
  medium: 'warning',
  low: 'info',
};

const STATUS_COLOR: Record<string, ChipColor> = {
  'in progress': 'secondary',
  'to do': 'default',
  open: 'success',
  closed: 'default',
  done: 'success',
};

interface ResultCardProps {
  resultCard: ResultCardEventData;
  theme: Theme;
}

const ResultCard: React.FC<ResultCardProps> = ({ resultCard, theme }) => {
  const { label, total, tickets } = resultCard;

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
          {total} results &middot; {label}
        </Typography>
      </Box>

      {/* Ticket rows */}
      {tickets.map((t, i) => {
        const priorityPalette = PRIORITY_COLOR[t.priority_name?.toLowerCase() ?? ''] || 'default';
        const statusPalette = STATUS_COLOR[t.current_status_name?.toLowerCase() ?? ''] || 'default';

        return (
          <Box
            key={t.ticket_id || t.id}
            sx={{
              px: 2,
              py: 1.5,
              borderBottom:
                i < tickets.length - 1
                  ? `1px solid ${theme.palette.divider}`
                  : 'none',
            }}
          >
            {/* Top row — ticket_id, summary, badges */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                mb: 0.75,
                gap: 1,
                flexWrap: 'wrap',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    color: theme.palette.primary.main,
                    fontSize: 14,
                    flexShrink: 0,
                  }}
                >
                  {t.ticket_id}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    fontSize: 14,
                    color: theme.palette.text.primary,
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {t.summary}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 0.75, flexShrink: 0 }}>
                {t.priority_name && (
                  <Chip
                    size="small"
                    label={t.priority_name}
                    color={priorityPalette}
                    variant="outlined"
                    sx={{ height: 22, fontSize: 12, fontWeight: 600 }}
                  />
                )}
                <Chip
                  size="small"
                  label={t.current_status_name}
                  color={statusPalette}
                  variant="outlined"
                  sx={{ height: 22, fontSize: 12, fontWeight: 600 }}
                />
              </Box>
            </Box>

            {/* Bottom row — metadata */}
            <Box
              sx={{
                display: 'flex',
                gap: 2.5,
                fontSize: 14,
                color: theme.palette.text.secondary,
                flexWrap: 'wrap',
              }}
            >
              {t.ticket_type_name && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <FontAwesomeIcon icon={faTag} style={{ fontSize: 10 }} />
                  {t.ticket_type_name}
                </Box>
              )}
              {t.created_by_user_name && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <FontAwesomeIcon icon={faUser} style={{ fontSize: 10 }} />
                  {t.created_by_user_name}
                </Box>
              )}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <FontAwesomeIcon icon={faClock} style={{ fontSize: 10 }} />
                {t.updated_at}
              </Box>
            </Box>
          </Box>
        );
      })}

      {/* Footer */}
      <Box
        sx={{
          px: 2,
          py: 1,
          borderTop: `1px solid ${theme.palette.divider}`,
          display: 'flex',
          gap: 1,
        }}
      >
        <Button
          size="small"
          variant="outlined"
          sx={{
            textTransform: 'none',
            fontSize: 14,
            borderRadius: 1,
            borderColor: theme.palette.divider,
            color: theme.palette.text.secondary,
            px: 1.5,
            py: 0.25,
            minHeight: 0,
          }}
        >
          Export CSV
        </Button>
        <Button
          size="small"
          variant="outlined"
          sx={{
            textTransform: 'none',
            fontSize: 14,
            borderRadius: 1,
            borderColor: theme.palette.divider,
            color: theme.palette.text.secondary,
            px: 1.5,
            py: 0.25,
            minHeight: 0,
          }}
        >
          Show on map
        </Button>
      </Box>
    </Box>
  );
};

export default React.memo(ResultCard);
