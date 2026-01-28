import React, { useEffect, useState } from 'react';
import type { FC, ReactNode } from 'react';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { Theme } from '@mui/material/styles/createTheme';
import { styled } from '@mui/material/styles';

import type { NavColor } from 'src/types/settings';
import type { Section } from '../config';
import { MobileNav } from '../mobile-nav';
import { SideNav } from './side-nav';
import { TopNavBreadcrumbs } from './top-nav-breadcrumbs';
import { useMobileNav } from './use-mobile-nav';
import { useUI } from 'src/lib/hooks/use-ui';
import { usePathname } from 'src/lib/hooks/use-pathname';
import { paths as pathSchema } from 'src/paths';
import { AugmentAiSideNav } from 'src/app/dashboard/augment-ai/augment-ai-side-nav';
import { Stack } from '@mui/system';
import { Button, Typography } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBellOn } from '@fortawesome/pro-light-svg-icons';
import useEnableNotification from 'src/lib/hooks/use-enable-notification';
import { useAuthStore } from 'src/lib/stores/auth-store';

const SIDE_NAV_WIDTH = 280;
const SIDE_NAV_COLLAPSED_WIDTH = 64;
const AUGMENT_AI_SIDE_NAV_WIDTH = 280;

type VerticalLayoutRootProps = {
  open: boolean;
  isAipage?: boolean;
  isAugmentAi?: boolean;
  augmentAiSidebarExpanded?: boolean;
  isAIModeOnly?: boolean;
};

const VerticalLayoutRoot = styled('div')<VerticalLayoutRootProps>(({ theme, open, isAipage, isAugmentAi, augmentAiSidebarExpanded, isAIModeOnly }) => {
  // Calculate total left offset
  // System sidebar: 280px (open) or 64px (collapsed) - but 0 if AI mode only
  // Augment AI sidebar: 300px (open) or 0px (closed)
  const systemSidebarWidth = isAIModeOnly ? 0 : (open ? SIDE_NAV_WIDTH : SIDE_NAV_COLLAPSED_WIDTH);
  const augmentAiSidebarWidth = isAugmentAi && augmentAiSidebarExpanded ? AUGMENT_AI_SIDE_NAV_WIDTH : 0;
  const totalLeftOffset = systemSidebarWidth + augmentAiSidebarWidth;

  return {
    display: 'flex',
    flex: '1 1 auto',
    maxWidth: '100%',
    transition: 'padding-left 0.3s ease-in-out',
    [theme.breakpoints.up('lg')]: {
      paddingLeft: isAipage ? 0 : (isAIModeOnly ? 0 : totalLeftOffset),
    },
  };
});

const VerticalLayoutContainer = styled('div')({
  display: 'flex',
  flex: '1 1 auto',
  flexDirection: 'column',
  width: '100%',
});

interface VerticalLayoutProps {
  children?: ReactNode;
  navColor?: NavColor;
  sections?: Section[];
  userSystemAdmin?: boolean;
}

