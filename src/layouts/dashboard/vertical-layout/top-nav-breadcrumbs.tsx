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
import type { Theme } from '@mui/material/styles/createTheme';
import StarIcon from '@mui/icons-material/Star';

import { AccountButton } from '../account-button';
import { NotificationsButton } from '../notifications-button';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import { Tooltip } from '@mui/material';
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
} from '@fortawesome/pro-light-svg-icons';
import { faMagnifyingGlass } from '@fortawesome/pro-regular-svg-icons';
import { useSettings } from 'src/lib/hooks/use-settings';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import { useRouter } from 'src/lib/hooks/use-router';
import useEnableNotification from 'src/lib/hooks/use-enable-notification';

const TOP_NAV_HEIGHT = 60;
const SIDE_NAV_WIDTH = 280;

interface TopNavProps {
  onMobileNavOpen?: () => void;
  open?: boolean;
}

export const TopNavBreadcrumbs: FC<TopNavProps> = (props) => {
  const { onMobileNavOpen, open, ...other } = props;
  const lgUp = useMediaQuery((theme: Theme) => theme.breakpoints.up('lg'));
  const { navComponent } = useUI<UiContextType>();
  const { enableNotification } = useUI();
  const paths = usePathname();
  const pathNames = paths.split('/').filter((path) => path);
  const isDashboard = paths === pathSchema.dashboard.index;
  const isAipage = paths === pathSchema.dashboard.aiPage.index;
  const settings = useSettings();
  const { changeMenu, toggleMenu } = useUI();
  const [navMenu, setNavMenu] = useState<Boolean>(false);
  const router = useRouter();
  const MobileSize = useMediaQuery((theme: Theme) => theme.breakpoints.down(500));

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

  return (
    <Box
      component="header"
      sx={{
        backdropFilter: 'blur(6px)',
        backgroundColor: (theme) => alpha(theme.palette.background.default, 0.8),
        position: 'sticky',
        top: enableNotification ? 60 : 0,
        left: {
          lg: isAipage ? 0 : open ? `${SIDE_NAV_WIDTH}px` : 64,
        },
        width: {
          lg: isAipage ? '100%' : open ? `calc(100% - ${SIDE_NAV_WIDTH}px)` : `calc(100% - 64px)`,
        },
        zIndex: (theme) => theme.zIndex.appBar,
        pt: 2,
        px: 2,
        pb: 0,
      }}
      {...other}
    >
      <Stack
        alignItems="center"
        direction="row"
        justifyContent="space-between"
      >
        {!lgUp && (
          <IconButton onClick={onMobileNavOpen}>
            <SvgIcon>
              <Menu01Icon />
            </SvgIcon>
          </IconButton>
        )}
        {lgUp && <Stack gap={2}>{navComponent}</Stack>}
        <Stack
          alignItems="center"
          direction="row"
          spacing={{ xs: 1.5, lg: 2 }}
          flex={1}
          justifyContent="flex-end"
        >
          {!isAipage && (
            <>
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
              <Tooltip title="Create">
                <CustomMenuButton
                  isIconButton={true}
                  buttonIcon={faCirclePlus}
                  iconButtonColor="success"
                  menuIconColor="success"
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
            </>
          )}
          {isAipage && (
            <Tooltip title="Home">
              <IconButton onClick={() => router.push('/dashboard')}>
                <SvgIcon sx={{ fontSize: { xs: 20, lg: 24 } }}>
                  <FontAwesomeIcon icon={faHouse} />
                </SvgIcon>
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title="Settings">
            <IconButton onClick={settings.handleDrawerOpen}>
              <SvgIcon sx={{ fontSize: { xs: 20, lg: 24 } }}>
                <FontAwesomeIcon icon={faSlidersSimple} />
              </SvgIcon>
            </IconButton>
          </Tooltip>
          {!isAipage && (
            <>
              <Tooltip title="Information">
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
