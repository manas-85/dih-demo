'use client';

import React, { useEffect, useRef, useState } from 'react';
import 'src/sections/dashboard/users/create-user/dialog.css';
import Stack from '@mui/material/Stack';
import { Box, Button, Breadcrumbs, Link, Skeleton, useMediaQuery, useTheme } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { RouterLink } from 'src/components/router-link';
import Grid from '@mui/material/Unstable_Grid2';
import { UserCreateForm, UserCreateFormRef } from 'src/sections/dashboard/users/create-user/user-create-form';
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
import { userApi } from '@/app/api/Users';
import toast from 'react-hot-toast';
import { useUserGridCache } from '@/lib/hooks/use-user-grid';

/**
 * Module: CreateUserPage
 * Renders the user creation flow, including form submission, post-submit actions,
 * and guarded navigation for success/discard outcomes.
 */
/**
 * Client page for creating a user from the Users & Groups module.
 * Integrates the form ref API, cache invalidation, and confirmation dialogs.
 */
const Page = () => {
  // ── Hooks & Local State ────────────────────────────────────────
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
  const { invalidateUserGrid, invalidateUserCount } = useUserGridCache();
  const formRef = useRef<UserCreateFormRef>(null);
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1200));
  const mobileSize = useMediaQuery(theme.breakpoints.down(500));

  // ── Submission & Action Handlers ───────────────────────────────
  const handleCreateUser = async (values: any) => {
    try {
      setIsSubmitting(true);

      const createUserRequest = {
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        roleId: values.roleId || values.role?.id || null,
        shouldInvite: values.sendInvite,
      };

      await userApi.createUser(createUserRequest);

      // Invalidate user grid cache so the new user appears when navigating back
      invalidateUserGrid();
      invalidateUserCount();

      if (createAnother) {
        // Reset form for "Create another" functionality, retaining role value
        formRef.current?.resetForm({ role: true });
        setCreateAnother(false);
        showSnackbar('success', 'User created successfully. You can create another user.');
      } else {
        // Show success dialog
        setDialogOpen(true);
      }
    } catch (error: any) {
      console.error('Failed to create user:', error);
      showSnackbar('error', error?.error?.errors[0]);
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
    router.push(paths.dashboard.users.index);
  };

  const handleCreateAnother = () => {
    handleDialogClose();
    // Route not implemented - redirecting to preferences
    router.push(paths.dashboard.preferences.index);
  };

  const handleYesOnCancel = () => {
    showSnackbar('error', 'User information has been discarded!');
    router.push(paths.dashboard.users.index);
  };

  // ── Header / Navigation Context ────────────────────────────────
  useEffect(() => {
    if (isMounted()) {
      // Injects page-level heading/breadcrumb metadata into the shared dashboard nav container.
      setComponent(
        <NavInfo
          title={
            <>
              <Stack direction='row' gap={1}>
                <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize='small' />}>
                  <Link color='text.primary' component={RouterLink} href={paths.dashboard.users.index} variant='h2'>
                    Users & Groups
                  </Link>
                  <Link
                    color='text.primary'
                    variant='h2'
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
          subTitle='Initiate the user creation process by providing the required details below'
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

    // Run once so button disabled-state is correct before the polling cycle starts.
    checkFormValidity();

    // The child form exposes validity through a ref, so polling keeps footer actions in sync.
    const interval = setInterval(checkFormValidity, 500);

    return () => clearInterval(interval);
  }, []);

  // ── Render ─────────────────────────────────────────────────────
  return (
    <AdminPermissionGuard>
      <Box
        sx={theme => ({
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          marginTop: '8px',
        })}
      ></Box>
      <Scrollbar
        sx={{
          // Offsets vary by breakpoint so the scroll area avoids overlapping fixed header/footer chrome.
          height: mobileSize ? 'calc(100dvh - 284px)' : tabletSize ? 'calc(100dvh - 240px)' : 'calc(100dvh - 164px)',
          overflowX: 'hidden',
        }}
        autoHide={true}
      >
        <UserCreateForm ref={formRef} onFormSubmit={handleCreateUser} isSubmitting={isSubmitting} />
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
          // Keeps action buttons legible against page content in both theme modes while pinned to viewport bottom.
          backgroundColor: theme => (theme.palette.mode === 'dark' ? '#0B0F19' : 'neutral.50'),
          zIndex: 1,
        }}
      >
        <Grid xl={11} lg={12} md={12} sm={12} xs={12} sx={{ margin: '0 auto' }}>
          <Stack direction='row' spacing={2} justifyContent='flex-end'>
            {loading ? (
              <Skeleton width={80} height={42} animation='wave' variant='rounded' />
            ) : (
              <Button
                variant='text'
                onClick={() => {
                  handleCancelDialogOpen();
                }}
                color='inherit'
              >
                Cancel
              </Button>
            )}
            {loading ? (
              <Skeleton width={80} height={42} animation='wave' variant='rounded' />
            ) : (
              <Button type='submit' variant='contained' onClick={handleSave} disabled={isSubmitting || !isFormValid}>
                {isSubmitting ? 'Saving...' : 'Save'}
              </Button>
            )}
            {loading ? (
              <Skeleton width={209} height={42} animation='wave' variant='rounded' />
            ) : (
              <Button
                type='submit'
                variant='contained'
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
        iconBackgroundColor='#16B364'
        title='Success'
        content='The new user account has been successfully created. You can now manage this account and assign relevant permission as needed.'
        button1Text='Assign Role & Permissions'
        button2Text='OK'
        Button1={handleCreateAnother}
        Button2={handleOnOK}
      />
      <CustomDialog
        isOpen={isCancelDialogOpen}
        onClose={handleDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor='#f79009'
        title='Discard'
        content='Are you sure you want to discard this user creation. All entered information will be lost.'
        button1Text='No'
        button2Text='Yes'
        Button1={handleDialogClose}
        Button2={handleYesOnCancel}
      />
    </AdminPermissionGuard>
  );
};

export default Page;
