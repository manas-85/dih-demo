'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Card,
  Stack,
  Typography,
  Alert,
  Checkbox,
  FormControlLabel,
  Link,
  TextField,
  FormHelperText,
  InputAdornment,
  IconButton,
  Divider,
  Fade,
  Button,
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { Visibility, VisibilityOff, Close } from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/lib/hooks/use-auth';
import type { LoginCredentials } from '@/types/auth';

const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

export function LoginFormFieldforce() {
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

  const resetForm = () => {
    setShowPasswordForm(false);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#f5f5f5',
      }}
    >
      {/* Main Content */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 2,
        }}
      >
        <Card
          sx={{
            maxWidth: 480,
            width: '100%',
            borderRadius: 2,
            boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
            border: '1px solid #e0e0e0',
          }}
        >
          <Box sx={{ p: 5 }}>
            {/* Logo */}
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Typography
                variant="h4"
                sx={{
                  color: '#0066CC',
                  fontWeight: 600,
                  fontSize: '32px',
                  letterSpacing: '-0.5px',
                }}
              >
                Fieldforce
              </Typography>
            </Box>

            {/* Greeting */}
            <Stack gap={0.5} mb={4} sx={{ alignItems: 'center' }}>
              <Typography
                sx={{
                  fontWeight: '500',
                  fontSize: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                Hello! <span style={{ fontSize: '20px' }}>👋</span>
              </Typography>
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 600,
                  fontSize: '24px',
                  mb: 0.5,
                }}
              >
                Great to have you back!
              </Typography>
              <Typography
                variant="body1"
                color="text.secondary"
                sx={{ fontSize: '14px' }}
              >
                Please enter your user credentials below:
              </Typography>
            </Stack>

            {loginError && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {loginError.message || 'Login failed. Please try again.'}
              </Alert>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)}>
              <Stack gap={2.5}>
                {/* Email Field */}
                <Controller
                  name="email"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Email Address"
                      type="email"
                      disabled={showPasswordForm}
                      error={!!errors.email}
                      helperText={errors.email?.message}
                      autoFocus
                      InputProps={{
                        endAdornment: showPasswordForm && (
                          <InputAdornment position="end">
                            <IconButton onClick={resetForm} size="small">
                              <Close fontSize="small" />
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '8px',
                        },
                      }}
                    />
                  )}
                />

                {/* Password Field */}
                {showPasswordForm && (
                  <Fade in={showPasswordForm} timeout={500}>
                    <div>
                      <Controller
                        name="password"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            fullWidth
                            label="Password"
                            type={showPassword ? 'text' : 'password'}
                            error={!!errors.password}
                            helperText={errors.password?.message}
                            autoFocus
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position="end">
                                  <IconButton
                                    onClick={() =>
                                      setShowPassword(!showPassword)
                                    }
                                    edge="end"
                                  >
                                    {showPassword ? (
                                      <VisibilityOff />
                                    ) : (
                                      <Visibility />
                                    )}
                                  </IconButton>
                                </InputAdornment>
                              ),
                            }}
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                borderRadius: '8px',
                              },
                            }}
                          />
                        )}
                      />
                    </div>
                  </Fade>
                )}

                {/* Submit Button */}
                {!showPasswordForm ? (
                  <LoadingButton
                    fullWidth
                    size="large"
                    type="submit"
                    variant="contained"
                    loading={isLoggingIn}
                    sx={{
                      mt: 1,
                      py: 1.5,
                      borderRadius: '8px',
                      textTransform: 'none',
                      fontSize: '16px',
                      bgcolor: '#5865F2',
                      '&:hover': {
                        bgcolor: '#4752C4',
                      },
                    }}
                  >
                    Continue
                  </LoadingButton>
                ) : (
                  <LoadingButton
                    fullWidth
                    size="large"
                    type="submit"
                    variant="contained"
                    loading={isLoggingIn}
                    sx={{
                      mt: 1,
                      py: 1.5,
                      borderRadius: '8px',
                      textTransform: 'none',
                      fontSize: '16px',
                      bgcolor: '#5865F2',
                      '&:hover': {
                        bgcolor: '#4752C4',
                      },
                    }}
                  >
                    Login
                  </LoadingButton>
                )}

                {/* Remember Me & Forgot Password */}
                <Stack
                  direction="row"
                  alignItems="center"
                  justifyContent="space-between"
                >
                  <Controller
                    name="rememberMe"
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            {...field}
                            checked={field.value}
                            size="small"
                            sx={{
                              color: '#666',
                              '&.Mui-checked': {
                                color: '#5865F2',
                              },
                            }}
                          />
                        }
                        label={
                          <Typography variant="body2" color="text.secondary">
                            Remember me
                          </Typography>
                        }
                      />
                    )}
                  />
                  <Link
                    href="/auth/forgot-password"
                    underline="hover"
                    sx={{
                      fontSize: '14px',
                      color: '#5865F2',
                      textDecoration: 'none',
                      '&:hover': {
                        textDecoration: 'underline',
                      },
                    }}
                  >
                    Forgot password?
                  </Link>
                </Stack>

                {/* Divider */}
                {!showPasswordForm && (
                  <>
                    <Divider sx={{ my: 2 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ px: 2 }}
                      >
                        OR
                      </Typography>
                    </Divider>

                    {/* SSO Button */}
                    <Button
                      fullWidth
                      size="large"
                      variant="outlined"
                      sx={{
                        py: 1.5,
                        borderRadius: '8px',
                        textTransform: 'none',
                        fontSize: '16px',
                        borderColor: '#5865F2',
                        color: '#5865F2',
                        '&:hover': {
                          borderColor: '#4752C4',
                          bgcolor: 'rgba(88, 101, 242, 0.04)',
                        },
                      }}
                    >
                      Sign In with SSO
                    </Button>
                  </>
                )}
              </Stack>
            </form>
          </Box>
        </Card>
      </Box>

      {/* Footer */}
      <Box
        component="footer"
        sx={{
          py: 3,
          px: 2,
          textAlign: 'center',
          borderTop: '1px solid #e0e0e0',
          bgcolor: 'white',
        }}
      >
        <Stack
          direction="row"
          spacing={3}
          justifyContent="center"
          alignItems="center"
        >
          <Typography variant="body2" color="text.secondary">
            © 2025 Fieldforce Inc. All rights reserved.
          </Typography>
          <Link
            href="#"
            underline="hover"
            sx={{
              fontSize: '14px',
              color: 'text.secondary',
              textDecoration: 'none',
              '&:hover': {
                color: 'text.primary',
              },
            }}
          >
            Help
          </Link>
          <Link
            href="#"
            underline="hover"
            sx={{
              fontSize: '14px',
              color: 'text.secondary',
              textDecoration: 'none',
              '&:hover': {
                color: 'text.primary',
              },
            }}
          >
            Privacy
          </Link>
          <Link
            href="#"
            underline="hover"
            sx={{
              fontSize: '14px',
              color: 'text.secondary',
              textDecoration: 'none',
              '&:hover': {
                color: 'text.primary',
              },
            }}
          >
            Terms
          </Link>
        </Stack>
      </Box>
    </Box>
  );
}
