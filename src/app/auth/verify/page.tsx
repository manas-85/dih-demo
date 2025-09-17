'use client';

import { useEffect, useState } from 'react';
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
import axios from 'axios';

interface VerificationResponse {
  success: boolean;
  message: string;
  data?: {
    email?: string;
    userId?: string;
  };
}

const Page = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  // Extract JWT token from URL parameters
  const token = searchParams.get('token');

  usePageView();

  useEffect(() => {
    if (!token) {
      setError('No verification token provided');
      setIsLoading(false);
      return;
    }

    // Wrap verifyToken in a try-catch to prevent unhandled errors
    const handleVerification = async () => {
      try {
        await verifyToken();
      } catch (error) {
        console.error('Unhandled verification error:', error);
        setError('An unexpected error occurred. Please try again.');
        setIsVerifying(false);
        setIsLoading(false);
      }
    };

    handleVerification();
  }, [token]);

  const verifyToken = async (): Promise<void> => {
    if (!token) return;

    setIsVerifying(true);
    setError(null);

    try {
      // Make API call to verify the JWT token
      // Use direct axios call to Next.js API route to avoid external API client issues
      const response = await axios.post<VerificationResponse>('/api/auth/verify-token', {
        token: token,
      }, {
        timeout: 10000, // 10 second timeout
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.data.success) {
        // On success, redirect to create-password page with email if available
        const email = response.data.data?.email || '';
        const redirectUrl = email 
          ? `${paths.auth.createPassword}?email=${encodeURIComponent(email)}`
          : paths.auth.createPassword;
        
        await router.push(redirectUrl);
      } else {
        setError(response.data.message || 'Token verification failed');
      }
    } catch (err: any) {
      console.error('Token verification error:', err);
      
      // Handle different types of errors more comprehensively
      let errorMessage = 'An unexpected error occurred during verification';
      
      try {
        // Handle 400 Bad Request specifically
        if (err.response?.status === 400) {
          errorMessage = err.response?.data?.message || 'Invalid verification token. Please check your link and try again.';
        } else if (err.code === 'NETWORK_ERROR' || err.message === 'Network Error' || err.code === 'ECONNREFUSED') {
          errorMessage = 'Unable to connect to verification service. Please check your internet connection and try again.';
        } else if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
          errorMessage = 'Request timed out. Please try again.';
        } else if (err.response?.status === 404) {
          errorMessage = 'Verification service is currently unavailable. Please try again later.';
        } else if (err.response?.status >= 500) {
          errorMessage = 'Server error occurred. Please try again later.';
        } else if (err.response?.data?.message) {
          errorMessage = err.response.data.message;
        } else if (err.message && !err.message.includes('Network Error')) {
          errorMessage = err.message;
        }
        
        // For development/demo purposes, if the API is not available, 
        // we can still allow basic token validation
        if (process.env.NODE_ENV === 'development' && (err.code === 'ECONNREFUSED' || err.response?.status === 404)) {
          console.warn('API endpoint not available, using fallback validation for development');
          // Basic token validation for development
          if (token && token.length > 10) {
            // Simulate successful verification for development
            const redirectUrl = `${paths.auth.createPassword}?email=${encodeURIComponent('demo@example.com')}`;
            await router.push(redirectUrl);
            return;
          }
        }
      } catch (errorHandlingError) {
        console.error('Error in error handling:', errorHandlingError);
        errorMessage = 'An unexpected error occurred during verification';
      }
      
      setError(errorMessage);
    } finally {
      setIsVerifying(false);
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    if (token) {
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
          <Typography
            variant="h4"
            sx={{ textAlign: 'center', fontWeight: 'bold' }}
          >
            Account Verification
          </Typography>
        </Stack>

        {/* Content */}
        <Card sx={{ width: '100%' }}>
          <CardContent sx={{ p: 4 }}>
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
          </CardContent>
        </Card>
      </Stack>
    </>
  );
};

export default Page;
