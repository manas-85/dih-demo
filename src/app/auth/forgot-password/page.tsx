'use client';

import { useFormik } from 'formik';
import * as Yup from 'yup';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import SvgIcon from '@mui/material/SvgIcon';
import ArrowLeftIcon from '@untitled-ui/icons-react/build/esm/ArrowLeft';
import Typography from '@mui/material/Typography';
import FormHelperText from '@mui/material/FormHelperText';
import React, { useState, useEffect, useRef } from 'react';
import Alert from '@mui/material/Alert';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import LockIcon from '@mui/icons-material/Lock';
import { useSearchParams } from 'next/navigation';
import type { AccountLockoutError } from '@/types/auth';

import { Seo } from 'src/components/seo';
import type { AuthContextType } from 'src/providers/auth/jwt';
import { useAuth } from 'src/lib/hooks/use-auth';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { usePageView } from 'src/lib/hooks/use-page-view';
import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import LoadingButton from '@mui/lab/LoadingButton';
import { authApi } from 'src/app/api/auth';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faKey } from '@fortawesome/pro-light-svg-icons';

interface Values {
  email: string;
  submit: null;
}

const initialValues: Values = {
  email: '',
  submit: null,
};

const validationSchema = Yup.object({
  email: Yup.string().email('Invalid email address').max(255).required('Email address is required'),
});

