import type { Meta, StoryObj } from '@storybook/react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { RouterLink } from './router-link';

const meta: Meta<typeof RouterLink> = {
  title: 'Components/RouterLink',
  component: RouterLink,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: {
    href: '/dashboard',
    children: 'Dashboard',
  },
};

export default meta;
type Story = StoryObj<typeof RouterLink>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <Stack spacing={2}>
      <Typography variant="subtitle2">Internal route</Typography>
      <RouterLink href="/dashboard">Dashboard home</RouterLink>
      <Typography variant="subtitle2">With passHref-style usage (styled as link)</Typography>
      <RouterLink href="/auth/login" style={{ textDecoration: 'underline', color: 'inherit' }}>
        Login
      </RouterLink>
      <Typography variant="subtitle2">External (still uses Next Link)</Typography>
      <RouterLink href="https://example.com">Example.com</RouterLink>
    </Stack>
  ),
};
