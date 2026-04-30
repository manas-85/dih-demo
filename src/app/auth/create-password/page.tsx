'use client';

import { useCallback, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTheme } from '@mui/material/styles';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  FormHelperText,
  IconButton,
  InputAdornment,
  Link as MuiLink,
  Stack,
  SvgIcon,
  TextField,
  Typography,
} from '@mui/material';
import { Seo } from 'src/components/seo';
import { paths } from 'src/paths';
import { usePageView } from 'src/lib/hooks/use-page-view';
import { useAuth } from 'src/lib/hooks/use-auth';
import { authApi } from 'src/app/api/auth';
import { useAuthActions, useAuthStore } from 'src/lib/stores/auth-store';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash, faKey } from '@fortawesome/pro-light-svg-icons';
import LoadingButton from '@mui/lab/LoadingButton';
import { faCheckCircle, faTimesCircle } from '@fortawesome/pro-solid-svg-icons';
import { useUI } from '@/lib/hooks/use-ui';

interface Values {
  password: string;
  confirmPassword: string;
  submit: null;
}

const initialValues: Values = {
  password: '',
  confirmPassword: '',
  submit: null,
};

const validationSchema = Yup.object({
  password: Yup.string()
    .min(12, 'Password must be at least 12 characters')
    .matches(/[a-z]/, 'Password must contain at least one lowercase character')
    .matches(/[A-Z]/, 'Password must contain at least one uppercase character')
    .matches(
      /[0-9\W]/,
      'Password must contain at least one number or symbol'
    )
    .matches(
      /^\S+$/,
      'Password cannot contain spaces'
    )
    .required('Password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password')], 'Passwords must match')
    .required('Please confirm your password'),
});

