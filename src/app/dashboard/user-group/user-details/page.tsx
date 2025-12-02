'use client';

import React, { useCallback, useEffect, useState } from 'react';
import NavInfo from 'src/sections/dashboard/users/create-user/nav-info';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { Box, Stack, Tab, Tabs, Breadcrumbs, Link } from '@mui/material';
import { UserGeneralSettings } from 'src/sections/dashboard/users/user-details/user-general-settings';
import { UserSecuritySettings } from 'src/sections/dashboard/users/user-details/user-security-settings';
import { usePageView } from 'src/lib/hooks/use-page-view';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { RouterLink } from 'src/components/router-link';
import { paths } from 'src/paths';
import type { ChangeEvent } from 'react';
import { AdminPermissionGuard } from 'src/components/guards/admin-permission-guard';
import { useSearchParams } from 'next/navigation';
import { userApi } from '@/app/api/Users';
import { authApi } from '@/app/api/auth';
import { WorkspacesApiInstance } from '@/app/api/workspaces';
import { GetUserDetailsResponse, Workspace, UpdateUserRequest } from '@/types/user';
import { useAuthStore } from '@/lib/stores/auth-store';

const tabs = [
  { label: 'General', value: 'general' },
  // { label: 'License', value: 'license' },
  { label: 'Security', value: 'security' },
  // { label: 'Activity log', value: 'activity' },
];

const Page = () => {
  const searchParams = useSearchParams();
  const userId = searchParams.get('userId');
  const tabParam = searchParams.get('tab');
  const [user, setUser] = useState<GetUserDetailsResponse | null>(null);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [currentTab, setCurrentTab] = useState<string>(tabParam || 'general');
  const [loading, setLoading] = useState<boolean>(true);
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [hasNewFileSelected, setHasNewFileSelected] = useState<boolean>(false);
  const [formData, setFormData] = useState<UpdateUserRequest>({
    firstName: '',
    lastName: '',
    jobTitle: '',
    team: '',
    phoneNo: '',
    profilePicture: '',
    workspaces: [],
    isSystemAdmin: false,
  });

  // Refs to track if data has been fetched
  const hasFetchedData = React.useRef(false);

  // Get current user from auth store
  const currentUser = useAuthStore(state => state.user);
  const currentUserId = currentUser?.id;

  // Check if current user is viewing their own profile
  const isViewingOwnProfile = currentUserId && userId && currentUserId === userId;

  usePageView();

  const handleTabsChange = useCallback((event: ChangeEvent<any>, value: string): void => {
    setCurrentTab(value);
  }, []);

  // API functions
  const getUserDetails = async (userId: string) => {
    try {
      const response = await userApi.getUserDetails(userId);
      setUser(response);
      return response;
    } catch (error) {
      console.error('Error fetching user details:', error);
      throw error;
    }
  };

  const getWorkspaces = async () => {
    try {
      const workspacesResponse = await WorkspacesApiInstance.getWorkspaces();
      setWorkspaces(workspacesResponse.workspaces);
    } catch (error) {
      console.error('Error fetching workspaces:', error);
      // Don't throw error for workspaces, just log it
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      await userApi.DeleteUserIndividual(userId);
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  };

  const resetPassword = async (email: string, tenantId: string) => {
    try {
      await authApi.forgetPassword(email, tenantId);
    } catch (error) {
      console.error('Error resetting password:', error);
      throw error;
    }
  };

  // Fetch user details and workspaces on component mount
  useEffect(() => {
    const fetchData = async () => {
      if (!userId || hasFetchedData.current) {
        if (!userId) setLoading(false);
        return;
      }

      hasFetchedData.current = true;

      try {
        // Fetch both user details and workspaces in parallel
        await Promise.all([getUserDetails(userId), getWorkspaces()]);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // Initialize form data when user changes
  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        jobTitle: user.jobTitle || '',
        team: user.team || '',
        phoneNo: user.phoneNo || '',
        profilePicture: user.profilePicture || '',
        workspaces: user.workspaces || [],
        isSystemAdmin: user.isSystemAdmin || false,
      });
    }
  }, [user]);

  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  useEffect(() => {
    if (isMounted()) {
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
                    User Details
                  </Link>
                </Breadcrumbs>
              </Stack>
            </>
          }
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent]);

  // Content JSX - not a component to avoid remounting on state changes
  const pageContent = (
    <Stack spacing={3} mx={-3}>
      <Box
        sx={theme => ({
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          mx: 3,
        })}
      >
        <Tabs
          indicatorColor='primary'
          onChange={handleTabsChange}
          scrollButtons='auto'
          textColor='primary'
          value={currentTab}
          variant='scrollable'
          sx={{
            minHeight: '36px',
            marginLeft: 2,
          }}
        >
          {tabs.map(tab => (
            <Tab
              key={tab.value}
              label={tab.label}
              value={tab.value}
              sx={{
                minHeight: '36px',
                paddingTop: 0,
                paddingBottom: 1,
              }}
            />
          ))}
        </Tabs>
      </Box>
      <Stack px={3} pt={2} sx={{ marginTop: '0 !important' }}>
        {currentTab === 'general' && (
          <UserGeneralSettings
            user={user}
            workspaces={workspaces}
            loading={loading}
            onUserUpdate={getUserDetails}
            isEdit={isEdit}
            onEditChange={setIsEdit}
            profilePicture={profilePicture}
            onProfilePictureChange={setProfilePicture}
            hasNewFileSelected={hasNewFileSelected}
            onHasNewFileSelectedChange={setHasNewFileSelected}
            formData={formData}
            onFormDataChange={setFormData}
          />
        )}
        {/* {currentTab === 'license' && <UserLicenseSettings user={user} loading={loading} />} */}
        {currentTab === 'security' && (
          <UserSecuritySettings
            user={user}
            loading={loading}
            onResetPassword={resetPassword}
            highlightPassword={searchParams.get('highlight') === 'password'}
          />
        )}
        {/* {currentTab === 'activity' && <UserActivitySettings user={user} loading={loading} />} */}
      </Stack>
    </Stack>
  );

  return (
    <>
      {isViewingOwnProfile ? (
        pageContent
      ) : (
        <AdminPermissionGuard>
          {pageContent}
        </AdminPermissionGuard>
      )}
    </>
  );
};

export default Page;
