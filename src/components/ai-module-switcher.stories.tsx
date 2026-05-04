import type { Meta, StoryObj } from '@storybook/react';
import { useEffect, useRef, type ReactElement } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { AIModuleSwitcher } from './ai-module-switcher';

function OpenMenuOnMount({ children }: { children: ReactElement }) {
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const btn = wrap.current?.querySelector('button');
    btn?.click();
  }, []);
  return <div ref={wrap}>{children}</div>;
}

const meta: Meta<typeof AIModuleSwitcher> = {
  title: 'Components/AIModuleSwitcher',
  component: AIModuleSwitcher,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    nextjs: {
      appDirectory: true,
      navigation: {
        pathname: '/dashboard/augment-hub',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof AIModuleSwitcher>;

export const Default: Story = {
  render: () => (
    <Box sx={{ p: 1 }}>
      <AIModuleSwitcher />
    </Box>
  ),
};

export const Variants: Story = {
  render: () => (
    <Stack spacing={3}>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Collapsed (default)
        </Typography>
        <AIModuleSwitcher />
      </Box>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Menu opened (simulated click)
        </Typography>
        <OpenMenuOnMount>
          <AIModuleSwitcher />
        </OpenMenuOnMount>
      </Box>
    </Stack>
  ),
};
