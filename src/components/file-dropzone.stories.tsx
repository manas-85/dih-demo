import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';
import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import type { File } from './file-dropzone';
import { FileDropzone } from './file-dropzone';

const meta: Meta<typeof FileDropzone> = {
  title: 'Components/FileDropzone',
  component: FileDropzone,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof FileDropzone>;

export const Default: Story = {
  render: () => {
    const [files, setFiles] = useState<File[]>([]);
    return (
      <FileDropzone
        caption="Drop files here or click to browse."
        files={files}
        onDrop={(accepted: File[]) => setFiles(prev => [...prev, ...accepted])}
        onRemove={file => setFiles(prev => prev.filter(f => f !== file))}
        onRemoveAll={() => setFiles([])}
      />
    );
  },
};

export const Variants: Story = {
  render: () => {
    const [files, setFiles] = useState<File[]>([
      Object.assign(new File(['hello'], 'readme.txt', { type: 'text/plain' }), { preview: '' }),
    ]);
    const errorFiles: File[] = [
      Object.assign(new File(['x'], 'error-report.pdf', { type: 'application/pdf' }), { preview: '' }),
    ];
    return (
      <Stack spacing={4}>
        <BoxSection title="Empty">
          <FileDropzone files={[]} onDrop={() => {}} />
        </BoxSection>
        <BoxSection title="Populated list">
          <FileDropzone
            files={files}
            onRemove={() => setFiles([])}
            onRemoveAll={() => setFiles([])}
            caption="Single attached file."
          />
        </BoxSection>
        <BoxSection title="Error state (filename contains “error”)">
          <FileDropzone files={errorFiles} onRemove={() => {}} />
        </BoxSection>
        <BoxSection title="Loading / progress">
          <FileDropzone
            files={[Object.assign(new File(['zip'], 'bundle.zip'), { preview: '' })]}
            showProgressBar
            onRemove={() => {}}
          />
        </BoxSection>
      </Stack>
    );
  },
};

function BoxSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack spacing={1}>
      <Typography variant="subtitle2">{title}</Typography>
      {children}
    </Stack>
  );
}
