'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import FormHelperText from '@mui/material/FormHelperText';
import LoadingButton from '@mui/lab/LoadingButton';
import {
  Checkbox,
  FormControlLabel,
  Divider,
  SvgIcon,
  InputAdornment,
  IconButton,
  useMediaQuery,
} from '@mui/material';
import type { Theme } from '@mui/material/styles/createTheme';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Fade from '@mui/material/Fade';
import { useAuth } from '@/lib/hooks/use-auth';
import type { LoginCredentials } from '@/types/auth';
import { 
  Visibility, 
  VisibilityOff, 
  WavingHand, 
  Close 
} from '@mui/icons-material';

const validationSchema = z.object({
  email: z
    .string()
    .email('Please enter a valid email address.')
    .max(255)
    .min(1, 'Email is required'),
  password: z.string().max(255).min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

const initialValues = {
  rememberMe: true,
  email: '',
  password: '',
};

export function LoginFormExact() {
  const router = useRouter();
  const { login } = useAuth();
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const macDown = useMediaQuery((theme: Theme) => theme.breakpoints.down(1420));
  const [showPassword, setShowPassword] = useState(false);
  const [buttonLoading, setButtonLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, touchedFields },
    watch,
    setError,
  } = useForm({
    resolver: zodResolver(validationSchema),
    defaultValues: initialValues,
  });

  const watchedValues = watch();

  const onSubmit = async (values: any) => {
    setButtonLoading(true);
    
    if (!showPasswordForm) {
      // First step - just show password form
      setShowPasswordForm(true);
      setButtonLoading(false);
    } else {
      // Second step - actual login
      try {
        await login(values, {
          onSuccess: () => {
            router.push('/dashboard');
          },
        });
      } catch (err) {
        console.error(err);
        setError('password', { message: 'Wrong password' });
      }
      setButtonLoading(false);
    }
  };

  return (
    <>
      <div>
        <Stack
          gap={0.5}
          mb={macDown ? 2 : 2}
          sx={{ alignItems: 'center' }}
        >
          <Stack
            direction="row"
            gap={1}
            alignItems="center"
          >
            <Typography sx={{ fontWeight: '500', fontSize: '18px' }}>Hello!</Typography>
            <SvgIcon sx={{ color: '#FFB300', fontSize: '20px', mb: '8px' }}>
              <WavingHand />
            </SvgIcon>
          </Stack>
          <Stack
            sx={{ alignItems: 'center' }}
            gap={0.25}
          >
            <Typography variant="h6" sx={{ fontSize: '18px', fontWeight: 500 }}>Great to have you back!</Typography>
            <Typography variant="body2" sx={{ fontSize: '14px' }}>Please enter your user credentials below:</Typography>
          </Stack>
        </Stack>
        <form
          noValidate
          onSubmit={handleSubmit(onSubmit)}
        >
          <Stack
            pb={1.5}
            gap={1.5}
          >
            <Stack gap={1.5}>
              <Stack>
                <TextField
                  {...register('email')}
                  variant="outlined"
                  autoFocus
                  disabled={showPasswordForm}
                  error={!!(touchedFields.email && errors.email)}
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
                          <SvgIcon sx={{ fontSize: '16px' }}>
                            <Close />
                          </SvgIcon>
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
                <FormHelperText
                  sx={{ pl: 2 }}
                  error={!!errors.email}
                >
                  {errors.email?.message}
                </FormHelperText>
              </Stack>
              {showPasswordForm && (
                <Fade
                  in={showPasswordForm}
                  timeout={1000}
                >
                  <Stack>
                    <TextField
                      {...register('password')}
                      variant="outlined"
                      error={!!(touchedFields.password && errors.password)}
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
                              <SvgIcon>
                                {showPassword ? <Visibility /> : <VisibilityOff />}
                              </SvgIcon>
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                    {errors.password && (
                      <FormHelperText
                        error
                        sx={{ pl: 2 }}
                      >
                        {errors.password.message}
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
                    fullWidth
                    size="large"
                    type="submit"
                    variant="contained"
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
                    {...register('rememberMe')}
                    checked={watchedValues.rememberMe}
                    aria-label="remember me"
                    color="default"
                  />
                  <p>Remember me</p>
                </Stack>
                <Link
                  href="/auth/forgot-password"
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
}