export const VerticalLayout: FC<VerticalLayoutProps> = props => {
  const { children, sections, navColor, userSystemAdmin } = props;
  const lgUp = useMediaQuery((theme: Theme) => theme.breakpoints.up('lg'));
  const mobileNav = useMobileNav();
  const [open, setOpen] = React.useState(true);
  const [hovered, setHovered] = React.useState<boolean>(false);
  const { openDrawer, toggleDrawer, enableNotification, toggleNotification } = useUI();
  const paths = usePathname();
  const isAipage = paths === pathSchema.dashboard.aiPage.index;
  // Check if path matches augment-ai (with or without trailing slash)
  const isAugmentAi =
    paths === pathSchema.dashboard.augmentAi.index ||
    paths === `${pathSchema.dashboard.augmentAi.index}/` ||
    paths.startsWith(`${pathSchema.dashboard.augmentAi.index}/`);

  // Get user's UI mode to determine if side nav should be hidden
  const user = useAuthStore(state => state.user);
  const uiMode = user?.uiMode;
  const isAIModeOnly = uiMode?.toLowerCase() === 'ai';

  // Augment AI sidebar state
  const [augmentAiSidebarExpanded, setAugmentAiSidebarExpanded] = React.useState(false);

  // Track if we've already closed the drawer on this page visit
  const hasClosedDrawerRef = React.useRef(false);
  const previousIsAugmentAiRef = React.useRef(isAugmentAi);

  React.useEffect(() => {
    if (isAugmentAi) {
      // On desktop, restore from localStorage; on mobile, always start closed
      if (lgUp) {
        const stored = localStorage.getItem('augmentAiSidebarExpanded');
        if (stored !== null) {
          setAugmentAiSidebarExpanded(JSON.parse(stored));
        } else {
          setAugmentAiSidebarExpanded(true); // Default to open on desktop
        }
      } else {
        setAugmentAiSidebarExpanded(false); // Always start closed on mobile
      }
    } else if (isAIModeOnly) {
      // When in AI mode but not on Augment AI page, start collapsed
      setAugmentAiSidebarExpanded(false);
    }
  }, [isAugmentAi, lgUp, isAIModeOnly]);

  // Reset the ref when navigating to augment-ai page (wasn't on it before)
  React.useEffect(() => {
    if (isAugmentAi && !previousIsAugmentAiRef.current) {
      hasClosedDrawerRef.current = false;
    }
    previousIsAugmentAiRef.current = isAugmentAi;
  }, [isAugmentAi]);

  // Listen for sidebar state changes
  React.useEffect(() => {
    if (!isAugmentAi) return;

    const handleSidebarChange = (event: Event) => {
      const customEvent = event as CustomEvent<{ expanded: boolean }>;
      setAugmentAiSidebarExpanded(customEvent.detail.expanded);
    };
    window.addEventListener('augmentAiSidebarToggle', handleSidebarChange);
    return () => {
      window.removeEventListener('augmentAiSidebarToggle', handleSidebarChange);
    };
  }, [isAugmentAi]);

  useEffect(() => {
    localStorage.setItem('enableNotification', enableNotification ? 'true' : 'false');
  }, [enableNotification]);

  // Auto-close system side nav once when first navigating to augment-ai page (but not in AI mode only)
  useEffect(() => {
    if (isAugmentAi && openDrawer && !hasClosedDrawerRef.current && !isAIModeOnly) {
      toggleDrawer();
      localStorage.setItem('openDrawer', JSON.stringify(false));
      hasClosedDrawerRef.current = true;
    }
  }, [isAugmentAi, openDrawer, toggleDrawer, isAIModeOnly]);

  const handleDrawerToggle = () => {
    setHovered(false);
    setOpen(!open);
  };

  const handleHoverToggle = () => {
    if (openDrawer) {
      return;
    } else {
      setTimeout(() => {
        //setHovered(!hovered);
      }, 0);
    }
  };

  const onMouseEnter = () => {
    if (!openDrawer)
      return setTimeout(() => {
        setHovered(true);
      }, 0);
  };

  const onMouseLeave = () => {
    //return setHovered(false);
    return setTimeout(() => {
      setHovered(false);
    }, 500);
  };

  return (
    <>
      {enableNotification && (
        <Stack
          justifyContent='center'
          alignItems='center'
          direction='row'
          gap={2}
          sx={{
            height: '60px',
            width: '100%',
            backgroundColor: 'primary.main',
            position: 'sticky',
            top: 0,
            zIndex: 1200,
            transition: 'top 1s ease',
          }}
        >
          <Typography variant='body1' color='white'>
            Enable browser notification for updates, tasks and notifications
          </Typography>
          <Stack justifyContent='center' alignItems='center' direction='row' gap={1}>
            <Button
              variant='contained'
              size='small'
              sx={{
                color: 'primary.main',
                backgroundColor: 'white',
                transition: 'all 0.3s ease',
                '&:hover': {
                  backgroundColor: 'primary.dark',
                  color: 'white',
                  border: '1px solid',
                  borderColor: 'white',
                },
              }}
              startIcon={<FontAwesomeIcon icon={faBellOn} />}
              onClick={() => {
                toggleNotification(false);
              }}
            >
              Enable
            </Button>
            <Button
              variant='contained'
              size='small'
              sx={{
                color: 'primary.main',
                backgroundColor: 'white',
                '&:hover': {
                  backgroundColor: 'primary.dark',
                  color: 'white',
                  border: '1px solid',
                  borderColor: 'white',
                },
              }}
              onClick={() => {
                toggleNotification(false);
              }}
            >
              Maybe later
            </Button>
          </Stack>
        </Stack>
      )}
      <TopNavBreadcrumbs
        onMobileNavOpen={mobileNav.handleOpen}
        open={openDrawer}
        // enableNotification={enableNotification}
      />
      {lgUp && !isAipage && !isAIModeOnly && (
        <SideNav
          open={openDrawer}
          hovered={hovered}
          handleDrawerToggle={handleDrawerToggle}
          handleHoverToggle={handleHoverToggle}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          color={navColor}
          sections={sections}
          userSystemAdmin={userSystemAdmin}
        />
      )}
      {(isAIModeOnly || isAugmentAi) && (
        <AugmentAiSideNav
          open={augmentAiSidebarExpanded}
          systemNavHovered={hovered}
          isMobile={!lgUp}
          onToggle={() => {
            const newState = !augmentAiSidebarExpanded;
            setAugmentAiSidebarExpanded(newState);
            localStorage.setItem('augmentAiSidebarExpanded', JSON.stringify(newState));
            if (typeof window !== 'undefined') {
              window.dispatchEvent(
                new CustomEvent('augmentAiSidebarToggle', {
                  detail: { expanded: newState },
                })
              );
            }
          }}
        />
      )}
      {!lgUp && !isAIModeOnly && <MobileNav color={navColor} onClose={mobileNav.handleClose} open={mobileNav.open} sections={sections} userSystemAdmin={userSystemAdmin} />}
      <VerticalLayoutRoot open={openDrawer} isAipage={isAipage} isAugmentAi={isAugmentAi} augmentAiSidebarExpanded={augmentAiSidebarExpanded} isAIModeOnly={isAIModeOnly}>
        <VerticalLayoutContainer>{children}</VerticalLayoutContainer>
      </VerticalLayoutRoot>
    </>
  );
};
