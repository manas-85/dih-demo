import type { Meta, StoryObj } from '@storybook/react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { FileIcon } from './file-icon';

const meta: Meta<typeof FileIcon> = {
  title: 'Components/FileIcon',
  component: FileIcon,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: { extension: 'pdf' },
};

export default meta;
type Story = StoryObj<typeof FileIcon>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <Stack direction="row" flexWrap="wrap" gap={3} alignItems="flex-end">
      <Stack spacing={0.5} alignItems="center">
        <Typography variant="caption">PDF</Typography>
        <FileIcon extension="pdf" />
      </Stack>
      <Stack spacing={0.5} alignItems="center">
        <Typography variant="caption">PNG</Typography>
        <FileIcon extension="png" />
      </Stack>
      <Stack spacing={0.5} alignItems="center">
        <Typography variant="caption">XLSX</Typography>
        <FileIcon extension="xlsx" />
      </Stack>
      <Stack spacing={0.5} alignItems="center">
        <Typography variant="caption">Unknown / empty</Typography>
        <FileIcon extension={null} />
      </Stack>
      <Stack spacing={0.5} alignItems="center">
        <Typography variant="caption">Custom</Typography>
        <FileIcon extension="unknown-ext" />
      </Stack>
    </Stack>
  ),
};
