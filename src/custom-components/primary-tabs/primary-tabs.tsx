import Tabs, { type TabsProps } from '@mui/material/Tabs';
import type { SxProps, Theme } from '@mui/material/styles';

export const dashboardPrimaryTabsSx: SxProps<Theme> = {
  marginTop: '-8px',
  marginLeft: '2px',
  '& .MuiTab-root.Mui-selected': {
    color: 'info.main',
  },
  '& .MuiTabs-indicator': {
    backgroundColor: 'info.main',
  },
};

export const atlasPrimaryTabsContainerSx: SxProps<Theme> = theme => ({
  borderBottom: 1,
  borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
  mx: { xs: -1.5, md: -2.5 },
  px: { xs: 1.5, md: 2.5 },
  mt: -2,
});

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
