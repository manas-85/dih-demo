import Tabs, { type TabsProps } from '@mui/material/Tabs';
import type { SxProps, Theme } from '@mui/material/styles';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from 'src/components/dashboard/page-layout';

export const dashboardPrimaryTabsSx: SxProps<Theme> = {
  borderBottom: '1px solid',
  borderColor: 'divider',
  minHeight: 40,
  '& .MuiTab-root': {
    fontFamily: DIH_FONT_FAMILY,
    fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
    fontWeight: 600,
    letterSpacing: '0.02em',
    minHeight: 40,
    paddingLeft: '12px',
    paddingRight: '12px',
    textTransform: 'none',
  },
  '& .MuiTab-root.Mui-selected': {
    color: 'primary.main',
  },
  '& .MuiTabs-indicator': {
    backgroundColor: 'primary.main',
  },
};

export const atlasPrimaryTabsContainerSx: SxProps<Theme> = {
  borderBottom: 0,
  mx: { xs: -1.5, md: -2.5 },
  px: { xs: 1.5, md: 2.5 },
  mt: 0,
};

type PrimaryUnderlineTabsProps = TabsProps & {
  scrollable?: boolean;
};

export function PrimaryUnderlineTabs({ scrollable = true, sx, ...props }: PrimaryUnderlineTabsProps) {
  return (
    <Tabs
      {...props}
      variant={scrollable ? 'scrollable' : props.variant}
      scrollButtons={scrollable ? 'auto' : props.scrollButtons}
      sx={[dashboardPrimaryTabsSx, ...(Array.isArray(sx) ? sx : sx ? [sx] : [])]}
    />
  );
}
