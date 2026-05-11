'use client';

import React from 'react';
import {
  Box,
  Typography,
  type Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleStop } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

/**
 * InterruptedIndicator — calm, low-emphasis affordance shown when the user
 * pressed Stop / Esc (or the connection dropped) and the assistant response
 * was cut short.
 *
 * Visually distinct from `ErrorCard` (which is a red-bordered alarmist UI):
 * this is a single muted line below the partial response, signalling that
 * the stop was clean and the user can simply ask again.
 *
 * Sits beneath any partially-streamed `content` / `blocks`, so the user
 * still sees what the assistant said before they hit Stop.
 */
interface InterruptedIndicatorProps {
  theme: Theme;
}

const InterruptedIndicator: React.FC<InterruptedIndicatorProps> = ({ theme }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        mt: 1,
        py: 0.5,
        px: 1,
        borderLeft: `2px solid ${theme.palette.divider}`,
        color: theme.palette.text.secondary,
      }}
      role="status"
      aria-live="polite"
    >
      <FontAwesomeIcon
        icon={faCircleStop as IconProp}
        style={{ fontSize: 12 }}
      />
      <Typography
        variant="body2"
        sx={{
          fontSize: 13,
          fontStyle: 'italic',
          color: theme.palette.text.secondary,
        }}
      >
        Response interrupted by user.
      </Typography>
    </Box>
  );
};

export default React.memo(InterruptedIndicator);
