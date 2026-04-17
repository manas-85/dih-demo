'use client';

import * as Yup from 'yup';
import { useFormik } from 'formik';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import FormHelperText from '@mui/material/FormHelperText';

import { RouterLink } from 'src/components/router-link';
import { Seo } from 'src/components/seo';
import type { AuthContextType } from 'src/providers/auth/jwt';
import { useAuth } from 'src/lib/hooks/use-auth';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { usePageView } from 'src/lib/hooks/use-page-view';
import { useRouter } from 'src/lib/hooks/use-router';
import { useSearchParams } from 'src/lib/hooks/use-search-params';
import { useAuthStore } from 'src/lib/stores/auth-store';
import { paths } from 'src/paths';
import { useAuthActions } from 'src/lib/stores/auth-store';
import SelectInput, { SelectChangeEvent } from '@mui/material/Select/SelectInput';
import LoadingButton from '@mui/lab/LoadingButton';
import toast from 'react-hot-toast';
import {
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Autocomplete,
  Checkbox,
  FormControlLabel,
  Divider,
  SvgIcon,
  Chip,
  InputAdornment,
  IconButton,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import type { Theme } from '@mui/material/styles/createTheme';
import React, { useState, useRef } from 'react';
import { useUI } from 'src/lib/hooks/use-ui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/pro-light-svg-icons';
import { faHandWave, faXmark } from '@fortawesome/pro-solid-svg-icons';
import { users } from 'src/app/api/auth/data';
import { authApi } from 'src/app/api/auth';
import { userApi } from 'src/app/api/Users';
import type { User } from 'src/types/user';
import Fade from '@mui/material/Fade';
import { ClientInfoList, LoginResponseDTO, LoginResponsePassBy } from '@/types/auth';
import { storageApi } from '@/app/api/storage';
import CountdownTimer from 'src/components/countdown-timer';
import { RecaptchaEnterprise, type RecaptchaEnterpriseRef } from 'src/components/recaptcha-enterprise';

const initialValues = {
  rememberMe: true,
  email: '',
  password: '',
  tenantId: '',
  recaptchaToken: '',
  submit: null,
};

const validationSchema = Yup.object({
  email: Yup.string().email('Please enter a valid email address.').max(255).required('Email is required'),
  password: Yup.string().max(255).required('Password is required'),
  recaptchaToken: Yup.string().nullable(),
});

const Page = () => {
  const isMounted = useMounted();
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get('returnTo');
  const { signIn } = useAuth<AuthContextType>();
  const { setAuth, setPasswordExpiry, setWorkspaces } = useAuthActions();
  const { setUser } = useAuthActions();
  const [showWelcomeScreen, setShowWelcomeScreen] = useState(false);
  const [allClientList, setAllClientList] = useState([] as ClientInfoList[]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const { toggleMenu, showSnackbar } = useUI();
  const theme = useTheme();
  const macDown = useMediaQuery((theme: Theme) => theme.breakpoints.down(1420));
  const [showPassword, setShowPassword] = useState(false);
  const [buttonLoading, setButtonLoading] = React.useState(false);
  const [accountLocked, setAccountLocked] = useState(false);
  const [lockoutData, setLockoutData] = useState<{
    lockoutEndTime: string;
    message: string;
    remainingMinutes: number;
    remainingSeconds: number;
  } | null>(null);

  const recaptchaSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || '';
  const recaptchaEnabledFlag = process.env.NEXT_PUBLIC_RECAPTCHA_ENABLED == 'true';
  const recaptchaEnvEnabled = Boolean(recaptchaSiteKey) && recaptchaEnabledFlag;
  const recaptchaEnabled = recaptchaEnvEnabled;
  const recaptchaRef = useRef<RecaptchaEnterpriseRef>(null);

  const env = process.env.NODE_ENV || 'development';

  const targetEnv = process.env.TARGET_ENV || env;
  console.log('process.env', process.env);
  console.log('env', env);
  console.log('targetEnv', targetEnv);
  console.log('recaptchaSiteKey', recaptchaSiteKey);
  console.log('recaptchaEnabledFlag', recaptchaEnabledFlag);
  console.log('recaptchaEnvEnabled', recaptchaEnvEnabled);
  console.log('recaptchaEnabled', recaptchaEnabled);
  console.log('process.env.NEXT_PUBLIC_RECAPTCHA_ENABLED', process.env.NEXT_PUBLIC_RECAPTCHA_ENABLED);
  console.log('process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY', process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY);

  const formik = useFormik({
    initialValues,
    onSubmit: async (values, helpers) => {
      console.log('Form submitted with values:', values);
      console.log('showWelcomeScreen:', showWelcomeScreen);
      setButtonLoading(true);

      // Only check reCAPTCHA when submitting password form and when toggle is on
      if (showWelcomeScreen && recaptchaEnabled) {
        if (!values.recaptchaToken) {
          helpers.setFieldError('recaptchaToken', 'Please verify you are human');
          helpers.setSubmitting(false);
          setButtonLoading(false);
          return;
        }
      }

      const response = await authApi.getClientList({ email: formik.values.email });
      console.log('Client list response:', response);

      if (response && response.clientInfoList.length == 0) {
        showSnackbar("error", "Invalid email address")
        helpers.setFieldError('email', 'Invalid email address');
        setButtonLoading(false);
      } else {
        if (!showWelcomeScreen) {
          console.log('Showing welcome screen');
          setShowWelcomeScreen(true);
          setButtonLoading(false);
          if (response.clientInfoList.length > 0) {
            let singularTenantId = response.clientInfoList[0]?.tenantId || 0;
            formik.values.tenantId = singularTenantId as string;
          }
          setAllClientList(response.clientInfoList);
        } else {
          console.log('Proceeding with password authentication');
          try {
            let signInResponse: LoginResponsePassBy = await authApi.login(formik.values);
            let uiMode = signInResponse?.LoginResponseDTO.uiMode;

            let profilePicture = signInResponse?.LoginResponseDTO.user?.profilePicture;
            let passingJWT = signInResponse?.LoginResponseDTO.accessToken;
            let passingJWTExpiry = new Date(signInResponse?.LoginResponseDTO.expiresAt);
            let passingAccessToken = signInResponse?.LoginResponseDTO.accessToken;
            const userDetailSet = signInResponse?.LoginResponseDTO.user;
            const refreshToken = signInResponse?.LoginResponseDTO.refreshToken;
            const passwordExpiringSoon = signInResponse?.LoginResponseDTO.passwordExpiringSoon || false;
            const daysUntilPasswordExpiry = signInResponse?.LoginResponseDTO.daysUntilPasswordExpiry || 0;

            // Store JWT token and user data in auth store
            if (passingJWT && userDetailSet && passingJWTExpiry) {
              const userData = {
                id: userDetailSet.id,
                email: userDetailSet.email,
                name: userDetailSet.name,
                role: userDetailSet.role,
                tenantId: userDetailSet.tenantId,
                tenantName: userDetailSet.tenantName,
                profilePicture: userDetailSet?.profilePicture,
                isSystemAdmin: userDetailSet?.isSystemAdmin || false,
                uiMode: uiMode || 'All',
              };

              await setAuth({
                token: passingJWT,
                refreshToken: refreshToken || '',
                expiresAt: new Date(passingJWTExpiry),
                user: userData,
              });

              // Set user data separately as well
              setUser(userData);

              // Set password expiry data
              setPasswordExpiry(passwordExpiringSoon, daysUntilPasswordExpiry);

              // Fetch user access (workspaces) - token is now stored after awaiting setAuth
              userApi.getUserAccess()
                .then(accessResponse => {
                  if (accessResponse?.workspaces) {
                    setWorkspaces(accessResponse.workspaces);
                  }
                })
                .catch(error => {
                  console.warn('Failed to fetch user access:', error);
                });

              // Download profile picture asynchronously without blocking UI
              if (profilePicture) {
                // Fire and forget - don't await this
                setTimeout(() => {
                  storageApi
                    .downloadFile(profilePicture, passingJWT) // Pass token directly
                    .then(response => {
                      // Update user data in auth store when download completes
                      const authStore = useAuthStore.getState();
                      const currentUser = authStore.user;
                      if (currentUser) {
                        authStore.setUser({
                          ...currentUser,
                          profilePicture: response,
                        });
                      }
                      console.log('Profile picture downloaded successfully in background');
                    })
                    .catch(error => {
                      console.warn('Failed to download profile picture in background:', error);
                      // Optionally update user with null profile picture
                      const authStore = useAuthStore.getState();
                      const currentUser = authStore.user;
                      if (currentUser) {
                        authStore.setUser({
                          ...currentUser,
                          profilePicture: null,
                        });
                      }
                    });
                }, 1000);
              }

              // Store in cookies for middleware access (simplified storage)
              if (typeof window !== 'undefined') {
                // Set cookie for middleware (server-side auth)
                // document.cookie = `auth-token=${passingJWT}; path=/; max-age=${Math.floor((new Date(passingJWTExpiry).getTime() - Date.now()) / 1000)}; secure; samesite=strict`;
                // Note: Removed sessionStorage - it's redundant with localStorage in auth store
                // The auth store already handles localStorage persistence
              }
            }

            if (isMounted()) {
              // Determine redirect path based on uiMode
              let redirectPath = paths.dashboard.index; // Default to dashboard

              // If uiMode is 'AI', redirect to augment-ai page
              if (uiMode && uiMode.toLowerCase() === 'ai') {
                redirectPath = paths.dashboard.augmentAi.index;
              }

              router.push(returnTo || redirectPath);
            }
          } catch (err: any) {
            console.error(err);
            if (isMounted()) {
              // Reset reCAPTCHA on login failure
              if (recaptchaEnabled && recaptchaRef.current) {
                recaptchaRef.current.reset();
                formik.setFieldValue('recaptchaToken', '');
              }

              // Check if it's a 423 error (account locked)
              if (err?.status === 423 && err?.error) {
                const lockoutInfo = err.error;
                setAccountLocked(true);
                setLockoutData({
                  lockoutEndTime: lockoutInfo.lockoutEndTime,
                  message: lockoutInfo.message,
                  remainingMinutes: lockoutInfo.remainingMinutes,
                  remainingSeconds: lockoutInfo.remainingSeconds,
                });

                // Show snackbar with lockout message
                showSnackbar('error', lockoutInfo.message || 'Account is locked. Please try again later.');

                // Clear password field
                helpers.setFieldValue('password', '');
              } else {
                helpers.setStatus({ success: false });
                showSnackbar('error', 'Wrong password');
                helpers.setErrors({ password: 'Wrong password' });
                helpers.setSubmitting(false);
              }
            }
          }
          setButtonLoading(false);
        }
      }
      setButtonLoading(false);
    },
  });

  usePageView();

  const setLocalStorage = () => {
    localStorage.setItem('changeMenu', JSON.stringify(true));
    localStorage.setItem('Summary', 'true');
    localStorage.setItem('Switch', 'true');
  };

  const handleEmailSubmit = async () => {
    setButtonLoading(true);
    try {
      if (recaptchaEnabled && !formik.values.recaptchaToken) {
        formik.setFieldError('recaptchaToken', 'Please verify you are human');
        setButtonLoading(false);
        return;
      }

      const response = await authApi.getClientList({ email: formik.values.email });
      console.log('Client list response:', response);

      if (!response || response.clientInfoList.length === 0) {
        formik.setFieldError('email', 'Invalid email address');
        return;
      }

      console.log('Showing welcome screen');
      setAllClientList(response.clientInfoList);
      if (response.clientInfoList.length > 0) {
        const singularTenantId = response.clientInfoList[0]?.tenantId || '';
        formik.setFieldValue('tenantId', singularTenantId);
      }
      setShowWelcomeScreen(true);
    } finally {
      setButtonLoading(false);
    }
  };

  const handleTimerComplete = () => {
    setAccountLocked(false);
    setLockoutData(null);
    showSnackbar('success', 'Account lockout has expired. You can now try logging in again.');
  };

  const handleRecaptchaChange = (token: string | null) => {
    formik.setFieldValue('recaptchaToken', token || '');
    if (token) {
      formik.setFieldError('recaptchaToken', undefined);
    }
  };

  const handleRecaptchaExpired = () => {
    formik.setFieldValue('recaptchaToken', '');
    if (recaptchaEnabled) {
      formik.setFieldError('recaptchaToken', 'Please verify you are human');
    }
  };

  // reCAPTCHA element - only shown in password form (showWelcomeScreen) and when enabled
  const recaptchaElement =
    showWelcomeScreen && recaptchaEnabled ? (
      <Stack gap={0.75} alignItems='center' width='100%' role='group' aria-label='reCAPTCHA verification'>
        <RecaptchaEnterprise
          ref={recaptchaRef}
          siteKey={recaptchaSiteKey}
          onChange={handleRecaptchaChange}
          onExpired={handleRecaptchaExpired}
          onError={() => {
            formik.setFieldError('recaptchaToken', 'reCAPTCHA error. Please refresh the page and try again.');
          }}
          aria-label='Verify you are human'
          aria-required={true}
        />
        {formik.errors.recaptchaToken && (
          <FormHelperText id='recaptcha-error' error role='alert' sx={{ textAlign: 'center' }}>
            {formik.errors.recaptchaToken}
          </FormHelperText>
        )}
      </Stack>
    ) : null;

  return (
    <>
      <Seo title='Login' />
      <div role='main' aria-label='Login page'>
        {/* ARIA live region for form errors and status messages */}
        <div
          role='status'
          aria-live='polite'
          aria-atomic='true'
          style={{ position: 'absolute', left: '-10000px', width: '1px', height: '1px', overflow: 'hidden' }}
        >
          {formik.errors.email && <span>{formik.errors.email}</span>}
          {formik.errors.password && <span>{formik.errors.password}</span>}
          {formik.errors.recaptchaToken && <span>{formik.errors.recaptchaToken}</span>}
          {accountLocked && lockoutData && <span>{lockoutData.message}</span>}
        </div>

        {/* ARIA live region for account lockout alerts */}
        {accountLocked && lockoutData && (
          <div
            role='alert'
            aria-live='assertive'
            aria-atomic='true'
            style={{ position: 'absolute', left: '-10000px', width: '1px', height: '1px', overflow: 'hidden' }}
          >
            Account locked: {lockoutData.message}
          </div>
        )}

        {showWelcomeScreen ? (
          <Stack
            spacing={4}
            alignItems='flex-start'
            justifyContent='center'
            mx='auto'
            role='region'
            aria-label='Password entry section'
          >
            <Stack gap={0.5} width='100%'>
              <Typography variant='h5' sx={{ fontWeight: 600, color: 'text.primary' }} component='h1'>
                Welcome back
              </Typography>
              <Typography variant='body1' sx={{ color: 'text.secondary' }}>
                Enter your password to continue
              </Typography>
            </Stack>

            {/* Tenant selector OUTSIDE form to prevent Chrome autofill association */}
            {allClientList && allClientList.length > 1 && (
              <FormControl fullWidth>
                <InputLabel id='tenant-selection-label'>Tenant</InputLabel>
                <Select
                  labelId='tenant-selection-label'
                  id='tenant-id'
                  name='tenantId'
                  value={formik.values.tenantId}
                  onChange={(e) => formik.setFieldValue('tenantId', e.target.value)}
                  label='Tenant'
                  inputProps={{
                    autoComplete: 'off',
                    'data-lpignore': 'true',
                    'data-form-type': 'other',
                    'data-1p-ignore': 'true',
                  }}
                  fullWidth
                  disabled={accountLocked}
                  aria-required={true}
                  aria-invalid={!formik.values.tenantId}
                  aria-describedby={!formik.values.tenantId ? 'tenant-id-error' : undefined}
                  sx={{
                    '& .MuiSelect-select': {
                      textAlign: 'left',
                    },
                  }}
                >
                  {allClientList.map(client => (
                    <MenuItem key={client.tenantId} value={client.tenantId}>
                      {client.tenantName}
                    </MenuItem>
                  ))}
                </Select>
                {!formik.values.tenantId && (
                  <FormHelperText id='tenant-id-error' error sx={{ display: 'none' }}>
                    Tenant selection is required
                  </FormHelperText>
                )}
              </FormControl>
            )}

            <form noValidate onSubmit={formik.handleSubmit} style={{ width: '100%' }} aria-label='Password entry form'>
              <Stack spacing={2} sx={{ width: '100%' }} role='group' aria-label='Password form fields'>
                <TextField
                  variant='outlined'
                  autoFocus
                  error={!!(formik.touched.password && formik.errors.password)}
                  fullWidth
                  label='Password'
                  name='password'
                  id='password-field'
                  onBlur={formik.handleBlur}
                  onChange={formik.handleChange}
                  type={showPassword ? 'text' : 'password'}
                  value={formik.values.password}
                  placeholder='Enter your password'
                  disabled={accountLocked}
                  autoComplete='current-password'
                  aria-required={true}
                  aria-invalid={!!(formik.touched.password && formik.errors.password)}
                  aria-describedby={formik.errors.password ? 'password-error' : showPassword ? 'password-visibility-indicator' : undefined}
                  aria-disabled={accountLocked}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position='end'>
                        <IconButton
                          onClick={() => {
                            setShowPassword(!showPassword);
                          }}
                          disabled={accountLocked}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          aria-pressed={showPassword}
                          aria-controls='password-field'
                          tabIndex={0}
                        >
                          <SvgIcon aria-hidden='true'>
                            <FontAwesomeIcon icon={showPassword ? faEye : faEyeSlash} />
                          </SvgIcon>
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
                {formik.errors.password && (
                  <FormHelperText id='password-error' error role='alert' sx={{ pl: 2 }}>
                    {formik.errors.password}
                  </FormHelperText>
                )}
                {!formik.errors.password && (
                  <span id='password-visibility-indicator' style={{ display: 'none' }}>
                    {showPassword ? 'Password is visible' : 'Password is hidden'}
                  </span>
                )}

                {recaptchaElement}

                <Link
                  component={RouterLink}
                  href={`${paths.auth.forgotPassword}${formik.values.tenantId ? `?tenantId=${formik.values.tenantId}` : ''}`}
                  underline='hover'
                  variant='subtitle2'
                  sx={{ textAlign: 'left', fontSize: '14px', mt: '4px', pl: '8px' }}
                  aria-label='Forgot password? Reset your password'
                >
                  Forgot password?
                </Link>

                {/* Account Lockout Timer */}
                {accountLocked && lockoutData && (
                  <Box
                    role='alert'
                    aria-live='assertive'
                    aria-atomic='true'
                    id='account-lockout-alert'
                    sx={{
                      mt: 2,
                      p: 1,
                      border: '1px solid',
                      borderColor: 'error.main',
                      borderRadius: 1,
                      backgroundColor: 'error.light',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 0.5,
                    }}
                  >
                    <Typography
                      variant='body2'
                      component='strong'
                      sx={{
                        color: 'error.main',
                        fontWeight: 600,
                        textAlign: 'center',
                        lineHeight: '1',
                      }}
                    >
                      Account Locked
                    </Typography>
                    <Typography
                      variant='caption'
                      sx={{
                        color: 'text.secondary',
                        textAlign: 'center',
                        lineHeight: '1.5',
                      }}
                    >
                      {lockoutData.message}
                    </Typography>
                    <CountdownTimer
                      lockoutEndTime={lockoutData.lockoutEndTime}
                      onTimerComplete={handleTimerComplete}
                      size='small'
                      aria-label={`Account will be unlocked in ${lockoutData.remainingMinutes} minutes and ${lockoutData.remainingSeconds} seconds`}
                    />
                  </Box>
                )}

                <LoadingButton
                  fullWidth
                  id='password-client-submission-btn'
                  size='large'
                  type='submit'
                  variant='contained'
                  disabled={
                    !formik.values.email ||
                    !formik.values.tenantId ||
                    !formik.values.password ||
                    accountLocked ||
                    (recaptchaEnabled && !formik.values.recaptchaToken)
                  }
                  onClick={() => {
                    (setLocalStorage(), toggleMenu());
                  }}
                  loading={buttonLoading}
                  loadingPosition='end'
                  sx={{ mt: 2 }}
                  aria-busy={buttonLoading}
                  aria-disabled={
                    !formik.values.email ||
                    !formik.values.tenantId ||
                    !formik.values.password ||
                    accountLocked ||
                    (recaptchaEnabled && !formik.values.recaptchaToken)
                  }
                  aria-describedby={accountLocked ? 'account-lockout-alert' : undefined}
                >
                  {accountLocked ? 'Account Locked' : 'Sign in'}
                </LoadingButton>
                <Button
                  onClick={() => {
                    setShowWelcomeScreen(false);
                    setCurrentUser(null);
                    setAccountLocked(false);
                    setLockoutData(null);
                  }}
                  fullWidth
                  size='large'
                  type='button'
                  variant='text'
                  aria-label='Go back to email entry form'
                >
                  Back to Email
                </Button>
              </Stack>
            </form>
          </Stack>
        ) : (
          // Original Login Form
          <form noValidate onSubmit={formik.handleSubmit} style={{ width: '100%' }} aria-label='Email entry form'>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={4}
              gap={2}
              alignItems='center'
              justifyContent='center'
              mx='auto'
              role='region'
              aria-label='Email entry section'
            >
              {/* Left Side - Email Authentication */}
              <Box
                sx={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  minWidth: { xs: '100%', md: '300px' },
                }}
                role='group'
                aria-label='Email authentication options'
              >
                <Stack gap={0.5}>
                  <Typography variant='h5' sx={{ fontWeight: 600, color: 'text.primary' }} component='h1'>
                    Sign in
                  </Typography>
                  <Typography variant='body1' sx={{ color: 'text.secondary' }}>
                    Enter your email to continue
                  </Typography>
                </Stack>
                <Stack gap={2}>
                  <Stack>
                    <TextField
                      variant='outlined'
                      autoFocus
                      disabled={showWelcomeScreen}
                      error={!!(formik.touched.email && formik.errors.email)}
                      fullWidth
                      label='Email Address'
                      name='email'
                      id='email-field'
                      onBlur={formik.handleBlur}
                      onChange={formik.handleChange}
                      type='email'
                      autoComplete='username'
                      value={formik.values.email}
                      aria-required={true}
                      aria-invalid={!!(formik.touched.email && formik.errors.email)}
                      aria-describedby={formik.errors.email ? 'email-error' : undefined}
                      aria-disabled={showWelcomeScreen}
                      InputProps={{
                        endAdornment: showWelcomeScreen && (
                          <InputAdornment position='end'>
                            <IconButton
                              onClick={() => {
                                setShowWelcomeScreen(false);
                                setCurrentUser(null);
                                setAccountLocked(false);
                                setLockoutData(null);
                              }}
                              aria-label='Close and return to email entry'
                              tabIndex={0}
                            >
                              <SvgIcon sx={{ fontSize: '16px' }} aria-hidden='true'>
                                <FontAwesomeIcon icon={faXmark} />
                              </SvgIcon>
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                    <FormHelperText id='email-error' error role='alert' sx={{ pl: 2 }}>
                      {formik.errors.email}
                    </FormHelperText>
                  </Stack>
                  <Stack>
                    <FormControlLabel
                      sx={{ color: 'text.secondary' }}
                      control={
                        <Checkbox
                          checked={formik.values.rememberMe}
                          onChange={formik.handleChange}
                          name='rememberMe'
                          id='remember-me-checkbox'
                          aria-label='Remember me on this device'
                          aria-describedby='remember-me-description'
                          color='default'
                        />
                      }
                      label='Remember me'
                    />
                    <span id='remember-me-description' style={{ display: 'none' }}>
                      Keep me signed in on this device
                    </span>
                  </Stack>
                  <Stack>
                    {!showWelcomeScreen && (
                      <Fade in={!showWelcomeScreen}>
                        <LoadingButton
                          id='email-button-continue'
                          fullWidth
                          size='large'
                          disabled={!formik.values.email || !formik.isValid || !!formik.errors.email}
                          type='submit'
                          variant='contained'
                          loading={buttonLoading}
                          loadingPosition='end'
                          aria-busy={buttonLoading}
                          aria-disabled={!formik.values.email || !formik.isValid || !!formik.errors.email}
                          aria-describedby={formik.errors.email ? 'email-error' : undefined}
                          onClick={async () => {
                            // await handleGetClientList();
                          }}
                        >
                          <span>Continue with Email</span>
                        </LoadingButton>
                      </Fade>
                    )}
                  </Stack>
                </Stack>
                <Stack sx={{ position: 'relative' }} role='separator' aria-label='Divider between email and social login options'>
                  <Divider sx={{ borderColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.divider : theme.palette.grey[300] }} aria-hidden='true' />
                  <Box
                    sx={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.default : theme.palette.common.white,
                      px: 1,
                      zIndex: 2,
                    }}
                    aria-hidden='true'
                  >
                    <Typography sx={{ color: 'text.secondary' }}>OR</Typography>
                  </Box>
                </Stack>
                <Stack gap={2} role='group' aria-label='Social login options'>
                  {/* Google Sign In */}
                  <Button
                    fullWidth
                    size='large'
                    variant='outlined'
                    startIcon={<Box component='img' src='/assets/accounts-logo/google.png' alt='' aria-hidden='true' sx={{ width: 20, height: 20 }} />}
                    aria-label='Continue with Google account'
                    sx={{
                      justifyContent: 'center',
                      textTransform: 'none',
                      color: 'text.secondary',
                      py: 1.5,
                      borderColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.divider : theme.palette.grey[300],
                      position: 'relative',
                      backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.paper : theme.palette.common.white,
                      '&:hover': {
                        color: theme.palette.primary.main,
                        borderColor: theme.palette.primary.main,
                        backgroundColor: (theme) => theme.palette.action.hover,
                      },
                    }}
                  >
                    Continue with Google
                  </Button>

                  {/* Microsoft Sign In */}
                  <Button
                    fullWidth
                    size='large'
                    variant='outlined'
                    startIcon={<Box component='img' src='/assets/accounts-logo/microsoft.png' alt='' aria-hidden='true' sx={{ width: 20, height: 20 }} />}
                    aria-label='Continue with Microsoft account'
                    sx={{
                      justifyContent: 'center',
                      textTransform: 'none',
                      color: 'text.secondary',
                      py: 1.5,
                      borderColor: (theme) => theme.palette.divider,
                      position: 'relative',
                      backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.paper : theme.palette.common.white,
                      '&:hover': {
                        color: theme.palette.primary.main,
                        borderColor: theme.palette.primary.main,
                        backgroundColor: (theme) => theme.palette.action.hover,
                      },
                    }}
                  >
                    Continue with Microsoft
                  </Button>

                  {/* Login with SSO */}
                  {!showWelcomeScreen && (
                    <Button
                      fullWidth
                      size='large'
                      variant='outlined'
                      startIcon={<Box component='img' src='/assets/accounts-logo/person.png' alt='' aria-hidden='true' sx={{ width: 20, height: 20 }} />}
                      aria-label='Login with Single Sign-On'
                      sx={{
                        justifyContent: 'center',
                        textTransform: 'none',
                        color: 'text.secondary',
                        py: 1.5,
                        borderColor: (theme) => theme.palette.divider,
                        position: 'relative',
                        backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.paper : theme.palette.common.white,
                        '&:hover': {
                          color: theme.palette.primary.main,
                          borderColor: theme.palette.primary.main,
                          backgroundColor: (theme) => theme.palette.action.hover,
                        },
                      }}
                    >
                      Login with SSO
                    </Button>
                  )}
                </Stack>
              </Box>
            </Stack>
          </form>
        )}
      </div>
    </>
  );
};

export default Page;
