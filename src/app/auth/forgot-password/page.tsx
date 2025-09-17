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
import React, { useState } from 'react';
import Alert from '@mui/material/Alert';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';

import { Seo } from 'src/components/seo';
import type { AuthContextType } from 'src/providers/auth/jwt';
import { useAuth } from 'src/lib/hooks/use-auth';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { usePageView } from 'src/lib/hooks/use-page-view';
import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import LoadingButton from '@mui/lab/LoadingButton';

interface Values {
  email: string;
  submit: null;
}

const initialValues: Values = {
  email: 'demo@augmentgroup.ai',
  submit: null,
};

const validationSchema = Yup.object({
  email: Yup.string().email('Invalid email address').max(255).required('Email address is required'),
});

const Page = () => {
  const isMounted = useMounted();
  const router = useRouter();
  const { forgotPassword } = useAuth<AuthContextType>();
  const [buttonLoading, setbuttonLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values, helpers): Promise<void> => {
      try {
        setbuttonLoading(true);
        
        // Call the forgot password API
        const response = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: values.email }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Failed to send reset password email');
        }

        if (isMounted()) {
          setEmailSent(true);
          setbuttonLoading(false);
          helpers.setStatus({ success: true });
        }
      } catch (err) {
        console.error(err);

        if (isMounted()) {
          setbuttonLoading(false);
          helpers.setStatus({ success: false });
          helpers.setErrors({ submit: err.message, email: err.message });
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
          alignItems="flex-start"
          mx="auto"
          sx={{ width: '50%' }}
        >
          {!emailSent ? (
            <>
              <Stack
                spacing={1}
                alignItems="flex-start"
              >
                <Typography
                  variant="h4"
                  sx={{ textAlign: 'left', fontWeight: 400 }}
                >
                  Reset your password
                </Typography>
                <Typography
                  sx={{ textAlign: 'left' }}
                  variant="body1"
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
                  {formik.errors.submit && (
                    <Alert 
                      severity="error" 
                      icon={<ErrorIcon />}
                      sx={{ width: '100%' }}
                    >
                      {formik.errors.submit}
                    </Alert>
                  )}
                  <>
                    <TextField
                      autoFocus
                      variant="outlined"
                      error={!!(formik.touched.email && formik.errors.email)}
                      fullWidth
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
                    // disabled={!formik.values.email || !!formik.errors.email || formik.isSubmitting}
                  >
                    <span>{formik.errors.submit ? 'Try Again' : 'Send Verification Code'}</span>
                  </LoadingButton>
                  <Button
                    disabled={formik.isSubmitting}
                    fullWidth
                    size="large"
                    type="submit"
                    variant="text"
                    href={paths.auth.login}
                  >
                    Back to login
                  </Button>
                </Stack>
              </form>
            </>
          ) : (
            <>
              <Stack
                spacing={3}
                alignItems="center"
                sx={{ width: '100%', textAlign: 'center' }}
              >
                <CheckCircleIcon 
                  sx={{ 
                    fontSize: 64, 
                    color: 'success.main' 
                  }} 
                />
                <Stack spacing={1}>
                  <Typography
                    variant="h4"
                    sx={{ fontWeight: 400 }}
                  >
                    Check your email
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{ color: 'text.secondary' }}
                  >
                    We've sent a password reset link to <strong>{formik.values.email}</strong>
                  </Typography>
                </Stack>
                <Alert 
                  severity="success" 
                  sx={{ width: '100%' }}
                >
                  Reset password link has been sent to your email address. Please check your inbox and follow the instructions to reset your password.
                </Alert>
                <Button
                  fullWidth
                  size="large"
                  variant="contained"
                  href={paths.auth.login}
                >
                  Back to login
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
