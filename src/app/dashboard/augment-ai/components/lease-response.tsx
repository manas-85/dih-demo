'use client';

import {
  Typography,
  Box,
  Stack,
  List,
  ListItem,
  CircularProgress,
} from '@mui/material';
import React from 'react';
import { useTheme } from '@mui/material/styles';

interface LeaseResponseProps {
  extractedData?: any; // API response data: { "key1": "value1", "key2": "value2", ... }
  isProcessing?: boolean; // Loading state while API call is in progress
}

const LeaseResponse: React.FC<LeaseResponseProps> = ({ 
  extractedData, 
  isProcessing = false 
}) => {
  const theme = useTheme();

  // Show centered loader while processing and no results yet
  if (isProcessing || !extractedData) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
        <CircularProgress size={40} />
      </Box>
    );
  }

  return (
    <Stack
      direction="column"
      spacing={2}
      width="100%"
    >
      <Box>
        {/* Dynamic Lease Data from API Response */}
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
                    </Stack>
                  </ListItem>
                );
              })}
            </List>
          </Box>
        ) : null}
      </Box>
    </Stack>
  );
};

export default LeaseResponse;
