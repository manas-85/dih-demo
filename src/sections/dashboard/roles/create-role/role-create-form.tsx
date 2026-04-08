import React from 'react';
import { useState, useEffect, forwardRef, useImperativeHandle, useRef } from 'react';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { Skeleton } from '@mui/material';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Autocomplete from '@mui/material/Autocomplete';
import Chip from '@mui/material/Chip';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { rolesApi } from '@/app/api/roles';
import toast from 'react-hot-toast';

interface Values {
  name: string;
  description: string;
  permissions: string[];
  moduleId: string;
  submit: null;
}

const initialValues: Values = {
  name: '',
  description: '',
  permissions: [],
  moduleId: '',
  submit: null,
};

interface RoleCreateFormProps {
  onFormSubmit?: (values: Values) => Promise<void>;
  isSubmitting?: boolean;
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
});

export const RoleCreateForm = forwardRef<RoleCreateFormRef, RoleCreateFormProps>(({ onFormSubmit, isSubmitting = false }, ref) => {
  const loading = useLoadingDelay(1000);
  const [permissions, setPermissions] = useState<string[]>([]);
  const [permissionsLoading, setPermissionsLoading] = useState(true);
  const hasFetchedPermissions = useRef(false);

  // Fetch permissions on component mount
  useEffect(() => {
    if (hasFetchedPermissions.current) return;

    const fetchPermissions = async () => {
      try {
        hasFetchedPermissions.current = true;
        setPermissionsLoading(true);
        const response = await rolesApi.getPermissions() as any;
        const data = Array.isArray(response) ? response : [response];
        const allPermissions = data.flatMap((item: any) => item.permissions || []);
        setPermissions(allPermissions);
      } catch (error) {
        console.error('Failed to fetch permissions:', error);
        toast.error('Failed to load permissions');
        hasFetchedPermissions.current = false;
      } finally {
        setPermissionsLoading(false);
      }
    };

    fetchPermissions();
  }, []);

  const formik = useFormik({
    initialValues,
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
        toast.error('Something went wrong!');
        helpers.setStatus({ success: false });
        helpers.setErrors({ submit: err.message });
        helpers.setSubmitting(false);
      }
    },
  });

  // Check if form is valid for submit button
  const isFormValid = formik.values.name.trim().length > 0 && !formik.errors.name && formik.isValid;

  // Expose form methods to parent component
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
      <Grid container spacing={4} sx={{ mt: '2px' }}>
        <Grid xl={11} lg={12} sx={{ margin: '0 auto' }}>
          <Card>
            <CardContent>
              <Grid container spacing={3}>
                <Grid xs={12} md={4}>
                  <Typography variant='h6'>{loading ? <Skeleton width={270} height={25} animation='wave' variant='rounded' /> : 'Create Role'}</Typography>
                  <Typography variant='body2'>
                    {loading ? (
                      <Skeleton height={10} animation='wave' variant='rounded' sx={{ marginTop: 1, maxWidth: '430px' }} />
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
                          <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '450px' }} />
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
                          <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '450px' }} />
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
                          <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '930px' }} />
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
                          <Skeleton height={60} animation='wave' variant='rounded' sx={{ maxWidth: '930px' }} />
                        ) : (
                          <Autocomplete
                            fullWidth
                            multiple
                            options={permissions}
                            value={formik.values.permissions}
                            onChange={(event, newValue) => {
                              formik.setFieldValue('permissions', newValue || []);
                            }}
                            loading={permissionsLoading}
                            renderTags={(value, getTagProps) =>
                              value.map((option, index) => (
                                <Chip variant='outlined' label={option} {...getTagProps({ index })} key={option} />
                              ))
                            }
                            renderInput={params => <TextField {...params} label='Permissions' placeholder='Select permissions' />}
                          />
                        )}
                      </Grid>
                    </Grid>
                  </Stack>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </form>
  );
});

RoleCreateForm.displayName = 'RoleCreateForm';
