import React, { useMemo } from 'react';
import Stack from '@mui/material/Stack';
import { Box, ButtonBase } from '@mui/material';
import SvgIcon from '@mui/material/SvgIcon';
// import HomeSmileIcon from 'src/icons/untitled-ui/duocolor/home-smile';
// import BarChartSquare02Icon from 'src/icons/untitled-ui/duocolor/bar-chart-square-02';
// import LineChartUp04Icon from 'src/icons/untitled-ui/duocolor/line-chart-up-04';
import { useTheme } from '@mui/material/styles';

import { RouterLink } from 'src/components/router-link';
import { paths } from 'src/paths';
import { usePathname } from 'src/lib/hooks/use-pathname';
import { NavColor } from 'src/types/settings';
import { useSettings } from 'src/lib/hooks/use-settings';

const items: any[] = [
  // All project detail routes are commented out as they require dynamic [projectId] route structure which doesn't exist
  // {
  //   title: 'Projects',
  //   path: paths.dashboard.projects.projects.index, // Route not implemented - requires /dashboard/projects/[projectId]/page.tsx
  //   icon: (
  //     <SvgIcon fontSize="small">
  //       {/*<HomeSmileIcon />*/}
  //     </SvgIcon>
  //   ),
  // },
  // {
  //   title: 'Locations',
  //   path: paths.dashboard.projects.projects.locations, // Route not implemented
  //   icon: (
  //     <SvgIcon fontSize="small">
  //       {/*<BarChartSquare02Icon />*/}
  //     </SvgIcon>
  //   ),
  // },
  // {
  //   title: 'Documents',
  //   path: paths.dashboard.projects.projects.documents, // Route not implemented
  //   icon: (
  //     <SvgIcon fontSize="small">
  //       {/*<LineChartUp04Icon />*/}
  //     </SvgIcon>
  //   ),
  // },
  // {
  //   title: 'Activity',
  //   path: paths.dashboard.projects.projects.activity, // Route not implemented
  //   icon: (
  //     <SvgIcon fontSize="small">
  //       {/*<LineChartUp04Icon />*/}
  //     </SvgIcon>
  //   ),
  // },
  // {
  //   title: 'Project Details',
  //   path: paths.dashboard.projects.projects.details, // Route not implemented
  //   icon: (
  //     <SvgIcon fontSize="small">
  //       {/*<LineChartUp04Icon />*/}
  //     </SvgIcon>
  //   ),
  // },
  // {
  //   title: 'Task Summary',
  //   path: paths.dashboard.projects.projects.summary, // Route not implemented
  //   icon: (
  //     <SvgIcon fontSize="small">
  //       {/*<LineChartUp04Icon />*/}
  //     </SvgIcon>
  //   ),
  // },
];

