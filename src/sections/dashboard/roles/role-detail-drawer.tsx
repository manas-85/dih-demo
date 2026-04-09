'use client';

import React, { useCallback, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import CustomDrawer from '@/custom-components/custom-drawer/custom-drawer';
import { rolesApi } from '@/app/api/roles';
import { RoleUserDTO } from '@/types/role';

export type RoleDrawerType = 'permissions' | 'users';

export interface RoleDetailDrawerRef {
  open: (roleId: string, roleName: string, type: RoleDrawerType) => void;
}

interface RoleDetailDrawerProps {
  ref?: React.Ref<RoleDetailDrawerRef>;
  onError?: (message: string) => void;
}

export default function RoleDetailDrawer({ ref, onError }: RoleDetailDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [type, setType] = useState<RoleDrawerType | null>(null);
  const [roleName, setRoleName] = useState('');
  const [permissions, setPermissions] = useState<string[]>([]);
  const [users, setUsers] = useState<RoleUserDTO[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setType(null);
    setPermissions([]);
    setUsers([]);
  }, []);

  const handleOpen = useCallback(
    async (roleId: string, name: string, drawerType: RoleDrawerType) => {
      abortRef.current?.abort();
      const abortController = new AbortController();
      abortRef.current = abortController;

      setType(drawerType);
      setRoleName(name);
      setIsOpen(true);
      setIsLoading(true);

      try {
        if (drawerType === 'permissions') {
          const role = await rolesApi.getRoleById(roleId, abortController.signal);
          setPermissions(role.permissions || []);
        } else {
          const roleUsers = await rolesApi.getRoleUsers(roleId, abortController.signal);
          setUsers(roleUsers);
        }
      } catch (err) {
        if (!abortController.signal.aborted) {
          onError?.(`Failed to load ${drawerType}`);
        }
      } finally {
        if (!abortController.signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [onError]
  );

  React.useImperativeHandle(ref, () => ({ open: handleOpen }), [handleOpen]);

  const drawerContent = isLoading ? (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
      <CircularProgress />
    </Box>
  ) : type === 'permissions' ? (
    permissions.length === 0 ? (
      <Typography variant='body2' color='text.secondary' sx={{ py: 2 }}>
        No permissions assigned to this role.
      </Typography>
    ) : (
      <List dense disablePadding>
        {permissions.map(permission => (
          <ListItem key={permission} divider>
            <ListItemText primary={permission} />
          </ListItem>
        ))}
      </List>
    )
  ) : users.length === 0 ? (
    <Typography variant='body2' color='text.secondary' sx={{ py: 2 }}>
      No users assigned to this role.
    </Typography>
  ) : (
    <List dense disablePadding>
      {users.map(user => (
        <ListItem key={user.id} divider>
          <ListItemText primary={user.fullName || user.email || user.id} secondary={user.email} />
        </ListItem>
      ))}
    </List>
  );

  return (
    <CustomDrawer
      isOpen={isOpen}
      onClose={handleClose}
      title='Roles'
      subTitle={type === 'permissions' ? `Permissions — ${roleName}` : `Users — ${roleName}`}
      drawerWidth={480}
      actionButton={
        <Button onClick={handleClose} variant='text' sx={{ color: 'inherit' }}>
          Dismiss
        </Button>
      }
      content={drawerContent}
    />
  );
}
