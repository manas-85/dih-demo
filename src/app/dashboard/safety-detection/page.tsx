'use client';

import { Box, Stack, Typography, Card, CardContent, Grid, Paper, Button, Alert, CircularProgress, Switch, FormControlLabel } from '@mui/material';
import { useEffect, useState, useRef } from 'react';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { AIModuleSwitcher } from 'src/components/ai-module-switcher';
import SvgIcon from '@mui/material/SvgIcon';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faShieldCheck, faCamera, faTrash } from '@fortawesome/pro-light-svg-icons';
import { useTheme } from '@mui/material/styles';
import { augmentAiApi } from 'src/app/api/augment-ai';

const Page = () => {
  const { setComponent } = useUI<UiContextType>();
  const theme = useTheme();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [analyzedImage, setAnalyzedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [filename, setFilename] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [showAnalyzedImage, setShowAnalyzedImage] = useState<boolean>(true);
  const [loadingProgress, setLoadingProgress] = useState<number>(0);
  const [progressBarComplete, setProgressBarComplete] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<File | null>(null);

  useEffect(() => {
    setComponent(<NavInfo title='Safety Detection' showProjectInfo={false} />);
  }, [setComponent]);

  // Define API call function
  const triggerSafetyAPI = async () => {
    if (!fileRef.current) {
      console.error('❌ No file reference available');
      return;
    }

    const file = fileRef.current;
    console.log('🔄 Starting API call after progress bar...');
    
    try {
      console.log('📤 ====== CALLING augmentAiApi.uploadSafety ======');
      console.log('📤 File details:', { name: file.name, type: file.type, size: file.size });
      console.log('📤 API service:', augmentAiApi);
      console.log('📤 uploadSafety method exists?', typeof augmentAiApi.uploadSafety);

      if (!augmentAiApi || typeof augmentAiApi.uploadSafety !== 'function') {
        throw new Error('API service not available or uploadSafety method not found');
      }

      const result = await augmentAiApi.uploadSafety(file);

      console.log('📥 ====== API RESPONSE RECEIVED ======');
      console.log('📥 Full API Response:', JSON.stringify(result, null, 2));
      console.log('📥 Results array:', result.results);
      console.log('📥 First result:', result.results?.[0]);
      console.log('📥 Report data:', result.results?.[0]?.report);

      if (result.results && result.results.length > 0) {
        const reportData = result.results[0].report;
        const fileName = result.results[0].filename;
        
        console.log('✅ Setting results:', reportData);
        console.log('✅ Setting filename:', fileName);
        
        setResults(reportData);
        setFilename(fileName);
        // Set the analyzed image URL with bounding boxes - construct full URL with base URL
        const baseUrl = augmentAiApi.getBaseUrl();
        const imagePath = `/UI/static/results/results_${fileName}`;
        const fullImageUrl = `${baseUrl}${imagePath}`;
        console.log('✅ Setting analyzed image URL:', fullImageUrl);
        setAnalyzedImage(fullImageUrl);
      } else {
        console.warn('⚠️ No results in response');
        setError('No results returned from API');
      }
    } catch (err: any) {
      console.error('❌ ====== ERROR IN API CALL ======');
      console.error('❌ Error type:', err?.constructor?.name);
      console.error('❌ Error message:', err?.message);
      console.error('❌ Full error:', err);
      console.error('❌ Stack trace:', err?.stack);
      setError(err?.message || 'Failed to process image. Please try again.');
    } finally {
      console.log('🏁 API call finished, setting isProcessing to false');
      setIsProcessing(false);
    }
  };

  // Verify API service is loaded
  useEffect(() => {
    console.log('🔍 Safety Detection Component Mounted');
    console.log('🔍 augmentAiApi:', augmentAiApi);
    console.log('🔍 uploadSafety method:', typeof augmentAiApi?.uploadSafety);
    console.log('🔍 Base URL check:', process.env.NEXT_PUBLIC_AUGMENT_CHATBOT_URL);
  }, []);

  // Start 2-second progress bar when image is uploaded, then trigger API
  useEffect(() => {
    if (imagePreview && !progressBarComplete && !results && fileRef.current) {
      console.log('⏳ Starting 2-second progress bar for Safety Detection');
      // Start 2-second delay with loading bar
      const delayDuration = 2000; // 2 seconds
      const intervalDuration = 50; // Update every 50ms for smooth animation
      const totalSteps = delayDuration / intervalDuration;
      let currentStep = 0;

      // Reset progress
      setLoadingProgress(0);
      setIsProcessing(true);

      const progressInterval = setInterval(() => {
        currentStep++;
        const progress = (currentStep / totalSteps) * 100;
        setLoadingProgress(Math.min(progress, 100));

        if (currentStep >= totalSteps) {
          clearInterval(progressInterval);
          console.log('✅ Progress bar complete - triggering API call NOW');
          setProgressBarComplete(true);
          setLoadingProgress(100);
          
          // TRIGGER API CALL IMMEDIATELY AFTER PROGRESS BAR
          const file = fileRef.current;
          if (file) {
            console.log('🚀 CALLING API DIRECTLY NOW');
            console.log('📤 File:', file.name, file.type);
            
            // Call API directly here
            (async () => {
              try {
                console.log('📤 ====== CALLING augmentAiApi.uploadSafety ======');
                const result = await augmentAiApi.uploadSafety(file);
                
                console.log('📥 ====== API RESPONSE RECEIVED ======');
                console.log('📥 Full API Response:', JSON.stringify(result, null, 2));
                
                if (result.results && result.results.length > 0) {
                  const reportData = result.results[0].report;
                  const fileName = result.results[0].filename;
                  
                  console.log('✅ Setting results:', reportData);
                  setResults(reportData);
                  setFilename(fileName);
                  // Construct full URL for analyzed image with base URL
                  const baseUrl = augmentAiApi.getBaseUrl();
                  const imagePath = `/UI/static/results/results_${fileName}`;
                  const fullImageUrl = `${baseUrl}${imagePath}`;
                  console.log('✅ Setting analyzed image URL:', fullImageUrl);
                  setAnalyzedImage(fullImageUrl);
                } else {
                  setError('No results returned from API');
                }
              } catch (err: any) {
                console.error('❌ API Error:', err);
                setError(err?.message || 'Failed to process image');
              } finally {
                setIsProcessing(false);
              }
            })();
          }
        }
      }, intervalDuration);

      return () => {
        clearInterval(progressInterval);
      };
    }
  }, [imagePreview, progressBarComplete, results]);

  // Debug: Log results when they change
  useEffect(() => {
    if (results) {
      console.log('🎨 Results state updated:', results);
      console.log('🎨 Results type:', typeof results);
      console.log('🎨 Results keys:', Object.keys(results));
      console.log('🎨 Number of people detected:', Object.keys(results).length);
    }
  }, [results]);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    console.log('🚀 handleImageUpload CALLED!', event);
    const file = event.target.files?.[0];
    console.log('📁 File selected:', file);
    
    if (!file) {
      console.warn('⚠️ No file selected');
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      console.error('❌ Invalid file type:', file.type);
      setError('Please select a valid image file');
      return;
    }

    // Reset states
    setResults(null);
    setAnalyzedImage(null);
    setError(null);
    setProgressBarComplete(false);
    setLoadingProgress(0);
    setIsProcessing(false);

    // Store file reference for API call
    fileRef.current = file;

    // Show preview
    const reader = new FileReader();
    reader.onload = e => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const clearImage = () => {
    setImagePreview(null);
    setAnalyzedImage(null);
    setResults(null);
    setFilename('');
    setError(null);
    setProgressBarComplete(false);
    setLoadingProgress(0);
    fileRef.current = null;
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Box component='main' sx={{ flexGrow: 1, py: 3, px: 3, minHeight: 'calc(100dvh - 100px)', position: 'relative' }}>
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
            <input 
              type='file' 
              ref={fileInputRef} 
              accept='image/*' 
              onChange={(e) => {
                console.log('🎯 FILE INPUT onChange TRIGGERED!', e);
                handleImageUpload(e);
              }} 
              style={{ display: 'none' }} 
            />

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

        {/* Processing Overlay with Progress Bar */}
        {isProcessing && imagePreview && !results && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            {/* Progress Bar */}
            <Box sx={{ width: '100%', maxWidth: '600px', mx: 'auto', mb: 3 }}>
              <Box
                sx={{
                  width: '100%',
                  height: '8px',
                  backgroundColor: 'grey.200',
                  borderRadius: '4px',
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    width: `${loadingProgress}%`,
                    height: '100%',
                    backgroundColor: 'primary.main',
                    transition: 'width 0.05s linear',
                  }}
                />
              </Box>
            </Box>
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
          <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
            {/* Left: Image with Toggle (42% width) */}
            <Box sx={{ width: { xs: '100%', md: '42%' } }}>
              <Paper sx={{ p: 2 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={showAnalyzedImage}
                      onChange={e => setShowAnalyzedImage(e.target.checked)}
                      sx={{
                        '& .MuiSwitch-switchBase.Mui-checked': {
                          color: theme.palette.primary.main,
                        },
                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                          backgroundColor: theme.palette.primary.main,
                        },
                      }}
                    />
                  }
                  label='Analyzed result preview'
                  sx={{ mb: 2 }}
                />
                <Box
                  sx={{
                    width: '100%',
                    height: 'auto',
                    borderRadius: '30px',
                    overflow: 'hidden',
                    border: '4px solid',
                    borderColor: 'primary.main',
                  }}
                >
                  {showAnalyzedImage && analyzedImage ? (
                    <img
                      src={analyzedImage}
                      alt='Analyzed with Bounding Boxes'
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  ) : (
                    <img
                      src={imagePreview}
                      alt='Uploaded Image'
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                  )}
                </Box>
              </Paper>
            </Box>

            {/* Right: Detection Results (58% width) */}
            <Box sx={{ width: { xs: '100%', md: '58%' } }}>
              <Paper sx={{ p: 2 }}>
                <Typography variant='h6' gutterBottom sx={{ mb: 2 }}>
                  Safety Equipment Detection Results
                </Typography>
                <Box sx={{ maxHeight: '600px', overflowY: 'auto' }}>
                  <Grid container spacing={2}>
                    {results && Object.entries(results).map(([person, equipment]: [string, any]) => (
                      <Grid item xs={12} key={person}>
                        <Card variant='outlined' sx={{ mb: 2 }}>
                          <CardContent>
                            <Typography variant='subtitle1' fontWeight='bold' gutterBottom sx={{ textAlign: 'center', mb: 2 }}>
                              {person}
                            </Typography>
                            <Typography variant='body2' color='text.secondary' sx={{ mb: 1.5, fontSize: '14px', fontWeight: 600 }}>
                              Safety Equipment Checklist
                            </Typography>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                              <thead>
                                <tr style={{ backgroundColor: '#f5f5f5' }}>
                                  <th
                                    style={{
                                      padding: '12px',
                                      border: '1px solid #ddd',
                                      textAlign: 'left',
                                      fontWeight: 600,
                                    }}
                                  >
                                    Equipment
                                  </th>
                                  <th
                                    style={{
                                      padding: '12px',
                                      border: '1px solid #ddd',
                                      textAlign: 'left',
                                      fontWeight: 600,
                                    }}
                                  >
                                    Status
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {Object.entries(equipment).map(([item, status]: [string, any]) => {
                                  const isPresent = status === 'Present';
                                  const statusColor = isPresent ? '#22c55e' : '#ef4444';
                                  
                                  return (
                                    <tr key={item}>
                                      <td
                                        style={{
                                          padding: '12px',
                                          border: '1px solid #ddd',
                                        }}
                                      >
                                        {item.replace(/-/g, ' ')}
                                      </td>
                                      <td
                                        style={{
                                          padding: '12px',
                                          border: '1px solid #ddd',
                                          color: statusColor,
                                          fontWeight: 600,
                                        }}
                                      >
                                        {status}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              </Paper>
            </Box>
          </Box>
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
