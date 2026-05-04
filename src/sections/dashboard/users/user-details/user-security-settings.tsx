import React from 'react';
import type { FC } from 'react';
import { useCallback, useState, useEffect } from 'react';
import { format } from 'date-fns';
import ArrowRightIcon from '@untitled-ui/icons-react/build/esm/ArrowRight';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Dialog, DialogActions, DialogContent, IconButton, InputAdornment, Theme, Tooltip, useMediaQuery } from '@mui/material';
import 'src/sections/dashboard/users/create-user/dialog.css';
import { paths } from 'src/paths';
import { useRouter } from 'src/lib/hooks/use-router';
import { useUI } from 'src/lib/hooks/use-ui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDoNotEnter } from '@fortawesome/pro-light-svg-icons';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { PasswordTooltipContent } from 'src/custom-components/password-tooltip-content/password-tooltip-content';
import { GetUserDetailsResponse } from '@/types/user';
import { useAuthStore } from '@/lib/stores/auth-store';
import { authApi } from '@/app/api/auth';
import { VerifyPasswordRequest } from '@/types/auth';
import * as Yup from 'yup';
import { useFormik } from 'formik';

interface Requirement {
  text: string;
  valid: boolean;
}

interface UserSecuritySettingsProps {
  user?: GetUserDetailsResponse | null;
  loading?: boolean;
  onResetPassword?: (email: string, tenantId: string) => Promise<void>;
  highlightPassword?: boolean;
}

interface Values {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  submit: null;
}

const getInitialValues = (): Values => ({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
  submit: null,
});

const validationSchema = Yup.object({
  currentPassword: Yup.string().required('Current password is required'),
  newPassword: Yup.string()
    .min(12, 'Must be at least 12 characters')
    .max(255)
    .required('New password is required')
    .test('passwordRequirements', 'Password does not meet the requirements', function (value) {
      const passwordRequirements = [
        { text: '12 characters long', valid: value && value.length >= 12 },
        { text: '1 special character', valid: /[!@#$%^&*]/.test(value || '') },
        { text: '1 number', valid: /\d/.test(value || '') },
        { text: '1 uppercase letter', valid: /[A-Z]/.test(value || '') },
      ];
      return passwordRequirements.every(req => req.valid);
    }),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('newPassword')], 'Passwords do not match')
    .required('Please confirm your new password'),
});

