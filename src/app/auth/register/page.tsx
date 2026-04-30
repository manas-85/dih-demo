'use client';

import * as Yup from 'yup';
import { useFormik } from 'formik';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LoadingButton from '@mui/lab/LoadingButton';
import { useState } from 'react';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import { useTheme } from '@mui/material/styles';

import { RouterLink } from 'src/components/router-link';
import { Seo } from 'src/components/seo';
import type { AuthContextType } from 'src/providers/auth/jwt';
import { useAuth } from 'src/lib/hooks/use-auth';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { usePageView } from 'src/lib/hooks/use-page-view';
import { useRouter } from 'src/lib/hooks/use-router';
import { useSearchParams } from 'src/lib/hooks/use-search-params';
import { paths } from 'src/paths';

interface Values {
  email: string;
  submit: null;
}

const initialValues: Values = {
  email: '',
  submit: null,
};

const validationSchema = Yup.object({
  email: Yup.string().email('Must be a valid email').max(255).required('Email is required'),
});

const Page = () => {
  const isMounted = useMounted();
  const router = useRouter();
  const [buttonLoading, setButtonLoading] = useState(false);
  const searchParams = useSearchParams();
  const returnTo = searchParams.get('returnTo');
  const { signUp } = useAuth<AuthContextType>();
  const theme = useTheme();
  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values, helpers): Promise<void> => {
      setButtonLoading(true);
      try {
        console.log('Form submitted with values:', values);
        console.log('Form validation passed, proceeding with navigation...');

        // For now, just route to verification page with email parameter
        // In a real app, you would send the verification email here
        if (isMounted()) {
          const verifyUrl = `${paths.auth.verify}?email=${encodeURIComponent(values.email)}`;
          console.log('Navigating to:', verifyUrl);
          await router.push(verifyUrl);
          console.log('Navigation completed');
          // Don't set loading to false here as we're navigating away
        } else {
          console.log('Component not mounted, skipping navigation');
          setButtonLoading(false);
        }
      } catch (err) {
        console.error('Error during form submission:', err);
        setButtonLoading(false);

        if (isMounted()) {
          helpers.setStatus({ success: false });
          const errorMessage = err instanceof Error ? err.message : 'Registration failed. Please try again.';
          helpers.setErrors({ submit: errorMessage });
          helpers.setSubmitting(false);
        }
      }
    },
  });

  usePageView();

  return (
    <>
      <Seo title="Register" />

      <form
        noValidate
        onSubmit={formik.handleSubmit}
        style={{ width: '100%' }}
      >
        <Stack
          display="flex"
          direction="column"
          spacing={3}
          alignItems="center"
          justifyContent="center"
          mx="auto"
          sx={{ width: { xs: '100%', sm: '80%', md: '70%' } }}
        >
          {/* Title */}
          <Stack
            spacing={1}
            alignItems="center"
          >
            <Typography
              variant="h4"
              sx={{
                fontWeight: 'bold',
                textAlign: 'center',
                color: 'text.primary',
              }}
            >
              Create your account
            </Typography>
            {/* <Typography
                variant="body2"
                sx={{
                  textAlign: 'center',
                  color: 'text.secondary',
                }}
              >
                Lorem ipsum dolor sit amet consectetur, adipisicing elit. Cupiditate, perspiciatis.
              </Typography> */}
          </Stack>

          {/* Social Login Buttons */}
          <Stack
            spacing={2}
            sx={{ width: '100%' }}
          >
            {/* Google Sign Up */}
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
                borderColor: (theme) => theme.palette.divider,
                position: 'relative',
                '&:hover': {
                  borderColor: (theme) => theme.palette.action.hover,
                  backgroundColor: (theme) => theme.palette.action.hover,
                },
                '& .MuiButton-startIcon': {
                  position: 'absolute',
                  left: 16,
                },
              }}
            >
              Continue with Google
            </Button>

            {/* Microsoft Sign Up */}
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
                borderColor: (theme) => theme.palette.divider,
                position: 'relative',
                '&:hover': {
                  borderColor: (theme) => theme.palette.action.hover,
                  backgroundColor: (theme) => theme.palette.action.hover,
                },
                '& .MuiButton-startIcon': {
                  position: 'absolute',
                  left: 16,
                },
              }}
            >
              Sign up with Microsoft
            </Button>
          </Stack>

           {/* Divider */}
           <Divider
             sx={{
               color: 'text.secondary',
               '&:before, &:after': { borderColor: (theme) => theme.palette.divider },
               width: '100%',
             }}
           >
             <Typography px={2} sx={{ color: 'text.secondary' }}>OR</Typography>
           </Divider>

          {/* Email Field */}
          <Stack
            spacing={1}
            sx={{ width: '100%' }}
          >
            <Typography
              variant="body2"
              sx={{ fontWeight: 500, color: 'text.primary' }}
            >
              Email Address
            </Typography>
            <TextField
              error={!!(formik.touched.email && formik.errors.email)}
              fullWidth
              helperText={formik.touched.email && formik.errors.email}
              name="email"
              onBlur={formik.handleBlur}
              onChange={formik.handleChange}
              type="email"
              value={formik.values.email}
              variant="standard"
              sx={{
                '& .MuiInput-underline:after': {
                  borderBottomColor: theme.palette.primary.main,
                },
              }}
            />
          </Stack>

          {/* Verify Button */}
          <LoadingButton
            loading={buttonLoading}
            loadingPosition="end"
            disabled={formik.isSubmitting || !formik.values.email}
            fullWidth
            size="large"
            type="submit"
            variant="contained"
            onClick={() => {
              console.log('Button clicked, formik values:', formik.values);
              console.log('Formik errors:', formik.errors);
              console.log('Formik touched:', formik.touched);
              console.log('Formik isValid:', formik.isValid);
              console.log('Formik isSubmitting:', formik.isSubmitting);
              formik.handleSubmit();
            }}
            sx={{
              py: 1.5,
              '&:disabled': {
                backgroundColor: (theme) => theme.palette.action.disabledBackground,
                color: (theme) => theme.palette.action.disabled,
              },
            }}
          >
            Verify Email
          </LoadingButton>
        </Stack>
      </form>
    </>
  );
};

export default Page;
