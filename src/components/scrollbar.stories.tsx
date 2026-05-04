import type { Meta, StoryObj } from '@storybook/react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';

import { Scrollbar } from './scrollbar';

const meta: Meta<typeof Scrollbar> = {
  title: 'Components/Scrollbar',
  component: Scrollbar,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof Scrollbar>;

export const Default: Story = {
  render: args => (
    <Scrollbar {...args} style={{ maxHeight: 240 }}>
      <Box sx={{ p: 2 }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <Typography key={i} variant="body2" sx={{ py: 0.5 }}>
            Row {i + 1} — scroll the region to see SimpleBar behavior.
          </Typography>
        ))}
      </Box>
    </Scrollbar>
  ),
};

export const Variants: Story = {
  render: () => (
    <Stack spacing={3} sx={{ maxWidth: 480 }}>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Populated
        </Typography>
        <Scrollbar style={{ maxHeight: 160 }}>
          <Box sx={{ p: 2 }}>
            {Array.from({ length: 20 }).map((_, i) => (
              <Typography key={i} variant="caption" display="block">
                Line {i + 1}
              </Typography>
            ))}
          </Box>
        </Scrollbar>
      </Box>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Empty / short content
        </Typography>
        <Scrollbar style={{ maxHeight: 160 }}>
          <Box sx={{ p: 2 }}>
            <Typography variant="body2">No overflow — scrollbar track stays minimal.</Typography>
          </Box>
        </Scrollbar>
      </Box>
    </Stack>
  ),
};
