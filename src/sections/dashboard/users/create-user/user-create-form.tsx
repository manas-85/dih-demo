import { useState, useEffect, forwardRef, useImperativeHandle, useRef } from 'react';
import toast from 'react-hot-toast';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Skeleton from '@mui/material/Skeleton';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { userApi } from '@/app/api/Users';
import { rolesApi } from '@/app/api/roles';
import { RoleDTO } from '@/types/role';

// ── Skeleton sx constants (stable references) ────────────────────────────────
const skeletonTitleSx = { marginTop: 1, maxWidth: '430px' } as const;
const skeletonFieldSx = { maxWidth: '450px' } as const;
const skeletonCheckboxSx = { maxWidth: '300px' } as const;
const gridContainerSx = { mt: '2px' } as const;
const gridCenteredSx = { margin: '0 auto' } as const;

/**
 * Module: UserCreateForm
 * Collects and validates new user details, loads role options,
 * and submits user-creation requests for the dashboard user-management flow.
 */
interface Values {
  email: string;
  roleId: string;
  firstName: string;
  lastName: string;
  sendInvite: boolean;
  submit: null;
}

const initialValues: Values = {
  email: '',
  roleId: '',
  firstName: '',
  lastName: '',
  sendInvite: true,
  submit: null,
};

interface UserCreateFormProps {
  onFormSubmit?: (values: Values) => Promise<void>;
  isSubmitting?: boolean;
}

/**
 * Imperative form API exposed to parent containers for external submit/reset control.
 */
export interface UserCreateFormRef {
  submitForm: () => void;
  resetForm: (retainFields?: { role?: boolean; roleId?: boolean }) => void;
  isFormValid: boolean;
}

// Mock data for duplicate email checking
const emails = [
  {
    id: 0,
    email: 'john.doe@example.com',
  },
  {
    id: 1,
    email: 'jane.smith@example.com',
  },
  {
    id: 2,
    email: 'admin@getfieldforce.com',
  },
];

const existingEmailSet = new Set(emails.map(item => item.email.toLowerCase()));

