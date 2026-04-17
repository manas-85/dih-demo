'use client';

import React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/pro-light-svg-icons';

interface RoleEmptyStateProps {
  onCreateClick: () => void;
}

/**
 * Custom empty-state overlay for the Roles DataGrid.
 * Renders a shield illustration with a "Create your first role" CTA.
 */
export function RoleEmptyState({ onCreateClick }: RoleEmptyStateProps) {
  const theme = useTheme();
  const isLight = theme.palette.mode === 'light';

  // Theme-aware colors for the SVG illustration
  const shieldFill = isLight ? '#F3F4F6' : '#2F3746';
  const shieldStroke = isLight ? '#D2D6DB' : '#4D5761';
  const accentColor = theme.palette.primary.main;
  const keyFill = isLight ? '#E5E7EB' : '#4D5761';
  const dotFill = isLight ? '#D2D6DB' : '#6C737F';
  const shadowFill = isLight ? '#F8F9FA' : 'rgba(255,255,255,0.04)';

  return (
    <Stack
      alignItems="center"
      justifyContent="center"
      spacing={2.5}
      sx={{ height: '100%', py: 6 }}
    >
      {/* SVG Illustration — Shield with key and permission dots */}
      <Box sx={{ width: 160, height: 140 }}>
        <svg
          width="160"
          height="140"
          viewBox="0 0 160 140"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          focusable="false"
        >
          {/* Ground shadow ellipse */}
          <ellipse cx="80" cy="130" rx="56" ry="8" fill={shadowFill} />

          {/* Shield body */}
          <path
            d="M80 12L38 30v30c0 28.5 17.9 55.2 42 62 24.1-6.8 42-33.5 42-62V30L80 12z"
            fill={shieldFill}
            stroke={shieldStroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />

          {/* Shield inner highlight */}
          <path
            d="M80 22L46 37v25c0 24 15.1 46.5 34 52.5V22z"
            fill={isLight ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.04)'}
          />

          {/* Key icon — center of shield */}
          <circle cx="75" cy="58" r="10" fill={keyFill} stroke={shieldStroke} strokeWidth="1.5" />
          <circle cx="75" cy="58" r="4" fill={accentColor} opacity="0.8" />
          <rect x="82" y="56" width="16" height="4" rx="2" fill={keyFill} stroke={shieldStroke} strokeWidth="1.5" />
          <rect x="92" y="56" width="4" height="8" rx="1" fill={keyFill} stroke={shieldStroke} strokeWidth="1.5" />

          {/* Permission dots — stacked below key */}
          <circle cx="70" cy="82" r="3" fill={dotFill} />
          <rect x="78" y="80" width="18" height="4" rx="2" fill={dotFill} />
          <circle cx="70" cy="94" r="3" fill={dotFill} opacity="0.6" />
          <rect x="78" y="92" width="14" height="4" rx="2" fill={dotFill} opacity="0.6" />
          <circle cx="70" cy="106" r="3" fill={dotFill} opacity="0.3" />
          <rect x="78" y="104" width="10" height="4" rx="2" fill={dotFill} opacity="0.3" />

          {/* Accent checkmark — top-right of shield */}
          <circle cx="108" cy="36" r="10" fill={accentColor} opacity="0.12" />
          <path
            d="M103.5 36l3 3 5.5-5.5"
            stroke={accentColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </Box>

      {/* Text content */}
      <Stack alignItems="center" spacing={1}>
        <Typography variant="h6" color="text.primary" sx={{ fontWeight: 600 }}>
          No roles created yet
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ maxWidth: 360, textAlign: 'center' }}
        >
          Roles let you group permissions and assign them to users.
          Create your first role to start managing access control.
        </Typography>
      </Stack>

      {/* CTA Button */}
      <Button
        variant="contained"
        startIcon={<FontAwesomeIcon icon={faPlus} />}
        onClick={onCreateClick}
        sx={{ borderRadius: '12px', textTransform: 'none', fontWeight: 600 }}
      >
        Create your first role
      </Button>
    </Stack>
  );
}
