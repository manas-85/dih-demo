import type { Meta, StoryObj } from '@storybook/react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { SeverityPill } from './severity-pill';

const meta: Meta<typeof SeverityPill> = {
  title: 'Components/SeverityPill',
  component: SeverityPill,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: {
    children: 'Primary',
    color: 'primary',
  },
};

export default meta;
type Story = StoryObj<typeof SeverityPill>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <Stack spacing={2}>
      <Typography variant="subtitle2">Semantic colors</Typography>
      <Stack direction="row" gap={1} flexWrap="wrap">
        <SeverityPill color="primary">Primary</SeverityPill>
        <SeverityPill color="secondary">Secondary</SeverityPill>
        <SeverityPill color="success">Success</SeverityPill>
        <SeverityPill color="warning">Warning</SeverityPill>
        <SeverityPill color="error">Error</SeverityPill>
        <SeverityPill color="info">Info</SeverityPill>
      </Stack>
      <Typography variant="subtitle2">Empty label (still reserves chip shape)</Typography>
      <SeverityPill color="info" />
      <Typography variant="subtitle2">Long text</Typography>
      <SeverityPill color="success">In progress — awaiting vendor response</SeverityPill>
    </Stack>
  ),
};
