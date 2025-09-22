/**
 * Environment Demo Component
 *
 * This component demonstrates how to use environment-specific configuration
 * and shows the current environment settings.
 */

'use client';

import React from 'react';
import { Card, CardContent, Typography, Chip, Box, Grid, Alert } from '@mui/material';
import { env } from '@/lib/utils/environment';

export function EnvironmentDemo() {
  const config = env.config();
  const apiEndpoints = env.api();
  const wsEndpoints = env.ws();
  const featureFlags = env.features();
  const loggingConfig = env.logging();
  const securityConfig = env.security();
  const validation = env.validate();

  const getEnvironmentColor = (env: string) => {
    switch (env) {
      case 'development':
        return 'default';
      case 'qa':
        return 'warning';
      case 'production':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1200, mx: 'auto' }}>
      <Typography variant='h4' gutterBottom>
        Environment Configuration Demo
      </Typography>

      {/* Environment Status */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box display='flex' alignItems='center' gap={2} mb={2}>
            <Typography variant='h6'>Current Environment</Typography>
            <Chip
              label={config.env.toUpperCase()}
              color={getEnvironmentColor(config.env) as any}
              size='small'
            />
          </Box>

          {!validation.isValid && (
            <Alert severity='error' sx={{ mb: 2 }}>
              <Typography variant='subtitle2'>Configuration Errors:</Typography>
              <ul>
                {validation.errors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </Alert>
          )}

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant='body2' color='text.secondary'>
                Development Mode
              </Typography>
              <Chip
                label={config.isDevelopment ? 'Yes' : 'No'}
                color={config.isDevelopment ? 'success' : 'default'}
                size='small'
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant='body2' color='text.secondary'>
                Debug Mode
              </Typography>
              <Chip
                label={config.debugMode ? 'Enabled' : 'Disabled'}
                color={config.debugMode ? 'warning' : 'default'}
                size='small'
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant='body2' color='text.secondary'>
                Feature Flags
              </Typography>
              <Chip
                label={config.featureFlagsEnabled ? 'Enabled' : 'Disabled'}
                color={config.featureFlagsEnabled ? 'success' : 'default'}
                size='small'
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant='body2' color='text.secondary'>
                Dev Tools
              </Typography>
              <Chip
                label={config.enableDevTools ? 'Enabled' : 'Disabled'}
                color={config.enableDevTools ? 'warning' : 'default'}
                size='small'
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        {/* API Configuration */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant='h6' gutterBottom>
                API Configuration
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box>
                  <Typography variant='body2' color='text.secondary'>
                    Base URL
                  </Typography>
                  <Typography
                    variant='body1'
                    sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}
                  >
                    {apiEndpoints.baseUrl}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant='body2' color='text.secondary'>
                    Auth Endpoint
                  </Typography>
                  <Typography
                    variant='body1'
                    sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}
                  >
                    {apiEndpoints.auth}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant='body2' color='text.secondary'>
                    Users Endpoint
                  </Typography>
                  <Typography
                    variant='body1'
                    sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}
                  >
                    {apiEndpoints.users}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* WebSocket Configuration */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant='h6' gutterBottom>
                WebSocket Configuration
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box>
                  <Typography variant='body2' color='text.secondary'>
                    Base URL
                  </Typography>
                  <Typography
                    variant='body1'
                    sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}
                  >
                    {wsEndpoints.baseUrl}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant='body2' color='text.secondary'>
                    Notifications
                  </Typography>
                  <Typography
                    variant='body1'
                    sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}
                  >
                    {wsEndpoints.notifications}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant='body2' color='text.secondary'>
                    Realtime
                  </Typography>
                  <Typography
                    variant='body1'
                    sx={{ fontFamily: 'monospace', fontSize: '0.875rem' }}
                  >
                    {wsEndpoints.realtime}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Feature Flags */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant='h6' gutterBottom>
                Feature Flags
              </Typography>
              {config.featureFlagsEnabled ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {Object.entries(featureFlags).map(([key, value]) => (
                    <Box
                      key={key}
                      display='flex'
                      justifyContent='space-between'
                      alignItems='center'
                    >
                      <Typography variant='body2'>
                        {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                      </Typography>
                      <Chip
                        label={value ? 'Enabled' : 'Disabled'}
                        color={value ? 'success' : 'default'}
                        size='small'
                      />
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography variant='body2' color='text.secondary'>
                  Feature flags are disabled
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Logging Configuration */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant='h6' gutterBottom>
                Logging Configuration
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Box display='flex' justifyContent='space-between' alignItems='center'>
                  <Typography variant='body2'>Log Level</Typography>
                  <Chip label={loggingConfig.level} size='small' />
                </Box>
                <Box display='flex' justifyContent='space-between' alignItems='center'>
                  <Typography variant='body2'>Console Logging</Typography>
                  <Chip
                    label={loggingConfig.enableConsole ? 'Enabled' : 'Disabled'}
                    color={loggingConfig.enableConsole ? 'success' : 'default'}
                    size='small'
                  />
                </Box>
                <Box display='flex' justifyContent='space-between' alignItems='center'>
                  <Typography variant='body2'>File Logging</Typography>
                  <Chip
                    label={loggingConfig.enableFileLogging ? 'Enabled' : 'Disabled'}
                    color={loggingConfig.enableFileLogging ? 'success' : 'default'}
                    size='small'
                  />
                </Box>
                <Box display='flex' justifyContent='space-between' alignItems='center'>
                  <Typography variant='body2'>Max Files</Typography>
                  <Typography variant='body2'>{loggingConfig.maxFiles}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Security Configuration */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant='h6' gutterBottom>
                Security Configuration
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={3}>
                  <Box display='flex' justifyContent='space-between' alignItems='center'>
                    <Typography variant='body2'>CSP</Typography>
                    <Chip
                      label={securityConfig.enableCSP ? 'Enabled' : 'Disabled'}
                      color={securityConfig.enableCSP ? 'success' : 'default'}
                      size='small'
                    />
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Box display='flex' justifyContent='space-between' alignItems='center'>
                    <Typography variant='body2'>HSTS</Typography>
                    <Chip
                      label={securityConfig.enableHSTS ? 'Enabled' : 'Disabled'}
                      color={securityConfig.enableHSTS ? 'success' : 'default'}
                      size='small'
                    />
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Box display='flex' justifyContent='space-between' alignItems='center'>
                    <Typography variant='body2'>CORS</Typography>
                    <Chip
                      label={securityConfig.enableCORS ? 'Enabled' : 'Disabled'}
                      color={securityConfig.enableCORS ? 'success' : 'default'}
                      size='small'
                    />
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Box display='flex' justifyContent='space-between' alignItems='center'>
                    <Typography variant='body2'>Allowed Origins</Typography>
                    <Typography variant='body2'>{securityConfig.allowedOrigins.length}</Typography>
                  </Box>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Environment-specific warnings */}
      {config.isProduction && (config.debugMode || config.enableDevTools) && (
        <Alert severity='warning' sx={{ mt: 3 }}>
          <Typography variant='subtitle2'>Production Warning</Typography>
          <Typography variant='body2'>
            Debug mode or dev tools are enabled in production. This should be disabled for security
            reasons.
          </Typography>
        </Alert>
      )}

      {config.isDevelopment && (
        <Alert severity='info' sx={{ mt: 3 }}>
          <Typography variant='subtitle2'>Development Mode</Typography>
          <Typography variant='body2'>
            You are running in development mode. Some features may behave differently than in
            production.
          </Typography>
        </Alert>
      )}
    </Box>
  );
}

export default EnvironmentDemo;
