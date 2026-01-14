'use client';

import React from 'react';
import { Stack, Theme } from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { faUsers } from '@fortawesome/pro-light-svg-icons';
import { faUserCheck, faUserClock, faUserLargeSlash } from '@fortawesome/pro-regular-svg-icons';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import { UserStatsWidgetDTO } from '@/types/user';

/**
 * Widget types for selection tracking
 */
export type WidgetType = 'total' | 'active' | 'pending' | 'deactive';

/**
 * Filter item for widget click handler
 */
export interface WidgetFilterItem {
  field: string;
  operator: string;
  id: string;
}

/**
 * Data passed to widget click handler
 */
export interface WidgetClickData {
  type: WidgetType;
  count: number | undefined;
  data: UserStatsWidgetDTO | null;
  filter: WidgetFilterItem[];
}

interface UserStatsWidgetsProps {
  /**
   * User statistics data from API
   */
  stats: UserStatsWidgetDTO | null;
  /**
   * Currently selected widget
   */
  selectedWidget: WidgetType | null;
  /**
   * Handler for widget click - applies filter to grid
   */
  onWidgetClick: (data: WidgetClickData) => void;
}

/**
 * Widget configuration for each stat card
 */
const WIDGET_CONFIG = [
  {
    type: 'total' as WidgetType,
    title: 'Total Users',
    icon: faUsers,
    getCount: (stats: UserStatsWidgetDTO | null) => stats?.totalUsers,
    filter: [] as WidgetFilterItem[],
  },
  {
    type: 'active' as WidgetType,
    title: 'Active',
    icon: faUserCheck,
    getCount: (stats: UserStatsWidgetDTO | null) => stats?.activeCount,
    filter: [{ field: 'status', operator: 'is', id: 'Active' }],
  },
  {
    type: 'pending' as WidgetType,
    title: 'Pending Activation',
    icon: faUserClock,
    getCount: (stats: UserStatsWidgetDTO | null) => stats?.pendingActivationCount,
    filter: [{ field: 'status', operator: 'is', id: 'ActivationPending' }],
  },
  {
    type: 'deactive' as WidgetType,
    title: 'Deactivated',
    icon: faUserLargeSlash,
    getCount: (stats: UserStatsWidgetDTO | null) => stats?.deactivatedCount,
    filter: [{ field: 'status', operator: 'is', id: 'Deactivated' }],
  },
] as const;

/**
 * User statistics widget cards component
 *
 * Displays 4 clickable widget cards showing user counts:
 * - Total Users (clears filters)
 * - Active Users (filters by Active status)
 * - Pending Activation (filters by Pending status)
 * - Deactivated (filters by Deactivated status)
 *
 * @example
 * <UserStatsWidgets
 *   stats={userCountData}
 *   selectedWidget={selectedWidget}
 *   onWidgetClick={handleWidgetClick}
 * />
 */
export function UserStatsWidgets({ stats, selectedWidget, onWidgetClick }: UserStatsWidgetsProps) {
  const theme = useTheme();
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));

  // Determine widget size based on screen size
  const widgetSize = macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large';

  const handleClick = (config: (typeof WIDGET_CONFIG)[number]) => {
    onWidgetClick({
      type: config.type,
      count: config.getCount(stats),
      data: stats,
      filter: [...config.filter],
    });
  };

  return (
    <Stack pb={2}>
      <Grid container disableEqualOverflow spacing={2}>
        {WIDGET_CONFIG.map(config => (
          <Grid key={config.type} xs={12} md={6} lg={3}>
            <CustomWidgetCard
              onClick={() => handleClick(config)}
              widgetSize={widgetSize}
              showTitleAndValue={true}
              showAmount={true}
              clickable={true}
              title={config.title}
              amount={config.getCount(stats)?.toLocaleString()}
              avatarIcon={config.icon}
              showAvatarLeft={true}
              cardHeight="88px"
              avatarColor={(theme: Theme) => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor="primary.main"
              showCardContent={false}
              selected={selectedWidget === config.type}
              borderColor="primary.main"
            />
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
}
