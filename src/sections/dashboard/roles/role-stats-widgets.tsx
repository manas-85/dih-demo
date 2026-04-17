'use client';

import React, { useMemo } from 'react';
import { Stack, Theme } from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { faShieldHalved } from '@fortawesome/pro-light-svg-icons';
import { faKey, faUserGroup, faUserSlash } from '@fortawesome/pro-regular-svg-icons';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import { RoleDTO } from '@/types/role';

/**
 * Widget types for role selection tracking
 */
export type RoleWidgetType = 'total' | 'permissions' | 'users' | 'unassigned';

interface RoleStatsWidgetsProps {
  /**
   * Roles data from API
   */
  roles: RoleDTO[];
  /**
   * Whether data is still loading
   */
  isLoading: boolean;
  /**
   * Currently selected widget (optional)
   */
  selectedWidget?: RoleWidgetType | null;
  /**
   * Handler for widget click (optional)
   */
  onWidgetClick?: (type: RoleWidgetType) => void;
}

/**
 * Computes aggregate stats from the roles array.
 * Handles both typed `permissions[]` and API-returned `permissionCount`/`userCount` fields.
 */
function computeRoleStats(roles: RoleDTO[]) {
  let totalPermissions = 0;
  let totalUsers = 0;
  let unassignedCount = 0;

  for (const role of roles) {
    const permCount = (role as any).permissionCount ?? role.permissions?.length ?? 0;
    const userCount = (role as any).userCount ?? 0;

    totalPermissions += permCount;
    totalUsers += userCount;

    if (userCount === 0) {
      unassignedCount++;
    }
  }

  return {
    totalRoles: roles.length,
    totalPermissions,
    totalUsers,
    unassignedCount,
  };
}

const WIDGET_CONFIG = [
  {
    type: 'total' as RoleWidgetType,
    title: 'Total Roles',
    icon: faShieldHalved,
    getCount: (stats: ReturnType<typeof computeRoleStats>) => stats.totalRoles,
  },
  {
    type: 'permissions' as RoleWidgetType,
    title: 'Total Permissions',
    icon: faKey,
    getCount: (stats: ReturnType<typeof computeRoleStats>) => stats.totalPermissions,
  },
  {
    type: 'users' as RoleWidgetType,
    title: 'Assigned Users',
    icon: faUserGroup,
    getCount: (stats: ReturnType<typeof computeRoleStats>) => stats.totalUsers,
  },
  {
    type: 'unassigned' as RoleWidgetType,
    title: 'Unassigned Roles',
    icon: faUserSlash,
    getCount: (stats: ReturnType<typeof computeRoleStats>) => stats.unassignedCount,
  },
] as const;

/**
 * Role statistics widget cards component
 *
 * Displays 4 clickable widget cards showing role-level KPIs:
 * - Total Roles
 * - Total Permissions (aggregate across all roles)
 * - Assigned Users (aggregate across all roles)
 * - Unassigned Roles (roles with 0 users)
 */
export function RoleStatsWidgets({ roles, isLoading, selectedWidget = null, onWidgetClick }: RoleStatsWidgetsProps) {
  const theme = useTheme();
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));

  const widgetSize = macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large';

  const stats = useMemo(() => computeRoleStats(roles), [roles]);

  return (
    <Stack pb={2}>
      <Grid container disableEqualOverflow spacing={2}>
        {WIDGET_CONFIG.map((config) => (
          <Grid key={config.type} xs={12} md={6} lg={3}>
            <CustomWidgetCard
              onClick={() => onWidgetClick?.(config.type)}
              widgetSize={widgetSize}
              showTitleAndValue={true}
              showAmount={true}
              clickable={true}
              title={config.title}
              amount={isLoading ? '—' : config.getCount(stats).toLocaleString()}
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
