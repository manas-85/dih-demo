'use client';

import { useRef, useEffect } from 'react';
import { Box } from '@mui/material';
import ReCAPTCHA from 'react-google-recaptcha-enterprise';

interface RecaptchaEnterpriseProps {
  siteKey: string;
  onChange: (token: string | null) => void;
  onExpired?: () => void;
  onError?: () => void;
}

export function RecaptchaEnterprise({
  siteKey,
  onChange,
  onExpired,
  onError,
}: RecaptchaEnterpriseProps) {
  const recaptchaRef = useRef<ReCAPTCHA>(null);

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
        onChange={handleChange}
        onExpired={handleExpired}
        onErrored={handleError}
      />
    </Box>
  );
}

