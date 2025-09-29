'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'src/lib/hooks/use-router';
import { useAuthStore } from 'src/lib/stores/auth-store';
import { authApi } from '@/app/api/auth';
import { VerifyPasswordRequest } from '@/types/auth';
import { useUI } from 'src/lib/hooks/use-ui';
import { Box, Card, CardContent, Typography, TextField, Button, Stack, InputAdornment, IconButton, Alert, Container } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import LockIcon from '@mui/icons-material/Lock';
import { paths } from 'src/paths';

const ForcedPasswordResetPage = () => {
  const router = useRouter();
  const { user, token, clearAuth } = useAuthStore();
  const { showSnackbar } = useUI();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<{
    new?: string;
    confirm?: string;
  }>({});

  // Redirect if user is not authenticated
  useEffect(() => {
    if (!user || !token) {
      router.push(paths.auth.login);
      return;
    }

    // Add a small delay to prevent rapid redirects
    const timeoutId = setTimeout(() => {
      // Only redirect to dashboard if password is NOT expired
      const { passwordExpiringSoon, daysUntilPasswordExpiry } = useAuthStore.getState();

      console.log('🔍 Forced Reset Page - Checking state:', { passwordExpiringSoon, daysUntilPasswordExpiry });

      // Only redirect if password is not expiring soon OR if it's expiring but not expired (days > 0)
      if (!passwordExpiringSoon || (passwordExpiringSoon && daysUntilPasswordExpiry !== 0)) {
        console.log('🔄 Forced Reset Page - Redirecting to dashboard');
        router.push(paths.dashboard.index);
        return;
      }

      console.log('✅ Forced Reset Page - Staying on page, password is expired');
    }, 100);

    return () => clearTimeout(timeoutId);
  }, [user, token, router]);

  const validatePasswordForm = () => {
    const errors: { new?: string; confirm?: string } = {};

    if (!newPassword.trim()) {
      errors.new = 'New password is required';
    } else if (newPassword.length < 8) {
      errors.new = 'New password must be at least 8 characters long';
    }

    if (!confirmPassword.trim()) {
      errors.confirm = 'Please confirm your new password';
    } else if (newPassword !== confirmPassword) {
      errors.confirm = 'Passwords do not match';
    }

    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleTogglePasswordVisibility = () => {
    setShowPassword(prev => !prev);
  };

  const handleSavePassword = async () => {
    if (!validatePasswordForm()) {
      return;
    }

    if (!user?.id || !token) {
      showSnackbar('error', 'User ID or authentication token not available');
      return;
    }

    try {
      setIsSaving(true);

      const request: VerifyPasswordRequest = {
        userId: user.id,
        newPassword,
        confirmPassword,
        accessToken: token,
        tenantId: user.tenantId,
      };

      const result = await authApi.verifyPassword(request);

      // Clear password expiry state and redirect to dashboard
      useAuthStore.getState().clearPasswordExpiry();

      showSnackbar('success', result?.message || 'Password updated successfully');

      // Redirect to dashboard after successful password change
      router.push(paths.dashboard.index);
    } catch (error) {
      console.error('Error updating password:', error);
      showSnackbar('error', error?.error?.error || 'Failed to update password');
    } finally {
      setIsSaving(false);
    }
  };

  // Don't render anything if redirecting
  if (!user || !token) {
    return null;
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'grey.50',
        py: 3,
      }}
    >
      <Container maxWidth='sm'>
        <Card
          sx={{
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
            borderRadius: 2,
          }}
        >
          <CardContent sx={{ p: 4 }}>
            <Stack spacing={3} alignItems='center'>
              {/* Header */}
              <Box sx={{ textAlign: 'center' }}>
                <LockIcon
                  sx={{
                    fontSize: 48,
                    color: 'error.main',
                    mb: 2,
                  }}
                />
                <Typography variant='h4' component='h1' gutterBottom>
                  Password Expired
                </Typography>
                <Typography variant='body1' color='text.secondary'>
                  Your password has expired and must be changed before you can continue.
                </Typography>
              </Box>

              {/* Alert */}
              <Alert severity='error' sx={{ width: '100%' }}>
                You cannot access other parts of the application until you change your password.
              </Alert>

              {/* Password Form */}
              <Stack spacing={2} sx={{ width: '100%' }}>
                <TextField
                  fullWidth
                  label='New Password *'
                  type={showPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  error={!!passwordErrors.new}
                  helperText={passwordErrors.new}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position='end'>
                        <IconButton edge='end' onClick={handleTogglePasswordVisibility} aria-label='toggle password visibility'>
                          {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <TextField
                  fullWidth
                  label='Confirm New Password *'
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  error={!!passwordErrors.confirm}
                  helperText={passwordErrors.confirm}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position='end'>
                        <IconButton edge='end' onClick={handleTogglePasswordVisibility} aria-label='toggle password visibility'>
                          {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                <Button fullWidth variant='contained' size='large' onClick={handleSavePassword} disabled={isSaving} sx={{ mt: 2 }}>
                  {isSaving ? 'Updating Password...' : 'Update Password'}
                </Button>
              </Stack>

              {/* User Info */}
              <Box sx={{ textAlign: 'center', pt: 2 }}>
                <Typography variant='body2' color='text.secondary'>
                  Logged in as: <strong>{user.email}</strong>
                </Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default ForcedPasswordResetPage;
