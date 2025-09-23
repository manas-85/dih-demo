import type { FC } from 'react';
import User01Icon from '@untitled-ui/icons-react/build/esm/User01';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';

import { useAuth } from 'src/lib/hooks/use-auth';
import { usePopover } from 'src/lib/hooks/use-popover';

import { AccountPopover } from './account-popover';
import {useAuthStore} from "@/stores/auth-store";

export const AccountButton: FC = () => {
  const { user } = useAuthStore();
  const popover = usePopover<HTMLDivElement>();

  // Function to generate user initials
  const getUserInitials = (name?: string): string => {
    if (!name) return 'U';
    
    const nameParts = name.trim().split(' ');
    if (nameParts.length === 1) {
      return nameParts[0].charAt(0).toUpperCase();
    }
    
    return (nameParts[0].charAt(0) + nameParts[nameParts.length - 1].charAt(0)).toUpperCase();
  };

  return (
    <>
      <Stack
        direction="row"
        alignItems="center"
        onClick={popover.handleOpen}
        ref={popover.anchorRef}
      >
        <Box
          component={ButtonBase}
          sx={{
            alignItems: 'center',
            display: 'flex',
            borderWidth: 2,
            borderStyle: 'solid',
            borderColor: 'divider',
            height: { xs: 32, lg: 40 },
            width: { xs: 32, lg: 40 },
            borderRadius: '15px',
          }}
        >
          <Avatar
            sx={{
              height: { xs: 32, lg: 40 },
              width: { xs: 32, lg: 40 },
              fontSize: '18px',
              borderRadius: '15px',
              backgroundColor: (theme) => theme.palette.primary.main,
              color: (theme) => theme.palette.primary.contrastText,
            }}
            src={user?.profilePicture}
          >
            {getUserInitials(user?.name)}
          </Avatar>
          <Box
            sx={{
              height: 12,
              width: 12,
              position: 'absolute',
              borderRadius: '50%',
              right: '-4px',
              bottom: '-4px',
              border: '2px solid #fff',
              background: (theme) => theme.palette.success.light,
            }}
          ></Box>
        </Box>
      </Stack>
      <AccountPopover
        anchorEl={popover.anchorRef.current}
        onClose={popover.handleClose}
        open={popover.open}
      />
    </>
  );
};
