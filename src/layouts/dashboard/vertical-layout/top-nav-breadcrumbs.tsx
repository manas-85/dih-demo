import type { FC } from 'react';
import React, { useEffect, useState } from 'react';
import Menu01Icon from '@untitled-ui/icons-react/build/esm/Menu01';
import { alpha } from '@mui/system/colorManipulator';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import SvgIcon from '@mui/material/SvgIcon';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles/createTheme';
import StarIcon from '@mui/icons-material/Star';

import { AccountButton } from '../account-button';
import { NotificationsButton } from '../notifications-button';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import { Tooltip, Typography } from '@mui/material';
import { LiPanelLeft } from 'src/icons/li-icons';
import { usePathname } from 'src/lib/hooks/use-pathname';
import { paths as pathSchema } from 'src/paths';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCircleInfo,
  faSlidersSimple,
  faHouse,
  faChevronDown,
  faChevronUp,
  faBookmark,
} from '@fortawesome/pro-light-svg-icons';
import { useSettings } from 'src/lib/hooks/use-settings';
import { useRouter } from 'src/lib/hooks/use-router';
import useEnableNotification from 'src/lib/hooks/use-enable-notification';
import { useAuthStore } from 'src/lib/stores/auth-store';
import { useAugmentAiStore } from 'src/lib/stores/augment-ai-store';
import {
  DashboardGlobalSearch,
} from 'src/components/dashboard/page-layout';
import { DIH_COLORS } from '@/theme/dih/tokens';

const TOP_NAV_HEIGHT = 60;
const SIDE_NAV_WIDTH = 280;
const SIDE_NAV_WIDTH_COLLAPSED = 64;

interface TopNavProps {
  onMobileNavOpen?: () => void;
  open?: boolean;
}

