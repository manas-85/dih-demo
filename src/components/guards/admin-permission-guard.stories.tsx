import type { Meta, StoryObj } from '@storybook/react';
import { useLayoutEffect, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { useAuthStore } from 'src/lib/stores/auth-store';

import { AdminPermissionGuard } from './admin-permission-guard';

const baseUser = {
  id: 'story-user',
  email: 'story@example.com',
  name: 'Story User',
};

function AuthSeed({
  children,
  isAuthenticated,
  isSystemAdmin,
}: {
  children: ReactNode;
  isAuthenticated: boolean;
  isSystemAdmin: boolean;
}) {
  useLayoutEffect(() => {
    const prev = useAuthStore.getState();
    useAuthStore.setState({
      isAuthenticated,
      user: isAuthenticated ? { ...baseUser, isSystemAdmin } : null,
    });
    return () => {
      useAuthStore.setState({
        isAuthenticated: prev.isAuthenticated,
        user: prev.user,
      });
    };
  }, [isAuthenticated, isSystemAdmin]);
  return <>{children}</>;
}

const meta: Meta<typeof AdminPermissionGuard> = {
  title: 'Components/AdminPermissionGuard',
  component: AdminPermissionGuard,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
};

export default meta;
type Story = StoryObj<typeof AdminPermissionGuard>;

export const Default: Story = {
  render: () => (
    <AuthSeed isAuthenticated isSystemAdmin>
      <AdminPermissionGuard redirectOnDeny={false}>
        <Box sx={{ p: 2, borderRadius: 1, bgcolor: 'action.hover' }}>
          <Typography>System admin sees this content.</Typography>
        </Box>
      </AdminPermissionGuard>
    </AuthSeed>
  ),
};

export const Variants: Story = {
  render: () => (
    <Stack spacing={3}>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Granted (system admin)
        </Typography>
        <AuthSeed isAuthenticated isSystemAdmin>
          <AdminPermissionGuard redirectOnDeny={false}>
            <Typography color="success.main">Access granted</Typography>
          </AdminPermissionGuard>
        </AuthSeed>
      </Box>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Denied — fallback (non-admin, no redirect)
        </Typography>
        <AuthSeed isAuthenticated isSystemAdmin={false}>
          <AdminPermissionGuard redirectOnDeny={false} fallback={<Typography color="error">Not authorized</Typography>}>
            <Typography>Hidden child</Typography>
          </AdminPermissionGuard>
        </AuthSeed>
      </Box>
      <Box>
        <Typography variant="subtitle2" gutterBottom>
          Unauthenticated — fallback
        </Typography>
        <AuthSeed isAuthenticated={false} isSystemAdmin={false}>
          <AdminPermissionGuard redirectOnDeny={false} fallback={<Typography color="text.secondary">Please sign in</Typography>}>
            <Typography>Hidden child</Typography>
          </AdminPermissionGuard>
        </AuthSeed>
      </Box>
    </Stack>
  ),
};
