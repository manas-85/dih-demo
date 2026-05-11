'use client';

import React from 'react';
import { useEffect, forwardRef, useImperativeHandle } from 'react';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import Skeleton from '@mui/material/Skeleton';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import OutlinedInput from '@mui/material/OutlinedInput';
import Select from '@mui/material/Select';
import { rolesApi } from '@/app/api/roles';
import toast from 'react-hot-toast';
import { useQuery } from '@tanstack/react-query';
import { tenantKey } from '@/lib/utils/query-keys';
import { RoleModulePermissionsPanel } from '@/sections/dashboard/roles/create-role/role-module-permissions-panel';
import type { PermissionDTO } from '@/types/role';

const WORKSPACE_OPTIONS = [
  { id: 1, label: 'Projects' },
  { id: 2, label: 'Tickets' },
  { id: 3, label: 'Locations' },
  { id: 4, label: 'Assets' },
];
const SELECT_ALL_WORKSPACES_VALUE = -1;
const SELECT_ALL_PERMISSIONS_VALUE = '__select_all_permissions__';

const STATIC_ACCORDION_MODULES: PermissionDTO[] = [
  {
    moduleId: 'Core',
    permissions: [
      'core.configuration.view',
      'core.configuration.create',
      'core.configuration.edit',
      'core.configuration.delete',
      'core.users.view',
      'core.users.create',
      'core.users.edit',
      'core.users.delete',
    ],
  },
  {
    moduleId: 'Tickets',
    permissions: [
      'tickets.configuration.view',
      'tickets.configuration.create',
      'tickets.configuration.edit',
      'tickets.configuration.delete',
      'tickets.users.view',
      'tickets.users.create',
      'tickets.users.edit',
      'tickets.users.delete',
    ],
  },
  {
    moduleId: 'Locations',
    permissions: [
      'locations.configuration.view',
      'locations.configuration.create',
      'locations.configuration.edit',
      'locations.configuration.delete',
      'locations.users.view',
      'locations.users.create',
      'locations.users.edit',
      'locations.users.delete',
    ],
  },
  {
    moduleId: 'Assets',
    permissions: [
      'assets.configuration.view',
      'assets.configuration.create',
      'assets.configuration.edit',
      'assets.configuration.delete',
      'assets.users.view',
      'assets.users.create',
      'assets.users.edit',
      'assets.users.delete',
    ],
  },
];

interface Values {
  name: string;
  description: string;
  permissions: string[];
  moduleId: string;
  workspaces: number[];
  submit: null;
}

const initialValues: Values = {
  name: '',
  description: '',
  permissions: [],
  moduleId: '',
  workspaces: [],
  submit: null,
};

interface RoleCreateFormProps {
  onFormSubmit?: (values: Values) => Promise<void>;
  isSubmitting?: boolean;
  isEditMode?: boolean;
  editValues?: Omit<Values, 'submit'> | null;
}

export interface RoleCreateFormRef {
  submitForm: () => void;
  resetForm: () => void;
  isFormValid: boolean;
}

const validationSchema = Yup.object({
  name: Yup.string().required('Role name is required').max(100, 'Role name must be less than 100 characters'),
  description: Yup.string().max(500, 'Description must be less than 500 characters'),
  permissions: Yup.array(),
  moduleId: Yup.string(),
  workspaces: Yup.array().of(Yup.number()),
});

const gridOuterSx = { mt: 0.25 } as const;
const gridCenteredSx = { margin: '0 auto' } as const;
const subtitleSkeletonSx = { marginTop: 1, maxWidth: '430px' } as const;
const fieldSkeletonSx = { maxWidth: '450px' } as const;
const wideSkeletonSx = { maxWidth: '930px' } as const;

/**
 * Module: Role Create Form
 * Client form used by role create/edit pages, including permission retrieval and imperative submit/reset controls.
 */
