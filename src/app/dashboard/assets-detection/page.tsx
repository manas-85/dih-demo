'use client';

import Image from 'next/image';
import { Box, Stack, Typography, Card, CardContent, Grid, Paper, Button, Alert, CircularProgress, Chip } from '@mui/material';
import { useEffect, useState, useRef } from 'react';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { AIModuleSwitcher } from 'src/components/ai-module-switcher';
import SvgIcon from '@mui/material/SvgIcon';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faRadar, faCamera, faTrash, faCheckCircle } from '@fortawesome/pro-light-svg-icons';
import { getJwtToken } from 'src/lib/utils/api-helpers';

/**
 * Module: Assets Detection Page
 * Client-side dashboard page for uploading an asset image and displaying
 * AI-extracted asset metadata returned by the vision upload endpoint.
 */
/**
 * Renders the Assets Detection dashboard workflow.
 * Handles image upload, API processing state, and extracted result presentation.
 */
const Page = () => {
  // Register page-specific top navigation metadata in the shared dashboard UI context.
  const { setComponent } = useUI<UiContextType>();

  // ── Local State & Refs ──────────────────────────────────
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setComponent(<NavInfo title='Assets Detection' showProjectInfo={false} />);
  }, [setComponent]);

  // ── Handlers ────────────────────────────────────────────
  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file');
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onload = e => {
      setImagePreview(e.target?.result as string);
      setResults(null);
      setError(null);
    };
    reader.readAsDataURL(file);

    // Process immediately after selection to keep this flow single-step for users.
    setIsProcessing(true);
    try {
      const formData = new FormData();
      formData.append('files', file);
      formData.append('mode', 'vision');

      const jwtToken = getJwtToken();
      const endpoint = '/upload-assets';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${jwtToken}`,
        },
        credentials: 'include',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Processing failed');
      }

      const result = await response.json();

      if (result.results && result.results.length > 0) {
        // Backend returns a list; this UI is intentionally scoped to the primary detected asset.
        setResults(result.results[0].extracted_data);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to process image. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const clearImage = () => {
    setImagePreview(null);
    setResults(null);
    setError(null);
    if (fileInputRef.current) {
      // Reset native input value so re-selecting the same file still triggers onChange.
      fileInputRef.current.value = '';
    }
  };

  // ── Render ──────────────────────────────────────────────
  return (
    <Box component='main' sx={{ flexGrow: 1, py: 3, px: 3, minHeight: 'calc(100vh - 100px)', position: 'relative' }}>
      {/* Module Switcher */}
      <Box sx={{ position: 'absolute', top: 20, left: 20, zIndex: 1000 }}>
        <AIModuleSwitcher />
      </Box>
      <Stack spacing={3} sx={{ maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant='h4' gutterBottom>
            📦 Assets Detection
          </Typography>
          <Typography variant='body1' color='text.secondary'>
            AI-powered asset identification and tracking
          </Typography>
        </Box>

        {/* Upload Section */}
        {!imagePreview && (
          <Paper
            sx={{
              p: 6,
              textAlign: 'center',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
            }}
          >
            <input type='file' ref={fileInputRef} accept='image/*' onChange={handleImageUpload} style={{ display: 'none' }} />

            <SvgIcon sx={{ fontSize: 80, mb: 2, opacity: 0.9 }}>
              <FontAwesomeIcon icon={faCamera} />
            </SvgIcon>

            <Typography variant='h5' gutterBottom>
              Upload Asset Image
            </Typography>
            <Typography variant='body1' sx={{ mb: 3, opacity: 0.9 }}>
              Upload an image to extract asset information
            </Typography>

            <Button
              variant='contained'
              size='large'
              onClick={() => fileInputRef.current?.click()}
              sx={{ bgcolor: 'white', color: '#764ba2', '&:hover': { bgcolor: '#f0f0f0' } }}
            >
              <FontAwesomeIcon icon={faCamera} style={{ marginRight: '8px' }} />
              Choose Image
            </Button>
          </Paper>
        )}

        {/* Processing Overlay */}
        {isProcessing && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <CircularProgress size={60} />
            <Typography variant='h6' sx={{ mt: 2 }}>
              Analyzing Asset...
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              Extracting asset information from your image
            </Typography>
          </Box>
        )}

        {/* Error Message */}
        {error && (
          <Alert severity='error' onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {/* Results Section */}
        {imagePreview && results && !isProcessing && (
          <Grid container spacing={3}>
            {/* Left: Original Image */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant='h6' gutterBottom>
                  Uploaded Image
                </Typography>
                <Image src={imagePreview} alt='Asset' width={600} height={400} unoptimized style={{ width: '100%', maxHeight: '400px', objectFit: 'contain', borderRadius: '8px' }} />
              </Paper>
            </Grid>

            {/* Right: Extracted Information */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant='h6' gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  Extracted Asset Information
                  {results.Alert === 'No' && <Chip icon={<FontAwesomeIcon icon={faCheckCircle} />} label='Verified' color='success' size='small' />}
                </Typography>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  {Object.entries(results).map(([key, value]: [string, any]) => (
                    <Grid item xs={12} sm={6} key={key}>
                      <Card variant='outlined' sx={{ bgcolor: 'background.default' }}>
                        <CardContent>
                          <Typography variant='caption' color='text.secondary' sx={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
                            {key}
                          </Typography>
                          <Typography variant='h6' sx={{ mt: 0.5 }}>
                            {value || 'Not Detected'}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Paper>
            </Grid>
          </Grid>
        )}

        {/* Action Buttons */}
        {imagePreview && (
          <Box sx={{ display: 'flex', justifyContent: 'center', gap: 2 }}>
            <Button variant='contained' color='primary' onClick={() => fileInputRef.current?.click()}>
              <FontAwesomeIcon icon={faCamera} style={{ marginRight: '8px' }} />
              Upload New Image
            </Button>
            <Button variant='outlined' color='error' onClick={clearImage}>
              <FontAwesomeIcon icon={faTrash} style={{ marginRight: '8px' }} />
              Clear
            </Button>
          </Box>
        )}
      </Stack>
    </Box>
  );
};

export default Page;
