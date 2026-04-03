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
  faLocationDot,
  faUser,
  faClock,
} from '@fortawesome/pro-regular-svg-icons';
import type { ResultCardEventData } from '../types/orchestrator';

const PRIORITY_COLOR: Record<string, string> = {
  High: 'error',
  Medium: 'warning',
  Low: 'info',
};

const STATUS_COLOR: Record<string, string> = {
  'In Progress': 'secondary',
  Open: 'success',
  Closed: 'default',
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
            fontFamily: 'monospace',
            fontWeight: 600,
            color: theme.palette.text.secondary,
            letterSpacing: 0.5,
            textTransform: 'uppercase',
          }}
        >
          {total} results &middot; {label}
        </Typography>
        <Chip
          size="small"
          label="result_card"
          sx={{
            height: 22,
            fontSize: 11,
            fontWeight: 600,
            fontFamily: 'monospace',
            background: alpha(theme.palette.success.main, 0.1),
            color: theme.palette.success.main,
          }}
        />
      </Box>

      {/* Ticket rows */}
      {tickets.map((t, i) => {
        const priorityPalette = PRIORITY_COLOR[t.priority] || 'default';
        const statusPalette = STATUS_COLOR[t.status] || 'default';

        return (
          <Box
            key={t.id}
            sx={{
              px: 2,
              py: 1.5,
              borderBottom:
                i < tickets.length - 1
                  ? `1px solid ${theme.palette.divider}`
                  : 'none',
            }}
          >
            {/* Top row — ID, summary, badges */}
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
                    fontFamily: 'monospace',
                    fontWeight: 700,
                    color: theme.palette.primary.main,
                    fontSize: 12,
                    flexShrink: 0,
                  }}
                >
                  {t.id}
                </Typography>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    fontSize: 13,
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
                <Chip
                  size="small"
                  label={t.priority}
                  color={priorityPalette as any}
                  variant="outlined"
                  sx={{ height: 22, fontSize: 11, fontWeight: 600 }}
                />
                <Chip
                  size="small"
                  label={t.status}
                  color={statusPalette as any}
                  variant="outlined"
                  sx={{ height: 22, fontSize: 11, fontWeight: 600 }}
                />
              </Box>
            </Box>

            {/* Bottom row — metadata */}
            <Box
              sx={{
                display: 'flex',
                gap: 2.5,
                fontSize: 11,
                fontFamily: 'monospace',
                color: theme.palette.text.secondary,
                flexWrap: 'wrap',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <FontAwesomeIcon icon={faLocationDot} style={{ fontSize: 10 }} />
                {t.location}
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <FontAwesomeIcon icon={faUser} style={{ fontSize: 10 }} />
                {t.assignee}
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <FontAwesomeIcon icon={faClock} style={{ fontSize: 10 }} />
                {t.updated}
              </Box>
            </Box>
          </Box>
        );
      })}

      {/* Footer actions */}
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
            fontSize: 11,
            fontFamily: 'monospace',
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
            fontSize: 11,
            fontFamily: 'monospace',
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
