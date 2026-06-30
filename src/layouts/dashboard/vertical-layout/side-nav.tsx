import Image from 'next/image';
import { FC, useEffect, useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MuiDrawer from '@mui/material/Drawer';
import Stack from '@mui/material/Stack';
import { Theme, useTheme, CSSObject, styled } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Scrollbar } from 'src/components/scrollbar';
import { usePathname } from 'src/lib/hooks/use-pathname';
import type { NavColor } from 'src/types/settings';
import type { Section } from '../config';
import { SideNavSection } from './side-nav-section';
import { dihNavCssVars } from './dih-nav-theme';
import { faArrowLeft, faBarsSort } from '@fortawesome/pro-light-svg-icons';
import { useUI } from 'src/lib/hooks/use-ui';
import useMediaQuery from '@mui/material/useMediaQuery';
import { IconButton, Typography } from '@mui/material';
import { useAuthStore } from 'src/lib/stores/auth-store';

const SIDE_NAV_WIDTH = 280;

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
            '--nav-item-active-color': theme.palette.common.white,
            '--nav-item-disabled-color': theme.palette.neutral[600],
            '--nav-item-icon-color': theme.palette.neutral[500],
            '--nav-item-icon-active-color': theme.palette.info.main,
            '--nav-item-icon-disabled-color': theme.palette.neutral[700],
            '--nav-item-chevron-color': theme.palette.neutral[200],
            '--nav-scrollbar-color': theme.palette.neutral[400],
            '--nav-logo-color': 'brightness(100)',
          };
        } else {
          return {
            '--nav-bg': theme.palette.common.white,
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
            '--nav-item-icon-active-color': theme.palette.info.main,
            '--nav-item-icon-disabled-color': theme.palette.neutral[400],
            '--nav-item-chevron-color': theme.palette.neutral[400],
            '--nav-scrollbar-color': theme.palette.neutral[900],
            '--nav-logo-color': 'brightness(0)',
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
            '--nav-item-active-color': theme.palette.common.white,
            '--nav-item-disabled-color': theme.palette.neutral[600],
            '--nav-item-icon-color': theme.palette.neutral[500],
            '--nav-item-icon-active-color': theme.palette.info.main,
            '--nav-item-icon-disabled-color': theme.palette.neutral[700],
            '--nav-item-chevron-color': theme.palette.neutral[200],
            '--nav-scrollbar-color': theme.palette.neutral[400],
            '--nav-logo-color': 'brightness(100)',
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
            '--nav-item-icon-active-color': theme.palette.info.main,
            '--nav-item-icon-disabled-color': theme.palette.neutral[400],
            '--nav-item-chevron-color': theme.palette.neutral[400],
            '--nav-scrollbar-color': theme.palette.neutral[900],
            '--nav-logo-color': 'brightness(0)',
          };
        }

      case 'dih':
        return dihNavCssVars;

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
            '--nav-item-icon-active-color': theme.palette.info.main,
            '--nav-item-icon-disabled-color': theme.palette.neutral[500],
            '--nav-item-chevron-color': theme.palette.neutral[200],
            '--nav-scrollbar-color': theme.palette.neutral[400],
            '--nav-logo-color': 'brightness(100)',
          };
        } else {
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
            '--nav-item-icon-active-color': theme.palette.info.main,
            '--nav-item-icon-disabled-color': theme.palette.neutral[500],
            '--nav-item-chevron-color': theme.palette.neutral[200],
            '--nav-scrollbar-color': theme.palette.neutral[400],
            '--nav-logo-color': 'brightness(100)',
          };
        }

      default:
        return {};
    }
  }, [theme, color]);
};

const openedMixin = (theme: Theme, width: number = SIDE_NAV_WIDTH): CSSObject => ({
  width: width,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: 'hidden',
});

const closedMixin = (theme: Theme, width: number = 0): CSSObject => ({
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: 'hidden',
  width: width === 0 ? 0 : `calc(${theme.spacing(7)} + 1px)`,
  [theme.breakpoints.up('sm')]: {
    width: width === 0 ? 0 : `calc(${theme.spacing(8)} + 1px)`,
  },
});

