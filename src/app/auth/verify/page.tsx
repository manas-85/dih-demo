'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Typography,
  Alert,
} from '@mui/material';
import { Seo } from 'src/components/seo';
import { paths } from 'src/paths';
import { usePageView } from 'src/lib/hooks/use-page-view';
import { api } from 'src/lib/api/client';
import { authApi } from 'src/app/api/auth';
import { useAuthActions } from 'src/lib/stores/auth-store';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAsterisk } from '@fortawesome/pro-light-svg-icons';


const Page = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const { setVerificationData } = useAuthActions();
  const hasVerified = useRef(false);

  // Extract JWT token and action from URL parameters
  const token = searchParams.get('token');
  const action = searchParams.get('action');

  usePageView();

  useEffect(() => {
    if (!token) {
      setError('No verification token provided');
      setIsLoading(false);
      return;
    }

    // Prevent duplicate verification calls
    if (hasVerified.current) {
      return;
    }

    // Start verification process
    const handleVerification = async () => {
      hasVerified.current = true;
      await verifyToken();
    };

    handleVerification().catch((error) => {
      console.error('Unhandled verification error:', error);
      setError('An unexpected error occurred. Please try again.');
      setIsVerifying(false);
      setIsLoading(false);
      hasVerified.current = false;
    });
  }, [token]);

  const verifyToken = async (): Promise<void> => {
    if (!token) return;

    setIsVerifying(true);
    setError(null);

    try {
      debugger;
      // Use authApi.verifyEmail to verify the JWT token
      const response = await authApi.verifyToken({ token });

      // Store verification data in auth store
      setVerificationData({
        userId: response.userId,
        email: response.email,
        verifiedAt: response.verifiedAt,
        message: response.message,
        accessToken: response.accessToken,
        tenantId: response.tenantId,
      });

      // Build redirect URL with action parameter if present
      const redirectUrl = action 
        ? `${paths.auth.createPassword}?action=${action}`
        : paths.auth.createPassword;
      
      await router.push(redirectUrl);
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Invalid verification token. Please check your link and try again.';
      setError(errorMessage);
      hasVerified.current = false; // Reset on error to allow retry
    } finally {
      setIsVerifying(false);
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    if (token) {
      hasVerified.current = false; // Reset verification flag to allow retry
      verifyToken();
    }
  };

  const handleGoToLogin = () => {
    router.push(paths.auth.login);
  };

  if (isLoading) {
    return (
      <>
        <Seo title="Verifying your account" />
        <Stack
          display="flex"
          direction="column"
          spacing={3}
          alignItems="center"
          justifyContent="center"
          sx={{ minHeight: '400px', width: '100%' }}
        >
          <CircularProgress size={60} />
          <Typography variant="h6" color="text.secondary">
            Verifying your account...
          </Typography>
        </Stack>
      </>
    );
  }

  return (
    <>
      <Seo title="Account Verification" />

      <Stack
        display="flex"
        direction="column"
        spacing={3}
        alignItems="center"
        justifyContent="center"
        sx={{ width: '100%', maxWidth: 500, mx: 'auto' }}
      >
        {/* Title */}
        <Stack spacing={1} alignItems="center">
            <Box sx={{ textAlign: 'center', width: '56px', height: '56px', backgroundColor: 'common.white', marginTop:'80px !important', marginBottom:'32px !important', border: '1px solid', borderColor: 'grey.300', borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <FontAwesomeIcon icon={faAsterisk} color='primary.main' size='xl' />
            </Box>
          <Typography
            variant="h5"
            sx={{fontWeight: 600, color: 'text.primary'}}
          >
            Account Verification
          </Typography>
        </Stack>

        {/* Content */}
            {error ? (
              // Error State
              <Stack spacing={3} alignItems="center">
                <Alert 
                  severity="error" 
                  sx={{ width: '100%' }}
                  action={
                    <Button
                      color="inherit"
                      size="small"
                      onClick={handleRetry}
                      disabled={isVerifying}
                    >
                      {isVerifying ? 'Retrying...' : 'Retry'}
                    </Button>
                  }
                >
                  {error}
                </Alert>

                <Typography variant="body1" color="text.secondary" textAlign="center">
                  The verification link may have expired or is invalid. 
                  Please try again or contact support if the problem persists.
                </Typography>

                <Stack direction="row" spacing={2} sx={{ width: '100%' }}>
                  <Button
                    variant="outlined"
                    onClick={handleGoToLogin}
                    sx={{ flex: 1 }}
                  >
                    Go to Login
                  </Button>
                  <Button
                    variant="contained"
                    onClick={handleRetry}
                    disabled={isVerifying}
                    sx={{ flex: 1 }}
                  >
                    {isVerifying ? (
                      <>
                        <CircularProgress size={16} sx={{ mr: 1 }} />
                        Retrying...
                      </>
                    ) : (
                      'Try Again'
                    )}
                  </Button>
                </Stack>
              </Stack>
            ) : (
              // Success State (should not reach here as we redirect on success)
              <Stack spacing={3} alignItems="center">
                <Typography variant="h6" color="success.main">
                  Verification Successful!
                </Typography>
                <Typography variant="body1" color="text.secondary" textAlign="center">
                  Your account has been verified successfully. Redirecting you to create your password...
                </Typography>
                <CircularProgress />
              </Stack>
            )}
      </Stack>
    </>
  );
};

export default Page;
