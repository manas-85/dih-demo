import type { Meta, StoryObj } from '@storybook/react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { Seo } from './seo';

const meta: Meta<typeof Seo> = {
  title: 'Components/Seo',
  component: Seo,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof Seo>;

export const Default: Story = {
  args: { title: 'Dashboard' },
  render: args => (
    <>
      <Seo {...args} />
      <Typography variant="body2" color="text.secondary">
        This component updates the document title via Next.js Head. Check the browser tab while viewing this story.
      </Typography>
    </>
  ),
};

export const Variants: Story = {
  render: () => (
    <Stack spacing={3}>
      <Stack spacing={0.5}>
        <Typography variant="subtitle2">With section title</Typography>
        <Seo title="Tickets" />
        <Typography variant="caption" color="text.secondary">
          Tab title becomes “Tickets | Augment”.
        </Typography>
      </Stack>
      <Stack spacing={0.5}>
        <Typography variant="subtitle2">Fallback (no title prop)</Typography>
        <Seo />
        <Typography variant="caption" color="text.secondary">
          Tab title becomes “Augment”.
        </Typography>
      </Stack>
    </Stack>
  ),
};