const useCssVars = (color: NavColor): Record<string, string> => {
  const theme = useTheme();

  return useMemo((): Record<string, string> => {
    switch (color) {
      case 'blend-in':
        if (theme.palette.mode === 'dark') {
          return {
            '--nav-bg': theme.palette.background.default,
            '--nav-color': theme.palette.neutral[100],
            '--nav-border-color': theme.palette.neutral[700],
            '--nav-logo-border': theme.palette.neutral[700],
            '--nav-section-title-color': theme.palette.neutral[400],
            '--nav-item-color': theme.palette.neutral[400],
            '--nav-item-hover-bg': 'rgba(255, 255, 255, 0.04)',
            '--nav-item-active-bg': 'rgba(255, 255, 255, 0.04)',
            '--nav-item-active-color': theme.palette.text.primary,
            '--nav-item-disabled-color': theme.palette.neutral[600],
            '--nav-item-icon-color': theme.palette.neutral[500],
            '--nav-item-icon-active-color': theme.palette.primary.main,
            '--nav-item-icon-disabled-color': theme.palette.neutral[700],
            '--nav-item-chevron-color': theme.palette.neutral[700],
            '--nav-scrollbar-color': theme.palette.neutral[400],
          };
        } else {
          return {
            '--nav-bg': theme.palette.background.default,
            '--nav-color': theme.palette.text.primary,
            '--nav-border-color': theme.palette.neutral[100],
            '--nav-logo-border': theme.palette.neutral[100],
            '--nav-section-title-color': theme.palette.neutral[400],
            '--nav-item-color': theme.palette.text.secondary,
            '--nav-item-hover-bg': theme.palette.action.hover,
            '--nav-item-active-bg': theme.palette.action.selected,
            '--nav-item-active-color': theme.palette.text.primary,
            '--nav-item-disabled-color': theme.palette.neutral[400],
            '--nav-item-icon-color': theme.palette.neutral[400],
            '--nav-item-icon-active-color': theme.palette.primary.main,
            '--nav-item-icon-disabled-color': theme.palette.neutral[400],
            '--nav-item-chevron-color': theme.palette.neutral[400],
            '--nav-scrollbar-color': theme.palette.neutral[900],
          };
        }

      case 'discrete':
        if (theme.palette.mode === 'dark') {
          return {
            '--nav-bg': theme.palette.neutral[900],
            '--nav-color': theme.palette.neutral[100],
            '--nav-border-color': theme.palette.neutral[700],
            '--nav-logo-border': theme.palette.neutral[700],
            '--nav-section-title-color': theme.palette.neutral[400],
            '--nav-item-color': theme.palette.neutral[400],
            '--nav-item-hover-bg': 'rgba(255, 255, 255, 0.04)',
            '--nav-item-active-bg': 'rgba(255, 255, 255, 0.04)',
            '--nav-item-active-color': theme.palette.text.primary,
            '--nav-item-disabled-color': theme.palette.neutral[600],
            '--nav-item-icon-color': theme.palette.neutral[500],
            '--nav-item-icon-active-color': theme.palette.primary.main,
            '--nav-item-icon-disabled-color': theme.palette.neutral[700],
            '--nav-item-chevron-color': theme.palette.neutral[700],
            '--nav-scrollbar-color': theme.palette.neutral[400],
          };
        } else {
          return {
            '--nav-bg': theme.palette.neutral[50],
            '--nav-color': theme.palette.text.primary,
            '--nav-border-color': theme.palette.divider,
            '--nav-logo-border': theme.palette.neutral[200],
            '--nav-section-title-color': theme.palette.neutral[500],
            '--nav-item-color': theme.palette.neutral[500],
            '--nav-item-hover-bg': theme.palette.action.hover,
            '--nav-item-active-bg': theme.palette.action.selected,
            '--nav-item-active-color': theme.palette.text.primary,
            '--nav-item-disabled-color': theme.palette.neutral[400],
            '--nav-item-icon-color': theme.palette.neutral[400],
            '--nav-item-icon-active-color': theme.palette.primary.main,
            '--nav-item-icon-disabled-color': theme.palette.neutral[400],
            '--nav-item-chevron-color': theme.palette.neutral[400],
            '--nav-scrollbar-color': theme.palette.neutral[900],
          };
        }

      case 'evident':
        if (theme.palette.mode === 'dark') {
          return {
            '--nav-bg': theme.palette.neutral[800],
            '--nav-color': theme.palette.common.white,
            '--nav-border-color': 'transparent',
            '--nav-logo-border': theme.palette.neutral[700],
            '--nav-section-title-color': theme.palette.neutral[400],
            '--nav-item-color': theme.palette.neutral[400],
            '--nav-item-hover-bg': 'rgba(255, 255, 255, 0.04)',
            '--nav-item-active-bg': 'rgba(255, 255, 255, 0.04)',
            '--nav-item-active-color': theme.palette.common.white,
            '--nav-item-disabled-color': theme.palette.neutral[500],
            '--nav-item-icon-color': theme.palette.neutral[400],
            '--nav-item-icon-active-color': theme.palette.primary.main,
            '--nav-item-icon-disabled-color': theme.palette.neutral[500],
            '--nav-item-chevron-color': theme.palette.neutral[600],
            '--nav-scrollbar-color': theme.palette.neutral[400],
          };
        } else {
          return {
            '--nav-bg': theme.palette.common.white,
            '--nav-color': theme.palette.common.white,
            '--nav-border-color': 'rgba(242, 244, 247, 1)',
            '--nav-logo-border': theme.palette.neutral[700],
            '--nav-section-title-color': theme.palette.neutral[400],
            '--nav-item-color': 'rgba(108, 115, 127, 1)',
            '--nav-item-hover-bg': 'rgba(17, 25, 39, 0.08)',
            '--nav-item-active-bg': 'rgba(17, 25, 39, 0.08)',
            '--nav-item-active-color': 'rgba(17, 25, 39, 1)',
            '--nav-item-disabled-color': theme.palette.neutral[500],
            '--nav-item-icon-color': theme.palette.neutral[400],
            '--nav-item-icon-active-color': 'rgba(99, 102, 241, 1)',
            '--nav-item-icon-disabled-color': theme.palette.neutral[500],
            '--nav-item-chevron-color': theme.palette.neutral[600],
            '--nav-scrollbar-color': theme.palette.neutral[400],
          };
        }

      default:
        return {};
    }
  }, [theme, color]);
};

const LocationOptions = () => {
  const settings = useSettings();
  const pathname = usePathname();

  const defaultNavColor = 'evident';

  const cssVars = useCssVars(settings.navColor ?? defaultNavColor);

  return (
    <Stack
      component="ul"
      spacing={0.5}
      sx={{ ...cssVars, listStyle: 'none', m: 0, p: 0 }}
    >
      {items.map((item, index) => {
        const checkPath = !!(item.path && pathname);
        const active = checkPath ? pathname === item.path : false;

        return (
          <ButtonBase
            key={index}
            component={RouterLink}
            href={item.path}
            sx={{
              alignItems: 'center',
              borderRadius: 1,
              display: 'flex',
              justifyContent: 'flex-start',
              px: 2,
              py: '6px',
              textAlign: 'left',
              width: '100%',
              ...(active && { backgroundColor: 'var(--nav-item-active-bg)' }),
              '&:hover': {
                backgroundColor: 'var(--nav-item-hover-bg)',
              },
            }}
          >
            <Box
              component="span"
              sx={{
                alignItems: 'center',
                color: 'var(--nav-item-icon-color)',
                display: 'inline-flex',
                justifyContent: 'center',
                mr: 2,
                ...(active && {
                  color: 'var(--nav-item-icon-active-color)',
                }),
              }}
            >
              {item.icon}
            </Box>
            <Box
              component="span"
              sx={{
                color: 'var(--nav-item-color)',
                flexGrow: 1,
                fontFamily: (theme) => theme.typography.fontFamily,
                fontSize: 13,
                fontWeight: 500,
                lineHeight: '24px',
                whiteSpace: 'nowrap',
                ...(active && {
                  color: 'var(--nav-item-active-color)',
                }),
              }}
            >
              {item.title}
            </Box>
          </ButtonBase>
        );
      })}
    </Stack>
  );
};

export default LocationOptions;
