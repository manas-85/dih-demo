import React from 'react';
import type { FC } from 'react';
import { useState, useEffect, forwardRef, useImperativeHandle, useRef } from 'react';
import toast from 'react-hot-toast';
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
import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';
import { Chip, Divider, Checkbox, FormControlLabel } from '@mui/material';
import { AddOption } from './add-option';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import {userApi} from '@/app/api/Users';

interface Values {
  email: string;
  systemDefined: boolean;
  firstName: string;
  lastName: string;
  workspace: Workspace[];
  sendInvite: boolean;
  submit: null;
}

const initialValues: Values = {
  email: '',
  systemDefined: false,
  firstName: '',
  lastName: '',
  workspace: [],
  sendInvite: true,
  submit: null,
};

interface UserCreateFormProps {
  handleCancel?: () => void;
  onFormSubmit?: (values: Values) => Promise<void>;
  isSubmitting?: boolean;
}

export interface UserCreateFormRef {
  submitForm: () => void;
  resetForm: () => void;
}

interface Workspace {
  id: number;
  name: string;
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

const validationSchema = Yup.object({
  email: Yup.string()
    .matches(
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      'Enter a valid email address'
    )
    .required('Enter a valid email address'),
  systemDefined: Yup.boolean(),
  firstName: Yup.string()
    .matches(
      /^[a-zA-Z\s\-']+$/,
      'First name can only contain letters, spaces, hyphens, and apostrophes'
    )
    .max(50, 'First name must be less than 50 characters'),
  lastName: Yup.string()
    .matches(
      /^[a-zA-Z\s\-']+$/,
      'Last name can only contain letters, spaces, hyphens, and apostrophes'
    )
    .max(50, 'Last name must be less than 50 characters'),
  workspace: Yup.array().of(Yup.object().shape({
    id: Yup.number().required(),
    name: Yup.string().required(),
  })),
  sendInvite: Yup.boolean(),
});

export const UserCreateForm = forwardRef<UserCreateFormRef, UserCreateFormProps>(({ handleCancel, onFormSubmit, isSubmitting = false }, ref) => {
  const router = useRouter();
  const loading = useLoadingDelay(1000);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [workspacesLoading, setWorkspacesLoading] = useState(true);
  const hasFetchedWorkspaces = useRef(false);

  console.log('UserCreateForm component mounted');

  // Fetch workspaces on component mount
  useEffect(() => {
    // Prevent duplicate calls
    if (hasFetchedWorkspaces.current) {
      console.log('Workspaces already fetched, skipping...');
      return;
    }

    const fetchWorkspaces = async () => {
      try {
        console.log('Starting to fetch workspaces...');
        hasFetchedWorkspaces.current = true;
        setWorkspacesLoading(true);
        const response = await userApi.getWorkspaces();
        console.log('Workspaces response:', response);
        setWorkspaces(response.workspaces);
      } catch (error) {
        console.error('Failed to fetch workspaces:', error);
        toast.error('Failed to load workspaces');
        // Reset the flag on error so it can be retried
        hasFetchedWorkspaces.current = false;
      } finally {
        setWorkspacesLoading(false);
      }
    };

    fetchWorkspaces();
  }, []);

  const formik = useFormik({
    initialValues,
    validationSchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values, helpers): Promise<void> => {
      try {
        // Check for duplicate email
        const isDuplicateEmail = emails.some(
          (email) => email.email.toLowerCase() === values.email.toLowerCase()
        );
        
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
            isSystemAdmin: values.systemDefined,
            shouldInvite: values.sendInvite,
            workspaces: values.workspace.length > 0 ? values.workspace.map(w => ({ id: w.id })) : null,
          };

          await userApi.createUser(createUserRequest);
          toast.success('User created successfully.');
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

  // Expose form methods to parent component
  useImperativeHandle(ref, () => ({
    submitForm: () => {
      formik.handleSubmit();
    },
    resetForm: () => {
      formik.resetForm();
    },
  }));

  const [isOpen, setIsOpen] = React.useState(false);
  const [isHeader, setHeader] = React.useState<string>('');

  const handleClickOpen = (isHeader: React.SetStateAction<string>) => {
    setIsOpen(true);
    setHeader(isHeader);
  };
  
  const handleClickClose = (value?: string) => {
    setIsOpen(false);
    if (value !== undefined) {
      switch (isHeader) {
        case 'Workspace': {
          // Find the workspace object by name and add it to the array
          const workspaceToAdd = workspaces.find(w => w.name === value);
          if (workspaceToAdd && !formik.values.workspace.find(w => w.id === workspaceToAdd.id)) {
            formik.setFieldValue('workspace', [...formik.values.workspace, workspaceToAdd]);
          }
          break;
        }
        default: {
          console.log('default : ', value);
          break;
        }
      }
    }
  };

  // Check if form is valid for submit button
  const isFormValid = formik.values.email && !formik.errors.email;

  return (
    <>
      <form onSubmit={formik.handleSubmit}>
        <Grid
          container
          spacing={4}
          sx={{ mt: 3 }}
        >
          <Grid
            xl={11}
            lg={12}
            sx={{ margin: '0 auto' }}
          >
            <Card>
              <CardContent>
                <Grid
                  container
                  spacing={3}
                >
                  <Grid
                    xs={12}
                    md={4}
                  >
                    <Typography variant="h6">
                      {' '}
                      {loading ? (
                        <Skeleton
                          width={270}
                          height={25}
                          animation="wave"
                          variant="rounded"
                        />
                      ) : (
                        'Create User'
                      )}
                    </Typography>
                    <Typography variant="body2">
                      {' '}
                      {loading ? (
                        <Skeleton
                          height={10}
                          animation="wave"
                          variant="rounded"
                          sx={{ marginTop: 1, maxWidth: '430px' }}
                        />
                      ) : (
                        'Enter user details to create a new account'
                      )}
                    </Typography>
                  </Grid>
                  <Grid
                    xs={12}
                    md={8}
                  >
                    <Stack spacing={2}>
                      <Grid
                        container
                        spacing={3}
                      >
                        <Grid
                          lg={6}
                          md={12}
                          xs={12}
                        >
                          {loading ? (
                            <Skeleton
                              height={53}
                              animation="wave"
                              variant="rounded"
                              sx={{ maxWidth: '450px' }}
                            />
                          ) : (
                            <>
                              <TextField
                                error={!!(formik.touched.firstName && formik.errors.firstName)}
                                fullWidth
                                label="First Name"
                                name="firstName"
                                inputProps={{ maxLength: 50 }}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.firstName}
                                helperText={formik.touched.firstName && formik.errors.firstName ? formik.errors.firstName : ''}
                              />
                            </>
                          )}
                        </Grid>
                        <Grid
                          lg={6}
                          md={12}
                          xs={12}
                        >
                          {loading ? (
                            <Skeleton
                              height={53}
                              animation="wave"
                              variant="rounded"
                              sx={{ maxWidth: '450px' }}
                            />
                          ) : (
                            <>
                              <TextField
                                error={!!(formik.touched.lastName && formik.errors.lastName)}
                                fullWidth
                                label="Last Name"
                                name="lastName"
                                inputProps={{ maxLength: 50 }}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.lastName}
                                helperText={formik.touched.lastName && formik.errors.lastName ? formik.errors.lastName : ''}
                              />
                            </>
                          )}
                        </Grid>
                        <Grid
                          lg={6}
                          md={12}
                          xs={12}
                        >
                          {loading ? (
                            <Skeleton
                              height={53}
                              animation="wave"
                              variant="rounded"
                              sx={{ maxWidth: '450px' }}
                            />
                          ) : (
                            <TextField
                              fullWidth
                              required
                              label="Email address"
                              name="email"
                              type="email"
                              onChange={(e) => {
                                formik.handleChange(e);
                                formik.validateField('email');
                              }}
                              onBlur={formik.handleBlur}
                              value={formik.values.email}
                              error={
                                !!(formik.errors.email && (formik.touched.email || formik.values.email.length > 0)) ||
                                (formik.values.email.length > 0 &&
                                  emails.some(
                                    (email) =>
                                      email.email.toLowerCase() ===
                                      formik.values.email.toLowerCase()
                                  ))
                              }
                              helperText={
                                formik.errors.email && (formik.touched.email || formik.values.email.length > 0)
                                  ? formik.errors.email
                                  : formik.values.email.length > 0 &&
                                emails.some(
                                  (email) =>
                                    email.email.toLowerCase() === formik.values.email.toLowerCase()
                                )
                                  ? 'This user already exists'
                                  : ''
                              }
                            />
                          )}
                        </Grid>
                        <Grid
                          lg={6}
                          md={12}
                          xs={12}
                        >
                          {loading ? (
                            <Skeleton
                              height={53}
                              animation="wave"
                              variant="rounded"
                              sx={{ maxWidth: '450px' }}
                            />
                          ) : (
                            <>
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    checked={formik.values.systemDefined}
                                    onChange={(e) => formik.setFieldValue('systemDefined', e.target.checked)}
                                    name="systemDefined"
                                  />
                                }
                                label="System Admin"
                                sx={{ mt: 1 }}
                              />
                            </>
                          )}
                        </Grid>
                        <Grid
                          lg={12}
                          md={12}
                          xs={12}
                        >
                          {loading ? (
                            <Skeleton
                              height={60}
                              animation="wave"
                              variant="rounded"
                              sx={{ maxWidth: '930px' }}
                            />
                          ) : (
                            <>
                              <Autocomplete
                                fullWidth
                                multiple
                                options={workspaces}
                                getOptionLabel={(option) => option.name}
                                value={formik.values.workspace}
                                onChange={(event, newValue) => {
                                  formik.setFieldValue('workspace', newValue || []);
                                }}
                                loading={workspacesLoading}
                                renderTags={(value, getTagProps) =>
                                  value.map((option, index) => (
                                    <Chip
                                      variant="outlined"
                                      label={option.name}
                                      {...getTagProps({ index })}
                                      key={option.id}
                                    />
                                  ))
                                }
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    label="Workspaces"
                                    placeholder="Select workspaces"
                                  />
                                )}
                              />
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    checked={formik.values.sendInvite}
                                    onChange={(e) => formik.setFieldValue('sendInvite', e.target.checked)}
                                    name="sendInvite"
                                  />
                                }
                                label="Send an email invite to this user"
                                sx={{ mt: 2 }}
                              />
                            </>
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
      <AddOption
        headerText={isHeader}
        open={isOpen}
        onClose={handleClickClose}
      />
    </>
  );
});

UserCreateForm.displayName = 'UserCreateForm';