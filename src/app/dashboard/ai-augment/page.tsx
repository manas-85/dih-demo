'use client';

import { Box, Stack, Typography, Card, CardContent, CardActionArea, Container, Grid, CircularProgress } from '@mui/material';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { AIModuleSwitcher } from 'src/components/ai-module-switcher';
import { paths } from 'src/paths';
import SvgIcon from '@mui/material/SvgIcon';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChartLine, faNetworkWired, faRadar, faShieldCheck } from '@fortawesome/pro-light-svg-icons';

const aiFeatures = [
  {
    title: 'Augment Insight',
    description: 'AI-powered analytics and insights dashboard to understand your data better',
    path: `${paths.dashboard.aiPlatform}?module=Athena+Insight`,
    module: 'Athena Insight',
    icon: faChartLine,
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#667eea',
  },
  {
    title: 'Augment Hub',
    description: 'Centralized hub for AI-powered collaboration and workflow management',
    path: `${paths.dashboard.aiPlatform}?module=Athenahub`,
    module: 'Athenahub',
    icon: faNetworkWired,
    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    color: '#f093fb',
  },
  {
    title: 'Assets Detection',
    description: 'Intelligent asset detection and monitoring with AI technology',
    path: `${paths.dashboard.aiPlatform}?module=Asset+Detection`,
    module: 'Asset Detection',
    icon: faRadar,
    gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    color: '#4facfe',
  },
  {
    title: 'Safety Detection',
    description: 'Advanced safety monitoring and detection powered by AI',
    path: `${paths.dashboard.aiPlatform}?module=Safety+Detection`,
    module: 'Safety Detection',
    icon: faShieldCheck,
    gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    color: '#43e97b',
  },
];

