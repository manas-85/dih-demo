'use client';

import { useCallback, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  FormHelperText,
  IconButton,
  InputAdornment,
  Link as MuiLink,
  Stack,
  SvgIcon,
  TextField,
  Typography,
} from '@mui/material';
import { Seo } from 'src/components/seo';
import { paths } from 'src/paths';
import { usePageView } from 'src/hooks/use-page-view';
import { useAuth } from 'src/hooks/use-auth';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/pro-light-svg-icons';
import LoadingButton from '@mui/lab/LoadingButton';

interface Values {
  password: string;
  submit: null;
}

const initialValues: Values = {
  password: '',
  submit: null,
};

const validationSchema = Yup.object({
  password: Yup.string()
    .min(12, 'Password must be at least 12 characters')
    .matches(/[a-z]/, 'Password must contain at least one lowercase character')
    .matches(/[A-Z]/, 'Password must contain at least one uppercase character')
    .matches(
      /[0-9\s\W]/,
      'Password must contain at least one number, symbol or whitespace character'
    )
    .required('Password is required'),
});

const Page = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const theme = useTheme();
  const { signUp } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const email = searchParams.get('email') || '';

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values, helpers): Promise<void> => {
      try {
        // Here you would typically create the user account with the password
        console.log('Creating password for email:', email);
        console.log('Password:', values.password);

        // Redirect to profile setup page
        router.push(`${paths.auth.jwt.profileSetup}?email=${encodeURIComponent(email)}`);
      } catch (err) {
        console.error(err);
        helpers.setStatus({ success: false });
        helpers.setErrors({ submit: 'Password creation failed. Please try again.' });
        helpers.setSubmitting(false);
      }
    },
  });

  usePageView();

  const handleShowPassword = useCallback(() => {
    setShowPassword((prev) => !prev);
  }, []);

  // Password validation checks
  const password = formik.values.password;
  const hasMinLength = password.length >= 12;
  const hasLowercase = /[a-z]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumberSymbol = /[0-9\s\W]/.test(password);

  const isPasswordValid = hasMinLength && hasLowercase && hasUppercase && hasNumberSymbol;

  return (
    <>
      <Seo title="Create your password" />
      <div style={{ width: '70%' }}>
        <form onSubmit={formik.handleSubmit}>
          <Stack
            spacing={4}
            alignItems="center"
          >
            {/* Title */}
            <Stack
              spacing={1}
              alignItems="center"
            >
              <Typography
                variant="h4"
                sx={{ textAlign: 'center', fontWeight: 'bold' }}
              >
                Create your password
              </Typography>
            </Stack>

            {/* Password Form Content */}
            <Stack spacing={3} sx={{ width: '100%' }}>
              {/* Password Field */}
              <Stack spacing={1} >
                <TextField
                  fullWidth
                  variant="outlined"
                  label="Password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={formik.values.password}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={!!(formik.touched.password && formik.errors.password)}
                  helperText={formik.touched.password && formik.errors.password}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={handleShowPassword}
                          edge="end"
                          size="small"
                        >
                          <SvgIcon>
                            <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                          </SvgIcon>
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Stack>

              {/* Password Requirements */}
              <Stack pl={1  } spacing={1}>
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 'medium', mb: 1 }}
                >
                  Password requirements:
                </Typography>
                <Stack spacing={0.5}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box
                      sx={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        border: '2px solid',
                        borderColor: hasMinLength ? theme.palette.success.main : 'grey.300',
                        backgroundColor: hasMinLength ? theme.palette.success.main : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {hasMinLength && (
                        <Box
                          sx={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            backgroundColor: 'white',
                          }}
                        />
                      )}
                    </Box>
                    <Typography
                      variant="body2"
                      sx={{
                        color: hasMinLength ? theme.palette.success.main : 'text.secondary',
                      }}
                    >
                      At least 12 characters
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box
                      sx={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        border: '2px solid',
                        borderColor: hasLowercase ? theme.palette.success.main : 'grey.300',
                        backgroundColor: hasLowercase ? theme.palette.success.main : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {hasLowercase && (
                        <Box
                          sx={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            backgroundColor: 'white',
                          }}
                        />
                      )}
                    </Box>
                    <Typography
                      variant="body2"
                      sx={{
                        color: hasLowercase ? theme.palette.success.main : 'text.secondary',
                      }}
                    >
                      One lowercase character
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box
                      sx={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        border: '2px solid',
                        borderColor: hasUppercase ? theme.palette.success.main : 'grey.300',
                        backgroundColor: hasUppercase ? theme.palette.success.main : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {hasUppercase && (
                        <Box
                          sx={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            backgroundColor: 'white',
                          }}
                        />
                      )}
                    </Box>
                    <Typography
                      variant="body2"
                      sx={{
                        color: hasUppercase ? theme.palette.success.main : 'text.secondary',
                      }}
                    >
                      One uppercase character
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box
                      sx={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        border: '2px solid',
                        borderColor: hasNumberSymbol ? theme.palette.success.main : 'grey.300',
                        backgroundColor: hasNumberSymbol
                          ? theme.palette.success.main
                          : 'transparent',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {hasNumberSymbol && (
                        <Box
                          sx={{
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            backgroundColor: 'white',
                          }}
                        />
                      )}
                    </Box>
                    <Typography
                      variant="body2"
                      sx={{
                        color: hasNumberSymbol ? theme.palette.success.main : 'text.secondary',
                      }}
                    >
                      One number, symbol or whitespace character
                    </Typography>
                  </Box>
                </Stack>
              </Stack>

              {/* Error Display */}
              {formik.errors.submit && (
                <FormHelperText error>{formik.errors.submit}</FormHelperText>
              )}

              <Divider sx={{ width: '100%' }} />

              {/* Submit Button */}
              <Stack
                direction="row"
                display="flex"
                justifyContent="center"
                sx={{ width: '100%' }}
              >
                <LoadingButton
                  variant="contained"
                  type="submit"
                  disabled={!isPasswordValid || formik.isSubmitting}
                  sx={{
                    py: 1.5,
                    px: 4,
                    '&:disabled': {
                      backgroundColor: 'grey.300',
                      color: 'grey.500',
                    },
                  }}
                >
                  Create Password
                </LoadingButton>
              </Stack>
            </Stack>
          </Stack>
        </form>
      </div>
    </>
  );
};

export default Page;