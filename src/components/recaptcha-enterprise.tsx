'use client';

import { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import { Box } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import ReCAPTCHA from 'react-google-recaptcha-enterprise';

interface RecaptchaEnterpriseProps {
  siteKey: string;
  onChange: (token: string | null) => void;
  onExpired?: () => void;
  onError?: () => void;
}

export interface RecaptchaEnterpriseRef {
  reset: () => void;
}

export const RecaptchaEnterprise = forwardRef<RecaptchaEnterpriseRef, RecaptchaEnterpriseProps>(({
  siteKey,
  onChange,
  onExpired,
  onError,
}, ref) => {
  const recaptchaRef = useRef<ReCAPTCHA>(null);
  const theme = useTheme();

  // Handle token change
  const handleChange = (token: string | null) => {
    onChange(token);
  };

  // Handle expiration
  const handleExpired = () => {
    onChange(null);
    if (onExpired) {
      onExpired();
    }
  };

  // Handle errors
  const handleError = () => {
    onChange(null);
    if (onError) {
      onError();
    }
  };

  // Expose reset method to parent component
  useImperativeHandle(ref, () => ({
    reset: () => {
      if (recaptchaRef.current) {
        recaptchaRef.current.reset();
        onChange(null);
      }
    },
  }));

  // Reset widget when siteKey changes
  useEffect(() => {
    if (recaptchaRef.current && siteKey) {
      recaptchaRef.current.reset();
    }
  }, [siteKey]);

  if (!siteKey) {
    return (
      <Box sx={{ color: 'error.main', fontSize: '12px', textAlign: 'center' }}>
        reCAPTCHA site key is not configured
      </Box>
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        minHeight: '78px', // Standard reCAPTCHA height
        '& > div': {
          margin: '0 auto',
        },
      }}
    >
      <ReCAPTCHA
        ref={recaptchaRef}
        sitekey={siteKey}
        theme={theme.palette.mode === 'dark' ? 'dark' : 'light'}
        onChange={handleChange}
        onExpired={handleExpired}
        onErrored={handleError}
      />
    </Box>
  );
});

RecaptchaEnterprise.displayName = 'RecaptchaEnterprise';
