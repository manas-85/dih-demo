import type { Meta, StoryObj } from '@storybook/react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';

import { PropertyListItem } from './property-list-item';

const meta: Meta<typeof PropertyListItem> = {
  title: 'Components/PropertyListItem',
  component: PropertyListItem,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: {
    label: 'Email',
    value: 'user@example.com',
  },
};

export default meta;
type Story = StoryObj<typeof PropertyListItem>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <Stack spacing={2} sx={{ maxWidth: 480 }}>
      <PropertyListItem label="Plain value" value="Static string in secondary slot" />
      <PropertyListItem label="Rich value (children)">
        <Chip size="small" label="Beta" color="primary" variant="outlined" />
      </PropertyListItem>
      <PropertyListItem align="horizontal" label="Horizontal" value="Side by side layout" />
      <PropertyListItem label="Long label" value="Short" />
    </Stack>
  ),
};
