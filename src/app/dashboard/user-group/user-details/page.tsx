'use client';

import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { Box, Breadcrumbs, Link, Stack, Tab, Tabs } from '@mui/material';
import { useSearchParams } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { SyntheticEvent } from 'react';
import { RouterLink } from 'src/components/router-link';
import { AdminPermissionGuard } from 'src/components/guards/admin-permission-guard';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { usePageView } from 'src/lib/hooks/use-page-view';
import { useUI } from 'src/lib/hooks/use-ui';
import { paths } from 'src/paths';
import type { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/users/create-user/nav-info';
import { UserGeneralSettings } from 'src/sections/dashboard/users/user-details/user-general-settings';
import { UserSecuritySettings } from 'src/sections/dashboard/users/user-details/user-security-settings';
import { useUserDetails, useResetPassword } from '@/lib/hooks/use-user-details';
import { useWorkspaces } from '@/lib/hooks/use-workspaces';
import { useAuthStore } from '@/lib/stores/auth-store';
import type { UpdateUserRequest } from '@/types/user';

const tabs = [
  { label: 'General', value: 'general' },
  { label: 'Security', value: 'security' },
] as const;

const DEFAULT_TAB = 'general';
const TAB_VALUES = new Set(tabs.map(tab => tab.value));

const resolveInitialTab = (tabParam: string | null): string =>
  tabParam && TAB_VALUES.has(tabParam as (typeof tabs)[number]['value']) ? tabParam : DEFAULT_TAB;

const Page = () => {
  const searchParams = useSearchParams();
  const userId = searchParams.get('userId');
  const tabParam = searchParams.get('tab');
  const [currentTab, setCurrentTab] = useState<string>(resolveInitialTab(tabParam));
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [hasNewFileSelected, setHasNewFileSelected] = useState<boolean>(false);
  const [formData, setFormData] = useState<UpdateUserRequest>({
    firstName: '',
    lastName: '',
    jobTitle: '',
    team: '',
    phoneNo: '',
    roleId: null,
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
  const highlightPassword = useMemo(() => searchParams.get('highlight') === 'password', [searchParams]);

  usePageView();

  const handleTabsChange = useCallback((event: SyntheticEvent, value: string): void => {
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
        roleId: user.roleId || null,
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
            highlightPassword={highlightPassword}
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
