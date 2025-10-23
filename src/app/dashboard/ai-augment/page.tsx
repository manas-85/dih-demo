'use client';

import { Box, Stack, Typography, Card, CardContent, CardActionArea, Container, Grid } from '@mui/material';
import { useEffect } from 'react';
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
    path: paths.dashboard.augmentInsight,
    icon: faChartLine,
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#667eea',
  },
  {
    title: 'Augment Hub',
    description: 'Centralized hub for AI-powered collaboration and workflow management',
    path: paths.dashboard.augmentHub,
    icon: faNetworkWired,
    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    color: '#f093fb',
  },
  {
    title: 'Assets Detection',
    description: 'Intelligent asset detection and monitoring with AI technology',
    path: paths.dashboard.assetsDetection,
    icon: faRadar,
    gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    color: '#4facfe',
  },
  {
    title: 'Safety Detection',
    description: 'Advanced safety monitoring and detection powered by AI',
    path: paths.dashboard.safetyDetection,
    icon: faShieldCheck,
    gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    color: '#43e97b',
  },
];

const Page = () => {
  const { setComponent } = useUI<UiContextType>();
  const router = useRouter();

  useEffect(() => {
    setComponent(<NavInfo title='AI Augment' showProjectInfo={false} />);
  }, [setComponent]);

  const handleCardClick = (path: string) => {
    router.push(path);
  };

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

