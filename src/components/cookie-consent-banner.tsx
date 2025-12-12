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
import { usePathname } from 'next/navigation';
import {
  shouldShowConsentBanner,
  acceptAllCookies,
  getCookiePolicyUrl,
} from 'src/lib/utils/cookie-consent';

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
  const pathname = usePathname();

  useEffect(() => {
    // Only show on login page (auth pages)
    const isAuthPage = pathname?.includes('/auth') || pathname === '/';
    
    if (isAuthPage && shouldShowConsentBanner()) {
      setShow(true);
    } else {
      setShow(false);
    }
  }, [pathname]);

  const handleAccept = () => {
    acceptAllCookies();
    setShow(false);
    onAccept?.();
  };

  const handleManageSettings = () => {
    onManageSettings?.();
  };

  if (!show) return null;

  const cookiePolicyUrl = getCookiePolicyUrl();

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
          sx={{ 
            mx: 'auto',
            maxWidth: '1200px',
          }}
        >
          <Box sx={{ flex: 1, pr: { xs: 0, sm: 2 } }}>
            <Typography
              variant="body2"
              sx={{
                color: 'rgba(255, 255, 255, 0.9)',
                lineHeight: 1.5,
              }}
            >
              We use our own and third-party cookies to show you more relevant content based on your browsing and navigation history.{' '}
              <Link
                href={cookiePolicyUrl}
                target="_blank"
                rel="noopener noreferrer"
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
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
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
                whiteSpace: 'nowrap',
                '&:hover': {
                  backgroundColor: theme.palette.primary.dark,
                },
              }}
            >
              Accept all cookies
            </Button>
            <Button
              variant="outlined"
              onClick={handleManageSettings}
              sx={{
                color: 'white',
                borderColor: 'rgba(255, 255, 255, 0.5)',
                textTransform: 'none',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                '&:hover': {
                  borderColor: 'white',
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
