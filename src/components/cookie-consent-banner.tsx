'use client';

import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Typography,
  Stack,
  Link,
  Slide,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';

interface CookieConsentBannerProps {
  onAccept?: () => void;
  onManageSettings?: () => void;
}

export const CookieConsentBanner: React.FC<CookieConsentBannerProps> = ({
  onAccept,
  onManageSettings,
}) => {
  const [show, setShow] = useState(false);
  const theme = useTheme();

  useEffect(() => {
    // Check if user has already made a choice
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      setShow(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('cookie-consent', 'accepted');
    setShow(false);
    onAccept?.();
  };

  const handleManageSettings = () => {
    onManageSettings?.();
  };

  if (!show) return null;

  return (
    <Slide direction="up" in={show} mountOnEnter unmountOnExit>
      <Box
        sx={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: theme.palette.grey[800],
          color: 'white',
          p: 3,
          zIndex: 9999,
          boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.15)',
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          justifyContent="space-between"
          spacing={2}
          sx={{ mx: 'auto' }}
        >
          <Box sx={{ flex: 1, pr: { xs: 0, sm: 2 } }}>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                mb: 1,
                color: 'white',
              }}
            >
              Cookie consent
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: 'rgba(255, 255, 255, 0.9)',
                lineHeight: 1.5,
              }}
            >
              We use our own and third-party cookies to show you more relevant content based on your browsing and navigation history. Please accept or manage your cookie settings below. Here's our{' '}
              <Link
                href="#"
                sx={{
                  color: 'white',
                  textDecoration: 'underline',
                  '&:hover': {
                    textDecoration: 'none',
                  },
                }}
              >
                cookie policy
              </Link>
              .
            </Typography>
          </Box>
          
          <Stack
            direction="column"
            spacing={1}
            alignItems={{ xs: 'stretch', sm: 'center' }}
            sx={{ minWidth: { xs: '100%', sm: 'auto' } }}
          >
            <Button
              variant="contained"
              onClick={handleAccept}
              sx={{
                backgroundColor: theme.palette.primary.main,
                color: 'white',
                px: 3,
                py: 1,
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': {
                  backgroundColor: theme.palette.primary.dark,
                },
              }}
            >
              Accept all cookies
            </Button>
            <Button
              variant="text"
              onClick={handleManageSettings}
              sx={{
                color: 'white',
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': {
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                },
              }}
            >
              Cookie settings
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Slide>
  );
};
