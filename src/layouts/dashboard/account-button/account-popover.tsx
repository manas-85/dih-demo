import type {FC} from 'react';
import {useCallback, useEffect} from 'react';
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

import {RouterLink} from 'src/components/router-link';
import {useAuth} from 'src/lib/hooks/use-auth';
import {useAuthActions, useAuthStore} from 'src/lib/stores/auth-store';
import {useRouter} from 'src/lib/hooks/use-router';
import {paths} from 'src/paths';
import {Issuer} from 'src/lib/utils/auth';
import {Roles} from 'src/providers/auth/jwt/auth-context';
import {useUI} from 'src/lib/hooks/use-ui';
import React from 'react';
import {Stack} from '@mui/system';
import {Chip} from '@mui/material';

interface AccountPopoverProps {
    anchorEl: null | Element;
    onClose?: () => void;
    open?: boolean;
}

export const AccountPopover: FC<AccountPopoverProps> = (props) => {
    const {anchorEl, onClose, open, ...other} = props;
    const router = useRouter();
    const auth = useAuth();
    const authStore = useAuthStore();
    const {user} = authStore;
    const {clearAuth} = useAuthActions();
    const {changeMenu, toggleMenu} = useUI();
    //const [navMenu, setNavMenu] = React.useState<Boolean>(false);

    const setLocalStorage = () => {
        localStorage.setItem('changeMenu', JSON.stringify(true));
        toggleMenu();
    };

    const handleLogout = useCallback(async (): Promise<void> => {
        try {
            onClose?.();

            // Clear new auth store first (Zustand store + localStorage)
            clearAuth();

            // Clear legacy auth system
            try {
                switch (auth.issuer) {
                    case Issuer.JWT: {
                        await auth.signOut();
                        break;
                    }
                    default: {
                        console.warn('Using an unknown Auth Issuer, did not log out');
                    }
                }
            } catch (legacyError) {
                console.warn('Legacy auth signOut failed:', legacyError);
                // Continue with logout even if legacy auth fails
            }

            // Comprehensive cleanup of all storage mechanisms (simplified)
            if (typeof window !== 'undefined') {
                // Clear cookies for middleware (server-side auth)
                document.cookie = 'auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; secure; samesite=strict';
                document.cookie = 'auth-token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; samesite=strict';

                // Note: Removed sessionStorage cleanup - no longer used
                // sessionStorage.removeItem('accessToken');
                // sessionStorage.removeItem('user');
                // sessionStorage.removeItem('role');

                // Clear localStorage (simplified - auth store handles most cleanup)
                localStorage.removeItem('authToken');
                localStorage.removeItem('tenantId');
                localStorage.removeItem('user');
                localStorage.removeItem('Banner');
                localStorage.removeItem('Switch');
                localStorage.removeItem('Summary');
                localStorage.removeItem('changeMenu');

                // Clear Zustand store persistence
                localStorage.removeItem('auth-store');

                // Note: Refresh token in httpOnly cookie will be cleared by server
                // localStorage.removeItem('refreshToken');
            }

            // Redirect to home page
            router.push(paths.index);

            // Show success message
            toast.success('Logged out successfully');

        } catch (err) {
            console.error('Logout error:', err);
            toast.error('Something went wrong during logout!');

            // Force redirect even if logout fails
            router.push(paths.index);
        }
    }, [auth, router, onClose, clearAuth]);

    const handleChangeRole = useCallback(() => {
        setTimeout(() => {
            onClose?.();
        }, 0);
        auth.setRole(auth.role === Roles.MANAGER ? Roles.TECHNICIAN : Roles.MANAGER);
        if (auth.role === Roles.MANAGER && changeMenu === false) {
            setLocalStorage();
        }
    }, [auth.role]);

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
            PaperProps={{sx: {width: 280}}}
            {...other}
        >
            <Box sx={{p: 2}}>

                <Stack
                    alignItems="center"
                    direction="row"
                    gap={1}
                >
                    <Typography variant="body1">{user?.name || user?.firstName}</Typography>
                    <Chip
                        label={user?.role}
                        variant="outlined"
                        size="small"
                        color="primary"
                    />
                </Stack>
                <Typography
                    color="text.secondary"
                    variant="body2"
                >
                    {user?.email}
                </Typography>
            </Box>
            <Divider/>
            <Box sx={{p: 1}}>
                <ListItemButton
                    onClick={handleChangeRole}
                    sx={{
                        borderRadius: 1,
                        px: 1,
                        py: 0.5,
                    }}
                >
                    <ListItemIcon>
                        <SvgIcon fontSize="small">
                            <User03Icon/>
                        </SvgIcon>
                    </ListItemIcon>
                    <ListItemText
                        primary={
                            <Typography variant="body1">
                                Switch Role
                                {/* {auth.role === Roles.MANAGER ? 'As Technician' : 'As Manager'} */}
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
                        <SvgIcon fontSize="small">
                            <Settings04Icon/>
                        </SvgIcon>
                    </ListItemIcon>
                    <ListItemText primary={<Typography variant="body1">Preferences</Typography>}/>
                </ListItemButton>

            </Box>
            <Divider sx={{my: '0 !important'}}/>
            <Box
                sx={{
                    display: 'flex',
                    p: 1,
                    justifyContent: 'center',
                }}
            >
                <Button
                    color="inherit"
                    onClick={handleLogout}
                    size="small"
                >
                    Logout
                </Button>
            </Box>
        </Popover>
    );
};