const validationSchema = Yup.object({
  email: Yup.string()
    .matches(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 'Enter a valid email address')
    .required('Enter a valid email address'),
  roleId: Yup.string(),
  firstName: Yup.string()
    .required('First name is required')
    .matches(/^[a-zA-Z\s\-']+$/, 'First name can only contain letters, spaces, hyphens, and apostrophes')
    .max(50, 'First name must be less than 50 characters'),
  lastName: Yup.string()
    .matches(/^[a-zA-Z\s\-']+$/, 'Last name can only contain letters, spaces, hyphens, and apostrophes')
    .max(50, 'Last name must be less than 50 characters'),
  sendInvite: Yup.boolean(),
});

/**
 * Client-side user creation form with inline validation and async option loading.
 *
 * @param props - Optional callbacks for cancel and submit orchestration.
 */
export const UserCreateForm = forwardRef<UserCreateFormRef, UserCreateFormProps>(({ onFormSubmit }, ref) => {
  // ── Async State ─────────────────────────────────────────────────────────
  const loading = useLoadingDelay(1000);
  const [roles, setRoles] = useState<RoleDTO[]>([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const hasFetchedRoles = useRef(false);

  // ── Initial Data Fetching ────────────────────────────────────────────────
  // Fetch roles on component mount
  useEffect(() => {
    if (hasFetchedRoles.current) return;

    let isMounted = true;

    const fetchRoles = async () => {
      try {
        hasFetchedRoles.current = true;
        if (isMounted) {
          setRolesLoading(true);
        }
        const response = await rolesApi.getRoles();
        if (isMounted) {
          setRoles(response);
        }
      } catch (error) {
        if (isMounted) {
          toast.error('Failed to load roles');
        }
        hasFetchedRoles.current = false;
      } finally {
        if (isMounted) {
          setRolesLoading(false);
        }
      }
    };

    fetchRoles();

    return () => {
      isMounted = false;
    };
  }, []);

  // ── Form State & Submission ──────────────────────────────────────────────
  const formik = useFormik({
    initialValues,
    validationSchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values, helpers): Promise<void> => {
      try {
        // Keep duplicate detection normalization identical to field-level validation
        // so submit-time checks match what the user sees while typing.
        const normalizedEmail = values.email.trim().toLowerCase();
        const isDuplicateEmail = normalizedEmail.length > 0 && existingEmailSet.has(normalizedEmail);

        if (isDuplicateEmail) {
          helpers.setFieldError('email', 'This user already exists');
          return;
        }

        // If external submission handler is provided, use it
        if (onFormSubmit) {
          await onFormSubmit(values);
        } else {
          // Fallback to internal API call
          const createUserRequest = {
            firstName: values.firstName,
            lastName: values.lastName,
            email: values.email,
            roleId: values.roleId || null,
            shouldInvite: values.sendInvite,
          };

          await userApi.createUser(createUserRequest);
          toast.success('User created successfully.');
        }
      } catch (err) {
        toast.error('Something went wrong!');
        helpers.setStatus({ success: false });
        helpers.setErrors({ submit: err instanceof Error ? err.message : 'Unknown error' });
        helpers.setSubmitting(false);
      }
    },
  });

  // Expose form methods to parent component
  useImperativeHandle(ref, () => ({
    submitForm: () => {
      formik.handleSubmit();
    },
    resetForm: (retainFields?: { role?: boolean; roleId?: boolean }) => {
      if (retainFields) {
        // Cache selected values before reset so partial reset preserves cross-field defaults.
        const retainRole = retainFields.role || retainFields.roleId;
        const currentRoleId = retainRole ? formik.values.roleId : initialValues.roleId;

        // Reset form to initial values
        formik.resetForm();

        // Restore retained field values
        if (retainRole) {
          formik.setFieldValue('roleId', currentRoleId);
        }
      } else {
        // Default behavior - reset all fields
        formik.resetForm();
      }
    },
    isFormValid: isFormValid,
  }));

  // ── Derived Validation State ─────────────────────────────────────────────
  const normalizedEmail = formik.values.email.trim().toLowerCase();
  const isDuplicateEmail = normalizedEmail.length > 0 && existingEmailSet.has(normalizedEmail);

  // Check if form is valid for submit button
  const isFormValid = Boolean(
    formik.values.email &&
      formik.values.firstName &&
      !formik.errors.email &&
      !formik.errors.firstName &&
      !isDuplicateEmail &&
      formik.isValid
  );

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <>
      <form onSubmit={formik.handleSubmit}>
        <Grid container spacing={4} sx={gridContainerSx}>
          <Grid xl={11} lg={12} sx={gridCenteredSx}>
            <Card>
              <CardContent>
                <Grid container spacing={3}>
                  <Grid xs={12} md={4}>
                    <Typography variant='h6'> {loading ? <Skeleton width={270} height={25} animation='wave' variant='rounded' /> : 'Create User'}</Typography>
                    <Typography variant='body2'>
                      {loading ? (
                        <Skeleton height={10} animation='wave' variant='rounded' sx={skeletonTitleSx} />
                      ) : (
                        'Enter user details to create a new account'
                      )}
                    </Typography>
                  </Grid>
                  <Grid xs={12} md={8}>
                    <Stack spacing={2}>
                      <Grid container spacing={3}>
                        <Grid lg={6} md={12} xs={12}>
                          {loading ? (
                            <Skeleton height={53} animation='wave' variant='rounded' sx={skeletonFieldSx} />
                          ) : (
                            <TextField
                              error={!!(formik.touched.firstName && formik.errors.firstName)}
                              fullWidth
                              required
                              label='First Name'
                              name='firstName'
                              inputProps={{ maxLength: 50 }}
                              onChange={formik.handleChange}
                              onBlur={formik.handleBlur}
                              value={formik.values.firstName}
                              helperText={formik.touched.firstName && formik.errors.firstName ? formik.errors.firstName : ''}
                            />
                          )}
                        </Grid>
                        <Grid lg={6} md={12} xs={12}>
                          {loading ? (
                            <Skeleton height={53} animation='wave' variant='rounded' sx={skeletonFieldSx} />
                          ) : (
                            <TextField
                              error={!!(formik.touched.lastName && formik.errors.lastName)}
                              fullWidth
                              label='Last Name'
                              name='lastName'
                              inputProps={{ maxLength: 50 }}
                              onChange={formik.handleChange}
                              onBlur={formik.handleBlur}
                              value={formik.values.lastName}
                              helperText={formik.touched.lastName && formik.errors.lastName ? formik.errors.lastName : ''}
                            />
                          )}
                        </Grid>
                        <Grid lg={6} md={12} xs={12}>
                          {loading ? (
                            <Skeleton height={53} animation='wave' variant='rounded' sx={skeletonFieldSx} />
                          ) : (
                            <TextField
                              fullWidth
                              required
                              label='Email address'
                              name='email'
                              type='email'
                              onChange={e => {
                                formik.handleChange(e);
                                formik.validateField('email');
                              }}
                              onBlur={formik.handleBlur}
                              value={formik.values.email}
                              error={
                                !!(formik.errors.email && (formik.touched.email || formik.values.email.length > 0)) ||
                                isDuplicateEmail
                              }
                              helperText={
                                formik.errors.email && (formik.touched.email || formik.values.email.length > 0)
                                  ? formik.errors.email
                                  : isDuplicateEmail
                                    ? 'This user already exists'
                                    : ''
                              }
                            />
                          )}
                        </Grid>
                        <Grid lg={6} md={12} xs={12}>
                          {loading ? (
                            <Skeleton height={53} animation='wave' variant='rounded' sx={skeletonFieldSx} />
                          ) : (
                            <FormControl fullWidth>
                                <InputLabel id='role-select-label'>Roles</InputLabel>
                                <Select
                                  labelId='role-select-label'
                                  id='role-select'
                                  name='roleId'
                                  value={formik.values.roleId}
                                  label='Roles'
                                  onChange={e => formik.setFieldValue('roleId', e.target.value)}
                                  disabled={rolesLoading}
                                >
                                  <MenuItem value=''>
                                    <em>None</em>
                                  </MenuItem>
                                  {roles.map(role => (
                                    <MenuItem key={role.id} value={role.id}>
                                      {role.name}
                                    </MenuItem>
                                  ))}
                                </Select>
                              </FormControl>
                          )}
                        </Grid>
                        <Grid lg={12} md={12} xs={12}>
                          {loading ? (
                            <Skeleton height={40} animation='wave' variant='rounded' sx={skeletonCheckboxSx} />
                          ) : (
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={formik.values.sendInvite}
                                  onChange={e => formik.setFieldValue('sendInvite', e.target.checked)}
                                  name='sendInvite'
                                />
                              }
                              label='Send an email invite to this user'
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
    </>
  );
});

UserCreateForm.displayName = 'UserCreateForm';
