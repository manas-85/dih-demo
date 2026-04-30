import React, { useEffect } from 'react';
import type { FC } from 'react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/role-permission/nav-info';
import { Button, SvgIcon, Skeleton } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenToSquare } from '@fortawesome/pro-light-svg-icons';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';

interface Values {
  RoleName: string;
  Description: string;
  submit: null;
}

const initialValues: Values = {
  RoleName: '',
  Description: '',
  submit: null,
};

interface RolePermissionCreateFormProps {
  handleCancel?: () => void;
  onEditClick: () => void;
}

const validationSchema = Yup.object({
  RoleName: Yup.string().max(20).required(),
  Description: Yup.string().max(20).required(),
});

export const RolePermissionCreateForm: FC<RolePermissionCreateFormProps> = (props) => {
  const { onEditClick } = props;
  const router = useRouter();
  const loading = useLoadingDelay(1000);
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  // const [editMode, setEditMode] = useState<Boolean>(false);

  // const editMode = localStorage.getItem('Edit') === 'true';
  const inputMode = localStorage.getItem('Input') === 'true';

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

  const [isRole, setRole] = useState<string>('');
  const [editMode, setEditMode] = React.useState<boolean>(localStorage.getItem('Edit') === 'true');

  const handleRoleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const roleValue = event.target.value;
    setRole(roleValue);
  };

  const handleEditClick = () => {
    onEditClick();
    localStorage.setItem('Input', 'true');
  };

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={'Roles & Permissions'}
          showProjectInfo={true}
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <form
        onSubmit={formik.handleSubmit}
        {...props}
      >
        <Grid
          container
          spacing={0}
          sx={{ mt: 0 }}
        >
          <Grid
            xl={12}
            lg={12}
            sx={{ margin: '0 auto' }}
          >
            {editMode && (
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
                        {loading ? (
                          <Skeleton
                            width={180}
                            height={20}
                            animation="wave"
                            variant="rounded"
                          />
                        ) : (
                          'General Information'
                        )}
                      </Typography>
                      <Typography variant="body2">
                        {loading ? (
                          <Skeleton
                            width={350}
                            height={10}
                            animation="wave"
                            variant="rounded"
                            sx={{ marginTop: 1 }}
                          />
                        ) : (
                          'Provide a unique name and brief description for the role'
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
                            xs={12}
                            md={12}
                            lg={12}
                          >
                            {!inputMode && (
                              <>
                                {loading ? (
                                  <Skeleton
                                    width={940}
                                    height={60}
                                    animation="wave"
                                    variant="rounded"
                                  />
                                ) : (
                                  <TextField
                                    fullWidth
                                    required
                                    defaultValue={'Project Manager'}
                                    label="Role Name"
                                    name="RoleName"
                                    inputProps={{ readOnly: { inputMode } }}
                                    sx={{
                                      flexGrow: 1,
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root': {
                                        borderColor: 'transparent',
                                        '&:hover': {
                                          borderColor: 'transparent',
                                        },
                                      },
                                      '&:hover': {
                                        '&.MuiTextField-root .MuiInputBase-root': {
                                          pointerEvents: 'none',
                                        },
                                      },
                                    }}
                                  />
                                )}
                              </>
                            )}
                            {inputMode && (
                              <>
                                {loading ? (
                                  <Skeleton
                                    width={940}
                                    height={60}
                                    animation="wave"
                                    variant="rounded"
                                  />
                                ) : (
                                  <TextField
                                    fullWidth
                                    required
                                    defaultValue={'Project Manager'}
                                    label="Role Name"
                                    name="RoleName"
                                    inputProps={{ readOnly: false }}
                                    sx={{
                                      flexGrow: 1,
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                  />
                                )}
                              </>
                            )}
                          </Grid>
                          <Grid
                            xs={12}
                            lg={12}
                            md={12}
                          >
                            {!inputMode && (
                              <>
                                {loading ? (
                                  <Skeleton
                                    width={940}
                                    height={60}
                                    animation="wave"
                                    variant="rounded"
                                  />
                                ) : (
                                  <TextField
                                    fullWidth
                                    defaultValue={
                                      'Leads project teams, plans and schedules project activities, manages resources, and ensures successful project delivery'
                                    }
                                    label="Description"
                                    name="Description"
                                    rows={2}
                                    inputProps={{ readOnly: { inputMode } }}
                                    sx={{
                                      flexGrow: 1,
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root': {
                                        borderColor: 'transparent',
                                        '&:hover': {
                                          borderColor: 'transparent',
                                        },
                                      },
                                      '&:hover': {
                                        '&.MuiTextField-root .MuiInputBase-root': {
                                          pointerEvents: 'none',
                                        },
                                      },
                                    }}
                                  />
                                )}
                              </>
                            )}
                            {inputMode && (
                              <>
                                {loading ? (
                                  <Skeleton
                                    width={940}
                                    height={60}
                                    animation="wave"
                                    variant="rounded"
                                  />
                                ) : (
                                  <TextField
                                    fullWidth
                                    defaultValue={
                                      'Leads project teams, plans and schedules project activities, manages resources, and ensures successful project delivery'
                                    }
                                    label="Description"
                                    name="Description"
                                    rows={2}
                                    inputProps={{ readOnly: false }}
                                    sx={{
                                      flexGrow: 1,
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                  />
                                )}
                              </>
                            )}
                          </Grid>
                        </Grid>
                      </Stack>
                    </Grid>
                  </Grid>
                  {!inputMode && (
                    <Grid
                      container
                      spacing={0}
                      sx={{ mt: 2 }}
                    >
                      <Grid
                        xl={12}
                        lg={12}
                        sx={{ margin: '0 auto' }}
                        display="flex"
                        justifyContent="flex-end"
                      >
                        {loading ? (
                          <Skeleton
                            width={73}
                            height={42}
                            animation="wave"
                            variant="rounded"
                          />
                        ) : (
                          <Button
                            type="submit"
                            variant="outlined"
                            onClick={handleEditClick}
                            startIcon={
                              <SvgIcon sx={{ width: '18px', height: '18px' }}>
                                <FontAwesomeIcon icon={faPenToSquare} />
                              </SvgIcon>
                            }
                          >
                            Edit
                          </Button>
                        )}
                      </Grid>
                    </Grid>
                  )}
                </CardContent>
              </Card>
            )}
            {!editMode && (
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
                        {loading ? (
                          <Skeleton
                            width={180}
                            height={20}
                            animation="wave"
                            variant="rounded"
                          />
                        ) : (
                          'General Information'
                        )}
                      </Typography>
                      <Typography variant="body2">
                        {loading ? (
                          <Skeleton
                            width={350}
                            height={10}
                            animation="wave"
                            variant="rounded"
                            sx={{ marginTop: 1 }}
                          />
                        ) : (
                          'Provide a unique name and brief description for the role'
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
                            xs={12}
                            lg={12}
                            md={12}
                          >
                            {loading ? (
                              <Skeleton
                                width={940}
                                height={60}
                                animation="wave"
                                variant="rounded"
                              />
                            ) : (
                              <TextField
                                error={!!(formik.touched.RoleName && formik.errors.RoleName)}
                                fullWidth
                                required
                                label="Role Name"
                                name="RoleName"
                                inputProps={{ maxLength: 20 }}
                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                                  formik.handleChange(e);
                                  handleRoleChange(e);
                                }}
                                onBlur={formik.handleBlur}
                                value={formik.values.RoleName}
                              />
                            )}
                          </Grid>
                          <Grid
                            xs={12}
                            lg={12}
                            md={12}
                          >
                            {loading ? (
                              <Skeleton
                                width={940}
                                height={60}
                                animation="wave"
                                variant="rounded"
                              />
                            ) : (
                              <TextField
                                error={!!(formik.touched.Description && formik.errors.Description)}
                                fullWidth
                                label="Description"
                                name="Description"
                                rows={2}
                                inputProps={{ maxLength: 100 }}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.Description}
                              />
                            )}
                          </Grid>
                        </Grid>
                      </Stack>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            )}
          </Grid>
        </Grid>
      </form>
    </>
  );
};
