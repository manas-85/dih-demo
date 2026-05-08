'use client';

import { useEffect } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import RefreshIcon from '@mui/icons-material/Refresh';
import HomeIcon from '@mui/icons-material/Home';
import { paths } from 'src/paths';

interface SectionErrorProps {
  sectionName: string;
  error: Error & { digest?: string };
  reset: () => void;
}

export function SectionError({ sectionName, error, reset }: SectionErrorProps) {
  useEffect(() => {
    console.error(`${sectionName} page error:`, error);
  }, [sectionName, error]);

  return (
    <Box
      component="main"
      sx={{
        flexGrow: 1,
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        py: 8,
      }}
    >
      <Container maxWidth="sm">
        <Card>
          <CardContent>
            <Stack spacing={3} alignItems="center" sx={{ py: 4 }}>
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  borderRadius: '50%',
                  backgroundColor: 'error.lightest',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Typography variant="h3" color="error.main">
                  !
                </Typography>
              </Box>

              <Stack spacing={1} alignItems="center" textAlign="center">
                <Typography variant="h5" color="text.primary">
                  Something went wrong
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  We encountered an error while loading {sectionName.toLowerCase()}. This might be a
                  temporary issue.
                </Typography>
              </Stack>

              <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
                <Button
                  variant="contained"
                  color="primary"
                  startIcon={<RefreshIcon />}
                  onClick={reset}
                >
                  Try Again
                </Button>
                <Button
                  variant="outlined"
                  color="inherit"
                  startIcon={<HomeIcon />}
                  href={paths.dashboard.index}
                >
                  Back to Dashboard
                </Button>
              </Stack>

              {process.env.NODE_ENV === 'development' && error.message && (
                <Box
                  sx={{
                    mt: 3,
                    p: 2,
                    borderRadius: 1,
                    backgroundColor: 'grey.100',
                    width: '100%',
                  }}
                >
                  <Typography
                    variant="caption"
                    color="error.main"
                    component="pre"
                    sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                  >
                    {error.message}
                  </Typography>
                </Box>
              )}
            </Stack>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
}
