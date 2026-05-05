'use client';

import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { ErrorBoundary } from './error-boundary';

function BoomWhen({ fail }: { fail: boolean }) {
  if (fail) {
    throw new Error('Storybook demo error');
  }
  return <Typography color="success.main">Child rendered successfully.</Typography>;
}

const meta: Meta<typeof ErrorBoundary> = {
  title: 'Components/ErrorBoundary',
  component: ErrorBoundary,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof ErrorBoundary>;

export const Default: Story = {
  render: () => (
    <ErrorBoundary>
      <BoomWhen fail={false} />
    </ErrorBoundary>
  ),
};

export const Variants: Story = {
  render: () => {
    const [resetKey, setResetKey] = useState(0);
    return (
      <Stack spacing={4}>
        <Box>
          <Typography variant="subtitle2" gutterBottom>
            Healthy (no error)
          </Typography>
          <ErrorBoundary>
            <BoomWhen fail={false} />
          </ErrorBoundary>
        </Box>
        <Box>
          <Typography variant="subtitle2" gutterBottom>
            Error — default boundary UI
          </Typography>
          <ErrorBoundary>
            <BoomWhen fail />
          </ErrorBoundary>
        </Box>
        <Box>
          <Typography variant="subtitle2" gutterBottom>
            Error — custom fallback + remount
          </Typography>
          <ErrorBoundary
            key={resetKey}
            fallback={
              <Typography color="warning.main" sx={{ py: 2 }}>
                Custom fallback UI
              </Typography>
            }
          >
            <BoomWhen fail />
          </ErrorBoundary>
          <Button size="small" sx={{ mt: 1 }} onClick={() => setResetKey(k => k + 1)}>
            Remount (throws again)
          </Button>
        </Box>
      </Stack>
    );
  },
};
