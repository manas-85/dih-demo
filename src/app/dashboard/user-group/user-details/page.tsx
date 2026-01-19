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
import { useUserDetails, useResetPassword } from '@/lib/hooks/use-user-details';
import { useWorkspaces } from '@/lib/hooks/use-workspaces';
import { UpdateUserRequest } from '@/types/user';
import { useAuthStore } from '@/lib/stores/auth-store';

const tabs = [
  { label: 'General', value: 'general' },
  { label: 'Security', value: 'security' },
];

const Page = () => {
  const searchParams = useSearchParams();
  const userId = searchParams.get('userId');
  const tabParam = searchParams.get('tab');
  const [currentTab, setCurrentTab] = useState<string>(tabParam || 'general');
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

  // TanStack Query hooks
  const { data: user, isLoading: loading } = useUserDetails(userId);
  const { data: workspaces = [] } = useWorkspaces();
  const resetPasswordMutation = useResetPassword();

  // Get current user from auth store
  const currentUser = useAuthStore(state => state.user);
  const currentUserId = currentUser?.id;

  // Check if current user is viewing their own profile
  const isViewingOwnProfile = currentUserId && userId && currentUserId === userId;

  usePageView();

  const handleTabsChange = useCallback((event: ChangeEvent<any>, value: string): void => {
    setCurrentTab(value);
  }, []);

  // Reset password handler for security tab
  const handleResetPassword = async (email: string, tenantId: string) => {
    await resetPasswordMutation.mutateAsync({ email, tenantId });
  };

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
            user={user ?? null}
            workspaces={workspaces}
            loading={loading}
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
        {currentTab === 'security' && (
          <UserSecuritySettings
            user={user ?? null}
            loading={loading}
            onResetPassword={handleResetPassword}
            highlightPassword={searchParams.get('highlight') === 'password'}
          />
        )}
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
