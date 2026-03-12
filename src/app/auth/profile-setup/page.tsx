'use client';

import { useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Button,
  Chip,
  Divider,
  FormHelperText,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/pro-light-svg-icons';
import { Seo } from 'src/components/seo';
import { paths } from 'src/paths';
import { usePageView } from 'src/lib/hooks/use-page-view';

interface Values {
  firstName: string;
  lastName: string;
  companyName: string;
  submit: null;
}

const initialValues: Values = {
  firstName: '',
  lastName: '',
  companyName: '',
  submit: null,
};

const validationSchema = Yup.object({
  firstName: Yup.string().min(1, 'First name is required').required('First name is required'),
  lastName: Yup.string().min(1, 'Last name is required').required('Last name is required'),
  companyName: Yup.string().min(1, 'Company name is required').required('Company name is required'),
});

const Page = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const theme = useTheme();
  const email = searchParams.get('email') || '';
  const [currentStep, setCurrentStep] = useState(1);

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values, helpers): Promise<void> => {
      try {
        if (currentStep === 1) {
          // Move to step 2 (company name)
          setCurrentStep(2);
          helpers.setSubmitting(false);
        } else {
          // Final step - complete profile setup
          console.log('Profile setup completed for email:', email);
          console.log('First name:', values.firstName);
          console.log('Last name:', values.lastName);
          console.log('Company name:', values.companyName);

          // For now, just redirect to dashboard
          // In a real app, you would save the profile data here
          router.push(paths.dashboard.index);
        }
      } catch (err) {
        console.error(err);
        helpers.setStatus({ success: false });
        helpers.setErrors({ submit: 'Profile setup failed. Please try again.' });
        helpers.setSubmitting(false);
      }
    },
  });

  usePageView();

  const handleBack = () => {
    if (currentStep === 2) {
      setCurrentStep(1);
    }
  };

  return (
    <>
      <Seo title="Profile Setup" />
      <div style={{ width: '100%' }}>
        <form onSubmit={formik.handleSubmit}>
          <Chip
            label={`${currentStep} of 2`}
            size="small"
            sx={{
              backgroundColor: (theme) => theme.palette.action.hover,
              color: 'text.primary',
              fontWeight: 'medium',
              borderRadius: '6px',
            }}
          />
          <Stack
            spacing={4}
            alignItems="flex-start"
            sx={{ width: '100%', height: '214px' }}
          >
            {/* Progress Indicator */}

            {/* Dynamic Title and Content */}
            {currentStep === 1 ? (
              <>
                {/* Step 1: Name */}
                <Typography
                  variant="h4"
                  sx={{
                    fontWeight: 'bold',
                    color: 'text.primary',
                    mb: 1,
                    textAlign: 'center',
                    width: '100%',
                  }}
                >
                  Welcome, what's your name?
                </Typography>

                {/* Form Fields */}
                <Stack
                  spacing={3}
                  sx={{ width: '100%' }}
                >
                  {/* First Name Field */}
                  <Stack spacing={1}>
                    <TextField
                      fullWidth
                      label="First name"
                      name="firstName"
                      value={formik.values.firstName}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={!!(formik.touched.firstName && formik.errors.firstName)}
                      helperText={formik.touched.firstName && formik.errors.firstName}
                      placeholder="Enter your first name"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: (theme) => theme.palette.action.hover,
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main',
                          },
                        },
                      }}
                    />
                  </Stack>

                  {/* Last Name Field */}
                  <Stack spacing={1}>
                    <TextField
                      fullWidth
                      label="Last name"
                      name="lastName"
                      value={formik.values.lastName}
                      onChange={formik.handleChange}
                      onBlur={formik.handleBlur}
                      error={!!(formik.touched.lastName && formik.errors.lastName)}
                      helperText={formik.touched.lastName && formik.errors.lastName}
                      placeholder="Enter your last name"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: (theme) => theme.palette.action.hover,
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main',
                          },
                        },
                      }}
                    />
                  </Stack>
                </Stack>
              </>
            ) : (
              <>
                {/* Step 2: Company Name */}
                <Stack
                  spacing={1}
                  sx={{ width: '100%' }}
                >
                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 'bold',
                      color: 'text.primary',
                      textAlign: 'center',
                      width: '100%',
                    }}
                  >
                    What is your company's name?
                  </Typography>

                  <Typography
                    variant="body1"
                    sx={{
                      color: 'text.secondary',
                      mb: 4,
                      textAlign: 'center',
                      width: '100%',
                    }}
                  >
                    We'll use your company name to make things feel more familiar.
                  </Typography>
                </Stack>

                {/* Company Name Field */}
                <Stack
                  spacing={1}
                  sx={{ width: '100%' }}
                >
                  <TextField
                    fullWidth
                    label="Company name"
                    name="companyName"
                    value={formik.values.companyName}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    error={!!(formik.touched.companyName && formik.errors.companyName)}
                    helperText={formik.touched.companyName && formik.errors.companyName}
                    placeholder="Enter your company name"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        backgroundColor: (theme) => theme.palette.action.hover,
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'primary.main',
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'primary.main',
                          borderWidth: 2,
                        },
                      },
                    }}
                  />
                </Stack>
              </>
            )}

            {/* Error Display */}
            {formik.errors.submit && <FormHelperText error>{formik.errors.submit}</FormHelperText>}

            {/* Next Button */}
          </Stack>

            <Divider sx={{ width: '100%', mt: 2 }} />

          <Stack
            direction="row"
            display="flex"
            justifyContent={currentStep === 2 ? 'space-between' : 'flex-end'}
            sx={{ width: '100%', mt: 2 }}
          >
            {currentStep === 2 && (
              <Button
                onClick={handleBack}
                sx={{
                  p: 1,
                  '&:hover': {
                    backgroundColor: (theme) => theme.palette.action.hover,
                  },
                }}
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={1}
                >
                  <FontAwesomeIcon icon={faArrowLeft} />
                  Back
                </Stack>
              </Button>
            )}
            <Button
              variant="contained"
              type="submit"
              disabled={
                currentStep === 1
                  ? !formik.values.firstName || !formik.values.lastName || formik.isSubmitting
                  : !formik.values.companyName || formik.isSubmitting
              }
              sx={{
                py: 1.5,
                px: 4,
                minWidth: 120,
                '&:disabled': {
                  backgroundColor: (theme) => theme.palette.action.disabledBackground,
                  color: (theme) => theme.palette.action.disabled,
                },
              }}
            >
              {currentStep === 2 ? 'Complete' : 'Next'}
            </Button>
          </Stack>
        </form>
      </div>
    </>
  );
};

export default Page;