const Page = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const theme = useTheme();
  const { signUp } = useAuth();
  const { setAuth } = useAuthActions();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [buttonLoading, setButtonLoading] = useState(false);
  const { showSnackbar } = useUI();
  // Get action parameter from URL
  const action = searchParams.get('action');
  
  // Get verification data from auth store
  const verificationData = useAuthStore(state => state.verificationData);
  const userId = verificationData?.userId || '';
  const email = verificationData?.email || '';
  const tenantId = verificationData?.tenantId || '';
  const accessToken = verificationData?.accessToken || '';

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values, helpers): Promise<void> => {
      setButtonLoading(true);
      try {
        // Validate required data is present
        if (!userId) {
          throw new Error('User ID is required');
        }
        if (!accessToken) {
          throw new Error('Access token is required');
        }

        // Call the verifyPassword API
        const response = await authApi.verifyPassword({
            userId: userId,
            newPassword: values.password,
            confirmPassword: values.confirmPassword,
            accessToken: accessToken,
            tenantId: tenantId,
          });

          console.log('Password updated successfully:', response);

        // If we have email and tenantId, proceed with automatic login
        if (email && tenantId) {
          try {
            // Call the login API with the new password
            const loginResponse = await authApi.login({
              rememberMe: true,
              email: email,
              password: values.password,
              tenantId: tenantId,
              submit: null,
            });

            console.log('Login successful:', loginResponse);

            // Extract user data from login response
            const loginData = (loginResponse as any).LoginResponseDTO;
            if (loginData && loginData.user) {
              // Set auth data in the store
              setAuth({
                token: loginData.accessToken || '',
                refreshToken: loginData.refreshToken || '',
                expiresAt: new Date(loginData.expiresAt || Date.now() + 24 * 60 * 60 * 1000), // Default 24 hours
                user: {
                  id: loginData.user.id || userId,
                  email: loginData.user.email || email,
                  name: loginData.user.name || 'User',
                  role: loginData.user.role || 'user',
                  tenantId: loginData.user.tenantId || tenantId,
                  tenantName: loginData.user.tenantName || '',
                  isSystemAdmin: loginData.user.isSystemAdmin || false,
                },
              });

              // Redirect
              if(action === 'reset'){
                await router.push(paths.auth.login);
              } else {
                await router.push(paths.dashboard.account);
              }
            } else {
              throw new Error('Invalid login response data');
            }
          } catch (loginError) {
            console.error('Auto-login failed:', loginError);
            showSnackbar("error", `${loginError}`)
            // If auto-login fails, redirect to login page
            await router.push(paths.auth.login);
          }
        } else {
          // If no email/tenantId, redirect to login page
          await router.push(paths.auth.login);
        }
        // Don't set loading to false here as we're navigating away
      } catch (err) {
        showSnackbar("error", "Password creation failed")
        console.error('Password creation error:', err);
        setButtonLoading(false);
        helpers.setStatus({ success: false });
        const errorMessage = err instanceof Error ? err.message : 'Password creation failed. Please try again.';
        helpers.setErrors({ submit: errorMessage });
        helpers.setSubmitting(false);
      }
    },
  });

  usePageView();

  const handleShowPassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  const handleShowConfirmPassword = useCallback(() => {
    setShowConfirmPassword((prev) => !prev);
  }, []);

  // Password validation checks
  const password = formik.values.password;
  const confirmPassword = formik.values.confirmPassword;
  const isPasswordEmpty = password.length === 0;
  const hasMinLength = password.length >= 12;
  const hasLowercase = /[a-z]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumberSymbol = /[0-9\W]/.test(password);
  const hasNoSpaces = /^\S+$/.test(password);
  const passwordsMatch = password === confirmPassword && confirmPassword.length > 0;

  const isPasswordValid = hasMinLength && hasLowercase && hasUppercase && hasNumberSymbol && hasNoSpaces;
  const isFormValid = isPasswordValid && passwordsMatch;

  // Determine text content based on action
  const isResetPassword = action === 'reset';
  const pageTitle = isResetPassword ? 'Reset your password' : 'Create your password';
  const buttonText = isResetPassword ? 'Reset Password' : 'Create Password';
  const seoTitle = isResetPassword ? 'Reset your password' : 'Create your password';

  return (
    <>
      <Seo title={seoTitle} />

      <form
        onSubmit={formik.handleSubmit}
        style={{ width: '100%' }}
      >
        <Stack
          spacing={4}
          alignItems="center"
          textAlign="center"
        >
          {/* Security Notice Banner */}
          <Alert 
            severity="info" 
            sx={{ 
              marginTop: '28px !important',
              marginBottom: '-10px !important',
              width: '100%', 
              maxWidth: '400px',
              '& .MuiAlert-message': {
                fontSize: '0.875rem',
                lineHeight: 1.4
              }
            }}
          >
            <Typography variant="body2" sx={{ fontWeight: 500, mb: 0.5 }}>
              Security Notice
            </Typography>
            <Typography variant="body2">
              This secure link will expire in 15 minutes and can only be used once. 
              If you need a new link, please request another one.
            </Typography>
          </Alert>

          {/* Title */}
          <Stack
            spacing={1}
              alignItems="center"
          >
            <Box sx={{ textAlign: 'center', width: '56px', height: '56px', backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.paper : theme.palette.common.white, marginTop: '5px !important', marginBottom: '16px !important', border: '1px solid', borderColor: (theme) => theme.palette.divider, borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <FontAwesomeIcon icon={faKey} color='primary.main' size='xl' />
              </Box>
            <Typography
              variant="h5"
              sx={{fontWeight: 600, color: 'text.primary'}}
            >
              {pageTitle}
            </Typography>
          </Stack>

          {/* Password Form Content */}
          <Stack
            spacing={3}
            sx={{ width: '100%' }}
          >
            {/* Password Field */}
            <Stack spacing={1}>
              <TextField
                fullWidth
                variant="outlined"
                label="Password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                sx={{ backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.paper : theme.palette.common.white }}
                error={!!(formik.touched.password && formik.errors.password)}
                helperText={formik.touched.password && formik.errors.password}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={handleShowPassword}
                        edge="end"
                        size="small"
                      >
                        <SvgIcon>
                          <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                        </SvgIcon>
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Stack>

            {/* Confirm Password Field */}
            <Stack spacing={1}>
              <TextField
                fullWidth
                variant="outlined"
                label="Confirm Password"
                name="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={formik.values.confirmPassword}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                sx={{ backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.paper : theme.palette.common.white }}
                error={!!(formik.touched.confirmPassword && formik.errors.confirmPassword)}
                helperText={formik.touched.confirmPassword && formik.errors.confirmPassword}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={handleShowConfirmPassword}
                        edge="end"
                        size="small"
                      >
                        <SvgIcon>
                          <FontAwesomeIcon icon={showConfirmPassword ? faEyeSlash : faEye} />
                        </SvgIcon>
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Stack>

            {/* Password Requirements */}
            <Stack
              pl={1}
              spacing={1}
            >
              <Typography
                variant="body1"
                sx={{ fontWeight: 'medium', mb: 1, textAlign: 'left' }}
              >
                Password requirements:
              </Typography>
              <Stack spacing={0.5}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {isPasswordEmpty ? (
                    <Box
                      sx={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        border: '2px solid',
                        borderColor: (theme) => theme.palette.divider,
                        backgroundColor: 'transparent',
                      }}
                    />
                  ) : (
                    <FontAwesomeIcon
                      icon={hasMinLength ? faCheckCircle : faTimesCircle}
                      style={{
                        color: hasMinLength ? theme.palette.success.main : theme.palette.error.main,
                        fontSize: '16px',
                      }}
                    />
                  )}
                  <Typography
                    variant="body1"
                    sx={{
                      color: isPasswordEmpty 
                        ? 'text.secondary' 
                        : hasMinLength 
                          ? theme.palette.success.main 
                          : theme.palette.error.main,
                    }}
                  >
                    At least 12 characters
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {isPasswordEmpty || !hasMinLength ? (
                    <Box
                      sx={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        border: '2px solid',
                        borderColor: (theme) => theme.palette.divider,
                        backgroundColor: 'transparent',
                      }}
                    />
                  ) : (
                    <FontAwesomeIcon
                      icon={hasLowercase ? faCheckCircle : faTimesCircle}
                      style={{
                        color: hasLowercase ? theme.palette.success.main : theme.palette.error.main,
                        fontSize: '16px',
                      }}
                    />
                  )}
                  <Typography
                    variant="body1"
                    sx={{
                      color: isPasswordEmpty || !hasMinLength
                        ? 'text.secondary' 
                        : hasLowercase 
                          ? theme.palette.success.main 
                          : theme.palette.error.main,
                    }}
                  >
                    One lowercase character
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {isPasswordEmpty || !hasMinLength ? (
                    <Box
                      sx={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        border: '2px solid',
                        borderColor: (theme) => theme.palette.divider,
                        backgroundColor: 'transparent',
                      }}
                    />
                  ) : (
                    <FontAwesomeIcon
                      icon={hasUppercase ? faCheckCircle : faTimesCircle}
                      style={{
                        color: hasUppercase ? theme.palette.success.main : theme.palette.error.main,
                        fontSize: '16px',
                      }}
                    />
                  )}
                  <Typography
                    variant="body1"
                    sx={{
                      color: isPasswordEmpty || !hasMinLength
                        ? 'text.secondary' 
                        : hasUppercase 
                          ? theme.palette.success.main 
                          : theme.palette.error.main,
                    }}
                  >
                    One uppercase character
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {isPasswordEmpty || !hasMinLength ? (
                    <Box
                      sx={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        border: '2px solid',
                        borderColor: (theme) => theme.palette.divider,
                        backgroundColor: 'transparent',
                      }}
                    />
                  ) : (
                    <FontAwesomeIcon
                      icon={hasNumberSymbol ? faCheckCircle : faTimesCircle}
                      style={{
                        color: hasNumberSymbol ? theme.palette.success.main : theme.palette.error.main,
                        fontSize: '16px',
                      }}
                    />
                  )}
                  <Typography
                    variant="body1"
                    sx={{
                      color: isPasswordEmpty || !hasMinLength
                        ? 'text.secondary' 
                        : hasNumberSymbol 
                          ? theme.palette.success.main 
                          : theme.palette.error.main,
                    }}
                  >
                    One number, or symbol
                  </Typography>
                </Box>
              </Stack>
            </Stack>

            {/* Error Display */}
            {formik.errors.submit && <FormHelperText error>{formik.errors.submit}</FormHelperText>}

            {/* <Divider sx={{ width: '100%' }} /> */}

            {/* Submit Button */}
            <Stack
              direction="row"
              display="flex"
              justifyContent="flex-end"
              sx={{ width: '100%' }}
            >
              <LoadingButton
                fullWidth
                size="large"
                variant="contained"
                type="submit"
                loading={buttonLoading}
                loadingPosition="end"
                disabled={!isFormValid || formik.isSubmitting}
                sx={{
                  py: 1.5,
                  px: 4,
                  '&:disabled': {
                    backgroundColor: (theme) => theme.palette.action.disabledBackground,
                    color: (theme) => theme.palette.action.disabled,
                  },
                }}
              >
                {buttonText}
              </LoadingButton>
            </Stack>
          </Stack>
        </Stack>
      </form>
    </>
  );
};

export default Page;
