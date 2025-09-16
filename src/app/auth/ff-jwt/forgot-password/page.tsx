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

import { Seo } from 'src/components/seo';
import type { AuthContextType } from 'src/contexts/auth/jwt';
import { useAuth } from 'src/hooks/use-auth';
import { useMounted } from 'src/hooks/use-mounted';
import { usePageView } from 'src/hooks/use-page-view';
import { useRouter } from 'src/hooks/use-router';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import LoadingButton from '@mui/lab/LoadingButton';

interface Values {
  email: string;
  submit: null;
}

const initialValues: Values = {
  email: 'demo@getfieldforce.com',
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

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values, helpers): Promise<void> => {
      try {
        if (values.email !== initialValues.email) {
          // Set an error if the email does not match initialValues.email
          helpers.setErrors({ email: 'Invalid email address' });
          return;
        }
        await forgotPassword(values.email);

        if (isMounted()) {
          setbuttonLoading(true);
          const searchParams = new URLSearchParams({ username: values.email }).toString();
          const href = paths.auth.jwt.resetPassword + `?${searchParams}`;
          router.push(href);
        }
      } catch (err) {
        console.error(err);

        if (isMounted()) {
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
      <div>
        {/* <Box sx={{ mb: 4 }}>
          <Link
            color="text.primary"
            component={RouterLink}
            href={paths.auth.jwt.login}
            sx={{
              alignItems: 'center',
              display: 'inline-flex',
            }}
            underline="hover"
          >
            <SvgIcon sx={{ mr: 1 }}>
              <ArrowLeftIcon />
            </SvgIcon>
            <Typography variant="subtitle2">Back</Typography>
          </Link>
        </Box> */}
        <Stack
          //mt={!!formik.errors.email ? '2px' : '16px'}
          mt={'8px'}
          alignItems="center"
        >
          <Typography variant="h5">Reset your password</Typography>
          <Typography
            sx={{ textAlign: 'center' }}
            variant="body2"
          >
            Enter your email address and we will send you a code to reset your password.
          </Typography>
        </Stack>
        <form
          noValidate
          onSubmit={formik.handleSubmit}
        >
          <Stack
            spacing={2}
            my={7}
          >
            <Stack>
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
            </Stack>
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
            >
              <span>Send Instruction</span>
            </LoadingButton>
            {/* <Button
              disabled={formik.isSubmitting}
              fullWidth
              size="large"
              type="submit"
              variant="contained"
              onClick={() => {
                formik.handleSubmit();
                //router.push(paths.auth.jwt.resetPassword);
              }}
            >
              Send Instruction
            </Button> */}
          </Stack>
          <Button
            disabled={formik.isSubmitting}
            fullWidth
            size="large"
            type="submit"
            variant="text"
            href={paths.auth.jwt.login}
          >
            Back to login
          </Button>
        </form>
      </div>
    </>
  );
};

export default Page;
