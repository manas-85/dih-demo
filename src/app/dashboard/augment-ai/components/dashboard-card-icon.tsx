'use client';

import React, { useMemo } from 'react';
import { Avatar } from '@mui/material';
import { useTheme } from '@mui/material/styles';

interface DashboardCardIconProps {
  index?: number; // Optional index to select a specific icon (0-89)
  dashboardId?: string; // Optional dashboard ID to generate consistent icon
  size?: number; // Icon size in pixels
  backgroundColor?: string; // Optional custom background color
  iconFileName?: string; // Optional explicit icon filename from API (e.g. "Logomark-3.svg")
}

/**
 * Simple hash function to convert string to number
 */
const hashString = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
};

/**
 * Component to display dashboard card icons from the ai-suites-dashboard-card-avatar-icons folder
 * Icons are numbered from Logomark.svg (index 0) to Logomark-89.svg (index 89)
 * If dashboardId is provided, it will be hashed to get a consistent icon for that dashboard
 */
const DashboardCardIcon: React.FC<DashboardCardIconProps> = ({
  index,
  dashboardId,
  size = 18,
  backgroundColor,
  iconFileName,
}) => {
  const theme = useTheme();

  // Calculate icon index: use dashboardId hash if provided, otherwise use index
  const iconIndex = useMemo(() => {
    if (dashboardId) {
      return hashString(dashboardId) % 90;
    }
    if (index !== undefined) {
      return Math.abs(index) % 90;
    }
    return 0;
  }, [dashboardId, index]);

  // Determine which icon file to use
  // Priority: explicit iconFileName from API, then hashed/index-based fallback.
  // Logomark.svg is index 0, Logomark-1.svg is index 1, etc.
  const resolvedIconFileName =
    iconFileName && iconFileName.trim().length > 0
      ? iconFileName
      : iconIndex === 0
        ? 'Logomark.svg'
        : `Logomark-${iconIndex}.svg`;

  const iconPath = `/assets/ai-suites-dashboard-card-avatar-icons/${resolvedIconFileName}`;

  return (
    <Avatar
      src={iconPath}
      alt={`Dashboard icon ${iconIndex}`}
      variant="circular"
      sx={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: backgroundColor || (theme.palette.mode === 'dark' ? 'rgba(130, 2, 99, 0.2)' : 'rgba(130, 2, 99, 0.1)'),
        '& img': {
          width: '100%',
          height: '100%',
          transform: 'scale(1.25) translate(-0.5%, 5%)',
          objectFit: 'contain',
        },
      }}
    />
  );
};

export default React.memo(DashboardCardIcon);