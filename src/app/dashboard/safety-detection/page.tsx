'use client';

import { Box, Stack, Typography, Card, CardContent, Grid, Paper, Button, Alert, CircularProgress } from '@mui/material';
import { useEffect, useState, useRef } from 'react';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { AIModuleSwitcher } from 'src/components/ai-module-switcher';
import SvgIcon from '@mui/material/SvgIcon';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faShieldCheck, faCamera, faTrash } from '@fortawesome/pro-light-svg-icons';
import { getJwtToken } from 'src/lib/utils/api-helpers';

const Page = () => {
  const { setComponent } = useUI<UiContextType>();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [analyzedImage, setAnalyzedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [filename, setFilename] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setComponent(<NavInfo title='Safety Detection' showProjectInfo={false} />);
  }, [setComponent]);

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
      setAnalyzedImage(null);
      setError(null);
    };
    reader.readAsDataURL(file);

    // Auto-process image with real API
    setIsProcessing(true);
    try {
      const formData = new FormData();
      formData.append('files', file);
      formData.append('mode', 'detection');

      const jwtToken = getJwtToken();
      const endpoint = '/upload-safety';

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
        setResults(result.results[0].report);
        setFilename(result.results[0].filename);
        // Set the analyzed image URL with bounding boxes
        setAnalyzedImage(`/UI/static/results/results_${result.results[0].filename}`);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to process image. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const clearImage = () => {
    setImagePreview(null);
    setAnalyzedImage(null);
    setResults(null);
    setFilename('');
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Box component='main' sx={{ flexGrow: 1, py: 3, px: 3, minHeight: 'calc(100vh - 100px)', position: 'relative' }}>
      {/* Module Switcher */}
      <Box sx={{ position: 'absolute', top: 20, left: 20, zIndex: 1000 }}>
        <AIModuleSwitcher />
      </Box>
      <Stack spacing={3} sx={{ maxWidth: '1200px', margin: '0 auto', width: '100%' }}>
        <Box sx={{ textAlign: 'center' }}>
          <Typography variant='h4' gutterBottom>
            🛡️ Safety Detection
          </Typography>
          <Typography variant='body1' color='text.secondary'>
            AI-powered safety equipment detection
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
              Upload Safety Image
            </Typography>
            <Typography variant='body1' sx={{ mb: 3, opacity: 0.9 }}>
              Upload an image to detect safety equipment compliance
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
              Detecting Safety Equipment...
            </Typography>
            <Typography variant='body2' color='text.secondary'>
              Our AI is scanning for safety compliance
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
                <img src={imagePreview} alt='Uploaded' style={{ width: '100%', maxHeight: '400px', objectFit: 'contain', borderRadius: '8px' }} />
              </Paper>
            </Grid>

            {/* Right: Analyzed Image with Bounding Boxes */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant='h6' gutterBottom>
                  Analyzed Image
                </Typography>
                {analyzedImage ? (
                  <img
                    src={analyzedImage}
                    alt='Analyzed with Bounding Boxes'
                    style={{ width: '100%', maxHeight: '400px', objectFit: 'contain', borderRadius: '8px' }}
                  />
                ) : (
                  <Typography variant='body2' color='text.secondary'>
                    Analyzed image not available
                  </Typography>
                )}
              </Paper>
            </Grid>

            {/* Bottom: Detection Results Table */}
            <Grid item xs={12}>
              <Paper sx={{ p: 2 }}>
                <Typography variant='h6' gutterBottom>
                  Safety Equipment Detection Results
                </Typography>
                <Grid container spacing={2}>
                  {Object.entries(results).map(([person, equipment]: [string, any]) => (
                    <Grid item xs={12} md={6} key={person}>
                      <Card variant='outlined'>
                        <CardContent>
                          <Typography variant='subtitle1' fontWeight='bold' gutterBottom>
                            {person}
                          </Typography>
                          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                              <tr>
                                <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'left' }}>Equipment</th>
                                <th style={{ padding: '8px', border: '1px solid #ddd', textAlign: 'left' }}>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {Object.entries(equipment).map(([item, status]: [string, any]) => (
                                <tr key={item}>
                                  <td style={{ padding: '8px', border: '1px solid #ddd' }}>{item.replace(/-/g, ' ')}</td>
                                  <td
                                    style={{ padding: '8px', border: '1px solid #ddd', color: status === 'Present' ? '#22c55e' : '#ef4444', fontWeight: 600 }}
                                  >
                                    {status}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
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