const Page = () => {
  const { setComponent } = useUI<UiContextType>();
  const router = useRouter();
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    setComponent(<NavInfo title='AI Augment' showProjectInfo={false} />);
  }, [setComponent]);

  // Check and establish session on page load
  useEffect(() => {
    const checkAndEstablishSession = async () => {
      try {
     
        
     
        const authStore = localStorage.getItem('auth-store');
        const jwtToken = JSON.parse(authStore || '{}').state?.token;
        
      
        if (jwtToken) {
          console.log('🔑 JWT token preview:', jwtToken.substring(0, 50) + '...');
        }

        // Step 1: Check if session exists
        let sessionData: any = { authenticated: false };
        try {
          const sessionResponse = await fetch('http://localhost:5000/session-data', {
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
          });

          

          if (sessionResponse.ok) {
            sessionData = await sessionResponse.json();
            console.log('📊 Session data received:', sessionData);
          } else {
            
          }
        } catch (sessionError) {
          
        }
        
        // Step 2: If no session or not authenticated, establish one
        if (!sessionData || !sessionData.authenticated) {
          
          if (!jwtToken)
          {
           
            throw new Error('No authentication token found. Please log in again.');
          }
          //const apiUrl = process.env.NEXT_PUBLIC_AUGMENT_CHATBOT_URL;
          const apiUrl = "http://localhost:5000";
          
          const oauthResponse = await fetch(`${apiUrl}/auth-token-login`, {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ token: jwtToken }),
          });

         

          if (!oauthResponse.ok) {
            let errorData;
            try {
              errorData = await oauthResponse.json();
            } catch (e) {
              errorData = { detail: await oauthResponse.text() };
            }
            
            throw new Error(errorData.detail || `Failed to establish session (${oauthResponse.status})`);
          }

          const oauthData = await oauthResponse.json();
          
        } else {
        
        }

        
        setIsAuthenticating(false);
        setAuthError(null);
      } catch (error) {
        
        
        setAuthError(error instanceof Error ? error.message : 'Authentication failed');
        setIsAuthenticating(false);
      }
    };

    checkAndEstablishSession();
  }, []); // Run once on mount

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
          minHeight: 'calc(100vh - 100px)',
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
          minHeight: 'calc(100vh - 100px)',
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
        py: 8,
        px: 3,
        minHeight: 'calc(100vh - 100px)',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(to bottom, rgba(130, 2, 99, 0.02) 0%, rgba(130, 2, 99, 0.05) 100%)',
      }}
    >
      {/* Module Switcher */}
      <Box sx={{ position: 'absolute', top: 20, left: 20, zIndex: 1000 }}>
        <AIModuleSwitcher />
      </Box>

      <Container maxWidth='lg'>
        <Stack spacing={6}>
          {/* Header Section */}
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 80,
                height: 80,
                borderRadius: '20px',
                background: 'linear-gradient(135deg, #820263 0%, #a8035e 100%)',
                mb: 3,
                boxShadow: '0 10px 40px rgba(130, 2, 99, 0.3)',
              }}
            >
              <SvgIcon sx={{ fontSize: 40, color: 'white' }}>
                <FontAwesomeIcon icon={faChartLine} />
              </SvgIcon>
            </Box>
            <Typography
              variant='h3'
              gutterBottom
              sx={{
                fontWeight: 700,
                background: 'linear-gradient(135deg, #820263 0%, #a8035e 100%)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              AI Augment
            </Typography>
            <Typography variant='h6' color='text.secondary' sx={{ maxWidth: 600, margin: '0 auto', lineHeight: 1.6 }}>
              Unlock the power of AI with our intelligent suite of tools designed to enhance your workflow
            </Typography>
          </Box>

          {/* Feature Cards Grid */}
          <Grid container spacing={4}>
            {aiFeatures.map((feature, index) => (
              <Grid item xs={12} sm={6} md={6} key={index}>
                <Card
                  elevation={0}
                  sx={{
                    height: '100%',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 3,
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    position: 'relative',
                    overflow: 'hidden',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: `0 20px 60px ${feature.color}33`,
                      borderColor: feature.color,
                      '& .feature-icon-box': {
                        transform: 'scale(1.1) rotate(5deg)',
                      },
                    },
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '4px',
                      background: feature.gradient,
                    },
                  }}
                >
                  <CardActionArea
                    onClick={() => handleCardClick(feature.path)}
                    sx={{
                      height: '100%',
                      display: 'flex',
                      alignItems: 'stretch',
                      justifyContent: 'flex-start',
                    }}
                  >
                    <CardContent sx={{ p: 4, width: '100%' }}>
                      <Stack spacing={3}>
                        {/* Icon Box */}
                        <Box
                          className='feature-icon-box'
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 64,
                            height: 64,
                            borderRadius: '16px',
                            background: feature.gradient,
                            transition: 'all 0.3s ease',
                            boxShadow: `0 8px 24px ${feature.color}40`,
                          }}
                        >
                          <SvgIcon sx={{ fontSize: 32, color: 'white' }}>
                            <FontAwesomeIcon icon={feature.icon} />
                          </SvgIcon>
                        </Box>

                        {/* Content */}
                        <Box>
                          <Typography
                            variant='h5'
                            gutterBottom
                            sx={{
                              fontWeight: 600,
                              mb: 1.5,
                            }}
                          >
                            {feature.title}
                          </Typography>
                          <Typography variant='body1' color='text.secondary' sx={{ lineHeight: 1.7 }}>
                            {feature.description}
                          </Typography>
                        </Box>

                        {/* Arrow indicator */}
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            color: feature.color,
                            fontWeight: 600,
                            fontSize: '0.875rem',
                            mt: 'auto',
                          }}
                        >
                          Explore
                          <Box
                            component='span'
                            sx={{
                              ml: 1,
                              transition: 'transform 0.3s ease',
                              display: 'inline-block',
                              '.MuiCardActionArea-root:hover &': {
                                transform: 'translateX(4px)',
                              },
                            }}
                          >
                            →
                          </Box>
                        </Box>
                      </Stack>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Bottom Info Section */}
          <Box
            sx={{
              textAlign: 'center',
              mt: 4,
              p: 4,
              borderRadius: 3,
              background: 'linear-gradient(135deg, rgba(130, 2, 99, 0.05) 0%, rgba(168, 3, 94, 0.05) 100%)',
              border: '1px solid',
              borderColor: 'rgba(130, 2, 99, 0.1)',
            }}
          >
            <Typography variant='body1' color='text.secondary'>
              💡 <strong>Tip:</strong> Click on any card to access the AI-powered feature and start exploring intelligent insights
            </Typography>
          </Box>
        </Stack>
      </Container>
    </Box>
  );
};

export default Page;

