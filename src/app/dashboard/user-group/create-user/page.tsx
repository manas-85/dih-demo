'use client';

import React, { useEffect } from 'react';
import 'src/sections/dashboard/users/create-user/dialog.css';
import Stack from '@mui/material/Stack';
import { Box, Button, Breadcrumbs, Link, Skeleton } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { RouterLink } from 'src/components/router-link';
import Grid from '@mui/material/Unstable_Grid2';
import { UserCreateForm } from 'src/sections/dashboard/users/create-user/user-create-form';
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
import { UserGroupPermissionGuard } from 'src/components/guards/user-group-permission-guard';

const Page = () => {
  const isMounted = useMounted();
  const loading = useLoadingDelay(1000);
  const { setComponent } = useUI<UiContextType>();
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [isCancelDialogOpen, setCancelDialogOpen] = React.useState(false);
  const { showSnackbar } = useUI();
  const router = useRouter();

  const handleSaveDialogOpen = () => {
    setDialogOpen(true);
  };

  const handleCancelDialogOpen = () => {
    setCancelDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setCancelDialogOpen(false);
  };

  const handleOnOK = () => {
    // showSnackbar('success', 'User Added Successfully!');
    handleDialogClose();
    router.push(paths.dashboard.users.index);
  };

  const handleCreateAnother = () => {
    handleDialogClose();
    // showSnackbar('info', 'User Added Successfully, Assign Role to the user!');
    router.push(paths.dashboard.rolePermission.createRole.permissions);
  };

  const handleYesOnCancel = () => {
    showSnackbar('error', 'User information has been discarded!');
    router.push(paths.dashboard.users.index);
  };

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.users.index}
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
                    Create User
                  </Link>
                </Breadcrumbs>
              </Stack>
            </>
          }
          subTitle="Initiate the user creation process by providing the required details below"
          showProjectInfo={true}
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <UserGroupPermissionGuard>
      <Box
        sx={(theme) => ({
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          marginTop: '8px',
        })}
      ></Box>
      <Scrollbar
        sx={{
          maxHeight: 'calc(100vh - 180px)',
          minHeight: 'calc(100vh - 180px)',
          overflowX: 'hidden',
        }}
        autoHide={true}
      >
        <UserCreateForm />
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
          backgroundColor: (theme) => (theme.palette.mode === 'dark' ? '#0B0F19' : 'neutral.50'),
          zIndex: 1,
        }}
      >
        <Grid
          xl={11}
          lg={12}
          sx={{ margin: '0 auto' }}
        >
          <Stack
            direction="row"
            spacing={2}
            justifyContent="flex-end"
          >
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
                onClick={() => {
                  handleSaveDialogOpen();
                }}
              >
                Save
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
                onClick={() => {
                  router.push(paths.dashboard.users.createUser.index);
                  showSnackbar('success', 'User created successfully');
                }}
                sx={{ width: { xs: '100%', lg: 'auto' } }}
              >
                Save and Create Another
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
        content="The new user account has been successfully created. You can now manage this account and assign relevant permission as needed."
        button1Text="Assign Role & Permissions"
        button2Text="OK"
        Button1={handleCreateAnother}
        Button2={handleOnOK}
      />
      <CustomDialog
        isOpen={isCancelDialogOpen}
        onClose={handleDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor="#f79009"
        title="Discard"
        content="Are you sure you want to discard this user creation. All entered information will be lost."
        button1Text="No"
        button2Text="Yes"
        Button1={handleDialogClose}
        Button2={handleYesOnCancel}
      />
    </UserGroupPermissionGuard>
  );
};

export default Page;
