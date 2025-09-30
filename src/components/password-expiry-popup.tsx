import React from 'react';
import type { FC } from 'react';
import { Dialog, DialogContent, DialogTitle, Box, Typography, Button, Stack, IconButton, Alert } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import WarningIcon from '@mui/icons-material/Warning';
import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';
import { useAuthStore } from 'src/lib/stores/auth-store';

interface PasswordExpiryPopupProps {
  isOpen: boolean;
  onClose: () => void;
  daysUntilExpiry: number | null;
  onChangePassword?: () => void;
}

export const PasswordExpiryPopup: FC<PasswordExpiryPopupProps> = ({ isOpen, onClose, daysUntilExpiry, onChangePassword }) => {
  const router = useRouter();
  const { user } = useAuthStore();

  const handleChangePassword = () => {
    onClose();
    // Navigate to password change page for the current user with security tab
    if (user?.id) {
      router.push(`${paths.dashboard.users.userDetails.index}?userId=${user.id}&tab=security&highlight=password`);
    } else {
      // Fallback to generic user details page if user ID is not available
      router.push(paths.dashboard.users.userDetails.index);
    }
  };

  const getMessage = () => {
    if (daysUntilExpiry === null) {
      return 'Your password is expiring soon. Please change it to maintain account security.';
    }

    if (daysUntilExpiry === 0) {
      return 'Your password expires today. Please change it immediately to maintain account security.';
    }

    if (daysUntilExpiry === 1) {
      return 'Your password expires tomorrow. Please change it to maintain account security.';
    }

    return `Your password will expire in ${daysUntilExpiry} days. Please change it to maintain account security.`;
  };

  const getSeverity = () => {
    if (daysUntilExpiry === null || daysUntilExpiry > 7) {
      return 'warning';
    }

    if (daysUntilExpiry <= 3) {
      return 'error';
    }

    return 'warning';
  };

  return (
    <Dialog
      open={isOpen}
      onClose={onClose}
      maxWidth='sm'
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
        },
      }}
    >
      <DialogTitle>
        <Stack direction='row' alignItems='center' justifyContent='space-between'>
          <Stack direction='row' alignItems='center' spacing={1}>
            <WarningIcon color='warning' />
            <Typography variant='h6' component='div'>
              Password Expiry Notice
            </Typography>
          </Stack>
          <IconButton
            aria-label='close'
            onClick={onClose}
            sx={{
              color: theme => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </Stack>
      </DialogTitle>

      <DialogContent>
        <Stack spacing={3}>
          <Alert severity={getSeverity()} icon={<WarningIcon />}>
            <Typography variant='body1'>{getMessage()}</Typography>
          </Alert>

          <Box>
            <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
              For your security, we recommend changing your password regularly. You can update your password in your account settings.
            </Typography>
          </Box>

          <Stack direction='row' spacing={2} justifyContent='flex-end'>
            <Button variant='outlined' onClick={onClose} color='inherit'>
              Remind Me Later
            </Button>
            <Button variant='contained' onClick={handleChangePassword} color='primary'>
              Change Password Now
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
};
