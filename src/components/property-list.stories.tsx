import type { Meta, StoryObj } from '@storybook/react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { PropertyList } from './property-list';
import { PropertyListItem } from './property-list-item';

const meta: Meta<typeof PropertyList> = {
  title: 'Components/PropertyList',
  component: PropertyList,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof PropertyList>;

export const Default: Story = {
  render: () => (
    <PropertyList>
      <PropertyListItem label="Tenant" value="Acme Corp" />
      <PropertyListItem label="Region" value="EU-West" />
      <PropertyListItem label="Status" value="Active" />
    </PropertyList>
  ),
};

export const Variants: Story = {
  render: () => (
    <Stack spacing={3} sx={{ maxWidth: 480 }}>
      <Stack spacing={1}>
        <Typography variant="subtitle2">Populated</Typography>
        <PropertyList>
          <PropertyListItem label="Name" value="North warehouse" />
          <PropertyListItem label="Code" value="WH-042" />
        </PropertyList>
      </Stack>
      <Stack spacing={1}>
        <Typography variant="subtitle2">Horizontal alignment</Typography>
        <PropertyList>
          <PropertyListItem align="horizontal" label="Owner" value="Operations" />
          <PropertyListItem align="horizontal" label="Updated" value="Today" />
        </PropertyList>
      </Stack>
      <Stack spacing={1}>
        <Typography variant="subtitle2">Empty value line</Typography>
        <PropertyList>
          <PropertyListItem label="Notes" value="" />
        </PropertyList>
      </Stack>
    </Stack>
  ),
};
