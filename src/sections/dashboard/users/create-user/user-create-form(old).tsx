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
import { Chip, Divider } from '@mui/material';
import { AddOption } from './add-option';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';

interface Values {
  fname: string;
  lname: string;
  email: string;
  confirmEmail: string;
  phone: string;
  address: string;
  employeeID: string;
  role: string;
  department: string;
  license: string;
  submit: null;
}

const initialValues: Values = {
  fname: '',
  lname: '',
  email: '',
  confirmEmail: '',
  phone: '',
  address: '',
  employeeID: '',
  role: '',
  department: '',
  license: '',
  submit: null,
};

interface UserCreateFormProps {
  handleCancel?: () => void;
}

const Role = [
  {
    id: 0,
    name: 'Field Operations Manager',
  },
  {
    id: 1,
    name: 'Field Operations Engineer',
  },
  {
    id: 2,
    name: 'Implementation Manager',
  },
  {
    id: 3,
    name: 'Logistics Coordinator',
  },
  {
    id: 4,
    name: 'Inventory Control Manager',
  },
  {
    id: 5,
    name: 'Construction Vendor',
  },
  {
    id: 6,
    name: 'Supply Chain Manager',
  },
  {
    id: 7,
    name: 'Location Manager',
  },
  {
    id: 8,
    name: 'System Admin',
  },
  {
    id: 9,
    name: 'CEO',
  },
  {
    id: 10,
    name: 'COO',
  },
  {
    id: 11,
    name: 'Project Manager',
  },

];

const License = [
  {
    id: 0,
    name: 'Standard',
  },
  {
    id: 1,
    name: 'Premium',
  },
  {
    id: 2,
    name: 'Enterprise',
  },
];

const departmentData = [
  {
    id: 0,
    name: 'PMO',
    isClickable: true,
  },
  {
    id: 1,
    name: 'Operations',
  },
  {
    id: 2,
    name: 'Procurement',
  },
  {
    id: 3,
    name: 'Logistics & Supply Chain',
  },
  {
    id: 4,
    name: 'Vendor Relations',
  },
  {
    id: 5,
    name: 'Finance',
  },
];
const organizationData = [
  {
    id: 0,
    name: 'Netcom',
    isClickable: true,
  },
  {
    id: 1,
    name: 'InfraBuild Solutions',
  },
  {
    id: 2,
    name: 'LandLease Consultants',
  },
  {
    id: 3,
    name: 'SignalSite Partners',
  },
];

const emails = [
  {
    id: 0,
    email: 'Jaccob.martin@xyz.com',
  },
  {
    id: 1,
    email: 'Mike.jennifer@xyz.com',
  },
  {
    id: 2,
    email: 'Kate.lawrance@xyz.com',
  },
  {
    id: 3,
    email: 'Wilson.ademy@xyz.com',
  },
  {
    id: 4,
    email: 'Jhones.adams@xyz.com',
  },
];

const numbers = [
  {
    id: 0,
    phone: '+55 748 327 100',
  },
  {
    id: 1,
    phone: '+55 748 327 110',
  },
  {
    id: 2,
    phone: '+55 748 327 111',
  },
  {
    id: 3,
    phone: '+55 748 327 200',
  },
  {
    id: 4,
    phone: '+55 748 327 220',
  },
  {
    id: 5,
    phone: '+55 748 327 222',
  },
];

const validationSchema = Yup.object({
  fname: Yup.string().max(20).required(),
  lname: Yup.string().max(20).required(),
  email: Yup.string()
    .matches(
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      'Please enter a valid email address.'
    )
    .max(40, 'Email must be less than 40 characters')
    .required('Email address is required'),
  confirmEmail: Yup.string()
    .matches(
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      'Please enter a valid email address.'
    )
    .max(40, 'Email must be less than 40 characters')
    .required('Please confirm your email address')
    .oneOf([Yup.ref('email')], 'Email addresses must match'),
  phone: Yup.string().max(20).required(),
  address: Yup.string().max(250).required(),
  employeeID: Yup.string().max(30).required(),
  role: Yup.string().max(250).required(),
  department: Yup.string().max(250).required(),
  license: Yup.string().max(250).required(),
});

