'use client';

import { useState } from 'react';
import { 
  Box, 
  Card, 
  CardContent, 
  Typography, 
  TextField, 
  Button,
  Stack,
  Alert,
  Checkbox,
  FormControlLabel,
  Link,
  InputAdornment,
  IconButton,
  Divider,
  Fade
} from '@mui/material';
import { LoadingButton } from '@mui/lab';
import { Visibility, VisibilityOff, WavingHand, Close } from '@mui/icons-material';

export default function SimpleLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleEmailSubmit = () => {
    if (email) {
      setShowPasswordForm(true);
      setError('');
    } else {
      setError('Email is required');
    }
  };

  const handleLogin = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock successful login
      console.log('Login successful!', { email, password, rememberMe });
      alert('Login successful! (This is a demo)');
      
    } catch (err) {
      setError('Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setShowPasswordForm(false);
    setPassword('');
    setError('');
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}
    >
      <Card sx={{ maxWidth: 400, width: '100%', borderRadius: 2 }}>
        <CardContent sx={{ p: 4 }}>
          {/* Header */}
          <Stack
            gap={0.5}
            mb={3}
            sx={{ alignItems: 'center' }}
          >
            <Stack
              direction="row"
              gap={1}
              alignItems="center"
            >
              <Typography sx={{ fontWeight: '500', fontSize: '20px' }}>Hello!</Typography>
              <WavingHand sx={{ color: '#FFB300', fontSize: '20px' }} />
            </Stack>
            <Stack
              sx={{ alignItems: 'center' }}
              gap={0.5}
            >
              <Typography variant="h5">Great to have you back!</Typography>
              <Typography variant="body1" color="text.secondary">
                Please enter your user credentials below:
              </Typography>
            </Stack>
          </Stack>

          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {/* Form */}
          <Stack gap={2}>
            <Stack>
              <TextField
                fullWidth
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={showPasswordForm}
                autoFocus
                InputProps={{
                  endAdornment: showPasswordForm && (
                    <InputAdornment position="end">
                      <IconButton onClick={resetForm} size="small">
                        <Close sx={{ fontSize: '16px' }} />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Stack>

            {showPasswordForm && (
              <Fade in={showPasswordForm} timeout={1000}>
                <Stack>
                  <TextField
                    fullWidth
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    InputProps={{
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </Stack>
              </Fade>
            )}

            {/* Actions */}
            <Stack>
              {!showPasswordForm ? (
                <Fade in={!showPasswordForm}>
                  <LoadingButton
                    fullWidth
                    size="large"
                    variant="contained"
                    onClick={handleEmailSubmit}
                    loading={isLoading}
                  >
                    Continue
                  </LoadingButton>
                </Fade>
              ) : (
                <Fade in={showPasswordForm} timeout={1000}>
                  <LoadingButton
                    fullWidth
                    size="large"
                    variant="contained"
                    onClick={handleLogin}
                    loading={isLoading}
                  >
                    Login
                  </LoadingButton>
                </Fade>
              )}

              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ mt: 2 }}
              >
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      size="small"
                    />
                  }
                  label="Remember me"
                />
                <Link
                  href="#"
                  variant="body2"
                  underline="hover"
                  sx={{ fontSize: '14px' }}
                >
                  Forgot password?
                </Link>
              </Stack>
            </Stack>

            {!showPasswordForm && (
              <Stack gap={2} sx={{ mt: 1 }}>
                <Divider>
                  <Typography variant="body2" color="text.secondary">
                    OR
                  </Typography>
                </Divider>
                <Button
                  fullWidth
                  size="large"
                  variant="outlined"
                >
                  Sign In with SSO
                </Button>
              </Stack>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Box>
  );
}