export const RoleCreateForm = forwardRef<RoleCreateFormRef, RoleCreateFormProps>(
  ({ onFormSubmit, isSubmitting = false, isEditMode = false, editValues }, ref) => {
    // ── Data fetching ────────────────────────────────────────────────
    const {
      data: permissions = [],
      isLoading: loading,
      error: permissionsError,
    } = useQuery({
      queryKey: [tenantKey(), 'roles', 'permissions'],
      queryFn: async () => {
        return rolesApi.getPermissions();
      },
    });

    useEffect(() => {
      if (permissionsError) {
        // Surface query failures immediately so users understand why permission options are empty.
        console.error('Failed to fetch permissions:', permissionsError);
        toast.error('Failed to load permissions');
      }
    }, [permissionsError]);

    // ── Form state & validation ──────────────────────────────────────
    const formik = useFormik({
      initialValues: editValues ? { ...editValues, submit: null } : initialValues,
      enableReinitialize: true,
      validationSchema,
      validateOnChange: true,
      validateOnBlur: true,
      onSubmit: async (values, helpers): Promise<void> => {
        try {
          if (onFormSubmit) {
            await onFormSubmit(values);
          }
        } catch (err) {
          console.error(err);
          const message = err instanceof Error ? err.message : 'Something went wrong!';
          toast.error('Something went wrong!');
          helpers.setStatus({ success: false });
          helpers.setErrors({ submit: message });
          helpers.setSubmitting(false);
        }
      },
    });

    // Check if form is valid for submit button
    const isFormValid = formik.values.name.trim().length > 0 && formik.isValid;
    const permissionOptions = Array.from(new Set(permissions.flatMap(module => module.permissions)));
    const allWorkspacesSelected = formik.values.workspaces.length === WORKSPACE_OPTIONS.length;
    const allPermissionsSelected = permissionOptions.length > 0 && formik.values.permissions.length === permissionOptions.length;
    const preventSelectToggle = (event: React.MouseEvent) => {
      event.stopPropagation();
    };

    // ── Imperative bridge for parent page actions ────────────────────
    // Parent footers live outside this form; exposing methods allows centralized save/cancel controls.
    useImperativeHandle(ref, () => ({
      submitForm: () => {
        formik.handleSubmit();
      },
      resetForm: () => {
        formik.resetForm();
      },
      isFormValid: isFormValid,
    }));

    return (
      <form onSubmit={formik.handleSubmit}>
        <Grid container spacing={4} sx={gridOuterSx}>
          <Grid xl={11} lg={12} sx={gridCenteredSx}>
            <Card>
              <CardContent>
                <Grid container spacing={3}>
                  <Grid xs={12} md={4}>
                    <Typography variant='h6'>
                      {loading ? <Skeleton width={270} height={25} animation='wave' variant='rounded' /> : isEditMode ? 'Edit Role' : 'Create Role'}
                    </Typography>
                    <Typography variant='body2'>
                      {loading ? (
                        <Skeleton height={10} animation='wave' variant='rounded' sx={subtitleSkeletonSx} />
                      ) : isEditMode ? (
                        'Update the role details below'
                      ) : (
                        'Enter role details to create a new role'
                      )}
                    </Typography>
                  </Grid>
                  <Grid xs={12} md={8}>
                    <Stack spacing={2}>
                      <Grid container spacing={3}>
                        <Grid lg={6} md={12} xs={12}>
                          {loading ? (
                            <Skeleton height={53} animation='wave' variant='rounded' sx={fieldSkeletonSx} />
                          ) : (
                            <TextField
                              error={!!(formik.touched.name && formik.errors.name)}
                              fullWidth
                              required
                              label='Role Name'
                              name='name'
                              inputProps={{ maxLength: 100 }}
                              onChange={formik.handleChange}
                              onBlur={formik.handleBlur}
                              value={formik.values.name}
                              helperText={formik.touched.name && formik.errors.name ? formik.errors.name : ''}
                            />
                          )}
                        </Grid>
                        <Grid lg={6} md={12} xs={12}>
                          {loading ? (
                            <Skeleton height={53} animation='wave' variant='rounded' sx={fieldSkeletonSx} />
                          ) : (
                            <TextField
                              error={!!(formik.touched.moduleId && formik.errors.moduleId)}
                              fullWidth
                              label='Module ID'
                              name='moduleId'
                              onChange={formik.handleChange}
                              onBlur={formik.handleBlur}
                              value={formik.values.moduleId}
                              helperText={formik.touched.moduleId && formik.errors.moduleId ? formik.errors.moduleId : ''}
                            />
                          )}
                        </Grid>
                        <Grid lg={12} md={12} xs={12}>
                          {loading ? (
                            <Skeleton height={53} animation='wave' variant='rounded' sx={wideSkeletonSx} />
                          ) : (
                            <TextField
                              error={!!(formik.touched.description && formik.errors.description)}
                              fullWidth
                              label='Description'
                              name='description'
                              multiline
                              minRows={3}
                              inputProps={{ maxLength: 500 }}
                              onChange={formik.handleChange}
                              onBlur={formik.handleBlur}
                              value={formik.values.description}
                              helperText={formik.touched.description && formik.errors.description ? formik.errors.description : ''}
                            />
                          )}
                        </Grid>
                        <Grid lg={12} md={12} xs={12}>
                          {loading ? (
                            <Skeleton height={60} animation='wave' variant='rounded' sx={wideSkeletonSx} />
                          ) : (
                            <FormControl fullWidth>
                              <InputLabel id='workspaces-label'>Workspaces</InputLabel>
                              <Select
                                labelId='workspaces-label'
                                multiple
                                value={formik.values.workspaces}
                                onChange={event => {
                                  const selectedValues = event.target.value as (number | string)[];
                                  const includesSelectAll = selectedValues.some(value => Number(value) === SELECT_ALL_WORKSPACES_VALUE);
                                  if (includesSelectAll) {
                                    formik.setFieldValue('workspaces', allWorkspacesSelected ? [] : WORKSPACE_OPTIONS.map(option => option.id));
                                    return;
                                  }
                                  formik.setFieldValue(
                                    'workspaces',
                                    selectedValues
                                      .map(value => Number(value))
                                      .filter(value => value !== SELECT_ALL_WORKSPACES_VALUE)
                                  );
                                }}
                                input={<OutlinedInput label='Workspaces' />}
                                renderValue={selected => (
                                  <Stack direction='row' sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                                    {(selected as number[]).map(workspaceId => {
                                      const workspace = WORKSPACE_OPTIONS.find(option => option.id === workspaceId);
                                      return (
                                        <Chip
                                          key={workspaceId}
                                          label={workspace?.label ?? workspaceId}
                                          size='small'
                                          onMouseDown={preventSelectToggle}
                                          onDelete={() => {
                                            formik.setFieldValue(
                                              'workspaces',
                                              formik.values.workspaces.filter(id => id !== workspaceId)
                                            );
                                          }}
                                        />
                                      );
                                    })}
                                  </Stack>
                                )}
                              >
                                <MenuItem value={SELECT_ALL_WORKSPACES_VALUE}>
                                  <Checkbox checked={allWorkspacesSelected} />
                                  <ListItemText
                                    primary='Select All'
                                    primaryTypographyProps={{
                                      fontWeight: 600,
                                    }}
                                  />
                                </MenuItem>
                                <Divider />
                                {WORKSPACE_OPTIONS.map(option => (
                                  <MenuItem key={option.id} value={option.id}>
                                    <Checkbox checked={formik.values.workspaces.includes(option.id)} />
                                    <ListItemText primary={option.label} />
                                  </MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                          )}
                        </Grid>
                        <Grid lg={12} md={12} xs={12}>
                          {loading ? (
                            <Skeleton height={60} animation='wave' variant='rounded' sx={wideSkeletonSx} />
                          ) : (
                            <FormControl fullWidth>
                              <InputLabel id='permissions-label'>Permissions</InputLabel>
                              <Select
                                labelId='permissions-label'
                                multiple
                                value={formik.values.permissions}
                                onChange={event => {
                                  const selectedValues = event.target.value as string[];
                                  const includesSelectAll = selectedValues.includes(SELECT_ALL_PERMISSIONS_VALUE);
                                  if (includesSelectAll) {
                                    formik.setFieldValue('permissions', allPermissionsSelected ? [] : permissionOptions);
                                    return;
                                  }
                                  formik.setFieldValue(
                                    'permissions',
                                    selectedValues.filter(value => value !== SELECT_ALL_PERMISSIONS_VALUE)
                                  );
                                }}
                                input={<OutlinedInput label='Permissions' />}
                                renderValue={selected => (
                                  <Stack direction='row' sx={{ flexWrap: 'wrap', gap: 0.5 }}>
                                    {(selected as string[]).map(permission => (
                                      <Chip
                                        key={permission}
                                        label={permission}
                                        size='small'
                                        onMouseDown={preventSelectToggle}
                                        onDelete={() => {
                                          formik.setFieldValue(
                                            'permissions',
                                            formik.values.permissions.filter(value => value !== permission)
                                          );
                                        }}
                                      />
                                    ))}
                                  </Stack>
                                )}
                              >
                                <MenuItem value={SELECT_ALL_PERMISSIONS_VALUE}>
                                  <Checkbox checked={allPermissionsSelected} />
                                  <ListItemText
                                    primary='Select All'
                                    primaryTypographyProps={{
                                      fontWeight: 600,
                                    }}
                                  />
                                </MenuItem>
                                <Divider />
                                {permissionOptions.map(permission => (
                                  <MenuItem key={permission} value={permission}>
                                    <Checkbox checked={formik.values.permissions.includes(permission)} />
                                    <ListItemText primary={permission} />
                                  </MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                          )}
                        </Grid>
                      </Grid>
                    </Stack>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* <Card sx={{ mt: 2 }}>
            <CardContent>
              <Grid container spacing={3}>
                <Grid xs={12} md={4}>
                  <Typography variant='h6'>{loading ? <Skeleton width={270} height={25} animation='wave' variant='rounded' /> : isEditMode ? 'Edit Role Permission' : 'Create Role Permission'}</Typography>
                  <Typography variant='body2'>
                    {loading ? (
                      <Skeleton height={10} animation='wave' variant='rounded' sx={subtitleSkeletonSx} />
                    ) : isEditMode ? (
                      'Update the role permission details below'
                    ) : (
                      'Enter role permission details to create a new role permission'
                    )}
                  </Typography>
                </Grid>
                <Grid xs={12} md={8}>
                  <Stack spacing={2}>
                    <Grid container spacing={3}>                      
                      <Grid lg={12} md={12} xs={12}>
                        <Stack spacing={2}>
                          <RoleModulePermissionsPanel
                            modules={STATIC_ACCORDION_MODULES}
                            selectedPermissionIds={formik.values.permissions}
                            onChange={(next) => formik.setFieldValue('permissions', next)}
                          />
                        </Stack>
                      </Grid>
                    </Grid>
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card> */}
          </Grid>
        </Grid>
      </form>
    );
  }
);

RoleCreateForm.displayName = 'RoleCreateForm';
