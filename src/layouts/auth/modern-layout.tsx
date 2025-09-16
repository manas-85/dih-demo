import type { FC, ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Link from '@mui/material/Link';
import { Button } from '@mui/material';
import type { Theme } from '@mui/material/styles/createTheme';
import { usePathname } from 'next/navigation';

import { RouterLink } from 'src/components/router-link';
import { CookieConsentBanner } from 'src/components/cookie-consent-banner';
import { paths } from 'src/paths';
import { Card, CardContent, Divider, useMediaQuery } from '@mui/material';
import { width } from '@mui/system';

interface LayoutProps {
  children: ReactNode;
}

export const Layout: FC<LayoutProps> = (props) => {
  const { children } = props;
  const pathname = usePathname();
  const isForgotPasswordPage = pathname?.includes('/forgot-password');
  const isRegisterPage = pathname?.includes('/register');
  const isVerifyPage = pathname?.includes('/verify');
  const isCreatePasswordPage = pathname?.includes('/create-password');
  const isProfileSetupPage = pathname?.includes('/profile-setup');
  const macDown = useMediaQuery((theme: Theme) => theme.breakpoints.down(1420));
  const mobileSize = useMediaQuery((theme: Theme) => theme.breakpoints.down(431));

  return (
    <Box
      sx={{
        backgroundColor: 'background.default',
        // margin: 'auto',
      }}
    >
      <Stack
        display="flex"
        sx={{ height: '100vh' }}
      >
        {isRegisterPage || isVerifyPage || isCreatePasswordPage || isProfileSetupPage ? (
          // Register/Verify Page Layout (Typeform style)
          <Stack
            direction="row"
            sx={{ height: '100%', width: '100%' }}
          >
            {/* Left Panel - Branded Section */}
            <Box
              sx={{
                width: '40%',
                backgroundColor: (theme) =>
                  theme.palette.mode === 'dark'
                    ? theme.palette.primary.darkest
                    : theme.palette.primary.light,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                position: 'relative',
                px: 4,
              }}
            >
              {/* Header with logo and sign in link */}
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{
                  width: '100%',
                  position: 'absolute',
                  top: 30,
                  left: 0,
                  px: 4,
                }}
              >
                <img
                  src="/assets/augment-logo/augment-logo.svg"
                  style={{ width: macDown ? '120px' : '180px' }}
                />
                {(!isVerifyPage || isCreatePasswordPage || isProfileSetupPage) && (
                  <Typography
                    variant="body1"
                    sx={{ color: 'white' }}
                  >
                    Have an account?{' '}
                    <Link
                      href={paths.auth.jwt.login}
                      sx={{ color: 'white', textDecoration: 'underline' }}
                    >
                      Sign In
                    </Link>
                  </Typography>
                )}
              </Stack>

              {/* Main content for left panel */}
              <Stack
                spacing={4}
                alignItems="center"
                sx={{ textAlign: 'center', maxWidth: 400 }}
              >
                <Typography
                  variant="h4"
                  color={(theme) =>
                    theme.palette.mode === 'dark'
                      ? theme.palette.primary.light
                      : theme.palette.primary.main
                  }
                  sx={{
                    lineHeight: 1.2,
                  }}
                >
                  Sign up and come on in
                </Typography>
              </Stack>

              {/* Copyright */}
              <Stack
                textAlign="center"
                bottom={30}
                position="absolute"
                left={0}
                right={0}
                direction="row"
                justifyContent="center"
                alignItems="center"
                spacing={2}
              >
                <Typography
                  variant="body2"
                  sx={{ color: (theme) => theme.palette.grey[700] }}
                >
                  © {new Date().getFullYear()} Augment Group All rights reserved.
                </Typography>
              </Stack>
            </Box>

            {/* Right Panel - Form Section */}
            <Box
              sx={{
                width: '61%',
                backgroundColor: 'background.paper',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                px: 4,
                py: 6,
                overflow: 'auto',
                borderTopLeftRadius: 24,
                borderBottomLeftRadius: 24,
                zIndex: 1,
                position: 'relative',
                marginLeft: '-1%',
              }}
            >
              <Stack
                sx={{
                  width: '100%',
                }}
              >
                {children}
              </Stack>
            </Box>
          </Stack>
        ) : (
          // Login Page Layout (Typeform style with right panel)
          <Stack
            direction="row"
            sx={{ height: '100%', width: '100%' }}
          >
            {/* Left Panel - Form Section */}
            <Box
              sx={{
                width: '60%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                px: 4,
                py: 6,
                overflow: 'auto',
                zIndex: 1,
                position: 'relative',
              }}
            >
              {/* Logo at top-left */}
              <Box
                sx={{
                  position: 'absolute',
                  top: 30,
                  left: 30,
                  zIndex: 2,
                }}
              >
                <img
                  src="/assets/augment-logo/augment-logo.svg"
                  style={{ width: macDown ? '120px' : '180px' }}
                />
              </Box>
              <Stack
                sx={{
                  width: '100%',
                }}
              >
                {children}
              </Stack>
            </Box>

            {/* Right Panel - Branded Section */}
            <Box
              sx={{
                width: '40%',
                height: 'calc(100vh - 340px)',
                backgroundColor: (theme) =>
                  theme.palette.mode === 'dark'
                    ? theme.palette.primary.darkest
                    : theme.palette.primary.light,
                display: 'flex',
                flexDirection: 'column',
                alignContent: 'center',
                justifyContent: 'center',
                alignItems: 'center',
                position: 'relative',
                borderTopLeftRadius: 150,
                borderBottomLeftRadius: 150,
                px: 4,
                my: 'auto',
              }}
            >
              {/* Main content for right panel */}
              <Stack
                spacing={4}
                alignItems="center"
                sx={{ textAlign: 'center', maxWidth: 400 }}
              >
                {/* Typeform-style elements */}
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  sx={{ alignSelf: 'flex-end', mb: 2 }}
                >
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      backgroundColor: 'rgba(255, 255, 255, 0.8)',
                    }}
                  />
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      backgroundColor: 'rgba(255, 255, 255, 0.6)',
                    }}
                  />
                  <Box
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      backgroundColor: 'rgba(255, 255, 255, 0.4)',
                    }}
                  />
                </Stack>
              </Stack>

            </Box>
          </Stack>
        )}

        {/* Copyright at bottom center of entire screen */}
        {!isRegisterPage && !isVerifyPage && !isCreatePasswordPage && !isProfileSetupPage && (
        <Typography
          variant="caption"
          sx={{
            position: 'absolute',
            bottom: 30,
            left: '50%',
            transform: 'translateX(-50%)',
            color: (theme) => theme.palette.text.secondary,
            fontSize: '12px',
            textAlign: 'center',
            zIndex: 10,
          }}
        >
          © 2025 Augment Group All rights reserved.
        </Typography>
        )}
      </Stack>

      {/* Cookie Consent Banner */}
      <CookieConsentBanner
        onAccept={() => {
          console.log('Cookies accepted');
        }}
        onManageSettings={() => {
          console.log('Cookie settings clicked');
        }}
      />
    </Box>
  );
};

{
  /* <Divider
              orientation="vertical"
              variant="middle"
              flexItem
              sx={{
                borderColor: (theme) => theme.palette.grey[400],
                '&.MuiDivider-root': { margin: '0px' },
                borderWidth: '1px',
              }}
            /> */
}
