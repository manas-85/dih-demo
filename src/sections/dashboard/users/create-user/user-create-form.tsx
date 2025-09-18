import React from 'react';
import type { FC } from 'react';
import { useState } from 'react';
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

interface Values {
  email: string;
  role: string;
  firstName: string;
  lastName: string;
  workspace: string;
  sendInvite: boolean;
  submit: null;
}

const initialValues: Values = {
  email: '',
  role: '',
  firstName: '',
  lastName: '',
  workspace: '',
  sendInvite: true,
  submit: null,
};

interface UserCreateFormProps {
  handleCancel?: () => void;
}

const Role = [
  {
    id: 0,
    name: 'System Admin',
    description: 'Full administrative control. Manages all users, roles, security, and system settings.',
  },
  {
    id: 1,
    name: 'Admin',
    description: 'Workspace-level administration. Manages settings, roles, and features within assigned workspace.',
  },
  {
    id: 2,
    name: 'User',
    description: 'Standard access. Uses assigned workspaces without administrative permissions.',
  },
];

const Workspace = [
  {
    id: 0,
    name: 'Tickets',
  },
  {
    id: 1,
    name: 'Projects',
  },
];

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
  role: Yup.string().required('Role must be selected'),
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
  workspace: Yup.string(),
  sendInvite: Yup.boolean(),
});

export const UserCreateForm: FC<UserCreateFormProps> = (props) => {
  const router = useRouter();
  const loading = useLoadingDelay(1000);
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

        // Create user logic here
        toast.success('User invited successfully.');
        
        // Reset form for "Create another" functionality
        helpers.resetForm({
          values: {
            email: '',
            role: values.role, // Retain last selected role
            firstName: '',
            lastName: '',
            workspace: values.workspace, // Retain last selected workspace
            sendInvite: true, // Retain invite checkbox state
            submit: null,
          },
        });
        
      } catch (err) {
        console.error(err);
        toast.error('Something went wrong!');
        helpers.setStatus({ success: false });
        helpers.setErrors({ submit: err.message });
        helpers.setSubmitting(false);
      }
    },
  });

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
          formik.setFieldValue('workspace', value);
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
  const isFormValid = formik.values.email && formik.values.role && !formik.errors.email && !formik.errors.role;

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
                              <Autocomplete
                                fullWidth
                                options={Role}
                                getOptionLabel={(option) => option.name}
                                value={Role.find(role => role.name === formik.values.role) || null}
                                onChange={(event, newValue) => {
                                  formik.setFieldValue('role', newValue?.name || '');
                                }}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    required
                                    label="Role*"
                                    error={!!(formik.touched.role && formik.errors.role)}
                                    helperText={formik.touched.role && formik.errors.role ? formik.errors.role : ''}
                                  />
                                )}
                                renderOption={(props, option) => (
                                  <li {...props}>
                                    <div>
                                      <div style={{ fontWeight: 'bold' }}>{option.name}</div>
                                      <div style={{ fontSize: '0.875rem', color: '#666' }}>{option.description}</div>
                                    </div>
                                  </li>
                                )}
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
                                options={Workspace}
                                getOptionLabel={(option) => option.name}
                                value={Workspace.find(workspace => workspace.name === formik.values.workspace) || null}
                                onChange={(event, newValue) => {
                                  formik.setFieldValue('workspace', newValue?.name || '');
                              }}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                    label="Workspace"
                                    placeholder="Select workspace"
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
};