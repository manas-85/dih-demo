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

import { RouterLink } from '@/components/router-link';
import { Seo } from '@/components/seo';
import { useAuth } from '@/lib/hooks/use-auth';
import { useMounted } from '@/lib/hooks/use-mounted';
import { usePageView } from '@/lib/hooks/use-page-view';
import { useRouter } from '@/lib/hooks/use-router';
import { useSearchParams } from '@/lib/hooks/use-search-params';
import { paths } from '@/lib/paths';
import LoadingButton from '@mui/lab/LoadingButton';
import {
  Divider,
  SvgIcon,
  InputAdornment,
  IconButton,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import type { Theme } from '@mui/material/styles/createTheme';
import React, { useState } from 'react';
import { useUI } from '@/lib/hooks/use-ui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/pro-light-svg-icons';
import { faHandWave, faXmark } from '@fortawesome/pro-solid-svg-icons';
import { users } from '@/lib/data/users';
import type { User } from '@/lib/stores/auth-store';
import Fade from '@mui/material/Fade';

const initialValues = {
  rememberMe: true,
  email: '',
  password: '',
  submit: null,
};

const validationSchema = Yup.object({
  email: Yup.string()
    .email('Please enter a valid email address.')
    .max(255)
    .required('Email is required'),
  password: Yup.string().max(255).required('Password is required'),
});

const Page = () => {
  const isMounted = useMounted();
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get('returnTo');
  const { signIn } = useAuth();
  const [showWelcomeScreen, setShowWelcomeScreen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const { toggleMenu } = useUI();
  const theme = useTheme();
  const macDown = useMediaQuery((theme: Theme) => theme.breakpoints.down(1420));
  const [showPassword, setShowPassword] = useState(false);
  const [buttonLoading, setButtonLoading] = React.useState(false);

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values, helpers) => {
      console.log('Form submitted with values:', values);
      console.log('showWelcomeScreen:', showWelcomeScreen);
      setButtonLoading(true);

      if (!users.some((user) => user.email === values.email)) {
        // If the email doesn't exist in the users array, set the error
        console.log('Email not found in users array');
        helpers.setFieldError('email', 'Invalid email address');
        setButtonLoading(false);
      } else {
        if (!showWelcomeScreen) {
          // Show welcome screen with user's name
          console.log('Showing welcome screen');
          const user = users.find((user) => user.email === values.email);
          if (user) {
            setCurrentUser(user);
            setShowWelcomeScreen(true);
          }
          setButtonLoading(false);
        } else {
          // User is on welcome screen, proceed with password authentication
          console.log('Proceeding with password authentication');
          try {
            await signIn(values.email, values.password);
            if (isMounted()) {
              router.push(returnTo || paths.dashboard.index);
            }
          } catch (err) {
            console.error(err);
            if (isMounted()) {
              helpers.setStatus({ success: false });
              helpers.setErrors({ password: 'Wrong password' });
              helpers.setSubmitting(false);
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

  return (
    <>
      <Seo title="Login" />
      <Box
        sx={{
          minHeight: '100vh',
          position: 'relative',
          backgroundColor: '#f8f9fa',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Augment Logo */}
        <Box
          sx={{
            position: 'absolute',
            top: { xs: 16, md: 32 },
            left: { xs: 16, md: 32 },
            zIndex: 2,
          }}
        >
          <Box
            component="img"
            src="/assets/augment-logo/augment-logo.svg"
            alt="Augment"
            sx={{
              height: { xs: 32, md: 40 },
              width: 'auto',
            }}
          />
        </Box>

        {/* Main Content Container */}
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Background decoration */}
          <Box
            sx={{
              position: 'absolute',
              top: '-20%',
              right: '-20%',
              width: '70%',
              height: '140%',
              background: 'linear-gradient(135deg, #e8b4d6 0%, #d3a5c8 50%, #c79cc0 100%)',
              borderRadius: '50%',
              zIndex: 0,
            }}
          />
          
          {/* Three dots decoration */}
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              right: { xs: '10%', md: '15%' },
              transform: 'translateY(-50%)',
              zIndex: 1,
              display: 'flex',
              gap: 1,
            }}
          >
            {[1, 2, 3].map((dot) => (
              <Box
                key={dot}
                sx={{
                  width: { xs: 8, md: 12 },
                  height: { xs: 8, md: 12 },
                  borderRadius: '50%',
                  backgroundColor: 'rgba(255, 255, 255, 0.7)',
                }}
              />
            ))}
          </Box>

          {/* Login Form Container */}
          <Box
            sx={{
              width: { xs: '90%', sm: '400px', md: '450px' },
              maxWidth: '450px',
              backgroundColor: 'white',
              borderRadius: '12px',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)',
              p: { xs: 3, md: 4 },
              position: 'relative',
              zIndex: 2,
              mx: 'auto',
            }}
          >
            <form
              noValidate
              onSubmit={formik.handleSubmit}
              style={{ width: '100%' }}
            >
              {showWelcomeScreen ? (
                // Welcome Screen
                <Stack spacing={3}>
                  <Stack spacing={1.5}>
                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 600,
                        color: '#2d3748',
                        fontSize: { xs: '24px', md: '28px' },
                        textAlign: 'center',
                      }}
                    >
                      Welcome back, {currentUser?.name?.split(' ')[0] || 'User'}
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{
                        color: '#718096',
                        fontSize: '16px',
                        textAlign: 'center',
                      }}
                    >
                      Come back to where you left your work, just enter your password.
                    </Typography>
                  </Stack>

                  <Stack spacing={2.5}>
                    <TextField
                      variant="outlined"
                      error={!!(formik.touched.password && formik.errors.password)}
                      fullWidth
                      label="Password"
                      name="password"
                      onBlur={formik.handleBlur}
                      onChange={formik.handleChange}
                      type={showPassword ? 'text' : 'password'}
                      value={formik.values.password}
                      placeholder="Enter your password"
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => {
                                setShowPassword(!showPassword);
                              }}
                            >
                              <SvgIcon>
                                <FontAwesomeIcon icon={showPassword ? faEye : faEyeSlash} />
                              </SvgIcon>
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: '#f8f9fa',
                          borderRadius: '8px',
                        },
                      }}
                    />
                    {formik.errors.password && (
                      <FormHelperText error sx={{ pl: 2 }}>
                        {formik.errors.password}
                      </FormHelperText>
                    )}

                    <Box sx={{ textAlign: 'left' }}>
                      <Link
                        component={RouterLink}
                        href={paths.auth.jwt.forgotPassword}
                        underline="hover"
                        variant="body2"
                        sx={{ 
                          color: 'primary.main', 
                          fontSize: '14px',
                          '&:hover': {
                            color: 'primary.dark',
                          },
                        }}
                      >
                        Forgot password?
                      </Link>
                    </Box>

                    <LoadingButton
                      disabled={formik.isSubmitting}
                      fullWidth
                      size="large"
                      type="submit"
                      variant="contained"
                      loading={buttonLoading}
                      loadingPosition="end"
                      sx={{
                        py: 1.5,
                        backgroundColor: 'primary.main',
                        color: 'primary.contrastText',
                        fontWeight: 600,
                        textTransform: 'none',
                        fontSize: '16px',
                        borderRadius: '8px',
                        '&:hover': {
                          backgroundColor: 'primary.dark',
                        },
                      }}
                    >
                      Log into Augment
                    </LoadingButton>
                  </Stack>
                </Stack>
              ) : (
                // Original Login Form
                <Stack spacing={3}>
                  <Stack spacing={1.5}>
                    <Typography
                      variant="h4"
                      sx={{
                        fontWeight: 600,
                        color: '#2d3748',
                        fontSize: { xs: '24px', md: '28px' },
                        textAlign: 'center',
                      }}
                    >
                      Sign in to your account
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{
                        color: '#718096',
                        fontSize: '16px',
                        textAlign: 'center',
                      }}
                    >
                      Enter your email and password to sign in to your account
                    </Typography>
                  </Stack>

                  <Stack spacing={2.5}>
                    {/* Google Sign In */}
                    <Button
                      fullWidth
                      size="large"
                      variant="outlined"
                      startIcon={
                        <Box
                          component="img"
                          src="/assets/accounts-logo/google.png"
                          alt="Google"
                          sx={{ width: 20, height: 20 }}
                        />
                      }
                      sx={{
                        py: 1.5,
                        textTransform: 'none',
                        borderColor: '#e2e8f0',
                        color: '#4a5568',
                        backgroundColor: 'white',
                        fontWeight: 500,
                        borderRadius: '8px',
                        justifyContent: 'center',
                        position: 'relative',
                        '&:hover': {
                          borderColor: '#cbd5e0',
                          backgroundColor: '#f7fafc',
                        },
                        '& .MuiButton-startIcon': {
                          position: 'absolute',
                          left: 16,
                        },
                      }}
                    >
                      Continue with Google
                    </Button>

                    {/* Microsoft Sign In */}
                    <Button
                      fullWidth
                      size="large"
                      variant="outlined"
                      startIcon={
                        <Box
                          component="img"
                          src="/assets/accounts-logo/microsoft.png"
                          alt="Microsoft"
                          sx={{ width: 20, height: 20 }}
                        />
                      }
                      sx={{
                        py: 1.5,
                        textTransform: 'none',
                        borderColor: '#e2e8f0',
                        color: '#4a5568',
                        backgroundColor: 'white',
                        fontWeight: 500,
                        borderRadius: '8px',
                        justifyContent: 'center',
                        position: 'relative',
                        '&:hover': {
                          borderColor: '#cbd5e0',
                          backgroundColor: '#f7fafc',
                        },
                        '& .MuiButton-startIcon': {
                          position: 'absolute',
                          left: 16,
                        },
                      }}
                    >
                      Continue with Microsoft
                    </Button>

                    <Divider sx={{ borderColor: '#e2e8f0', my: 1 }} />

                    <TextField
                      variant="outlined"
                      autoFocus
                      disabled={showWelcomeScreen}
                      error={!!(formik.touched.email && formik.errors.email)}
                      fullWidth
                      label="Email Address"
                      name="email"
                      onBlur={formik.handleBlur}
                      onChange={formik.handleChange}
                      type="email"
                      value={formik.values.email}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: '#f8f9fa',
                          borderRadius: '8px',
                        },
                      }}
                    />
                    {formik.errors.email && (
                      <FormHelperText error sx={{ pl: 2 }}>
                        {formik.errors.email}
                      </FormHelperText>
                    )}

                    <LoadingButton
                      fullWidth
                      size="large"
                      type="submit"
                      variant="contained"
                      loading={buttonLoading}
                      loadingPosition="end"
                      sx={{
                        py: 1.5,
                        backgroundColor: 'primary.main', // Use theme color
                        color: 'primary.contrastText',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        fontSize: '14px',
                        borderRadius: '8px',
                        letterSpacing: '0.5px',
                        '&:hover': {
                          backgroundColor: 'primary.dark',
                        },
                      }}
                    >
                      CONTINUE WITH EMAIL
                    </LoadingButton>

                    <Box sx={{ textAlign: 'center', pt: 1 }}>
                      <Link
                        sx={{
                          color: 'primary.main', // Use theme color instead of hardcoded blue
                          fontSize: '16px',
                          cursor: 'pointer',
                          textDecoration: 'none',
                          '&:hover': {
                            textDecoration: 'underline',
                            color: 'primary.dark',
                          },
                        }}
                      >
                        Login with SSO
                      </Link>
                    </Box>
                  </Stack>
                </Stack>
              )}
            </form>
          </Box>
        </Box>

        {/* Footer */}
        <Box
          sx={{
            py: { xs: 2, md: 3 },
            textAlign: 'center',
            zIndex: 2,
          }}
        >
          <Typography
            variant="body2"
            sx={{
              color: '#a0aec0',
              fontSize: '14px',
            }}
          >
            © 2025 Augment Group All rights reserved.
          </Typography>
        </Box>
      </Box>
    </>
  );
};

export default Page;
