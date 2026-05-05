'use client';

import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

import { QuillEditor } from './quill-editor';

const meta: Meta<typeof QuillEditor> = {
  title: 'Components/QuillEditor',
  component: QuillEditor,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof QuillEditor>;

function ControlledEditor({ initial }: { initial: string }) {
  const [value, setValue] = useState(initial);
  return <QuillEditor value={value} onChange={setValue} theme="snow" style={{ minHeight: 200 }} />;
}

export const Default: Story = {
  render: () => <ControlledEditor initial="<p>Start typing in the <strong>rich text</strong> editor.</p>" />,
};

export const Variants: Story = {
  render: () => (
    <Stack spacing={3}>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Populated
        </Typography>
        <ControlledEditor initial="<h2>Title</h2><p>Paragraph with <em>emphasis</em>.</p>" />
      </Box>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Empty document
        </Typography>
        <ControlledEditor initial="" />
      </Box>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Long content
        </Typography>
        <ControlledEditor initial={'<p>' + 'Lorem ipsum dolor sit amet. '.repeat(40) + '</p>'} />
      </Box>
    </Stack>
  ),
};
