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
import type { AuthContextType } from 'src/contexts/auth/jwt';
import { useAuth } from 'src/hooks/use-auth';
import { useMounted } from 'src/hooks/use-mounted';
import { usePageView } from 'src/hooks/use-page-view';
import { useRouter } from 'src/hooks/use-router';
import { useSearchParams } from 'src/hooks/use-search-params';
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
} from '@mui/material';
import type { Theme } from '@mui/material/styles/createTheme';
import React, { useState } from 'react';
import { useUI } from 'src/hooks/use-ui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/pro-light-svg-icons';
import { faHandWave, faXmark } from '@fortawesome/pro-solid-svg-icons';
import { users } from 'src/api/auth/data';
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
    .required('Email is required')
    .test('check-email-exists', 'Invalid email address', (value) => {
      return users.some((user) => user.email === value);
    }),
  password: Yup.string().max(255).required('Password is required'),
});

const Page = () => {
  const isMounted = useMounted();
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get('returnTo');
  const { signIn } = useAuth<AuthContextType>();
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const { toggleMenu } = useUI();
  const macDown = useMediaQuery((theme: Theme) => theme.breakpoints.down(1420));
  const [showPassword, setShowPassword] = useState(false);
  const [buttonLoading, setButtonLoading] = React.useState(false);

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values, helpers) => {
      setButtonLoading(true);
      if (!users.some((user) => user.email === values.email)) {
        // If the email doesn't exist in the users array, set the error
        helpers.setFieldError('email', 'Invalid email address');
        setButtonLoading(false);
      } else {
        if (!showPasswordForm) {
          setShowPasswordForm(true);
        } else {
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
        <Stack
          gap={0.5}
          mb={macDown ? 3 : 3}
          sx={{ alignItems: 'center' }}
        >
          <Stack
            direction="row"
            gap={1}
            alignItems="center"
          >
            <Typography sx={{ fontWeight: '500', fontSize: '20px' }}>Hello!</Typography>
            <SvgIcon sx={{ color: '#FFB300', fontSize: '20px', mb: '8px' }}>
              <FontAwesomeIcon icon={faHandWave} />
            </SvgIcon>
          </Stack>
          <Stack
            sx={{ alignItems: 'center' }}
            gap={0.5}
          >
            <Typography variant="h5">Great to have you back!</Typography>
            <Typography variant="body1">Please enter your user credentials below:</Typography>
          </Stack>
        </Stack>
        <form
          noValidate
          onSubmit={formik.handleSubmit}
        >
          <Stack
            pb={2}
            gap={2}
          >
            <Stack gap={2}>
              <Stack>
                <TextField
                  variant="outlined"
                  autoFocus
                  disabled={showPasswordForm}
                  error={!!(formik.touched.email && formik.errors.email)}
                  fullWidth
                  label="Email Address"
                  name="email"
                  onBlur={formik.handleBlur}
                  onChange={formik.handleChange}
                  type="email"
                  value={formik.values.email}
                  InputProps={{
                    endAdornment: showPasswordForm && (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() => {
                            setShowPasswordForm(false);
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
              {showPasswordForm && (
                <Fade
                  in={showPasswordForm}
                  timeout={1000}
                >
                  <Stack>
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
                  </Stack>
                </Fade>
              )}
            </Stack>
            <Stack>
              {!showPasswordForm && (
                <>
                  <Fade in={!showPasswordForm}>
                    <LoadingButton
                      fullWidth
                      size="large"
                      type="submit"
                      variant="contained"
                      onClick={() => {
                        formik.handleSubmit();
                        if (users.find((user) => user.email === formik.values.email)) {
                          setShowPasswordForm(true);
                        }
                        console.log(formik.values);
                      }}
                      loading={buttonLoading}
                      loadingPosition="end"
                    >
                      <span>Continue</span>
                    </LoadingButton>
                  </Fade>
                </>
              )}
              {showPasswordForm && (
                <Fade
                  in={showPasswordForm}
                  style={{ transformOrigin: '0 0 0' }}
                  {...(showPasswordForm ? { timeout: 1000 } : {})}
                >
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
                  >
                    <span>Login</span>
                  </LoadingButton>
                </Fade>
              )}
              <Stack
                direction="row"
                alignItems="center"
                width="100%"
                justifyContent="space-between"
              >
                <Stack
                  direction="row"
                  alignItems="center"
                >
                  <Checkbox
                    checked={formik.values.rememberMe}
                    onChange={formik.handleChange}
                    name="rememberMe"
                    aria-label="remember me"
                    color="default"
                  />
                  <p>Remember me</p>
                </Stack>
                <Link
                  component={RouterLink}
                  href={paths.auth.jwt.forgotPassword}
                  underline="hover"
                  variant="subtitle2"
                  sx={{ textAlign: 'right', fontSize: '14px', mt: '4px', mr: '8px' }}
                >
                  Forgot password?
                </Link>
              </Stack>
            </Stack>
            {!showPasswordForm && (
              <Stack
                gap={2.25}
                sx={{ marginTop: '-16px' }}
              >
                <Divider
                  sx={{
                    color: (theme) => theme.palette.grey[500],
                    '&:before, &:after': { borderColor: (theme) => theme.palette.grey[300] },
                  }}
                >
                  <Typography px={7}>OR</Typography>
                </Divider>
                <Button
                  fullWidth
                  size="large"
                  variant="outlined"
                >
                  Sign In with SSO
                </Button>
              </Stack>
            )}
          </Stack>
        </form>
      </div>
    </>
  );
};

export default Page;
