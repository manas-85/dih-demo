import type { Meta, StoryObj } from '@storybook/react';
import type { ReactNode } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { SafeHtml } from './safe-html';

const meta: Meta<typeof SafeHtml> = {
  title: 'Components/SafeHtml',
  component: SafeHtml,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: {
    html: '<p>Hello <strong>Augment</strong> — safe <em>HTML</em> only.</p>',
  },
};

export default meta;
type Story = StoryObj<typeof SafeHtml>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <Stack spacing={2}>
      <BoxBlock title="Populated (allowed tags)">
        <SafeHtml html="<ul><li>One</li><li>Two</li></ul>" />
      </BoxBlock>
      <BoxBlock title="Sanitized (script removed)">
        <SafeHtml html='<p>Text</p><script>alert(1)</script><p>After</p>' />
      </BoxBlock>
      <BoxBlock title="Empty string">
        <SafeHtml html="" />
      </BoxBlock>
      <BoxBlock title="Custom element">
        <SafeHtml as="section" html="<p>Rendered inside a section.</p>" />
      </BoxBlock>
    </Stack>
  ),
};

function BoxBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack spacing={0.5}>
      <Typography variant="subtitle2">{title}</Typography>
      {children}
    </Stack>
  );
}
