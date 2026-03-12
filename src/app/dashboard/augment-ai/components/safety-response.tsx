'use client';

import { Typography, Box, Stack, Chip, List, ListItem, Switch, FormControlLabel, CircularProgress } from '@mui/material';
import React, { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimesCircle } from '@fortawesome/pro-light-svg-icons';
import { faCheckCircle } from '@fortawesome/pro-solid-svg-icons';
import { useTheme } from '@mui/material/styles';
import { faCircleArrowRight } from '@fortawesome/pro-regular-svg-icons';

interface SafetyResponseProps {
  results?: any; // API response data: { "Person 1": { "Glasses": "Missing", ... }, ... }
  imagePreview?: string | null; // Uploaded image preview
  analyzedImage?: string | null; // Analyzed image with bounding boxes
  filename?: string; // Filename from API response
  isProcessing?: boolean; // Loading state while API call is in progress
}

const SafetyResponse: React.FC<SafetyResponseProps> = ({ results, imagePreview, analyzedImage, filename, isProcessing = false }) => {
  const theme = useTheme();
  const [analyzedPreview, setAnalyzedPreview] = useState(true);
  
  // Get person keys from API results or default to Person 1
  const personKeys = results ? Object.keys(results) : ['Person 1'];
  const [selectedPerson, setSelectedPerson] = useState<string>(personKeys[0] || 'Person 1');
  
  // Update selected person when results change
  useEffect(() => {
    if (results && Object.keys(results).length > 0) {
      setSelectedPerson(Object.keys(results)[0]);
    }
  }, [results]);

  // Show centered loader while processing and no results yet (matching Hub/Insight style)
  if (isProcessing || !results) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
        <CircularProgress size={40} />
      </Box>
    );
  }

  return (
    <Stack direction='row'>
      <Stack direction='column' spacing={2} width='42%'>
        <FormControlLabel
          control={
            <Switch
              checked={analyzedPreview}
              onChange={e => setAnalyzedPreview(e.target.checked)}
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
          {analyzedPreview && analyzedImage ? (
            <img
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              src={analyzedImage}
              alt='Analyzed Safety Image'
            />
          ) : imagePreview ? (
            <img
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              src={imagePreview}
              alt='Uploaded Safety Image'
            />
          ) : (
            <img
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              src={analyzedPreview ? '/assets/ai-images/safety-highlight.png' : '/assets/ai-images/safety.png'}
              alt='Safety Response'
            />
          )}
        </Box>
      </Stack>
      <Stack direction='column' spacing={2} ml={5} width='58%'>
        <Box sx={{ mb: 2 }}>
          <Stack direction='row' spacing={1} flexWrap='wrap'>
            {personKeys.map((person) => (
              <Chip
                key={person}
                variant={selectedPerson === person ? 'filled' : 'outlined'}
                size='small'
                onClick={() => setSelectedPerson(person)}
                sx={{
                  backgroundColor: selectedPerson === person ? '#4664F0' : 'transparent',
                  color: selectedPerson === person ? 'common.white' : 'grey.900',
                  fontWeight: 500,
                  borderWidth: '2px',
                  borderColor: '#4664F0',
                  cursor: 'pointer',
                  '& .MuiChip-label': {
                    fontSize: '12px',
                  },
                }}
                label={person}
              />
            ))}
          </Stack>
        </Box>
        <Box>
          <Typography variant='h6' sx={{ mb: 3, fontWeight: 600 }}>
            Safety Equipment Checklist
          </Typography>

          {/* Dynamic Checklist from API Response */}
          {results && results[selectedPerson] ? (
            <>
              {/* Present Items */}
              {(() => {
                const equipment = results[selectedPerson];
                const presentItems = Object.entries(equipment).filter(([_, status]) => status === 'Present');
                const missingItems = Object.entries(equipment).filter(([_, status]) => status === 'Missing');
                
                return (
                  <>
                    {presentItems.length > 0 && (
                      <Box sx={{ mb: 3 }}>
                        <Stack direction='row' spacing={1} alignItems='center' sx={{ mb: 2 }}>
                          <Typography variant='subtitle2' color='success.main' sx={{ fontWeight: 600 }}>
                            Present
                          </Typography>
                          <Chip
                            label={presentItems.length}
                            size='small'
                            sx={{
                              backgroundColor: 'success.main',
                              color: 'white',
                              fontWeight: 600,
                              minWidth: '24px',
                              height: '24px',
                            }}
                          />
                        </Stack>
                        <List
                          sx={{
                            py: 0,
                            '& .MuiListItem-root': {
                              px: 2,
                              py: 1,
                              borderBottom: '1px solid',
                              borderBottomColor: theme.palette.success.main,
                            },
                          }}
                        >
                          {presentItems.map(([item, _]) => (
                            <ListItem key={item}>
                              <Stack direction='row' spacing={1} alignItems='center'>
                                <FontAwesomeIcon icon={faCheckCircle} style={{ color: theme.palette.success.main, fontSize: '18px' }} />
                                <Typography variant='body2'>{item.replace(/-/g, ' ')}</Typography>
                              </Stack>
                            </ListItem>
                          ))}
                        </List>
                      </Box>
                    )}

                    {/* Missing Items */}
                    {missingItems.length > 0 && (
                      <Box sx={{ mb: 3 }}>
                        <Stack direction='row' spacing={1} alignItems='center' sx={{ mb: 2 }}>
                          <Typography variant='subtitle2' color='primary.main' sx={{ fontWeight: 600 }}>
                            Missing
                          </Typography>
                          <Chip
                            label={missingItems.length}
                            size='small'
                            sx={{
                              backgroundColor: theme.palette.primary.main,
                              color: 'white',
                              fontWeight: 600,
                              minWidth: '24px',
                              height: '24px',
                            }}
                          />
                        </Stack>
                        <List
                          sx={{
                            py: 0,
                            '& .MuiListItem-root': {
                              px: 2,
                              py: 1,
                              borderBottom: '1px solid',
                              borderBottomColor: theme.palette.primary.main,
                            },
                          }}
                        >
                          {missingItems.map(([item, _]) => (
                            <ListItem key={item}>
                              <Stack direction='row' spacing={1} alignItems='center'>
                                <FontAwesomeIcon icon={faTimesCircle} style={{ color: theme.palette.primary.main, fontSize: '18px' }} />
                                <Typography variant='body2'>{item.replace(/-/g, ' ')}</Typography>
                              </Stack>
                            </ListItem>
                          ))}
                        </List>
                      </Box>
                    )}
                  </>
                );
              })()}
            </>
          ) : null}
          {/* Don't show static data - only show when API results are available */}
        </Box>
      </Stack>
    </Stack>
  );
};

export default React.memo(SafetyResponse);
