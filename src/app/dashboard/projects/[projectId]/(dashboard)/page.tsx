'use client';

import Box from '@mui/material/Box';
import useMediaQuery from '@mui/material/useMediaQuery';
import type { Theme } from '@mui/material/styles/createTheme';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

const Page = () => {
  const mdUp = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'));

  return (
    <Box
      sx={{
        alignItems: 'center',
        display: 'flex',
        flexGrow: 1,
        py: '80px',
        minHeight: 'calc(100vh - 162px)',
      }}
    >
      <Container maxWidth="lg">
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            mb: 6,
          }}
        >
          <Box
            alt="Not found"
            component="img"
            src="/assets/errors/error-404.png"
            sx={{
              height: 'auto',
              maxWidth: '100%',
              width: 200,
            }}
          />
        </Box>
        <Typography
          align="center"
          variant={mdUp ? 'h1' : 'h4'}
        >
          Nothing to see here
        </Typography>
        <Typography
          align="center"
          color="text.secondary"
          sx={{ mt: 0.5 }}
        >
          Unfortunately we do not have any metrics to display on this dashboard yet. Stay tuned to
          see latest update.
        </Typography>
      </Container>
    </Box>
  );
};

export default Page;
