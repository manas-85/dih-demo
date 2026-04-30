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
import { Skeleton } from '@mui/material';
import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/role-permission/nav-info';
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

interface GroupCreateFormProps {
  handleCancel?: () => void;
}

const validationSchema = Yup.object({
  RoleName: Yup.string().max(20).required(),
  Description: Yup.string().max(20).required(),
});

export const GroupCreateForm: FC<GroupCreateFormProps> = (props) => {
  const router = useRouter();
  const isMounted = useMounted();
  const loading = useLoadingDelay(1000);
  const { setComponent } = useUI<UiContextType>();

  const groupEdit = localStorage.getItem('Edit') === 'true';
  const groupInput = localStorage.getItem('Input') === 'true';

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

  const handleRoleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const roleValue = event.target.value;
    setRole(roleValue);
  };

  /* useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={`Roles & Permissions - ${isRole}`}
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent]); */

  return (
    <>
      <form
        onSubmit={formik.handleSubmit}
        {...props}
      >
        <Grid
          container
          spacing={4}
          sx={{ mt: 0 }}
        >
          <Grid
            xl={11}
            lg={12}
            pt="0"
            sx={{ margin: '0 auto' }}
          >
            {!groupEdit && (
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
                            width={180}
                            height={25}
                            animation="wave"
                            variant="rounded"
                          />
                        ) : (
                          'General Information'
                        )}
                      </Typography>
                      <Typography variant="body2">
                        {' '}
                        {loading ? (
                          <Skeleton
                            height={10}
                            animation="wave"
                            variant="rounded"
                            sx={{ marginTop: 1, maxWidth: '400px' }}
                          />
                        ) : (
                          'Provide a unique name and brief description for the user group'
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
                            lg={12}
                            md={12}
                            xs={12}
                          >
                            {!groupInput && (
                              <>
                                {loading ? (
                                  <Skeleton
                                    height={54}
                                    animation="wave"
                                    variant="rounded"
                                    sx={{ maxWidth: '930px' }}
                                  />
                                ) : (
                                  <TextField
                                    error={!!(formik.touched.RoleName && formik.errors.RoleName)}
                                    fullWidth
                                    label="Group Name"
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
                              </>
                            )}
                            {groupInput && (
                              <>
                                {loading ? (
                                  <Skeleton
                                    height={54}
                                    animation="wave"
                                    variant="rounded"
                                    sx={{ maxWidth: '930px' }}
                                  />
                                ) : (
                                  <TextField
                                    fullWidth
                                    defaultValue={'Project Managers'}
                                    label="Group Name"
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
                            lg={12}
                            md={12}
                            xs={12}
                          >
                            {!groupInput && (
                              <>
                                {loading ? (
                                  <Skeleton
                                    width={930}
                                    height={54}
                                    animation="wave"
                                    variant="rounded"
                                  />
                                ) : (
                                  <TextField
                                    error={
                                      !!(formik.touched.Description && formik.errors.Description)
                                    }
                                    fullWidth
                                    label="Description"
                                    name="Description"
                                    inputProps={{ maxLength: 20 }}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    value={formik.values.Description}
                                  />
                                )}
                              </>
                            )}
                            {groupInput && (
                              <>
                                {loading ? (
                                  <Skeleton
                                    height={54}
                                    animation="wave"
                                    variant="rounded"
                                    sx={{ maxWidth: '930px' }}
                                  />
                                ) : (
                                  <TextField
                                    fullWidth
                                    defaultValue={
                                      'This user group includes individuals responsible for planning, executing, and monitoring projects from start to finish'
                                    }
                                    label="Description"
                                    name="Description"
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
                </CardContent>
              </Card>
            )}
            {groupEdit && (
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
                            width={180}
                            height={25}
                            animation="wave"
                            variant="rounded"
                          />
                        ) : (
                          'General Information'
                        )}
                      </Typography>
                      <Typography variant="body2">
                        {' '}
                        {loading ? (
                          <Skeleton
                            height={10}
                            animation="wave"
                            variant="rounded"
                            sx={{ marginTop: 1, maxWidth: '400px' }}
                          />
                        ) : (
                          'Provide a unique name and brief description for the user group'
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
                            lg={12}
                            md={12}
                          >
                            {loading ? (
                              <Skeleton
                                height={54}
                                animation="wave"
                                variant="rounded"
                                sx={{ maxWidth: '930px' }}
                              />
                            ) : (
                              <TextField
                                fullWidth
                                defaultValue={'Project Managers'}
                                label="Group Name"
                                name="RoleName"
                                inputProps={{ readOnly: { groupInput } }}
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
                          </Grid>
                          <Grid
                            lg={12}
                            md={12}
                          >
                            {loading ? (
                              <Skeleton
                                height={54}
                                animation="wave"
                                variant="rounded"
                                sx={{ maxWidth: '930px' }}
                              />
                            ) : (
                              <TextField
                                fullWidth
                                defaultValue={
                                  'This user group includes individuals responsible for planning, executing, and monitoring projects from start to finish'
                                }
                                label="Description"
                                name="Description"
                                inputProps={{ readOnly: { groupInput } }}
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
