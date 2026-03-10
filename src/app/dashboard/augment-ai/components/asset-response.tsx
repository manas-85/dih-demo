'use client';

import {
  Typography,
  Box,
  Stack,
  Chip,
  List,
  ListItem,
  Switch,
  FormControlLabel,
  CircularProgress,
} from '@mui/material';
import React, { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle } from '@fortawesome/pro-solid-svg-icons';
import { useTheme } from '@mui/material/styles';

interface AssetsResponseProps {
  extractedData?: any; // API response data: { "key1": "value1", "key2": "value2", ... }
  imagePreview?: string | null; // Uploaded image preview
  analyzedImage?: string | null; // Analyzed image with bounding boxes
  filename?: string; // Filename from API response
  isProcessing?: boolean; // Loading state while API call is in progress
}

const AssetsResponse: React.FC<AssetsResponseProps> = ({ 
  extractedData, 
  imagePreview, 
  analyzedImage, 
  filename, 
  isProcessing = false 
}) => {
  const theme = useTheme();
  const [analyzedPreview, setAnalyzedPreview] = useState(true);

  // Show centered loader while processing and no results yet (matching Hub/Insight style)
  if (isProcessing || !extractedData) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
        <CircularProgress size={40} />
      </Box>
    );
  }

  return (
    <Stack direction="row">
      <Stack
        direction="column"
        spacing={2}
        width="42%"
      >
        <FormControlLabel
          control={
            <Switch
              checked={analyzedPreview}
              onChange={(e) => setAnalyzedPreview(e.target.checked)}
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
          label="Analyzed result preview"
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
              alt="Analyzed Asset Image"
            />
          ) : imagePreview ? (
            <img
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              src={imagePreview}
              alt="Uploaded Asset Image"
            />
          ) : (
            <img
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              src={analyzedPreview ? '/assets/ai-images/asset-highlight.png' : '/assets/ai-images/asset.png'}
              alt="Asset Response"
            />
          )}
        </Box>
      </Stack>
      <Stack
        direction="column"
        spacing={2}
        ml={5}
        width="58%"
      >
        <Box>
          <Typography
            variant="h6"
            sx={{ mb: 3, fontWeight: 600 }}
          >
            Asset Information Extracted
          </Typography>

          {/* Dynamic Asset Data from API Response */}
          {extractedData && Object.keys(extractedData).length > 0 ? (
            <Box sx={{ mb: 3 }}>
              <List
                sx={{
                  py: 0,
                  '& .MuiListItem-root': {
                    px: 2,
                    py: 1.5,
                    borderBottom: '1px solid',
                    borderBottomColor: 'grey.300',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  },
                }}
              >
                {Object.entries(extractedData).map(([key, value]) => {
                  const displayValue = (value as string) || 'Not Detected';
                  const isAlert = key === 'Alert' && displayValue === 'No';
                  
                  return (
                    <ListItem key={key}>
                      <Typography
                        component="span"
                        variant="body2"
                        color="text.secondary"
                        sx={{ fontWeight: 500 }}
                      >
                        {key}:
                      </Typography>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Typography
                          component="span"
                          variant="body2"
                          sx={{ fontWeight: 600, textAlign: 'right' }}
                        >
                          {String(displayValue)}
                        </Typography>
                        {isAlert && (
                          <Box
                            component="span"
                            sx={{
                              color: '#10b981',
                              fontSize: '18px',
                              ml: 1,
                            }}
                          >
                            ✓
                          </Box>
                        )}
                      </Stack>
                    </ListItem>
                  );
                })}
              </List>
            </Box>
          ) : null}
        </Box>
      </Stack>
    </Stack>
  );
};

export default React.memo(AssetsResponse);