const Page = () => {
  const isMounted = useMounted();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { forgotPassword } = useAuth<AuthContextType>();
  const [buttonLoading, setbuttonLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [lockoutData, setLockoutData] = useState<AccountLockoutError | null>(null);
  const [remainingTime, setRemainingTime] = useState<{ minutes: number; seconds: number } | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  // Extract tenantId from URL query parameters
  const tenantId = searchParams.get('tenantId');

  // Countdown timer effect
  useEffect(() => {
    if (lockoutData) {
      // Initialize remaining time from lockout data
      setRemainingTime({
        minutes: lockoutData.remainingMinutes,
        seconds: lockoutData.remainingSeconds,
      });

      // Set up countdown interval
      countdownIntervalRef.current = setInterval(() => {
        setRemainingTime((prev) => {
          if (!prev) return null;

          let newSeconds = prev.seconds - 1;
          let newMinutes = prev.minutes;

          if (newSeconds < 0) {
            newMinutes = Math.max(0, newMinutes - 1);
            newSeconds = 59;
          }

          // Clear interval when countdown reaches zero
          if (newMinutes === 0 && newSeconds === 0) {
            if (countdownIntervalRef.current) {
              clearInterval(countdownIntervalRef.current);
              countdownIntervalRef.current = null;
            }
            setLockoutData(null);
            return null;
          }

          return { minutes: newMinutes, seconds: newSeconds };
        });
      }, 1000);
    }

    return () => {
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
        countdownIntervalRef.current = null;
      }
    };
  }, [lockoutData]);

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values, helpers): Promise<void> => {
      try {
        setbuttonLoading(true);
        
        // Call the forgot password API using authService
        await authApi.forgetPassword(values.email, tenantId ?? '');

        if (isMounted()) {
          setEmailSent(true);
          setbuttonLoading(false);
          helpers.setStatus({ success: true });
        }
      } catch (err: any) {
        console.error(err);

        if (isMounted()) {
          setbuttonLoading(false);
          
          // Check if this is a lockout error
          if (err?.isLockoutError && err?.lockoutData) {
            setLockoutData(err.lockoutData);
            helpers.setStatus({ success: false });
            helpers.setErrors({ submit: err.lockoutData.message, email: err.lockoutData.message });
          } else {
            helpers.setStatus({ success: false });
            const errorMessage = err instanceof Error ? err.message : 'Failed to send reset password email';
            helpers.setErrors({ submit: errorMessage, email: errorMessage });
          }
          helpers.setSubmitting(false);
        }
      }
    },
  });

  usePageView();

  return (
    <>
      <Seo title="Forgot Password" />
      <div style={{ width: '100%' }}>
        <Stack
          spacing={4}
          alignItems="center"
          textAlign="center"
        >
          {!emailSent ? (
            <>
              <Stack
                spacing={1}
              alignItems="center"
              >
                <Box sx={{ textAlign: 'center', width: '56px', height: '56px', backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.paper : theme.palette.common.white, my: '32px !important', border: '1px solid', borderColor: (theme) => theme.palette.divider, borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <FontAwesomeIcon icon={faKey} color='primary.main' size='xl' />
                </Box>
                <Typography
                  variant="h5"
                  sx={{fontWeight: 600, color: 'text.primary'}}
                >
                  Reset your password
                </Typography>
                <Typography
                  variant="body1"
                  sx={{color: 'text.secondary'}}
                >
                  Enter your email address and we will send you a code to reset your password.
                </Typography>
              </Stack>

              <form
                noValidate
                onSubmit={formik.handleSubmit}
                style={{ width: '100%' }}
              >
                <Stack
                  spacing={2}
                  sx={{ width: '100%' }}
                >
                  {lockoutData && remainingTime ? (
                    <Alert 
                      severity="warning" 
                      icon={<LockIcon />}
                      sx={{ width: '100%' }}
                    >
                      <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                        {lockoutData.message}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        Please try again in {remainingTime.minutes}:{remainingTime.seconds.toString().padStart(2, '0')}
                      </Typography>
                    </Alert>
                  ) : formik.errors.submit && !lockoutData ? (
                    <Alert 
                      severity="error" 
                      icon={<ErrorIcon />}
                      sx={{ width: '100%' }}
                    >
                      {formik.errors.submit}
                    </Alert>
                  ) : null}
                  <>
                    <TextField
                      autoFocus
                      variant="outlined"
                      error={!!(formik.touched.email && formik.errors.email)}
                      sx={{ backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.paper : theme.palette.common.white }}
                      fullWidth
                      disabled={!!lockoutData}
                      // helperText={formik.touched.email && formik.errors.email}
                      label="Email Address"
                      name="email"
                      onBlur={formik.handleBlur}
                      onChange={formik.handleChange}
                      type="email"
                      value={formik.values.email}
                    />
                    {formik.errors.email && (
                      <FormHelperText
                        error
                        sx={{ pl: 2 }}
                      >
                        Invalid email address
                      </FormHelperText>
                    )}
                  </>
                  <LoadingButton
                    fullWidth
                    size="large"
                    type="submit"
                    variant="contained"
                    onClick={() => {
                      formik.handleSubmit();
                    }}
                    loading={buttonLoading}
                    loadingPosition="end"
                    disabled={!!lockoutData || !formik.values.email || !!formik.errors.email || formik.isSubmitting}
                  >
                    <span>Send Verification Email</span>
                  </LoadingButton>
                  <Button
                    disabled={formik.isSubmitting}
                    fullWidth
                    size="large"
                    type="submit"
                    variant="text"
                    href={paths.auth.login}
                  >
                    Back to Login
                  </Button>
                </Stack>
              </form>
            </>
          ) : (
            <>
              <Stack
                spacing={4}
                alignItems="center"
                textAlign="center"
              >
                <Stack spacing={1} alignItems="center">
                <Box sx={{ textAlign: 'center', width: '56px', height: '56px', backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.paper : theme.palette.common.white, my: '32px !important', border: '1px solid', borderColor: (theme) => theme.palette.divider, borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    <FontAwesomeIcon icon={faEnvelope} color='primary.main' size='lg' />
                  </Box>
                  <Typography
                    variant="h5"
                    sx={{fontWeight: 600, color: 'text.primary'}}
                  >
                    Password reset email sent
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{color: 'text.secondary'}}
                  >
                    We've sent a password reset link to <strong>{formik.values.email}</strong>
                  </Typography>
                </Stack>
                <Alert 
                  severity="success" 
                  sx={{ width: '100%' }}
                >
                  If an account exists for this email, we’ll send a reset link. Please check your inbox and spam folder.
                </Alert>
                <Button
                  fullWidth
                  size="large"
                  variant="contained"
                  sx={{ marginTop: '16px !important' }}
                  href={paths.auth.login}
                >
                 Back to Login
                </Button>
                <Button
                  fullWidth
                  size="large"
                  type="submit"
                  variant="text"
                  sx={{ marginTop: '16px !important' }}
                >
                  Resend Email
                </Button>
              </Stack>
            </>
          )}
        </Stack>
      </div>
    </>
  );
};

export default Page;
