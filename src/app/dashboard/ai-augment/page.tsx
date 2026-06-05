'use client';

import { Box, Stack, Typography, Card, CardContent, CardActionArea, Container, Grid, CircularProgress } from '@mui/material';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from 'src/lib/stores/auth-store';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { AIModuleSwitcher } from 'src/components/ai-module-switcher';
import { paths } from 'src/paths';
import SvgIcon from '@mui/material/SvgIcon';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChartLine, faNetworkWired, faRadar, faShieldCheck } from '@fortawesome/pro-light-svg-icons';
// import { useAuthStore } from 'src/lib/stores/auth-store';

const aiFeatures = [
  {
    title: 'Augment Insight',
    description: 'AI-powered analytics and insights dashboard to understand your data better',
    path: `${paths.dashboard.aiPlatform}?module=Athena+Insight`,
    module: 'Athena Insight',
    icon: faChartLine,
  },
  {
    title: 'Augment Hub',
    description: 'Centralized hub for AI-powered collaboration and workflow management',
    path: `${paths.dashboard.aiPlatform}?module=Athenahub`,
    module: 'Athenahub',
    icon: faNetworkWired,
  },
  {
    title: 'Assets Detection',
    description: 'Intelligent asset detection and monitoring with AI technology',
    path: `${paths.dashboard.aiPlatform}?module=Asset+Detection`,
    module: 'Asset Detection',
    icon: faRadar,
  },
  {
    title: 'Safety Detection',
    description: 'Advanced safety monitoring and detection powered by AI',
    path: `${paths.dashboard.aiPlatform}?module=Safety+Detection`,
    module: 'Safety Detection',
    icon: faShieldCheck,
  },
];

// Theme color
const THEME_COLOR = '#820263';

const Page = () => {
  const AugmentChatbotUrl = process.env.NEXT_PUBLIC_AUGMENT_CHATBOT_URL;
  const { setComponent } = useUI<UiContextType>();
  const router = useRouter();
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const token = useAuthStore((s) => s.token);

  useEffect(() => {
    setComponent(<NavInfo title='AI Augment' showProjectInfo={false} />);
  }, [setComponent]);

  // Token-only auth: wait for auth-store hydration, then require a JWT.
  useEffect(() => {
    let cancelled = false;
    const start = Date.now();
    const timeoutMs = 8000;

    const tick = () => {
      if (cancelled) return;

      // zustand persist hydration gate (prevents false "no token" on first paint)
      const hydrated = (useAuthStore as any).persist?.hasHydrated?.() === true;
      if (!hydrated) {
        if (Date.now() - start > timeoutMs) {
          setAuthError('Authentication state failed to load. Please refresh the page.');
          setIsAuthenticating(false);
          return;
        }
        requestAnimationFrame(tick);
        return;
      }

      if (!token) {
        router.replace('/auth/login');
        return;
      }

      setIsAuthenticating(false);
      setAuthError(null);
    };

    tick();
    return () => {
      cancelled = true;
    };
  }, [router, token]);

  const handleCardClick = (path: string) => {
    router.push(path);
  };

  // Show loading state while authenticating
  if (isAuthenticating) {
    return (
      <Box
        component='main'
        sx={{
          flexGrow: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 'calc(100dvh - 100px)',
          background: 'linear-gradient(to bottom, rgba(130, 2, 99, 0.02) 0%, rgba(130, 2, 99, 0.05) 100%)',
        }}
      >
        <Stack spacing={3} alignItems='center'>
          <Box
            sx={{
              width: 64,
              height: 64,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #820263 0%, #a8035e 100%)',
              boxShadow: '0 10px 40px rgba(130, 2, 99, 0.3)',
            }}
          >
            <CircularProgress size={32} sx={{ color: 'white' }} />
          </Box>
          <Typography variant='h6' sx={{ color: '#820263', fontWeight: 600 }}>
            🔐 Authenticating...
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            Establishing secure session
          </Typography>
        </Stack>
      </Box>
    );
  }

  // Show error state if authentication failed
  if (authError) {
    return (
      <Box
        component='main'
        sx={{
          flexGrow: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 'calc(100dvh - 100px)',
          background: 'linear-gradient(to bottom, rgba(130, 2, 99, 0.02) 0%, rgba(130, 2, 99, 0.05) 100%)',
        }}
      >
        <Stack spacing={3} alignItems='center' sx={{ maxWidth: 500, textAlign: 'center', px: 3 }}>
          <Box
            sx={{
              width: 64,
              height: 64,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              boxShadow: '0 10px 40px rgba(239, 68, 68, 0.3)',
            }}
          >
            <Typography variant='h4'>❌</Typography>
          </Box>
          <Typography variant='h6' sx={{ color: '#ef4444', fontWeight: 600 }}>
            Authentication Failed
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {authError}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 2 }}>
            Please try refreshing the page or contact support if the issue persists.
          </Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <Box
      component='main'
      sx={{
        flexGrow: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 'calc(100dvh - 100px)',
        background: 'linear-gradient(to bottom, rgba(130, 2, 99, 0.02) 0%, rgba(130, 2, 99, 0.05) 100%)',
      }}
    >
      <Container maxWidth='md'>
        <Stack spacing={5} alignItems='center'>
          {/* Header Section */}
          {/* <Box sx={{ textAlign: 'center' }}>
            <Typography
              variant='h3'
              gutterBottom
              sx={{
                fontWeight: 700,
                background: 'linear-gradient(135deg, #820263 0%, #a8035e 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 2,
              }}
            >
              AI Augment
            </Typography>
            <Typography variant='h6' color='text.secondary' sx={{ maxWidth: 500, margin: '0 auto', lineHeight: 1.6 }}>
              Choose your AI-powered tool
            </Typography>
          </Box> */}

          {/* Pills/Buttons Grid */}
          <Grid container spacing={3} justifyContent='center' sx={{ maxWidth: 600 }}>
            {aiFeatures.map((feature, index) => (
              <Grid item xs={12} sm={6} key={index}>
                <Box
                  onClick={() => handleCardClick(feature.path)}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    padding: '16px 24px',
                    background: 'white',
                    border: '2px solid',
                    borderColor: 'divider',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      borderColor: THEME_COLOR,
                      background: `${THEME_COLOR}08`,
                      transform: 'translateY(-4px)',
                      boxShadow: `0 8px 24px ${THEME_COLOR}30`,
                      '& .feature-icon-box': {
                        background: `linear-gradient(135deg, ${THEME_COLOR} 0%, #a8035e 100%)`,
                        boxShadow: `0 4px 12px ${THEME_COLOR}50`,
                      },
                    },
                  }}
                >
                  {/* Icon */}
                  <Box
                    className='feature-icon-box'
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 48,
                      height: 48,
                      borderRadius: '10px',
                      background: THEME_COLOR,
                      flexShrink: 0,
                      transition: 'all 0.3s ease',
                    }}
                  >
                    <SvgIcon sx={{ fontSize: 24, color: 'white' }}>
                      <FontAwesomeIcon icon={feature.icon} />
                    </SvgIcon>
                  </Box>

                  {/* Text */}
                  <Typography
                    variant='h6'
                    sx={{
                      fontWeight: 600,
                      color: 'text.primary',
                      fontSize: '1rem',
                    }}
                  >
                    {feature.title}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Stack>
      </Container>
    </Box>
  );
};

export default Page;