interface SideNavProps {
  color?: NavColor;
  sections?: Section[];
  userSystemAdmin?: boolean;
  open: boolean;
  hovered: boolean;
  handleDrawerToggle: () => void;
  handleHoverToggle: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

const Drawer = styled(MuiDrawer, {
  shouldForwardProp: prop => prop !== 'open' && prop !== 'dynamicWidth',
})<{ open: boolean; dynamicWidth?: number }>(({ theme, open, dynamicWidth = SIDE_NAV_WIDTH }) => ({
  width: dynamicWidth,
  flexShrink: 0,
  whiteSpace: 'nowrap',
  boxSizing: 'border-box',
  ...(open && {
    ...openedMixin(theme, dynamicWidth),
    '& .MuiDrawer-paper': openedMixin(theme, dynamicWidth),
  }),
  ...(!open && {
    ...closedMixin(theme, dynamicWidth),
    '& .MuiDrawer-paper': closedMixin(theme, dynamicWidth),
  }),
}));

const ToggleNavButton = styled(Button)(
  ({ theme }) => `
  background-color: transparent;
  color: ${theme.palette.common.black};
  cursor: pointer;
  border: none;
  position: absolute;
  right: 0;
  svg {
    transition: all 150ms ease;
  }

  &:hover {
    background-color: transparent;
    svg {
      color: ${theme.palette.grey[600]};
    }
  }
  `
);

const ToggleIconButton = styled(Button)(
  ({ theme }) => `
  background-color: transparent;
  cursor: pointer;
  border: none;
  position: absolute;
  right: 0;
  width: 100%;
  padding: ${theme.spacing(1)};
  svg {
    transition: all 150ms ease;
  }

  &:hover {
    background-color: transparent;
    svg {
      path {
        fill: ${theme.palette.primary.dark};
      }
    }
  }
  `
);
export const SideNav: FC<SideNavProps> = props => {
  const { color = 'dih', userSystemAdmin, sections = [], open, hovered, handleDrawerToggle, handleHoverToggle, onMouseEnter, onMouseLeave } = props;
  const pathname = usePathname();
  const theme = useTheme();
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const user = useAuthStore(state => state.user);
  const uiMode = user?.uiMode;
  const isAIModeOnly = uiMode?.toLowerCase() === 'ai';
  console.log('isAIModeOnly in side-nav', isAIModeOnly);

  // Dynamic width based on UI mode
  const dynamicSideNavWidth = isAIModeOnly ? 0 : SIDE_NAV_WIDTH;
  const cssVars = useCssVars(color);
  const { changeMenu, toggleMenu } = useUI();
  const [navMenu, setNavMenu] = useState<Boolean>(true);
  const { openDrawer, toggleDrawer } = useUI();
  const [drawerState, setDrawerState] = useState<Boolean>(true);

  useEffect(() => {
    const storedValue = localStorage.getItem('changeMenu');
    setNavMenu(storedValue ? JSON.parse(storedValue) : true);

    const storedDrawerValue = localStorage.getItem('openDrawer');
    setDrawerState(storedDrawerValue ? JSON.parse(storedDrawerValue) : false);
  }, [navMenu, drawerState]);

  const setLocalStorage = () => {
    localStorage.setItem('changeMenu', JSON.stringify(!navMenu));
    setNavMenu(!navMenu);
  };

  const setMenuState = () => {
    localStorage.setItem('openDrawer', JSON.stringify(!drawerState));
    setDrawerState(!drawerState);
    console.log('function ', drawerState);
  };

  // Hide side nav completely when in AI mode only
  if (isAIModeOnly) {
    return null;
  }

  return (
    <Drawer
      open={isAIModeOnly ? false : openDrawer || hovered}
      anchor='left'
      dynamicWidth={dynamicSideNavWidth}
      PaperProps={{
        sx: {
          ...cssVars,
          backgroundColor: 'var(--nav-bg)',
          borderRightColor: 'var(--nav-border-color)',
          borderRightStyle: 'solid',
          borderRightWidth: 1,
          color: 'var(--nav-color)',
          width: dynamicSideNavWidth,
          nav: {
            paddingLeft: theme => (openDrawer || hovered ? theme.spacing(2) : theme.spacing(1)),
            paddingRight: theme => (openDrawer || hovered ? theme.spacing(2) : theme.spacing(1)),
          },
          '& ul li .MuiButtonBase-root': {
            width: openDrawer || hovered ? '100%' : 44,
            '& .MuiBox-root:nth-child(2)': {
              opacity: openDrawer || hovered ? 1 : 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            },
          },
          '& nav > ul > li > .MuiButtonBase-root': {
            paddingLeft: theme => (openDrawer || hovered ? theme.spacing(2) : theme.spacing(1.64)),
          },
          '& nav .MuiCollapse-root .MuiButtonBase-root': {
            paddingLeft: theme => (openDrawer || hovered ? theme.spacing(2) : theme.spacing(1.64)),
          },
          '& .MuiCollapse-root': {
            opacity: openDrawer || hovered ? 1 : 0,
            pointerEvents: openDrawer || hovered ? 'auto' : 'none',
          },
          '& .MuiBox-root:nth-child(3)': {
            opacity: openDrawer || hovered ? 1 : 0,
            pointerEvents: openDrawer || hovered ? 'auto' : 'none',
          },
          '& ul li.MuiBox-root': {
            opacity: openDrawer || hovered ? 1 : 0,
            pointerEvents: openDrawer || hovered ? 'auto' : 'none',
          },
        },
      }}
      variant='permanent'
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <Stack alignItems='center' direction='row' spacing={1.5} sx={{ px: 2, py: 2, minHeight: 72, borderBottom: '1px solid', borderBottomColor: 'var(--nav-border-color)' }}>
        {openDrawer || hovered ? (
          <>
            <Box sx={{ display: 'inline-flex', flexShrink: 0, width: 36, height: 36 }}>
              <Image
                src='/assets/dih-logo/DIH-Icon.svg'
                alt='Digital Infrastructure'
                width={36}
                height={36}
                style={{ objectFit: 'contain' }}
              />
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', flex: 1, gap: 2, minWidth: 0, pr: 4 }}>
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  sx={{
                    color: '#FFFFFF',
                    fontFamily: 'Arial, Helvetica, sans-serif',
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: 1.2,
                    lineHeight: 1.25,
                    textTransform: 'uppercase',
                  }}
                >
                  Digital
                </Typography>
                <Typography
                  sx={{
                    color: '#FFFFFF',
                    fontFamily: 'Arial, Helvetica, sans-serif',
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: 1.2,
                    lineHeight: 1.25,
                    textTransform: 'uppercase',
                  }}
                >
                  Infrastructure
                </Typography>
              </Box>
              <Typography
                sx={{
                  color: '#94A3B8',
                  flexShrink: 0,
                  fontFamily: 'Arial, Helvetica, sans-serif',
                  fontSize: 10,
                  fontWeight: 700,
                  letterSpacing: 0.8,
                  lineHeight: 1.25,
                  textTransform: 'uppercase',
                }}
              >
                AI OS
              </Typography>
            </Box>
            <ToggleNavButton
              disabled={macSize}
              onClick={() => {
                toggleDrawer();
                setMenuState();
              }}
            >
              <FontAwesomeIcon fontSize='large' color='var(--nav-item-chevron-color)' icon={faBarsSort} />
            </ToggleNavButton>
          </>
        ) : (
          <>
            <ToggleNavButton
              onClick={() => {
                toggleDrawer();
                setMenuState();
              }}
            >
              <FontAwesomeIcon fontSize='large' color='var(--nav-item-chevron-color)' icon={faBarsSort} />
            </ToggleNavButton>
          </>
        )}
      </Stack>
      <Scrollbar
        sx={{
          height: '100%',
          overflowX: 'hidden',
          '& .simplebar-content': {
            height: '100%',
          },
          '& .simplebar-scrollbar:before': {
            background: 'var(--nav-scrollbar-color)',
          },
        }}
      >
        <Stack sx={{ height: 'calc(100%)' }}>
          <Stack
            component='nav'
            spacing={2}
            sx={{
              flexGrow: 1,
              px: 1.5,
              py: 1,
            }}
          >
            {changeMenu && (
              <>
                {(openDrawer || hovered) && (
                  <Box display='flex' alignItems='center'>
                    <IconButton
                      onClick={() => {
                        toggleMenu();
                        setLocalStorage();
                      }}
                      sx={{
                        color: 'var(--nav-section-title-color)',
                        mr: 1,
                      }}
                    >
                      <FontAwesomeIcon fontSize={18} icon={faArrowLeft} />
                    </IconButton>
                    <Typography variant='h6' color='var(--nav-section-title-color)' display='inline-flex'>
                      Admin Console
                    </Typography>
                  </Box>
                )}
              </>
            )}

            {sections.map((section, index) => (
              <SideNavSection
                count={(section as { count?: number }).count}
                dividerBefore={(section as { dividerBefore?: boolean }).dividerBefore ?? false}
                items={section.items}
                key={index}
                pathname={pathname}
                subheader={section.subheader}
                drawerOpen={open}
                hovered={hovered}
                handleHoverToggle={handleHoverToggle}
              />
            ))}
          </Stack>
        </Stack>
      </Scrollbar>
    </Drawer>
  );
};
