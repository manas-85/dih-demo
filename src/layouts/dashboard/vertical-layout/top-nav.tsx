import type { FC } from 'react';
import Menu01Icon from '@untitled-ui/icons-react/build/esm/Menu01';
import { alpha } from '@mui/system/colorManipulator';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { Theme } from '@mui/material/styles/createTheme';

import { AccountButton } from '../account-button';
import { ContactsButton } from '../contacts-button';
import { NotificationsButton } from '../notifications-button';
import { useUI } from 'src/lib/hooks/use-ui';
import { useAuthStore } from 'src/lib/stores/auth-store';

const TOP_NAV_HEIGHT = 64;
const SIDE_NAV_WIDTH = 280;

interface TopNavProps {
  onMobileNavOpen?: () => void;
  open?: boolean;
  changeMenuColor?: () => void;
}

export const TopNav: FC<TopNavProps> = (props) => {
  const { onMobileNavOpen, open, changeMenuColor, ...other } = props;
  const lgUp = useMediaQuery((theme: Theme) => theme.breakpoints.up('lg'));
  const { openDrawer, toggleDrawer } = useUI();
  const user = useAuthStore(state => state.user);
  const uiMode = user?.uiMode;
  const isAIModeOnly = uiMode?.toLowerCase() === 'ai';

  return (
    <Box
      component="header"
      sx={{
        backdropFilter: 'blur(6px)',
        backgroundColor: (theme) => alpha(theme.palette.background.default, 0.8),
        position: 'sticky',
        transition: 'all 195ms cubic-bezier(0.4, 0, 0.6, 1) 0ms',
        left: {
          lg: isAIModeOnly ? 0 : (openDrawer ? `${SIDE_NAV_WIDTH}px` : 64),
        },
        top: 0,
        width: {
          lg: isAIModeOnly ? '100%' : (openDrawer ? `calc(100% - ${SIDE_NAV_WIDTH}px)` : `calc(100% - 64px)`),
        },
        zIndex: (theme) => theme.zIndex.appBar,
      }}
      {...other}
    >
      <Stack
        alignItems="flex-start"
        direction="row"
        justifyContent="space-between"
        spacing={2}
        sx={{
          /* minHeight: TOP_NAV_HEIGHT, */
          px: 2,
        }}
      >
        <Stack
          alignItems="center"
          direction="row"
          spacing={2}
        >
          {!lgUp && (
            <IconButton onClick={onMobileNavOpen}>
              <SvgIcon>
                <Menu01Icon />
              </SvgIcon>
            </IconButton>
          )}
        </Stack>
        <Stack
          alignItems="center"
          direction="row"
          spacing={2}
        >
          <ContactsButton />
          <NotificationsButton />
          <AccountButton />
        </Stack>
      </Stack>
    </Box>
  );
};
