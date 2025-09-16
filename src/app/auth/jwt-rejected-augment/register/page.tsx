'use client';

import * as Yup from 'yup';
import { useFormik } from 'formik';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Divider from '@mui/material/Divider';
import { useTheme } from '@mui/material/styles';

import { RouterLink } from 'src/components/router-link';
import { Seo } from 'src/components/seo';
import type { AuthContextType } from 'src/contexts/auth/jwt';
import { useAuth } from 'src/hooks/use-auth';
import { useMounted } from 'src/hooks/use-mounted';
import { usePageView } from 'src/hooks/use-page-view';
import { useRouter } from 'src/hooks/use-router';
import { useSearchParams } from 'src/hooks/use-search-params';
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
  const searchParams = useSearchParams();
  const returnTo = searchParams.get('returnTo');
  const { signUp } = useAuth<AuthContextType>();
  const theme = useTheme();
  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values, helpers): Promise<void> => {
      try {
        console.log('Form submitted with values:', values);
        console.log('Form validation passed, proceeding with navigation...');
        
        // For now, just route to verification page with email parameter
        // In a real app, you would send the verification email here
        if (isMounted()) {
          const verifyUrl = `${paths.auth.jwt.verify}?email=${encodeURIComponent(values.email)}`;
          console.log('Navigating to:', verifyUrl);
          await router.push(verifyUrl);
          console.log('Navigation completed');
        } else {
          console.log('Component not mounted, skipping navigation');
        }
      } catch (err) {
        console.error('Error during form submission:', err);

        if (isMounted()) {
          helpers.setStatus({ success: false });
          helpers.setErrors({ submit: err.message });
          helpers.setSubmitting(false);
        }
      }
    },
  });

  usePageView();

  return (
    <>
      <Seo title="Register" />
      <div
        style={{
          width: '70%',
        }}
      >
        <form
          noValidate
          onSubmit={formik.handleSubmit}
        >
          <Stack spacing={3}>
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
            <Stack spacing={2}>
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
                Sign up with Microsoft
              </Button>

              {/* Apple Sign Up
              <Button
                fullWidth
                size="large"
                variant="outlined"
                startIcon={
                  <Box
                    component="img"
                    src={
                      theme.palette.mode === 'dark'
                        ? '/assets/accounts-logo/apple-white.png'
                        : '/assets/accounts-logo/apple.png'
                    }
                    alt="Apple"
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
                Sign up with Apple
              </Button> */}
            </Stack>

            {/* Divider */}
            <Divider
              sx={{
                color: (theme) => theme.palette.grey[500],
                '&:before, &:after': { borderColor: (theme) => theme.palette.grey[300] },
              }}
            >
              <Typography px={2}>OR</Typography>
            </Divider>

            {/* Email Field */}
            <Stack spacing={1}>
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
            <Button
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
                  backgroundColor: 'grey.300',
                  color: 'grey.500',
                },
              }}
            >
              Verify Email &gt;
            </Button>
          </Stack>
        </form>
      </div>
    </>
  );
};

export default Page;