export const UserCreateForm: FC<UserCreateFormProps> = (props) => {
  const router = useRouter();
  const loading = useLoadingDelay(1000);
  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values, helpers): Promise<void> => {
      try {
        toast.success('Product created');
        router.push(paths.dashboard.products.index);
      } catch (err: any) {
        console.error(err);
        toast.error('Something went wrong!');
        helpers.setStatus({ success: false });
        helpers.setErrors({ submit: err.message });
        helpers.setSubmitting(false);
      }
    },
  });

  const [selectedLicense, setSelectedLicense] = useState<string[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState<string[]>([]);
  const [selectedRole, setSelectedRole] = useState<string[]>([]);
  const [selectedOrganization, setSelectedOrganization] = useState<string[]>([]);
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
        case 'Department': {
          setSelectedDepartment([value]);
          break;
        }
        case 'Organization Name': {
          setSelectedOrganization([value]);
          break;
        }
        default: {
          console.log('default : ', value);
          break;
        }
      }
    }
  };

  return (
    <>
      <form
        onSubmit={formik.handleSubmit}
        {...props}
      >
        <Grid
          container
          spacing={4}
          pt={2}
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
                        'Personal and Contact Information'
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
                        'Enter personal details and contact information for user creation'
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
                                error={!!(formik.touched.fname && formik.errors.fname)}
                                fullWidth
                                required
                                label="First name"
                                name="fname"
                                inputProps={{ maxLength: 20 }}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.fname}
                              />
                              <div
                                style={{
                                  textAlign: 'right',
                                  margin: '5px 10px -10px auto',
                                  fontSize: '0.75em',
                                  fontWeight: 300,
                                }}
                              >{`${formik.values.fname.length}/20`}</div>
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
                                error={!!(formik.touched.lname && formik.errors.lname)}
                                fullWidth
                                required
                                label="Last name"
                                name="lname"
                                inputProps={{ maxLength: 20 }}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.lname}
                              />{' '}
                              <div
                                style={{
                                  textAlign: 'right',
                                  margin: '5px 10px -10px auto',
                                  fontSize: '0.75em',
                                  fontWeight: 300,
                                }}
                              >{`${formik.values.lname.length}/20`}</div>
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
                              onChange={formik.handleChange}
                              onBlur={formik.handleBlur}
                              value={formik.values.email}
                              error={
                                !!(formik.touched.email && formik.errors.email) ||
                                (formik.values.email.length > 0 &&
                                  emails.some(
                                    (email) =>
                                      email.email.toLowerCase() ===
                                      formik.values.email.toLowerCase()
                                  ))
                              }
                              helperText={
                                formik.values.email.length > 0 &&
                                emails.some(
                                  (email) =>
                                    email.email.toLowerCase() === formik.values.email.toLowerCase()
                                )
                                  ? 'Email already exists'
                                  : 'example@getfieldforce.com'
                              }
                            />
                          )}
                        </Grid>
                        <Grid
                          lg={6}
                          md={12}
                          xs={12}
                        >
                          {' '}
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
                                fullWidth
                                required
                                label="Phone Number"
                                name="phone"
                                inputProps={{ maxLength: 20 }}
                                onChange={(e) => {
                                  formik.handleChange(e);
                                  formik.validateField('phone');
                                }}
                                onBlur={formik.handleBlur}
                                value={formik.values.phone}
                                error={
                                  formik.touched.phone &&
                                  (!formik.values.phone.startsWith('+') ||
                                    numbers.some(
                                      (phone) =>
                                        phone.phone.toLowerCase() ===
                                        formik.values.phone.toLowerCase()
                                    ))
                                }
                                helperText={
                                  formik.touched.phone &&
                                  (!formik.values.phone.startsWith('+')
                                    ? 'Number must start from country code +00'
                                    : numbers.some(
                                        (phone) =>
                                          phone.phone.toLowerCase() ===
                                          formik.values.phone.toLowerCase()
                                      )
                                    ? 'Phone Number already exists'
                                    : '')
                                }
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
                              <TextField
                                multiline
                                rows={1}
                                fullWidth
                                inputProps={{ maxLength: 250 }}
                                label="Address"
                                name="address"
                                onBlur={formik.handleBlur}
                                onChange={formik.handleChange}
                                value={formik.values.address}
                              />
                              <div
                                style={{
                                  textAlign: 'right',
                                  margin: '5px 10px -10px auto',
                                  fontSize: '0.75em',
                                  fontWeight: 300,
                                }}
                              >{`${formik.values.address.length}/250`}</div>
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
        <Grid
          container
          spacing={4}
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
                        'Employee Information'
                      )}
                    </Typography>
                    <Typography variant="body2">
                      {loading ? (
                        <Skeleton
                          height={10}
                          animation="wave"
                          variant="rounded"
                          sx={{ marginTop: 1, maxWidth: '430px' }}
                        />
                      ) : (
                        'Provide essential employment details to complete the user profile'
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
                                error={!!(formik.touched.employeeID && formik.errors.employeeID)}
                                fullWidth
                                required
                                label="Employee ID"
                                name="employeeID"
                                inputProps={{ maxLength: 30 }}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.employeeID}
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
                            <Autocomplete
                              id="role"
                              fullWidth
                              options={Role.map((type) => type.name).concat(selectedRole)}
                              onChange={(_, newValue) =>
                                setSelectedRole([(newValue ?? '') as string])
                              }
                              value={selectedRole[0]}
                              filterSelectedOptions
                              sx={{
                                '& .MuiFilledInput-root': {
                                  pt: 1,
                                  pb: 1,
                                },
                              }}
                              ChipProps={{
                                size: 'small',
                              }}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  fullWidth
                                  name="role"
                                  onChange={formik.handleChange}
                                  onBlur={formik.handleBlur}
                                  value={formik.values.role}
                                  required
                                  placeholder="Role *"
                                />
                              )}
                              renderTags={(value) =>
                                value.map((option, index) => (
                                  <Chip
                                    key={index}
                                    label={option}
                                    onDelete={() => {
                                      const newValues = [...selectedRole];
                                      newValues.splice(index, 1);
                                      setSelectedRole(newValues);
                                    }}
                                    size="small"
                                  />
                                ))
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
                            <Autocomplete
                              id="department"
                              fullWidth
                              options={departmentData
                                .map((type) => type.name)
                                .concat(selectedDepartment)}
                              onChange={(_, newValue) => {
                                if (newValue === 'Create New Department') {
                                  newValue = null;

                                  setSelectedDepartment([]);
                                  handleClickOpen('Department');
                                } else {
                                  setSelectedDepartment([(newValue ?? '') as string]);
                                }
                              }}
                              value={selectedDepartment[0]}
                              filterSelectedOptions
                              getOptionLabel={(option) => option}
                              sx={{
                                '& .MuiFilledInput-root': {
                                  pt: 1,
                                  pb: 1,
                                },
                              }}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  fullWidth
                                  required
                                  placeholder="Department *"
                                />
                              )}
                              renderOption={(props, option) => (
                                <>
                                  <Typography
                                    component="li"
                                    variant="body2"
                                    sx={{
                                      fontWeight:
                                        option === 'Create New Department' ? 'bold' : 'normal',
                                    }}
                                    {...props}
                                  >
                                    {option}
                                  </Typography>
                                  {option === 'Create New Department' && <Divider />}
                                </>
                              )}
                              renderTags={(value) =>
                                value.map((option, index) => (
                                  <Chip
                                    key={index}
                                    label={option}
                                    onDelete={() => {
                                      const newValues = [...selectedDepartment];
                                      newValues.splice(index, 1);
                                      setSelectedDepartment(newValues);
                                    }}
                                    size="small"
                                  />
                                ))
                              }
                            />
                          )}
                          {/* handleClickOpen('Department'); */}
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
                            <Autocomplete
                              id="organization"
                              fullWidth
                              options={organizationData
                                .map((type) => type.name)
                                .concat(selectedOrganization)}
                              onChange={(_, newValue) => {
                                if (newValue === 'Create New Organization') {
                                  newValue = null;

                                  setSelectedOrganization([]);
                                  handleClickOpen('Organization Name');
                                } else {
                                  setSelectedOrganization([(newValue ?? '') as string]);
                                }
                              }}
                              value={selectedOrganization[0]}
                              filterSelectedOptions
                              getOptionLabel={(option) => option}
                              sx={{
                                '& .MuiFilledInput-root': {
                                  pt: 1,
                                  pb: 1,
                                },
                              }}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  fullWidth
                                  placeholder="Organization Name"
                                />
                              )}
                              renderOption={(props, option) => (
                                <>
                                  <Typography
                                    component="li"
                                    variant="body2"
                                    sx={{
                                      fontWeight:
                                        option === 'Create New Organization' ? 'bold' : 'normal',
                                    }}
                                    {...props}
                                  >
                                    {option}
                                  </Typography>
                                  {option === 'Create New Organization' && <Divider />}
                                </>
                              )}
                              renderTags={(value) =>
                                value.map((option, index) => (
                                  <Chip
                                    key={index}
                                    label={option}
                                    onDelete={() => {
                                      const newValues = [...selectedOrganization];
                                      newValues.splice(index, 1);
                                      setSelectedOrganization(newValues);
                                    }}
                                    size="small"
                                  />
                                ))
                              }
                            />
                          )}
                          {/* handleClickOpen('Organization Name'); */}
                        </Grid>
                      </Grid>
                    </Stack>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
        <Grid
          container
          spacing={4}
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
                        'License Information'
                      )}
                    </Typography>
                    <Typography variant="body2">
                      {loading ? (
                        <Skeleton
                          height={10}
                          animation="wave"
                          variant="rounded"
                          sx={{ marginTop: 1, maxWidth: '430px' }}
                        />
                      ) : (
                        'Specify licensing details for access to the user account'
                      )}
                    </Typography>
                  </Grid>
                  <Grid
                    xs={12}
                    md={8}
                  >
                    {loading ? (
                      <Skeleton
                        // width={930}
                        height={60}
                        animation="wave"
                        variant="rounded"
                        sx={{ maxWidth: '930px' }}
                      />
                    ) : (
                      <Autocomplete
                        id="employee_grade"
                        fullWidth
                        options={License.map((type) => type.name).concat(selectedLicense)}
                        value={selectedLicense[0]}
                        filterSelectedOptions
                        sx={{
                          '& .MuiFilledInput-root': {
                            pt: 1,
                            pb: 1,
                          },
                        }}
                        ChipProps={{
                          size: 'small',
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            fullWidth
                            required
                            placeholder="License *"
                          />
                        )}
                        renderTags={(value) =>
                          value.map((option, index) => (
                            <Chip
                              key={index}
                              label={option}
                              onDelete={() => {
                                const newValues = [...selectedLicense];
                                newValues.splice(index, 1);
                                setSelectedLicense(newValues);
                              }}
                              size="small"
                            />
                          ))
                        }
                      />
                    )}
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
