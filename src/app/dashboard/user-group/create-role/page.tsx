'use client';

import React, { useEffect, useRef, useState } from 'react';
import Stack from '@mui/material/Stack';
import { Box, Button, Breadcrumbs, Link, Skeleton, useMediaQuery, useTheme } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { RouterLink } from 'src/components/router-link';
import Grid from '@mui/material/Unstable_Grid2';
import {
  RoleCreateForm,
  RoleCreateFormRef,
} from 'src/sections/dashboard/roles/create-role/role-create-form';
import { paths } from 'src/paths';
import { useRouter } from 'src/lib/hooks/use-router';
import { useUI } from 'src/lib/hooks/use-ui';
import NavInfo from 'src/sections/dashboard/users/create-user/nav-info';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { faMemoCircleCheck, faTriangleExclamation } from '@fortawesome/pro-light-svg-icons';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { Scrollbar } from 'src/components/scrollbar';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { AdminPermissionGuard } from 'src/components/guards/admin-permission-guard';
import { rolesApi } from '@/app/api/roles';
import { CreateRoleRequest } from '@/types/role';

const Page = () => {
  const isMounted = useMounted();
  const loading = useLoadingDelay(1000);
  const { setComponent } = useUI<UiContextType>();
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [isCancelDialogOpen, setCancelDialogOpen] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createAnother, setCreateAnother] = useState(false);
  const [isFormValid, setIsFormValid] = useState(false);
  const { showSnackbar } = useUI();
  const router = useRouter();
  const formRef = useRef<RoleCreateFormRef>(null);
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1200));
  const mobileSize = useMediaQuery(theme.breakpoints.down(500));

  const handleCreateRole = async (values: any) => {
    try {
      setIsSubmitting(true);

      const createRoleRequest: CreateRoleRequest = {
        name: values.name,
        description: values.description || '',
        permissions: values.permissions || [],
        moduleId: values.moduleId ? values.moduleId : null,
      };

      await rolesApi.createRole(createRoleRequest);

      if (createAnother) {
        formRef.current?.resetForm();
        setCreateAnother(false);
        showSnackbar('success', 'Role created successfully. You can create another role.');
      } else {
        setDialogOpen(true);
      }
    } catch (error) {
      console.error('Failed to create role:', error);
      showSnackbar('error', error?.error?.errors?.[0] || 'Failed to create role');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSave = () => {
    setCreateAnother(false);
    formRef.current?.submitForm();
  };

  const handleSaveAndCreateAnother = () => {
    setCreateAnother(true);
    formRef.current?.submitForm();
  };

  const handleCancelDialogOpen = () => {
    setCancelDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setCancelDialogOpen(false);
  };

  const handleOnOK = () => {
    handleDialogClose();
    router.push(paths.dashboard.users.roles.index);
  };

  const handleYesOnCancel = () => {
    showSnackbar('error', 'Role information has been discarded!');
    router.push(paths.dashboard.users.roles.index);
  };

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack direction="row" gap={1}>
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.users.roles.index}
                    variant="h2"
                  >
                    Users & Groups
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    Create Role
                  </Link>
                </Breadcrumbs>
              </Stack>
            </>
          }
          subTitle="Initiate the role creation process by providing the required details below"
          showProjectInfo={true}
        />
      );
    }
  }, [isMounted, setComponent]);

  // Monitor form validity
  useEffect(() => {
    const checkFormValidity = () => {
      if (formRef.current) {
        setIsFormValid(formRef.current.isFormValid);
      }
    };

    checkFormValidity();

    const interval = setInterval(checkFormValidity, 500);

    return () => clearInterval(interval);
  }, []);

  return (
    <AdminPermissionGuard>
      <Box
        sx={(theme) => ({
          borderBottom: '1px solid',
          borderBottomColor:
            theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          marginTop: '8px',
        })}
      ></Box>
      <Scrollbar
        sx={{
          height: mobileSize
            ? 'calc(100vh - 284px)'
            : tabletSize
              ? 'calc(100vh - 240px)'
              : 'calc(100vh - 164px)',
          overflowX: 'hidden',
        }}
        autoHide={true}
      >
        <RoleCreateForm
          ref={formRef}
          onFormSubmit={handleCreateRole}
          isSubmitting={isSubmitting}
        />
      </Scrollbar>
      <Grid
        pt={2}
        spacing={0}
        container
        sx={{
          paddingTop: 2,
          position: 'sticky',
          bottom: 0,
          width: '100%',
          backgroundColor: (theme) =>
            theme.palette.mode === 'dark' ? '#0B0F19' : 'neutral.50',
          zIndex: 1,
        }}
      >
        <Grid
          xl={11}
          lg={12}
          md={12}
          sm={12}
          xs={12}
          sx={{ margin: '0 auto' }}
        >
          <Stack direction="row" spacing={2} justifyContent="flex-end">
            {loading ? (
              <Skeleton
                width={80}
                height={42}
                animation="wave"
                variant="rounded"
              />
            ) : (
              <Button
                variant="text"
                onClick={() => {
                  handleCancelDialogOpen();
                }}
                color="inherit"
              >
                Cancel
              </Button>
            )}
            {loading ? (
              <Skeleton
                width={80}
                height={42}
                animation="wave"
                variant="rounded"
              />
            ) : (
              <Button
                type="submit"
                variant="contained"
                onClick={handleSave}
                disabled={isSubmitting || !isFormValid}
              >
                {isSubmitting ? 'Saving...' : 'Save'}
              </Button>
            )}
            {loading ? (
              <Skeleton
                width={209}
                height={42}
                animation="wave"
                variant="rounded"
              />
            ) : (
              <Button
                type="submit"
                variant="contained"
                onClick={handleSaveAndCreateAnother}
                disabled={isSubmitting || !isFormValid}
                sx={{ width: mobileSize ? '100%' : 'auto' }}
              >
                {isSubmitting ? 'Saving...' : 'Save and Create Another'}
              </Button>
            )}
          </Stack>
        </Grid>
      </Grid>
      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faMemoCircleCheck}
        iconBackgroundColor="#16B364"
        title="Success"
        content="The new role has been successfully created. You can now manage this role and assign relevant permissions as needed."
        button1Text="Create Another"
        button2Text="OK"
        Button1={() => {
          handleDialogClose();
          formRef.current?.resetForm();
        }}
        Button2={handleOnOK}
      />
      <CustomDialog
        isOpen={isCancelDialogOpen}
        onClose={handleDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor="#f79009"
        title="Discard"
        content="Are you sure you want to discard this role creation. All entered information will be lost."
        button1Text="No"
        button2Text="Yes"
        Button1={handleDialogClose}
        Button2={handleYesOnCancel}
      />
    </AdminPermissionGuard>
  );
};

export default Page;
