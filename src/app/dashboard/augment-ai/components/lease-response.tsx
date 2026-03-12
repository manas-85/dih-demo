'use client';

import {
  Typography,
  Box,
  Stack,
  List,
  ListItem,
  CircularProgress,
  Alert,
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

  // Show centered loader while processing
  if (isProcessing) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
        <CircularProgress size={40} />
      </Box>
    );
  }

  // Check if no data was extracted
  const hasNoData = !extractedData || Object.keys(extractedData).length === 0;

  return (
    <Stack
      direction="column"
      spacing={2}
      width="100%"
    >
      <Box>
        {/* Show warning message if no lease information detected */}
        {hasNoData ? (
          <Alert
            severity="warning"
            sx={{
              mb: 3,
              '& .MuiAlert-message': {
                width: '100%',
              },
            }}
          >
            <Typography
              variant="body1"
              sx={{
                fontWeight: 600,
                mb: 1.5,
                color: theme.palette.mode === 'dark' ? 'text.primary' : '#1a1a1a',
              }}
            >
              🔍 We couldn't find lease information in this document
            </Typography>
            <Typography
              variant="body2"
              sx={{
                mb: 2,
                color: theme.palette.text.secondary,
              }}
            >
              We analyzed this file but didn't detect typical lease elements like:
            </Typography>
            <Box component="ul" sx={{ m: 0, pl: 3,mb: 2.5, color: theme.palette.text.secondary }}>
              <Typography component="li" variant="body2" sx={{ mb: 0.75, color: theme.palette.text.secondary }}>
                Lessor/Lessee information
              </Typography>
              <Typography component="li" variant="body2" sx={{ mb: 0.75, color: theme.palette.text.secondary }}>
                Lease terms and dates
              </Typography>
              <Typography component="li" variant="body2" sx={{ mb: 0.75, color: theme.palette.text.secondary }}>
                Payment schedules
              </Typography>
              <Typography component="li" variant="body2" sx={{ color: theme.palette.text.secondary }}>
                Asset descriptions
              </Typography>
            </Box>
            <Typography
              variant="body2"
              sx={{
                fontWeight: 500,
                mb: 1,
                color: theme.palette.text.primary,
              }}
            >
              💡 Try uploading:
            </Typography>
            <Box component="ul" sx={{ m: 0, pl: 3, color: theme.palette.text.secondary }}>
              <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
                Lease agreements
              </Typography>
              <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
                Contract amendments
              </Typography>
              <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
                Rent payment schedules
              </Typography>
              <Typography component="li" variant="body2">
                Property lease documents
              </Typography>
            </Box>
          </Alert>
        ) : (
          /* Dynamic Lease Data from API Response */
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
        )}
      </Box>
    </Stack>
  );
};

export default React.memo(LeaseResponse);
