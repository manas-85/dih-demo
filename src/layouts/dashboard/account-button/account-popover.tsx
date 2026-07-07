import type { FC } from 'react';
import { useCallback } from 'react';
import toast from 'react-hot-toast';
import CreditCard01Icon from '@untitled-ui/icons-react/build/esm/CreditCard01';
import Settings04Icon from '@untitled-ui/icons-react/build/esm/Settings04';
import User03Icon from '@untitled-ui/icons-react/build/esm/User03';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Popover from '@mui/material/Popover';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/components/router-link';
import { useAuth, useAuthActions, useAuthStore } from 'src/lib/stores/auth-store';
import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';
import { useUI } from 'src/lib/hooks/use-ui';
import React from 'react';
import { Stack } from '@mui/system';
import { Chip } from '@mui/material';
import ManageAccountsIcon from '@mui/icons-material/ManageAccountsOutlined';
import { augmentAiApi } from 'src/app/api/augment-ai';
import {
  executiveHeaderPopoverBodySx,
  executiveHeaderPopoverMetaSx,
} from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from '@/components/dashboard/page-layout/tokens';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

interface AccountPopoverProps {
  anchorEl: null | Element;
  onClose?: () => void;
  open?: boolean;
}

export const AccountPopover: FC<AccountPopoverProps> = props => {
  const { anchorEl, onClose, open, ...other } = props;
  const router = useRouter();
  const { user, role } = useAuth();
  const { clearAuth, setUser } = useAuthActions();
  const { changeMenu, toggleMenu } = useUI();
  //const [navMenu, setNavMenu] = React.useState<Boolean>(false);

  const setLocalStorage = () => {
    localStorage.setItem('changeMenu', JSON.stringify(true));
    toggleMenu();
  };

  const handleLogout = useCallback(async (): Promise<void> => {
    try {
      onClose?.();

      try {
        await augmentAiApi.logout();
        
      } catch (augmentError) { 
      }
      await clearAuth();

      router.push(paths.index);
      toast.success('Logged out successfully');
    } catch (err) {
      console.error('Logout error:', err);
      toast.error('Something went wrong during logout!');
      router.push(paths.index);
    }
  }, [clearAuth, router, onClose]);

  const handleChangeRole = useCallback(() => {
    setTimeout(() => {
      onClose?.();
    }, 0);
    const newRole = role === 'manager' ? 'technician' : 'manager';
    if (user) {
      setUser({ ...user, role: newRole });
    }
    if (role === 'manager' && changeMenu === false) {
      setLocalStorage();
    }
  }, [role, user, setUser, onClose, changeMenu]);

  return (
    <Popover
      anchorEl={anchorEl}
      anchorOrigin={{
        horizontal: 'center',
        vertical: 'bottom',
      }}
      disableScrollLock
      onClose={onClose}
      open={!!open}
      PaperProps={{ sx: { width: 280 } }}
      {...other}
    >
      <Box sx={{ p: 2 }}>
        <Stack alignItems='center' direction='row' gap={1}>
          <Typography sx={{ ...executiveHeaderPopoverBodySx, color: 'text.primary', fontWeight: 600 }}>
            {user?.name || user?.firstName}
          </Typography>
          <Chip
            label={user?.role}
            variant='outlined'
            size='small'
            color='primary'
            sx={{
              fontFamily: DIH_FONT_FAMILY,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
              fontWeight: 600,
              height: 22,
              letterSpacing: '0.04em',
              textTransform: 'capitalize',
            }}
          />
        </Stack>
        <Typography sx={{ ...executiveHeaderPopoverMetaSx, color: 'text.secondary', mt: 0.35 }}>
          {user?.email}
        </Typography>
      </Box>
      <Divider />
      <Box sx={{ p: 1 }}>
        {/* <ListItemButton
          onClick={handleChangeRole}
          sx={{
            borderRadius: 1,
            px: 1,
            py: 0.5,
          }}
        >
          <ListItemIcon>
            <SvgIcon fontSize='small'>
              <User03Icon />
            </SvgIcon>
          </ListItemIcon>
          <ListItemText
            primary={
              <Typography variant='body1'>
                Switch Role
              </Typography>
            }
          />
        </ListItemButton> */}

        <ListItemButton
          component={RouterLink}
          href={`${paths.dashboard.profileSettings}`}
          onClick={onClose}
          sx={{
            borderRadius: 1,
            px: 1,
            py: 0.5,
          }}
        >
          <ListItemIcon>
            <SvgIcon>
              <ManageAccountsIcon />
            </SvgIcon>
          </ListItemIcon>
          <ListItemText
            primary={
              <Typography sx={{ ...executiveHeaderPopoverBodySx, color: 'text.primary', fontWeight: 500 }}>
                Profile Settings
              </Typography>
            }
          />
        </ListItemButton>
        <ListItemButton
          component={RouterLink}
          href={paths.dashboard.preferences.index}
          onClick={onClose}
          sx={{
            borderRadius: 1,
            px: 1,
            py: 0.5,
          }}
        >
          <ListItemIcon>
            <SvgIcon fontSize='small'>
              <Settings04Icon />
            </SvgIcon>
          </ListItemIcon>
          <ListItemText
            primary={
              <Typography sx={{ ...executiveHeaderPopoverBodySx, color: 'text.primary', fontWeight: 500 }}>
                Preferences
              </Typography>
            }
          />
        </ListItemButton>
      </Box>
      <Divider sx={{ my: '0 !important' }} />
      <Box
        sx={{
          display: 'flex',
          p: 1,
          justifyContent: 'center',
        }}
      >
        <Button
          color='inherit'
          onClick={handleLogout}
          size='small'
          sx={{
            ...executiveHeaderPopoverBodySx,
            color: 'text.primary',
            fontWeight: 600,
            textTransform: 'none',
          }}
        >
          Logout
        </Button>
      </Box>
    </Popover>
  );
};