export const TopNavBreadcrumbs: FC<TopNavProps> = props => {
  const { onMobileNavOpen, open, ...other } = props;
  const theme = useTheme();
  const lgUp = useMediaQuery((theme: Theme) => theme.breakpoints.up('lg'));
  const { navComponent, clearComponent } = useUI<UiContextType>();
  const { enableNotification, showAssetDetailsToggle } = useUI();
  const paths = usePathname();
  const pathNames = paths.split('/').filter(path => path);
  const isWorkbenchRoute =
    paths === pathSchema.dashboard.diligenceWorkbenchHome ||
    paths === `${pathSchema.dashboard.diligenceWorkbenchHome}/` ||
    paths.startsWith(`${pathSchema.dashboard.diligenceWorkbenchHome}/`);
  const isProvisioningRoute =
    paths === pathSchema.dashboard.diligenceProvisioning ||
    paths === `${pathSchema.dashboard.diligenceProvisioning}/` ||
    paths.startsWith(`${pathSchema.dashboard.diligenceProvisioning}/`);
  const isMyReviewsRoute =
    paths === pathSchema.dashboard.diligenceMyReviews ||
    paths === `${pathSchema.dashboard.diligenceMyReviews}/` ||
    paths.startsWith(`${pathSchema.dashboard.diligenceMyReviews}/`);
  const isTriageRoute =
    paths === pathSchema.dashboard.triage ||
    paths === `${pathSchema.dashboard.triage}/` ||
    paths.startsWith(`${pathSchema.dashboard.triage}/`);
  const isAtlasRoute =
    paths === pathSchema.dashboard.atlas ||
    paths === `${pathSchema.dashboard.atlas}/` ||
    paths.startsWith(`${pathSchema.dashboard.atlas}/`);
  const isHubRoute =
    paths === pathSchema.dashboard.hub ||
    paths === `${pathSchema.dashboard.hub}/` ||
    paths.startsWith(`${pathSchema.dashboard.hub}/`);
  const isHome =
    paths === pathSchema.dashboard.home ||
    paths === `${pathSchema.dashboard.home}/` ||
    isWorkbenchRoute ||
    isProvisioningRoute ||
    isMyReviewsRoute;
  const showExecutiveHeaderBorder = isHome || isTriageRoute || isAtlasRoute || isHubRoute;
  const isAipage = paths === pathSchema.dashboard.aiPage.index;
  const isAugmentAi =
    paths === pathSchema.dashboard.augmentAi.index ||
    paths === `${pathSchema.dashboard.augmentAi.index}/` ||
    paths.startsWith(`${pathSchema.dashboard.augmentAi.index}/`);

  const isOrchestrator = paths === pathSchema.dashboard.orchestrator || paths.startsWith(pathSchema.dashboard.orchestrator);
  const settings = useSettings();
  const { changeMenu, toggleMenu } = useUI();
  const [navMenu, setNavMenu] = useState<Boolean>(false);
  const router = useRouter();
  const MobileSize = useMediaQuery((theme: Theme) => theme.breakpoints.down(500));
  const isSmallScreen = useMediaQuery((theme: Theme) => theme.breakpoints.down(600));
  const user = useAuthStore(state => state.user);
  const uiMode = user?.uiMode;

  // Clear any stale nav component when the route changes.
  // Individual pages that want custom breadcrumbs will call setComponent again.
  useEffect(() => {
    clearComponent();
  }, [paths, clearComponent]);

  useEffect(() => {
    const storedValue = localStorage.getItem('changeMenu');
    setNavMenu(storedValue ? JSON.parse(storedValue) : false);
  }, [navMenu]);

  const setLocalStorage = () => {
    localStorage.setItem('changeMenu', JSON.stringify(!navMenu));
    setNavMenu(!navMenu);
  };

  // Get augment-ai sidebar state from Zustand store
  const augmentAiSidebarExpanded = useAugmentAiStore(s => s.sidebarExpanded);

  // System sidebar state from open prop (which comes from openDrawer in vertical-layout)
  const systemSidebarExpanded = open ?? true;
  const AUGMENT_AI_SIDEBAR_WIDTH = 280;
  const AUGMENT_AI_SIDEBAR_COLLAPSED_WIDTH = 0;
  const augmentAiSidebarWidth = augmentAiSidebarExpanded ? AUGMENT_AI_SIDEBAR_WIDTH : AUGMENT_AI_SIDEBAR_COLLAPSED_WIDTH;

  const systemSidebarWidth = systemSidebarExpanded ? SIDE_NAV_WIDTH : SIDE_NAV_WIDTH_COLLAPSED;

  // Collapse/Expand All functionality for asset details summary page
  const [arePanelsCollapsed, setArePanelsCollapsed] = React.useState<boolean>(false);

  // Listen for panel state changes from summary page
  useEffect(() => {
    if (!showAssetDetailsToggle) return;

    const handlePanelStateChange = (event: Event) => {
      const customEvent = event as CustomEvent<{ hasAnyExpanded: boolean }>;
      // If any panel is expanded, button should show "Collapse All"
      // If all panels are collapsed, button should show "Expand All"
      setArePanelsCollapsed(!customEvent.detail.hasAnyExpanded);
    };

    window.addEventListener('assetPanelsStateChange', handlePanelStateChange);

    // Initialize state on mount - default to false (showing "Collapse All") since panels start expanded
    if (showAssetDetailsToggle) {
      setArePanelsCollapsed(false);
    }

    return () => {
      window.removeEventListener('assetPanelsStateChange', handlePanelStateChange);
    };
  }, [showAssetDetailsToggle]);

  const handleToggleCollapseAll = () => {
    const newCollapsedState = !arePanelsCollapsed;
    setArePanelsCollapsed(newCollapsedState);

    // Dispatch custom event to communicate with summary page
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('toggleAssetPanels', {
          detail: { collapsed: newCollapsedState },
        })
      );
    }
  };

  // Locks every top-bar IconButton to a uniform box so glyphs of varying widths
  // don't make the row of buttons look unevenly sized or spaced.
  const topBarIconButtonSx = {
    width: { xs: 36, lg: 40 },
    height: { xs: 36, lg: 40 },
  } as const;

  const utilityIcons = (
    <>
      {(!isAipage || uiMode?.toLowerCase() === 'ai') && (
        <>
          {isAugmentAi && (
            <Tooltip title='Bookmarks'>
              <IconButton
                onClick={() => {
                  useAugmentAiStore.getState().setBookmarkDialogOpen(true);
                }}
                sx={topBarIconButtonSx}
              >
                <SvgIcon sx={{ fontSize: { xs: 20, lg: 24 } }}>
                  <FontAwesomeIcon icon={faBookmark} />
                </SvgIcon>
              </IconButton>
            </Tooltip>
          )}
          {showAssetDetailsToggle && (
            <Button
              variant='outlined'
              size='small'
              onClick={handleToggleCollapseAll}
              sx={{ fontSize: '14px', display: { xs: 'none', lg: 'inline-flex' } }}
              endIcon={
                <SvgIcon sx={{ fontSize: '14px !important' }}>
                  <FontAwesomeIcon icon={arePanelsCollapsed ? faChevronDown : faChevronUp} />
                </SvgIcon>
              }
            >
              {arePanelsCollapsed ? 'Expand All' : 'Collapse All'}
            </Button>
          )}
        </>
      )}
      {isAipage && (
        <Tooltip title='Home'>
          <IconButton onClick={() => router.push('/dashboard')} sx={topBarIconButtonSx}>
            <SvgIcon sx={{ fontSize: { xs: 20, lg: 24 } }}>
              <FontAwesomeIcon icon={faHouse} />
            </SvgIcon>
          </IconButton>
        </Tooltip>
      )}
      <Tooltip title='Settings'>
        <IconButton onClick={settings.handleDrawerOpen} sx={topBarIconButtonSx}>
          <SvgIcon sx={{ fontSize: { xs: 20, lg: 24 } }}>
            <FontAwesomeIcon icon={faSlidersSimple} />
          </SvgIcon>
        </IconButton>
      </Tooltip>

      {!isAipage && (
        <>
          <Tooltip title='Information'>
            <IconButton sx={topBarIconButtonSx}>
              <SvgIcon sx={{ fontSize: { xs: 20, lg: 24 } }}>
                <FontAwesomeIcon icon={faCircleInfo} />
              </SvgIcon>
            </IconButton>
          </Tooltip>
          <NotificationsButton />
        </>
      )}
      <AccountButton />
    </>
  );

  return (
    <Box
      component='header'
      sx={{
        backdropFilter: isHome ? 'none' : 'blur(6px)',
        backgroundColor: showExecutiveHeaderBorder
          ? DIH_COLORS.white
          : theme => alpha(theme.palette.background.default, 0.8),
        position: 'sticky',
        top: enableNotification ? 60 : 0,
        left: {
          lg: isAipage
            ? 0
            : uiMode?.toLowerCase() === 'ai'
              ? isAugmentAi
                ? `${augmentAiSidebarWidth}px`
                : 0
              : isAugmentAi
                ? `${systemSidebarWidth + augmentAiSidebarWidth}px`
                : open
                  ? `${systemSidebarWidth}px`
                  : 64,
        },
        width: {
          lg: isAipage
            ? '100%'
            : uiMode?.toLowerCase() === 'ai'
              ? isAugmentAi
                ? `calc(100% - ${augmentAiSidebarWidth}px)`
                : '100%'
              : isAugmentAi
                ? `calc(100% - ${systemSidebarWidth}px - ${augmentAiSidebarWidth}px)`
                : open
                  ? `calc(100% - ${SIDE_NAV_WIDTH}px)`
                  : `calc(100% - 64px)`,
        },
        zIndex: theme => theme.zIndex.appBar + 1,
        pt: isHome ? { xs: 1.5, sm: 2 } : isSmallScreen ? 1 : 2,
        px: isHome ? { xs: 2, sm: 3 } : isSmallScreen ? 1.5 : 2,
        pb: isHome
          ? { xs: 1.25, sm: 1.5 }
          : isTriageRoute || isAtlasRoute || isHubRoute
            ? { xs: 1.25, sm: 1.5 }
            : isSmallScreen && (isAugmentAi || isOrchestrator)
              ? 0
              : !isSmallScreen && (isAugmentAi || isOrchestrator)
                ? 2
                : 0,
        borderBottom: showExecutiveHeaderBorder
          ? `1px solid ${DIH_COLORS.divider}`
          : isAugmentAi || isOrchestrator
            ? theme => (theme.palette.mode === 'dark' ? '1px solid #2D3748' : '1px solid rgba(159, 159, 159, 0.2)')
            : 'none',
      }}
      {...other}
    >
      {isHome ? (
        <Stack alignItems='center' direction='row' spacing={{ xs: 1, sm: 1.5 }} sx={{ width: '100%' }}>
          {!lgUp && (
            <IconButton onClick={onMobileNavOpen} sx={{ flexShrink: 0 }}>
              <SvgIcon>
                <Menu01Icon />
              </SvgIcon>
            </IconButton>
          )}
          <Box
            sx={{
              flexShrink: 0,
              maxWidth: { xs: '100%', sm: 360, md: 400 },
              minWidth: 0,
              width: { xs: '100%', sm: '32%' },
            }}
          >
            <DashboardGlobalSearch fullWidth variant='header' />
          </Box>
          <Box sx={{ flex: 1, minWidth: 16 }} />
          <Stack alignItems='center' direction='row' flexShrink={0} spacing={0.75}>
            {utilityIcons}
          </Stack>
        </Stack>
      ) : (
        <Stack alignItems='center' direction='row' justifyContent='space-between'>
          {!lgUp && (
            <Stack direction='row' alignItems='center' gap={0.5}>
              <IconButton onClick={onMobileNavOpen}>
                <SvgIcon>
                  <Menu01Icon />
                </SvgIcon>
              </IconButton>
              {(uiMode?.toLowerCase() === 'ai' || isAugmentAi) && isSmallScreen && (
                <IconButton
                  onClick={() => {
                    const newState = !augmentAiSidebarExpanded;
                    useAugmentAiStore.getState().setSidebarExpanded(newState);
                    localStorage.setItem('augmentAiSidebarExpanded', JSON.stringify(newState));
                  }}
                  sx={{
                    color: theme.palette.mode === 'dark' ? 'common.white' : theme.palette.grey[400],
                  }}
                  size='small'
                >
                  <LiPanelLeft color={theme.palette.mode === 'dark' ? '#FFFFFF' : theme.palette.grey[400]} width={24} height={24} />
                </IconButton>
              )}
            </Stack>
          )}
          {lgUp && <Stack gap={2}>{navComponent}</Stack>}
          <Stack alignItems='center' direction='row' flex={1} justifyContent='flex-end' spacing={1.5}>
            {utilityIcons}
          </Stack>
        </Stack>
      )}
      {!lgUp && !isHome && navComponent && <Stack sx={{ py: 2 }}>{navComponent}</Stack>}
    </Box>
  );
};
{
  /* {!isDashboard && (
            <Breadcrumbs
              maxItems={2}
              aria-label="breadcrumb"
            >
              {pathNames.map((link, index) => {
                let href = `/${pathNames.slice(0, index + 1).join('/')}`;

                return (
                  <Stack
                    key={index}
                    direction="row"
                    alignItems="center"
                    gap={1}
                  >
                    {index === 0 && (
                      <SvgIcon color="inherit">
                        <StarIcon />
                      </SvgIcon>
                    )}
                    <Link
                      component={RouterLink}
                      href={href}
                      color="inherit"
                      sx={{ textTransform: 'capitalize' }}
                    >
                      {link}
                    </Link>
                  </Stack>
                );
              })}
            </Breadcrumbs>
          )} */
}
