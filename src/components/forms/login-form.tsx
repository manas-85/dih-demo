'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Card,
  CardContent,
  Stack,
  Typography,
  Alert,
  Checkbox,
  FormControlLabel,
  Link,
  TextField,
  FormHelperText,
  SvgIcon,
  InputAdornment,
  IconButton,
  Divider,
  Fade,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/lib/hooks/use-auth';
import type { LoginCredentials } from '@/types/auth';

// FontAwesome icons (simplified for now - can be replaced with MUI icons)
const HandWaveIcon = () => (
  <SvgIcon sx={{ color: '#FFB300', fontSize: '20px', mb: '8px' }}>
    <path d="M12 2c-.8 0-1.5.7-1.5 1.5S11.2 5 12 5s1.5-.7 1.5-1.5S12.8 2 12 2zm-2 8.5c0-.8-.7-1.5-1.5-1.5S7 9.7 7 10.5s.7 1.5 1.5 1.5 1.5-.7 1.5-1.5z" />
  </SvgIcon>
);

const EyeIcon = () => (
  <SvgIcon>
    <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
  </SvgIcon>
);

const EyeSlashIcon = () => (
  <SvgIcon>
    <path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z" />
  </SvgIcon>
);

const XMarkIcon = () => (
  <SvgIcon sx={{ fontSize: '16px' }}>
    <path d="M18.3 5.71c-.39-.39-1.02-.39-1.41 0L12 10.59 7.11 5.7c-.39-.39-1.02-.39-1.41 0-.39.39-.39 1.02 0 1.41L10.59 12 5.7 16.89c-.39.39-.39 1.02 0 1.41.39.39 1.02.39 1.41 0L12 13.41l4.89 4.89c.39.39 1.02.39 1.41 0 .39-.39.39-1.02 0-1.41L13.41 12l4.89-4.89c.38-.38.38-1.02 0-1.4z" />
  </SvgIcon>
);

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

export function LoginForm() {
  const router = useRouter();
  const { login, isLoggingIn, loginError } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<LoginCredentials>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true,
    },
  });

  const emailValue = watch('email');

  const onSubmit = (data: LoginCredentials) => {
    if (!showPasswordForm) {
      // First step: validate email and show password form
      if (data.email) {
        setShowPasswordForm(true);
      }
    } else {
      // Second step: perform login
      login(data, {
        onSuccess: () => {
          router.push('/dashboard');
        },
      });
    }
  };

  return (
    <Card sx={{ maxWidth: 400, width: '100%', borderRadius: 2 }}>
      <CardContent sx={{ p: 4 }}>
        <Stack gap={0.5} mb={3} sx={{ alignItems: 'center' }}>
          <Stack direction="row" gap={1} alignItems="center">
            <Typography sx={{ fontWeight: '500', fontSize: '20px' }}>
              Hello!
            </Typography>
            <HandWaveIcon />
          </Stack>
          <Stack sx={{ alignItems: 'center' }} gap={0.5}>
            <Typography variant="h5">Great to have you back!</Typography>
            <Typography variant="body1">
              Please enter your user credentials below:
            </Typography>
          </Stack>
        </Stack>

        {loginError && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {loginError.message || 'Login failed. Please try again.'}
          </Alert>
        )}

        <form noValidate onSubmit={handleSubmit(onSubmit)}>
          <Stack pb={2} gap={2}>
            <Stack gap={2}>
              <Stack>
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      variant="outlined"
                      autoFocus
                      disabled={showPasswordForm}
                      error={!!errors.email}
                      fullWidth
                      label="Email Address"
                      type="email"
                      InputProps={{
                        endAdornment: showPasswordForm && (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => {
                                setShowPasswordForm(false);
                              }}
                            >
                              <XMarkIcon />
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  )}
                />
                <FormHelperText sx={{ pl: 2 }} error={!!errors.email}>
                  {errors.email?.message}
                </FormHelperText>
              </Stack>

              {showPasswordForm && (
                <Fade in={showPasswordForm} timeout={1000}>
                  <Stack>
                    <Controller
                      name="password"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          variant="outlined"
                          error={!!errors.password}
                          fullWidth
                          label="Password"
                          type={showPassword ? 'text' : 'password'}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton
                                  onClick={() => {
                                    setShowPassword(!showPassword);
                                  }}
                                >
                                  {showPassword ? (
                                    <EyeIcon />
                                  ) : (
                                    <EyeSlashIcon />
                                  )}
                                </IconButton>
                              </InputAdornment>
                            ),
                          }}
                        />
                      )}
                    />
                    {errors.password && (
                      <FormHelperText error sx={{ pl: 2 }}>
                        {errors.password.message}
                      </FormHelperText>
                    )}
                  </Stack>
                </Fade>
              )}
            </Stack>

            <Stack>
              {!showPasswordForm && (
                <Fade in={!showPasswordForm}>
                  <LoadingButton
                    fullWidth
                    size="large"
                    type="submit"
                    variant="contained"
                    loading={isLoggingIn}
                    loadingPosition="end"
                  >
                    <span>Continue</span>
                  </LoadingButton>
                </Fade>
              )}

              {showPasswordForm && (
                <Fade
                  in={showPasswordForm}
                  style={{ transformOrigin: '0 0 0' }}
                  timeout={1000}
                >
                  <LoadingButton
                    fullWidth
                    size="large"
                    type="submit"
                    variant="contained"
                    loading={isLoggingIn}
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
                <Stack direction="row" alignItems="center">
                  <Controller
                    name="rememberMe"
                    control={control}
                    render={({ field }) => (
                      <Checkbox
                        {...field}
                        checked={field.value}
                        color="default"
                        aria-label="remember me"
                      />
                    )}
                  />
                  <Typography component="p">Remember me</Typography>
                </Stack>
                <Link
                  href="/auth/forgot-password"
                  underline="hover"
                  variant="subtitle2"
                  sx={{
                    textAlign: 'right',
                    fontSize: '14px',
                    mt: '4px',
                    mr: '8px',
                  }}
                >
                  Forgot password?
                </Link>
              </Stack>
            </Stack>

            {!showPasswordForm && (
              <Stack gap={2.25} sx={{ marginTop: '-16px' }}>
                <Divider
                  sx={{
                    color: theme => theme.palette.grey[500],
                    '&:before, &:after': {
                      borderColor: theme => theme.palette.grey[300],
                    },
                  }}
                >
                  <Typography px={7}>OR</Typography>
                </Divider>
                <LoadingButton fullWidth size="large" variant="outlined">
                  Sign In with SSO
                </LoadingButton>
              </Stack>
            )}
          </Stack>
        </form>
      </CardContent>
    </Card>
  );
}
