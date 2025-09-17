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
import { paths } from 'src/paths';
import SelectInput, { SelectChangeEvent } from '@mui/material/Select/SelectInput';
import LoadingButton from '@mui/lab/LoadingButton';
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
import React, { useState } from 'react';
import { useUI } from 'src/lib/hooks/use-ui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/pro-light-svg-icons';
import { faHandWave, faXmark } from '@fortawesome/pro-solid-svg-icons';
import { users } from 'src/app/api/auth/data';
import type { User } from 'src/types/user';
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
  const { signIn } = useAuth<AuthContextType>();
  const [showWelcomeScreen, setShowWelcomeScreen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const { toggleMenu } = useUI();
  const theme = useTheme();
  const macDown = useMediaQuery((theme: Theme) => theme.breakpoints.down(1420));
  const [showPassword, setShowPassword] = useState(false);
  const [buttonLoading, setButtonLoading] = React.useState(false);

  const formik = useFormik({
    initialValues,
    // validationSchema, // Temporarily disabled for debugging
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
      <div>
        <form
          noValidate
          onSubmit={formik.handleSubmit}
          style={{ width: '100%' }}
        >
          {showWelcomeScreen ? (
            // Welcome Screen
            <Stack
              spacing={4}
              alignItems="flex-start"
              justifyContent="center"
              mx="auto"
              sx={{
                width: '50%',
                minHeight: '400px',
                textAlign: 'center',
              }}
            >
              <Stack gap={2} alignItems="flex-start" justifyContent="center" sx={{ pl: '4px' }}>
                <Typography
                  variant="h3"
                  sx={{
                    fontWeight: 400,
                    color: 'text.primary',
                  }}
                >
                  Welcome back, {currentUser?.name?.split(' ')[0] || 'User'}
                </Typography>

                <Typography
                  variant="h6"
                  sx={{
                    color: 'text.secondary',
                    mb: 4,
                  }}
                >
                  Come back to where you left your work, just enter your password.
                </Typography>
              </Stack>

              <Stack
                spacing={2}
                sx={{ width: '100%' }}
              >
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
                />
                {formik.errors.password && (
                  <FormHelperText
                    error
                    sx={{ pl: 2 }}
                  >
                    {formik.errors.password}
                  </FormHelperText>
                )}

                <Link
                  component={RouterLink}
                  href={paths.auth.jwt.forgotPassword}
                  underline="hover"
                  variant="subtitle2"
                  sx={{ textAlign: 'left', fontSize: '14px', mt: '4px', pl: '8px' }}
                >
                  Forgot password?
                </Link>

                <LoadingButton
                  disabled={formik.isSubmitting}
                  fullWidth
                  size="large"
                  type="submit"
                  variant="contained"
                  onClick={() => {
                    setLocalStorage(), toggleMenu();
                  }}
                  loading={buttonLoading}
                  loadingPosition="end"
                  sx={{ mt: 2 }}
                >
                  Log into Augment
                </LoadingButton>
              </Stack>
            </Stack>
          ) : (
            // Original Login Form
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              spacing={4}
              pb={2}
              gap={2}
              alignItems="center"
              justifyContent="center"
              mx="auto"
              sx={{ width: '50%' }}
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
              >
                <Stack gap={2}>
                  <Typography
                    variant="h4"
                    sx={{ fontWeight: 400, color: 'text.primary' }}
                  >
                    Sign in to your account
                  </Typography>
                  <Typography
                    variant="subtitle1"
                    sx={{ color: 'text.secondary' }}
                  >
                    Enter your email and password to sign in to your account
                  </Typography>
                </Stack>
                <Stack gap={2}>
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
                      justifyContent: 'center',
                      textTransform: 'none',
                      py: 1.5,
                      borderColor: 'grey.300',
                      position: 'relative',
                      '&:hover': {
                        borderColor: 'grey.400',
                        backgroundColor: 'grey.50',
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
                      justifyContent: 'center',
                      textTransform: 'none',
                      py: 1.5,
                      borderColor: 'grey.300',
                      position: 'relative',
                      '&:hover': {
                        borderColor: 'grey.400',
                        backgroundColor: 'grey.50',
                      },
                      '& .MuiButton-startIcon': {
                        position: 'absolute',
                        left: 16,
                      },
                    }}
                  >
                    Continue with Microsoft
                  </Button>
                </Stack>
                <Divider sx={{ borderColor: (theme) => theme.palette.grey[300] }} />
                <Stack gap={2}>
                  <Stack>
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
                      InputProps={{
                        endAdornment: showWelcomeScreen && (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => {
                                setShowWelcomeScreen(false);
                                setCurrentUser(null);
                              }}
                            >
                              <SvgIcon sx={{ fontSize: '16px' }}>
                                <FontAwesomeIcon icon={faXmark} />
                              </SvgIcon>
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                    <FormHelperText
                      sx={{ pl: 2 }}
                      error={!!formik.errors.email}
                    >
                      {formik.errors.email}
                    </FormHelperText>
                  </Stack>
                </Stack>

                <Stack gap={2} alignItems="center" justifyContent="center">
                  {!showWelcomeScreen && (
                    <>
                      <Fade in={!showWelcomeScreen}>
                        <LoadingButton
                          fullWidth
                          size="large"
                          type="submit"
                          variant="contained"
                          loading={buttonLoading}
                          loadingPosition="end"
                          onClick={() => {
                            console.log('Button clicked!');
                            console.log('Form values:', formik.values);
                            console.log('Form errors:', formik.errors);
                            console.log('Form touched:', formik.touched);

                            // Test: Manually trigger welcome screen
                            const user = users.find((user) => user.email === formik.values.email);
                            if (user) {
                              console.log('Found user:', user);
                              setCurrentUser(user);
                              setShowWelcomeScreen(true);
                            } else {
                              console.log('User not found for email:', formik.values.email);
                            }
                          }}
                        >
                          <span>Continue with Email</span>
                        </LoadingButton>
                      </Fade>
                      <Link sx={{ fontSize: '16px',cursor: 'pointer' }}>Login with SSO</Link>
                    </>
                  )}
                </Stack>
              </Box>
            </Stack>
          )}
        </form>
      </div>
    </>
  );
};

export default Page;