export const UserSecuritySettings = ({ user, loading = false, onResetPassword, highlightPassword = false }: UserSecuritySettingsProps) => {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [isDisabledDialogOpen, setDisabledDialogOpen] = React.useState(false);
  const [isPasswordEdit, setPasswordEdit] = React.useState<Boolean>(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordTooltipOpen, setPasswordTooltipOpen] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const TabletSize = useMediaQuery((theme: Theme) => theme.breakpoints.down(900));

  const { showSnackbar } = useUI();
  const router = useRouter();

  const authStore = useAuthStore.getState();

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: getInitialValues(),
    validationSchema,
    onSubmit: async (values, helpers): Promise<void> => {
      try {
        const allValid = passwordRequirements.every(req => req.valid);
        if (!allValid) {
          helpers.setErrors({ newPassword: 'Password does not meet the requirements' });
          return;
        }
        await handleSavePassword();
      } catch (err) {
        console.error(err);
      }
    },
  });

  const passwordRequirements = [
    { text: '12 characters long', valid: formik.values.newPassword.length >= 12 },
    { text: '1 special character', valid: /[!@#$%^&*]/.test(formik.values.newPassword) },
    { text: '1 number', valid: /\d/.test(formik.values.newPassword) },
    { text: '1 uppercase letter', valid: /[A-Z]/.test(formik.values.newPassword) },
  ];

  const handleEdit = useCallback((): void => {
    setIsEditing(prevState => !prevState);
  }, []);

  const handleDisabledDialogOpen = () => {
    setDisabledDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setDisabledDialogOpen(false);
  };

  const handlePasswordEdit = () => {
    setPasswordEdit(!isPasswordEdit);
  };

  const handleCancelPasswordEdit = () => {
    setPasswordEdit(false);
    // Clear form data when canceling
    formik.resetForm();
    setPasswordTooltipOpen(false);

    // Remove highlight and tab parameters from URL when canceling
    if (highlightPassword) {
      const url = new URL(window.location.href);
      url.searchParams.delete('highlight');
      url.searchParams.delete('tab');
      window.history.replaceState({}, '', url.toString());
    }
  };

  const handleTogglePasswordVisibility = () => {
    setShowPassword(prev => !prev);
  };

  const handleResetPassword = async () => {
    if (!user?.email || !onResetPassword) {
      showSnackbar('error', 'User email not available');
      return;
    }

    try {
      setIsResettingPassword(true);
      const { user: authUser } = authStore;
      if (!authUser?.tenantId) {
        showSnackbar('error', 'Tenant ID not available');
        return;
      }
      await onResetPassword(user.email, authUser.tenantId);
      showSnackbar('success', 'Password reset email sent successfully');
    } catch (error) {
      console.error('Error resetting password:', error);
      showSnackbar('error', 'Failed to send password reset email');
    } finally {
      setIsResettingPassword(false);
    }
  };

  const handleSavePassword = async () => {
    if (!user?.id) {
      showSnackbar('error', 'User ID not available');
      return;
    }

    try {
      setIsSavingPassword(true);
      const { token, user: authUser } = authStore;

      if (!token || !authUser?.tenantId) {
        showSnackbar('error', 'Authentication token or tenant ID not available');
        return;
      }

      const request: VerifyPasswordRequest = {
        userId: user.id,
        newPassword: formik.values.newPassword,
        confirmPassword: formik.values.confirmPassword,
        accessToken: token,
        tenantId: authUser.tenantId,
      };

      const result = await authApi.verifyPassword(request);

      // Clear form and close edit mode
      formik.resetForm();
      setPasswordEdit(false);
      setPasswordTooltipOpen(false);

      // Remove highlight and tab parameters from URL after successful password change
      if (highlightPassword) {
        const url = new URL(window.location.href);
        url.searchParams.delete('highlight');
        url.searchParams.delete('tab');
        window.history.replaceState({}, '', url.toString());
      }

      showSnackbar('success', result?.message);
    } catch (error: any) {
      console.error('Error updating password:', error);
      showSnackbar('error', error?.error?.error);
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <>
      <Stack spacing={2}>
        <Grid container spacing={2}>
          <Grid xl={11} lg={12} sx={{ margin: '0 auto' }}>
            <Card
              sx={
                highlightPassword
                  ? {
                      border: '2px solid',
                      borderColor: 'warning.main',
                      boxShadow: '0 0 0 1px rgba(255, 152, 0, 0.2)',
                      animation: 'pulse 2s infinite',
                      '@keyframes pulse': {
                        '0%': {
                          boxShadow: '0 0 0 0 rgba(255, 152, 0, 0.4)',
                        },
                        '70%': {
                          boxShadow: '0 0 0 10px rgba(255, 152, 0, 0)',
                        },
                        '100%': {
                          boxShadow: '0 0 0 0 rgba(255, 152, 0, 0)',
                        },
                      },
                    }
                  : {}
              }
            >
              <CardContent>
                <Grid container spacing={2}>
                  <Grid xs={12} md={4}>
                    <Typography variant='h6'>Change password</Typography>
                    <Typography variant='body2'>Enter your new password to update your account security.</Typography>
                  </Grid>
                  <Grid xs={12} sm={12} md={8}>
                    {!isPasswordEdit && (
                      <Stack alignItems='center' direction='row' justifyContent='flex-end' spacing={2}>
                        {/* <TextField
                          disabled={true}
                          label='Password'
                          type='password'
                          defaultValue='Thebestpasswordever123#'
                          sx={{
                            flexGrow: 1,
                            ...(!isEditing && {
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderStyle: 'dotted',
                              },
                            }),
                          }}
                        /> */}
                        {/* <Button variant='outlined' onClick={handlePasswordEdit}>
                          Change
                        </Button> */}
                        <Button variant='outlined' color='secondary' onClick={handleResetPassword} disabled={isResettingPassword || loading}>
                          {isResettingPassword ? 'Sending...' : 'Send Reset Password Email'}
                        </Button>
                      </Stack>
                    )}
                    {isPasswordEdit && (
                      <form noValidate onSubmit={formik.handleSubmit}>
                        <Stack alignItems='center' display='flex' justifyContent='flex-end' spacing={2}>
                          <TextField
                            label='Current Password *'
                            placeholder='Password'
                            type={showPassword ? 'text' : 'password'}
                            fullWidth
                            name='currentPassword'
                            value={formik.values.currentPassword}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            error={!!(formik.touched.currentPassword && formik.errors.currentPassword)}
                            helperText={formik.touched.currentPassword && formik.errors.currentPassword}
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
                          <Tooltip
                            arrow
                            placement={TabletSize ? 'top-start' : 'left-start'}
                            title={<PasswordTooltipContent requirement={passwordRequirements} />}
                            open={passwordTooltipOpen}
                          >
                            <TextField
                              fullWidth={true}
                              label='New Password'
                              name='newPassword'
                              type={showPassword ? 'text' : 'password'}
                              value={formik.values.newPassword}
                              onChange={formik.handleChange}
                              onBlur={e => {
                                formik.handleBlur(e);
                                setPasswordTooltipOpen(false);
                              }}
                              onFocus={() => setPasswordTooltipOpen(true)}
                              error={!!(formik.touched.newPassword && formik.errors.newPassword)}
                              helperText={formik.touched.newPassword && formik.errors.newPassword}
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
                          </Tooltip>
                          <TextField
                            fullWidth={true}
                            label='Confirm New Password'
                            name='confirmPassword'
                            type={showPassword ? 'text' : 'password'}
                            value={formik.values.confirmPassword}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            error={!!(formik.touched.confirmPassword && formik.errors.confirmPassword)}
                            helperText={formik.touched.confirmPassword && formik.errors.confirmPassword}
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
                          <Grid xl={12} lg={12} xs={12} sx={{ margin: '0 auto', padding: 0 }}>
                            <Stack direction='row' justifyContent='flex-end' spacing={2}>
                              <Button variant='outlined' onClick={handleCancelPasswordEdit} disabled={isSavingPassword}>
                                Cancel
                              </Button>
                              <Button type='submit' variant='contained' disabled={isSavingPassword}>
                                {isSavingPassword ? 'Saving...' : 'Save'}
                              </Button>
                            </Stack>
                          </Grid>
                        </Stack>
                      </form>
                    )}
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
          <Grid xl={11} lg={12} sx={{ margin: '0 auto' }}>
            <Card>
              <CardContent>
                <Grid container spacing={2}>
                  <Grid xs={12} md={4}>
                    <Typography variant='h6'>Multi Factor Authentication</Typography>
                    <Typography variant='body2'>Enable additional layers of security for your account</Typography>
                  </Grid>
                  <Grid
                    xs={12}
                    // sm={6}
                    md={4}
                  >
                    <Card sx={{ height: '100%' }} variant='outlined'>
                      <CardContent>
                        <Box
                          sx={{
                            display: 'block',
                            position: 'relative',
                          }}
                        >
                          <Box
                            sx={{
                              '&::before': {
                                backgroundColor: 'error.main',
                                borderRadius: '50%',
                                content: '""',
                                display: 'block',
                                height: 8,
                                left: 4,
                                position: 'absolute',
                                top: 7,
                                width: 8,
                                zIndex: 1,
                              },
                            }}
                          >
                            <Typography color='error' sx={{ pl: 3 }} variant='body2'>
                              Off
                            </Typography>
                          </Box>
                        </Box>
                        <Typography sx={{ mt: 1 }} variant='subtitle2'>
                          Authenticator App
                        </Typography>
                        <Typography color='text.secondary' sx={{ mt: 1 }} variant='body2'>
                          Use an authenticator app to generate one-time security codes
                        </Typography>
                        <Box sx={{ mt: 4 }}>
                          <Button endIcon={<SvgIcon component={ArrowRightIcon} />} variant='outlined'>
                            Enable
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid
                    sm={6}
                    // xs={12}
                    md={4}
                  >
                    <Card sx={{ height: '100%' }} variant='outlined'>
                      <CardContent>
                        <Box sx={{ position: 'relative' }}>
                          <Box
                            sx={{
                              '&::before': {
                                backgroundColor: 'error.main',
                                borderRadius: '50%',
                                content: '""',
                                display: 'block',
                                height: 8,
                                left: 4,
                                position: 'absolute',
                                top: 7,
                                width: 8,
                                zIndex: 1,
                              },
                            }}
                          >
                            <Typography color='error' sx={{ pl: 3 }} variant='body2'>
                              Off
                            </Typography>
                          </Box>
                        </Box>
                        <Typography sx={{ mt: 1 }} variant='subtitle2'>
                          Text Message
                        </Typography>
                        <Typography color='text.secondary' sx={{ mt: 1 }} variant='body2'>
                          Use your mobile phone to receive security codes via SMS.
                        </Typography>
                        <Box sx={{ mt: 4 }}>
                          <Button endIcon={<SvgIcon component={ArrowRightIcon} />} variant='outlined'>
                            Enable
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
          <Grid xl={11} lg={12} sx={{ margin: '0 auto' }}>
            <Card>
              <CardContent>
                <Grid container spacing={2}>
                  <Grid xs={12} md={4}>
                    <Typography variant='h6'>Disable Account</Typography>
                    <Typography variant='body2'>Disable your account and all associated data</Typography>
                  </Grid>
                  <Grid xs={12} md={8}>
                    <Stack alignItems='flex-start' spacing={2}>
                      <Typography variant='subtitle1'>Disabling your account will permanently delete all your data. This action cannot be undone</Typography>
                      <Button
                        color='error'
                        variant='outlined'
                        onClick={() => {
                          handleDisabledDialogOpen();
                        }}
                      >
                        Disable
                      </Button>
                    </Stack>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Stack>
      <CustomDialog
        isOpen={isDisabledDialogOpen}
        onClose={handleDialogClose}
        icon={faDoNotEnter}
        iconBackgroundColor='#F04438'
        title='Are you sure ?'
        content='Are you sure you want to disable your account and all of your source data? This is
        irreversible.'
        button1Text='Cancel'
        button2Text='Ok'
        Button1={handleDialogClose}
        Button2={() => {
          showSnackbar('success', 'You disabled the Account!');
          // router.push(paths.dashboard.users.index);
          handleDialogClose();
        }}
      />
    </>
  );
};
