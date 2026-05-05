import Image from 'next/image';
import type { FC } from 'react';
import { useEffect, useMemo, useState } from 'react';
import File04Icon from '@untitled-ui/icons-react/build/esm/File04';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faGear } from '@fortawesome/pro-light-svg-icons';
import OutlinedInput from '@mui/material/OutlinedInput';
import InputAdornment from '@mui/material/InputAdornment';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Link from 'next/link';

import { Scrollbar } from 'src/components/scrollbar';
import { usePathname } from 'src/lib/hooks/use-pathname';
import { paths } from 'src/paths';
import type { NavColor } from 'src/types/settings';
import type { Section } from '../config';
import { MobileNavSection } from './mobile-nav-section';
import { useUI } from 'src/lib/hooks/use-ui';
import { useAuthStore } from 'src/lib/stores/auth-store';

const MOBILE_NAV_WIDTH = 280;

const useCssVars = (color: NavColor): Record<string, string> => {
  const theme = useTheme();

  return useMemo((): Record<string, string> => {
    switch (color) {
      // Blend-in and discrete have no difference on mobile because
      // there's a backdrop and differences are not visible
      case 'blend-in':
      case 'discrete':
        if (theme.palette.mode === 'dark') {
          return {
            '--nav-bg': theme.palette.background.default,
            '--nav-color': theme.palette.neutral[100],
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

      case 'evident':
        if (theme.palette.mode === 'dark') {
          return {
            '--nav-bg': theme.palette.neutral[800],
            '--nav-color': theme.palette.common.white,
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
            '--nav-bg': theme.palette.neutral[800],
            '--nav-color': theme.palette.common.white,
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
        }

      default:
        return {};
    }
  }, [theme, color]);
};

interface MobileNavProps {
  color?: NavColor;
  onClose?: () => void;
  open?: boolean;
  sections?: Section[];
  userSystemAdmin?: boolean;
}

export const MobileNav: FC<MobileNavProps> = (props) => {
  const { color = 'evident', open, onClose, sections = [], userSystemAdmin } = props;
  const pathname = usePathname();
  const cssVars = useCssVars(color);
  const { changeMenu, toggleMenu } = useUI();
  const user = useAuthStore((state) => state.user);
  const uiMode = user?.uiMode;
  const isAIModeOnly = uiMode?.toLowerCase() === 'ai';
  const [navMenu, setNavMenu] = useState<Boolean>(false);
  const [toggleButton, setToggleButton] = useState(true);

  // Detect if running on DIH domain
  const [isDihDomain, setIsDihDomain] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsDihDomain(window.location.hostname === 'dih.augmentgroup.ai');
    }
  }, []);

  const setLocalStorage = () => {
    localStorage.setItem('changeMenu', JSON.stringify(!navMenu));
    setNavMenu(!navMenu);
  };

  useEffect(() => {
    const storedValue = localStorage.getItem('changeMenu');
    setNavMenu(storedValue ? JSON.parse(storedValue) : false);
  }, [navMenu]);

  return (
    <Drawer
      anchor="left"
      onClose={onClose}
      open={open}
      PaperProps={{
        sx: {
          ...cssVars,
          backgroundColor: 'var(--nav-bg)',
          color: 'var(--nav-color)',
          width: MOBILE_NAV_WIDTH,
        },
      }}
      variant="temporary"
    >
      <Stack
        alignItems="center"
        direction="row"
        spacing={2}
        sx={{ p: 2.5 }}
        // minHeight="74px"
      >
        <Box
          sx={{
            display: 'inline-flex',
            width: isDihDomain ? '170px !important' : '120px !important',
            height: 'auto',
            overflow: 'hidden',
          }}
        >
          <Image
            src={isDihDomain ? '/assets/dih-logo/DIH.svg' : '/assets/augment-logo/augment-logo.svg'}
            alt={isDihDomain ? 'DIH Logo' : 'Augment Logo'}
            width={isDihDomain ? 170 : 120}
            height={40}
            style={{
              width: '100%',
              height: 'auto',
              maxWidth: isDihDomain ? '170px' : '120px',
              maxHeight: '40px',
              objectFit: 'contain',
              display: 'block',
            }}
          />
        </Box>
      </Stack>
      <Scrollbar
        sx={{
          height: '100%',
          '& .simplebar-content': {
            height: '100%',
          },
          '& .simplebar-scrollbar:before': {
            background: 'var(--nav-scrollbar-color)',
          },
        }}
      >
        <Stack sx={{ height: '100%' }}>
          <Stack
            component="nav"
            spacing={2}
            sx={{
              flexGrow: 1,
              px: 2,
            }}
          >
            {changeMenu && userSystemAdmin && (
              <Box
                display="flex"
                alignItems="center"
              >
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
                  <FontAwesomeIcon
                    fontSize={18}
                    icon={faArrowLeft}
                  />
                </IconButton>
                <Typography
                  variant="h6"
                  color="var(--nav-section-title-color)"
                  display="inline-flex"
                >
                  Admin Console
                </Typography>
              </Box>
            )}
            {sections.map((section, index) => (
              <MobileNavSection
                items={section.items}
                key={index}
                pathname={pathname}
                subheader={section.subheader}
              />
            ))}
            {!changeMenu && !isAIModeOnly && (
              <Box>
                <Typography
                  variant="overline"
                  color="var(--nav-section-title-color)"
                >
                  Favorites
                </Typography>
                <Box
                  sx={{
                    backgroundColor: 'var(--nav-item-active-bg)',
                    borderRadius: '12px',
                    padding: 1,
                    mt: 2,
                  }}
                >
                  <Button
                    variant={toggleButton ? 'contained' : 'text'}
                    size="small"
                    sx={{
                      width: 'calc(50% - 4px)',
                      color: toggleButton ? 'common.white' : 'var(--nav-section-title-color)',
                    }}
                    onClick={() => setToggleButton(!toggleButton)}
                  >
                    Projects
                  </Button>
                  <Button
                    size="small"
                    sx={{
                      ml: 1,
                      width: 'calc(50% - 4px)',
                      color: toggleButton ? 'var(--nav-section-title-color)' : 'common.white',
                    }}
                    variant={toggleButton ? 'text' : 'contained'}
                    onClick={() => setToggleButton(!toggleButton)}
                  >
                    Locations
                  </Button>
                </Box>
                <OutlinedInput
                  sx={{
                    my: 1,
                  }}
                  defaultValue=""
                  fullWidth
                  inputProps={{ sx: { py: '8px', px: '12px', borderRadius: '12px' } }}
                  placeholder={toggleButton ? 'Go to Project' : 'Go to Location'}
                  startAdornment={
                    <InputAdornment position="start">
                      <SvgIcon>
                        <SearchMdIcon />
                      </SvgIcon>
                    </InputAdornment>
                  }
                />
                <Scrollbar>
                  {toggleButton ? (
                    <>
                      <List
                        sx={{
                          '& .MuiListItem-root': { p: '4px' },
                          '& .MuiListItem-root a': {
                            color: 'var(--nav-section-title-color)',
                            fontSize: '13px',
                            textDecoration: 'none',
                            fontWeight: '500',
                          },
                          '& .MuiListItem-root a:hover': {
                            textDecoration: 'underline',
                          },
                        }}
                      >
                        <ListItem>
                          <Link href={''}>Sustaining Telecom Infrastructure</Link>
                        </ListItem>
                        <ListItem>
                          <Link href={''}>Elevating Tower Maintenance</Link>
                        </ListItem>
                        <ListItem>
                          <Link href={''}>Vitalize for Locations Excellence</Link>
                        </ListItem>
                        <ListItem>
                          <Link href={''}>Renewing Tower Efficiency</Link>
                        </ListItem>
                        <ListItem>
                          <Link href={''}>Monthly Maintenance</Link>
                        </ListItem>
                        <ListItem>
                          <Link href={''}>Tower Guard</Link>
                        </ListItem>
                        <ListItem>
                          <Link href={''}>Site Development Project</Link>
                        </ListItem>
                      </List>
                      <Box
                        sx={{
                          a: {
                            color: '#6C737F',
                            fontSize: '13px',
                            textDecoration: 'none',
                            fontWeight: '500',
                            padding: '0 4px',
                          },
                          'a:hover': {
                            textDecoration: 'underline',
                          },
                        }}
                      >
                        <Link href={paths.dashboard.projects.index}>See more</Link>
                      </Box>
                    </>
                  ) : (
                    <List
                      sx={{
                        '& .MuiListItem-root': { p: '4px' },
                        '& .MuiListItem-root a': {
                          color: 'var(--nav-section-title-color)',
                          fontSize: '13px',
                          textDecoration: 'none',
                          fontWeight: '500',
                        },
                        '& .MuiListItem-root a:hover': {
                          textDecoration: 'underline',
                        },
                      }}
                    >
                      <ListItem>
                        <Link href={paths.dashboard.locations.index}>Santa Clara</Link>
                      </ListItem>
                      <ListItem>
                        <Link href={''}>Taupo</Link>
                      </ListItem>
                      <ListItem>
                        <Link href={''}>San Francisco</Link>
                      </ListItem>
                    </List>
                  )}
                </Scrollbar>
              </Box>
            )}
          </Stack>
          <Box sx={{ p: 3 }}>
            <Stack>
              {!changeMenu && (
                <Button
                  onClick={() => {
                    toggleMenu();
                    setLocalStorage();
                  }}
                  component="a"
                  fullWidth
                  startIcon={<FontAwesomeIcon icon={faGear} />}
                  target="_blank"
                  variant="outlined"
                >
                  Admin Console
                </Button>
              )}
              {/* <div style={{ textAlign: 'center', marginBottom: '-10px', marginTop: '10px' }}>
                <p
                  style={{
                    color: 'gray',
                    marginBottom: '4px',
                    fontSize: '14px',
                    fontWeight: '400',
                  }}
                >
                  Powered By
                </p>
                <Box
                  sx={{
                    display: 'inline-flex',
                    height: 40, // Increased from 23
                    width: 'auto',
                  }}
                >
                  <img 
                    src="/assets/augment-logo/augment-logo.svg" 
                    style={{
                      height: '100%',
                      width: 'auto',
                      objectFit: 'contain'
                    }}
                  />
                </Box>
              </div> */}
            </Stack>
          </Box>
        </Stack>
      </Scrollbar>
    </Drawer>
  );
};
