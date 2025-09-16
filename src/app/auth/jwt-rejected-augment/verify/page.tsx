'use client';

import * as Yup from 'yup';
import { useFormik } from 'formik';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useTheme } from '@mui/material/styles';
import { useState, useRef, useEffect, useCallback } from 'react';

import { RouterLink } from 'src/components/router-link';
import { Seo } from 'src/components/seo';
import { usePageView } from 'src/hooks/use-page-view';
import { useRouter } from 'src/hooks/use-router';
import { useSearchParams } from 'src/hooks/use-search-params';
import { paths } from 'src/paths';
import { Divider } from '@mui/material';

interface Values {
  verificationCode: string;
  submit: null;
}

const initialValues: Values = {
  verificationCode: '',
  submit: null,
};

const validationSchema = Yup.object({
  verificationCode: Yup.string()
    .length(6, 'Verification code must be 6 digits')
    .matches(/^\d+$/, 'Verification code must contain only numbers')
    .required('Verification code is required'),
});

const Page = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email') || 'jahanzaib.work321@gmail.com';
  const theme = useTheme();
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [showError, setShowError] = useState(false);
  const [showResendMessage, setShowResendMessage] = useState(false);
  const [countdown, setCountdown] = useState(5); // 5 seconds countdown
  const [canResend, setCanResend] = useState(false);
  const [isCodeVerified, setIsCodeVerified] = useState(false);
  const [showWrongCodeError, setShowWrongCodeError] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const errorTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);

  // Debug logging
  console.log('Verification page loaded with email:', email);
  console.log('Search params:', searchParams.toString());

  // Helper function to verify code
  const verifyCode = (verificationCode: string) => {
    console.log('Verifying code:', verificationCode, 'Length:', verificationCode.length);
    
    if (verificationCode.length === 6) {
      // Clear any existing errors
      formik.setErrors({});
      setShowError(false);
      setShowWrongCodeError(false);

      // Check if code is correct (hardcoded 123456)
      if (verificationCode === '123456') {
        // Success - enable Next button
        console.log('Code is correct, enabling Next button');
        setIsCodeVerified(true);
      } else {
        // Wrong code - show error message and disable Next button
        console.log('Code is wrong, showing error and disabling Next button');
        setIsCodeVerified(false);
        setShowWrongCodeError(true);
        formik.setErrors({ 
          verificationCode: 'This code is wrong or it has expired.' 
        });
        console.log('Formik errors set:', formik.errors);
      }
    } else {
      // Incomplete code - disable Next button
      console.log('Code incomplete, disabling Next button');
      setIsCodeVerified(false);
      setShowWrongCodeError(false);
    }
  };

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values, helpers): Promise<void> => {
      try {
        console.log('Verification code:', values.verificationCode);

        // Check if code is complete
        if (values.verificationCode.length !== 6) {
          setShowError(true);
          helpers.setErrors({ verificationCode: 'Please enter a complete 6-digit code' });
          return;
        }

        // If we reach here, the auto-verification in handleCodeChange should have already handled it
        // But just in case, we'll check again
        if (values.verificationCode === '123456') {
          router.push(`${paths.auth.jwt.createPassword}?email=${encodeURIComponent(email)}`);
        } else {
          // Wrong code - show error message
          helpers.setErrors({ 
            verificationCode: 'This code is wrong or it has expired.' 
          });
        }
      } catch (err) {
        console.error(err);
        helpers.setStatus({ success: false });
        helpers.setErrors({ submit: 'Verification failed. Please try again.' });
        helpers.setSubmitting(false);
      }
    },
  });

  usePageView();

  // Function to handle delayed error display
  const handleDelayedError = useCallback(() => {
    // Clear any existing timeout
    if (errorTimeoutRef.current) {
      clearTimeout(errorTimeoutRef.current);
    }

    // Set new timeout for 5 seconds
    errorTimeoutRef.current = setTimeout(() => {
      const currentCode = code.join('');
      if (currentCode.length > 0 && currentCode.length < 6) {
        setShowError(true);
      }
    }, 5000);
  }, [code]);

  // Effect to handle delayed error when code changes
  useEffect(() => {
    const currentCode = code.join('');

    // If code is complete (6 digits), hide error
    if (currentCode.length === 6) {
      setShowError(false);
      if (errorTimeoutRef.current) {
        clearTimeout(errorTimeoutRef.current);
      }
      return;
    }

    // If code is empty, hide error and clear timeout
    if (currentCode.length === 0) {
      setShowError(false);
      if (errorTimeoutRef.current) {
        clearTimeout(errorTimeoutRef.current);
      }
      return;
    }

    // If code is incomplete (1-5 digits), start delayed error timer
    if (currentCode.length > 0 && currentCode.length < 6) {
      handleDelayedError();
    }
  }, [code, handleDelayedError]);

  // Countdown timer effect
  useEffect(() => {
    if (countdown > 0) {
      countdownRef.current = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
    } else {
      setCanResend(true);
    }

    return () => {
      if (countdownRef.current) {
        clearTimeout(countdownRef.current);
      }
    };
  }, [countdown]);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (errorTimeoutRef.current) {
        clearTimeout(errorTimeoutRef.current);
      }
      if (countdownRef.current) {
        clearTimeout(countdownRef.current);
      }
    };
  }, []);

  const handleCodeChange = (index: number, value: string) => {
    if (value.length > 1) return; // Prevent multiple characters

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    // Update formik value
    const verificationCode = newCode.join('');
    formik.setFieldValue('verificationCode', verificationCode);

    // Auto-focus next input
    if (value && index < 5) {
      // Use setTimeout to ensure the state update has completed
      setTimeout(() => {
        inputRefs.current[index + 1]?.focus();
      }, 0);
    }

    // Auto-verify when all 6 digits are entered
    verifyCode(verificationCode);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace') {
      if (!code[index] && index > 0) {
        // If current field is empty, move to previous field
        inputRefs.current[index - 1]?.focus();
      } else if (code[index]) {
        // If current field has value, clear it first
        const newCode = [...code];
        newCode[index] = '';
        setCode(newCode);
        formik.setFieldValue('verificationCode', newCode.join(''));
      }
    } else if (e.key === 'Enter') {
      // Check if we have a complete 6-digit code and auto-verify
      const verificationCode = code.join('');
      verifyCode(verificationCode);
      
      // If code is verified and correct, redirect to create password page
      if (verificationCode.length === 6 && verificationCode === '123456') {
        router.push(`${paths.auth.jwt.createPassword}?email=${encodeURIComponent(email)}`);
      } else if (verificationCode.length < 6) {
        // Submit form when Enter is pressed (for incomplete codes)
        formik.handleSubmit();
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newCode = [...code];

    for (let i = 0; i < pastedData.length && i < 6; i++) {
      newCode[i] = pastedData[i];
    }

    setCode(newCode);
    const verificationCode = newCode.join('');
    formik.setFieldValue('verificationCode', verificationCode);

    // Focus the next empty input or the last input
    const nextEmptyIndex = newCode.findIndex((digit, idx) => !digit && idx < 6);
    const focusIndex = nextEmptyIndex !== -1 ? nextEmptyIndex : 5;
    inputRefs.current[focusIndex]?.focus();

    // Auto-verify when all 6 digits are pasted
    verifyCode(verificationCode);
    
    // If code is verified and correct, redirect to create password page
    if (verificationCode.length === 6 && verificationCode === '123456') {
      router.push(`${paths.auth.jwt.createPassword}?email=${encodeURIComponent(email)}`);
    }
  };

  const handleResend = () => {
    if (canResend) {
      console.log('Resending verification code...');
      // Reset countdown
      setCountdown(5);
      setCanResend(false);
      // Here you would typically trigger the resend email API call
    }
  };

  const handleSendNewCode = () => {
    console.log('Sending new verification code...');
    // Reset to initial state
    setShowResendMessage(false);
    setCountdown(5);
    setCanResend(false);
    setCode(['', '', '', '', '', '']);
    formik.setFieldValue('verificationCode', '');
    formik.setErrors({});
    setShowError(false);
    setIsCodeVerified(false);
    setShowWrongCodeError(false);
    // Here you would typically trigger the send new code API call
  };

  return (
    <>
      <Seo title="Verify Email" />
      <div
        style={{
          width: '70%',
        }}
      >
        <form
          noValidate
          onSubmit={formik.handleSubmit}
          style={{
            width: '100%',
          }}
        >
          <Stack
            spacing={4}
            alignItems="center"
          >
            {/* Title */}
            <Stack
              spacing={2}
              alignItems="center"
            >
              {!showResendMessage ? (
                <>
                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 'bold',
                      textAlign: 'center',
                      color: 'text.primary',
                    }}
                  >
                    Check your email
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      textAlign: 'center',
                      color: 'text.secondary',
                    }}
                  >
                    We've sent your verification link to <strong>{email}</strong>
                  </Typography>
                </>
              ) : (
                <>
                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 'bold',
                      textAlign: 'center',
                      color: 'text.primary',
                    }}
                  >
                    Don't see the confirmation email?
                  </Typography>
                  <Typography
                    variant="body1"
                    sx={{
                      textAlign: 'center',
                      color: 'text.secondary',
                      width: '90%',
                    }}
                  >
                    We've sent it to <strong>{email}</strong>. Try checking again in a minute, check
                    your spam folder, or{' '}
                    <Link
                      component={RouterLink}
                      href={paths.auth.jwt.register}
                      type="button"
                      sx={{
                        fontWeight: 'bold',
                        color: theme.palette.primary.main,
                        textDecoration: 'none',
                        '&:hover': {
                          textDecoration: 'underline',
                        },
                      }}
                      onClick={() => {
                        console.log('Request another email');
                        // Here you would typically trigger another email send
                      }}
                    >
                      request another email here
                    </Link>
                    .
                  </Typography>
                </>
              )}
            </Stack>

            {/* Verification Code Input */}
            <Stack
              spacing={2}
              alignItems="center"
            >
              <Typography
                variant="body2"
                sx={{ fontWeight: 500, color: 'text.primary' }}
              >
                Verification code
              </Typography>

              <Stack
                direction="row"
                spacing={2}
                justifyContent="center"
                alignItems="center"
                sx={{ width: '100%' }}
              >
                {code.map((digit, index) => (
                  <TextField
                    key={index}
                    inputRef={(el) => (inputRefs.current[index] = el)}
                    value={digit}
                    onChange={(e) => handleCodeChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={handlePaste}
                    inputProps={{
                      maxLength: 1,
                      style: {
                        textAlign: 'center',
                        fontSize: '24px',
                        fontWeight: 'bold',
                      },
                    }}
                    sx={{
                      width: '50px',
                      '& .MuiOutlinedInput-root': {
                        '& fieldset': {
                          borderColor: 'grey.300',
                        },
                        '&:hover fieldset': {
                          borderColor: 'grey.400',
                        },
                        '&.Mui-focused fieldset': {
                          borderColor: theme.palette.primary.main,
                        },
                      },
                    }}
                  />
                ))}
              </Stack>

              {/* Simple Wrong Code Error Display */}
              {showWrongCodeError && (
                <Stack
                  spacing={1}
                  alignItems="center"
                  sx={{ mt: 2 }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      textAlign: 'center',
                      color: 'error.main',
                      display: 'flex',
                      justifyContent: 'center',
                      gap: 0.5,
                      alignItems: 'center',
                    }}
                  >
                    This code is wrong or it has expired.{' '}
                    <Link
                      component="button"
                      type="button"
                      sx={{
                        fontWeight: 'bold',
                        color: theme.palette.primary.main,
                        textDecoration: 'none',
                        '&:hover': {
                          textDecoration: 'underline',
                        },
                      }}
                      onClick={handleSendNewCode}
                    >
                      Send a new code
                    </Link>
                  </Typography>
                </Stack>
              )}

              {/* Error Display */}
              {showError && (
                <Typography
                  variant="caption"
                  color="error"
                  sx={{ textAlign: 'center' }}
                >
                  Verification code must be 6 digits
                </Typography>
              )}

              {/* Wrong Code Error with Send New Code Link */}
              {(() => {
                console.log('Error display check:', {
                  hasError: !!formik.errors.verificationCode,
                  errorText: formik.errors.verificationCode,
                  includesCheck: formik.errors.verificationCode?.includes('This code is wrong')
                });
                return formik.errors.verificationCode && formik.errors.verificationCode.includes('This code is wrong');
              })() && (
                <Stack
                  spacing={1}
                  alignItems="center"
                  sx={{ mt: 2 }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      textAlign: 'center',
                      color: 'error.main',
                      display: 'flex',
                      justifyContent: 'center',
                      gap: 0.5,
                      alignItems: 'center',
                    }}
                  >
                    This code is wrong or it has expired.{' '}
                    <Link
                      component="button"
                      type="button"
                      sx={{
                        fontWeight: 'bold',
                        color: theme.palette.primary.main,
                        textDecoration: 'none',
                        '&:hover': {
                          textDecoration: 'underline',
                        },
                      }}
                      onClick={handleSendNewCode}
                    >
                      Send a new code
                    </Link>
                  </Typography>
                </Stack>
              )}

              {/* Countdown and Resend Section - Hide when countdown reaches 0 */}
              {countdown > 0 && (
                <Stack
                  spacing={1}
                  alignItems="center"
                  sx={{ mt: 2 }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      textAlign: 'center',
                      color: 'text.secondary',
                    }}
                  >
                    Get another code in {countdown}s
                  </Typography>
                </Stack>
              )}

              {/* Resend link when countdown ends and in resend message state */}
              {showResendMessage && canResend && (
                <Stack
                  spacing={1}
                  alignItems="center"
                  sx={{ mt: 2 }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      textAlign: 'center',
                      color: 'text.secondary',
                    }}
                  >
                    Get another code -{' '}
                    <Link
                      component="button"
                      type="button"
                      sx={{
                        fontWeight: 'bold',
                        color: theme.palette.primary.main,
                        textDecoration: 'none',
                        '&:hover': {
                          textDecoration: 'underline',
                        },
                      }}
                      onClick={handleResend}
                    >
                      Resend code
                    </Link>
                  </Typography>
                </Stack>
              )}

              {/* Action Links - Only show after countdown ends in initial state */}
              {!showResendMessage && canResend && (
                <Stack
                  spacing={1}
                  alignItems="center"
                  sx={{ mt: 2 }}
                >
                <Typography
                  variant="body2"
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: 0.5,
                    alignItems: 'center',
                    textAlign: 'center',
                    color: 'text.secondary',
                  }}
                >
                  Didn't get the code?{' '}
                  <Link
                    component="button"
                    type="button"
                    sx={{
                      fontWeight: 'bold',
                      color: theme.palette.primary.main,
                      textDecoration: 'none',
                      '&:hover': {
                        textDecoration: 'underline',
                      },
                    }}
                    onClick={() => {
                      // Handle resend email
                      console.log('Resend email');
                      setShowResendMessage(true);
                      handleResend();
                    }}
                  >
                    Resend
                  </Link>
                  {' or '}
                  <Link
                    component={RouterLink}
                    href={paths.auth.jwt.register}
                    sx={{
                      fontWeight: 'bold',
                      color: theme.palette.primary.main,
                      textDecoration: 'none',
                      '&:hover': {
                        textDecoration: 'underline',
                      },
                    }}
                  >
                    edit your email address
                  </Link>
                </Typography>
              </Stack>
            )}
            </Stack>

            {/* Action Links - Only show after countdown ends */}

            <Divider sx={{ width: '100%' }} />

            <Stack
              direction="row"
              display="flex"
              justifyContent="center"
              sx={{ width: '100%' }}
            >
              <Button
                variant="contained"
                disabled={!isCodeVerified}
                onClick={() => {
                  if (isCodeVerified) {
                    router.push(`${paths.auth.jwt.createPassword}?email=${encodeURIComponent(email)}`);
                  }
                }}
                sx={{
                  py: 1.5,
                  px: 4,
                  '&:disabled': {
                    backgroundColor: 'grey.300',
                    color: 'grey.500',
                  },
                }}
              >
                Next
              </Button>
            </Stack>
          </Stack>
        </form>
      </div>
    </>
  );
};

export default Page;
