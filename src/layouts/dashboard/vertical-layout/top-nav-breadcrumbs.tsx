import type { FC } from 'react';
import React, { useEffect, useState } from 'react';
import Menu01Icon from '@untitled-ui/icons-react/build/esm/Menu01';
import { alpha } from '@mui/system/colorManipulator';
import Box from '@mui/material/Box';
import { OutlinedInput, InputAdornment } from '@mui/material';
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
import { Tooltip } from '@mui/material';
import { LiPanelLeft } from 'src/icons/li-icons';
import { usePathname } from 'src/lib/hooks/use-pathname';
import { paths as pathSchema } from 'src/paths';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCircleInfo,
  faCirclePlus,
  faSlidersSimple,
  faHouse,
  faLocationPlus,
  faBallotCheck,
  faTowerObservation,
  faUser,
  faChevronDown,
  faChevronUp,
  faBookmark,
} from '@fortawesome/pro-light-svg-icons';
import { faMagnifyingGlass } from '@fortawesome/pro-regular-svg-icons';
import { useSettings } from 'src/lib/hooks/use-settings';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import { useRouter } from 'src/lib/hooks/use-router';
import useEnableNotification from 'src/lib/hooks/use-enable-notification';
import { useAuthStore } from 'src/lib/stores/auth-store';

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
  const isDashboard = paths === pathSchema.dashboard.index;
  const isAipage = paths === pathSchema.dashboard.aiPage.index;
  const isAugmentAi =
    paths === pathSchema.dashboard.augmentAi.index ||
    paths === `${pathSchema.dashboard.augmentAi.index}/` ||
    paths.startsWith(`${pathSchema.dashboard.augmentAi.index}/`);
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

  const [plusEl, setplusEl] = React.useState<null | HTMLElement>(null);
  const openPlus = Boolean(plusEl);
  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setplusEl(event.currentTarget);
  };
  const handleClose = () => {
    setplusEl(null);
  };
  // Get augment-ai sidebar state from localStorage
  const [augmentAiSidebarExpanded, setAugmentAiSidebarExpanded] = React.useState(true);

  // Get system sidebar state from localStorage (openDrawer)
  const [systemSidebarExpanded, setSystemSidebarExpanded] = React.useState(() => {
    if (typeof window !== 'undefined') {
      const storedOpenDrawer = localStorage.getItem('openDrawer');
      return storedOpenDrawer ? JSON.parse(storedOpenDrawer) : true;
    }
    return true;
  });

  React.useEffect(() => {
    const stored = localStorage.getItem('augmentAiSidebarExpanded');
    if (stored !== null) {
      setAugmentAiSidebarExpanded(JSON.parse(stored));
    }
  }, []);

  // Sync with open prop (which comes from openDrawer in vertical-layout)
  React.useEffect(() => {
    if (open !== undefined) {
      setSystemSidebarExpanded(open);
    }
  }, [open]);

  // Listen for openDrawer changes from localStorage
  React.useEffect(() => {
    const handleStorageChange = () => {
      const storedOpenDrawer = localStorage.getItem('openDrawer');
      if (storedOpenDrawer !== null) {
        setSystemSidebarExpanded(JSON.parse(storedOpenDrawer));
      }
    };

    // Listen for storage events (when localStorage changes in other tabs/windows)
    window.addEventListener('storage', handleStorageChange);

    // Poll localStorage periodically to catch changes in same tab
    const interval = setInterval(() => {
      const storedOpenDrawer = localStorage.getItem('openDrawer');
      if (storedOpenDrawer !== null) {
        const value = JSON.parse(storedOpenDrawer);
        setSystemSidebarExpanded((prev: boolean) => {
          if (prev !== value) {
            return value;
          }
          return prev;
        });
      }
    }, 100);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  // Listen for sidebar state changes
  React.useEffect(() => {
    const handleSidebarChange = (event: Event) => {
      const customEvent = event as CustomEvent<{ expanded: boolean }>;
      setAugmentAiSidebarExpanded(customEvent.detail.expanded);
    };
    window.addEventListener('augmentAiSidebarToggle', handleSidebarChange);
    return () => {
      window.removeEventListener('augmentAiSidebarToggle', handleSidebarChange);
    };
  }, []);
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

  return (
    <Box
      component='header'
      sx={{
        backdropFilter: 'blur(6px)',
        backgroundColor: theme => alpha(theme.palette.background.default, 0.8),
        position: 'sticky',
        top: enableNotification ? 60 : 0,
        left: {
          lg: isAipage
            ? 0
            : uiMode?.toLowerCase() === 'ai'
              ? (isAugmentAi ? `${augmentAiSidebarWidth}px` : 0)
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
              ? (isAugmentAi ? `calc(100% - ${augmentAiSidebarWidth}px)` : '100%')
              : isAugmentAi
                ? `calc(100% - ${systemSidebarWidth}px - ${augmentAiSidebarWidth}px)`
                : open
                  ? `calc(100% - ${SIDE_NAV_WIDTH}px)`
                  : `calc(100% - 64px)`,
        },
        zIndex: theme => theme.zIndex.appBar,
        pt: isSmallScreen ? 1 : 2,
        px: isSmallScreen ? 1.5 : 2,
        pb: isSmallScreen && isAugmentAi ? 0 : !isSmallScreen && isAugmentAi ? 2 : 0,
        borderBottom: isAugmentAi ? theme => (theme.palette.mode === 'dark' ? '1px solid #2D3748' : '1px solid rgba(159, 159, 159, 0.2)') : 'none',
      }}
      {...other}
    >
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
                  if (typeof window !== 'undefined') {
                    const stored = localStorage.getItem('augmentAiSidebarExpanded');
                    const currentState = stored ? JSON.parse(stored) : true;
                    const newState = !currentState;
                    localStorage.setItem('augmentAiSidebarExpanded', JSON.stringify(newState));
                    window.dispatchEvent(
                      new CustomEvent('augmentAiSidebarToggle', {
                        detail: { expanded: newState },
                      })
                    );
                  }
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
        <Stack alignItems='center' direction='row' spacing={{ xs: 1.5, lg: 2 }} flex={1} justifyContent='flex-end'>
          {(!isAipage || uiMode?.toLowerCase() === 'ai') && (
            <>
              {isAugmentAi && (
                <Tooltip title='Bookmarks'>
                  <IconButton
                    onClick={() => {
                      if (typeof window !== 'undefined') {
                        window.dispatchEvent(new CustomEvent('augmentAiOpenBookmarkDialog'));
                      }
                    }}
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
                  sx={{ fontSize: '14px' }}
                  endIcon={
                    <SvgIcon sx={{ fontSize: '14px !important' }}>
                      <FontAwesomeIcon icon={arePanelsCollapsed ? faChevronDown : faChevronUp} />
                    </SvgIcon>
                  }
                >
                  {arePanelsCollapsed ? 'Expand All' : 'Collapse All'}
                </Button>
              )}
              {/* <Stack>
                <Button
                  variant="outlined"
                  href="https://ai.getfieldforce.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  startIcon={
                    <img
                      src="/assets/logos/athena-logo.svg"
                      alt="Athena Logo"
                      width={24}
                      height={24}
                      style={{ objectFit: 'contain' }}
                    />
                  }
                  sx={{
                    color: 'primary.main',
                    borderColor: 'transparent',
                    transition: 'all 0.3s ease',
                    padding: MobileSize ? '8px' : '8px 20px',
                    whiteSpace: 'nowrap',
                    '&:hover': {
                      backgroundColor: (theme) =>
                        theme.palette.mode === 'dark' ? 'neutral.800' : 'white',
                      color: (theme) =>
                        theme.palette.mode === 'dark' ? 'primary.main' : 'primary.dark',
                    },
                  }}
                >
                  Ask Athena
                </Button>
              </Stack> */}
              {!(uiMode?.toLowerCase() === 'ai') && (
                <Tooltip title='Create'>
                  <CustomMenuButton
                    isIconButton={true}
                    buttonIcon={faCirclePlus}
                    iconButtonColor='success'
                    menuIconColor='success'
                    menuIconSizeLG={16}
                    menuIconSizeXS={16}
                    menuItems={[
                      {
                        icon: faTowerObservation,
                        title: 'Create Project',
                        onClick: () => {
                          router.push(pathSchema.dashboard.myprojects.createProject.index);
                          handleClose();
                        },
                      },
                      {
                        icon: faUser,
                        title: 'Create User',
                        onClick: () => {
                          router.push(pathSchema.dashboard.users.createUser.index);
                          handleClose();
                        },
                      },
                      {
                        icon: faLocationPlus,
                        title: 'Create Location',
                        onClick: () => {
                          router.push(pathSchema.dashboard.locations.createLoc);
                          handleClose();
                        },
                      },
                      {
                        icon: faBallotCheck,
                        title: 'Create Ticket',
                        onClick: () => {
                          router.push(pathSchema.dashboard.tickets.index);
                          handleClose();
                          localStorage.setItem('createTicket', 'true');
                        },
                      },
                    ]}
                  />
                </Tooltip>
              )}
            </>
          )}
          {isAipage && (
            <Tooltip title='Home'>
              <IconButton onClick={() => router.push('/dashboard')}>
                <SvgIcon sx={{ fontSize: { xs: 20, lg: 24 } }}>
                  <FontAwesomeIcon icon={faHouse} />
                </SvgIcon>
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title='Settings'>
            <IconButton onClick={settings.handleDrawerOpen}>
              <SvgIcon sx={{ fontSize: { xs: 20, lg: 24 } }}>
                <FontAwesomeIcon icon={faSlidersSimple} />
              </SvgIcon>
            </IconButton>
          </Tooltip>

          {!isAipage && (
            <>
              <Tooltip title='Information'>
                <IconButton>
                  <SvgIcon sx={{ fontSize: { xs: 20, lg: 24 } }}>
                    <FontAwesomeIcon icon={faCircleInfo} />
                  </SvgIcon>
                </IconButton>
              </Tooltip>

              {/* <ContactsButton /> */}
              <NotificationsButton />
            </>
          )}
          <AccountButton />
        </Stack>
      </Stack>
      {!lgUp && <Stack sx={{ py: 2 }}>{navComponent}</Stack>}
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
