'use client';

import type { ChangeEvent } from 'react';
import { useCallback, useState, useEffect, useMemo } from 'react';
import { subDays, subHours, subMinutes, subMonths } from 'date-fns';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';

import { Seo } from 'src/components/seo';
import { useMockedUser } from 'src/lib/hooks/use-mocked-user';
import { usePageView } from 'src/lib/hooks/use-page-view';
import { AccountBillingSettings } from 'src/sections/dashboard/account/account-billing-settings';
import { UserGeneralSettings } from 'src/sections/dashboard/account/user-general-settings';
import { AccountNotificationsSettings } from 'src/sections/dashboard/account/account-notifications-settings';
import { AccountTeamSettings } from 'src/sections/dashboard/account/account-team-settings';
import { AccountSecuritySettings } from 'src/sections/dashboard/account/account-security-settings';
import { useUI } from 'src/lib/hooks/use-ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useAuthStore } from '@/lib/stores/auth-store';
import { useUserProfile, useUpdateUserProfile } from '@/lib/hooks/use-user-profile';
import { storageApi } from '@/app/api/storage';
import { PROFILE_MESSAGES } from '@/lib/constants/profile-messages';

const now = new Date();

const tabs = [
  { label: 'General', value: 'general' },
  { label: 'Billing', value: 'billing' },
  { label: 'Team', value: 'team' },
  { label: 'Notifications', value: 'notifications' },
  { label: 'Security', value: 'security' },
];

const Page = () => {
  const mockedUser = useMockedUser();
  const [currentTab, setCurrentTab] = useState<string>('general');
  const isMounted = useMounted();
  const { showSnackbar, clearComponent } = useUI();

  // Auth store - reactive selectors
  const user = useAuthStore(state => state.user);
  const setUser = useAuthStore(state => state.setUser);

  // TanStack Query hooks for data fetching and mutations
  const { data: userProfile, isLoading: isLoadingUserDetails, error: profileError } = useUserProfile(user?.id);
  const updateProfileMutation = useUpdateUserProfile();

  // Form state - initialized empty, populated from query data
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    jobTitle: '',
    team: '',
    phoneNo: '',
    profilePicture: '',
    isSystemAdmin: false,
  });

  // File upload state
  const [isUploadingFile, setIsUploadingFile] = useState<boolean>(false);
  const [hasNewFileSelected, setHasNewFileSelected] = useState<boolean>(false);
  // Store downloaded profile picture as base64 data URL
  const [profilePictureDataUrl, setProfilePictureDataUrl] = useState<string>('');

  usePageView();

  // Clear the dashboard welcome component when this page loads
  useEffect(() => {
    if (isMounted()) {
      clearComponent();
    }
  }, [isMounted, clearComponent]);

  // Initialize form data when query data loads
  useEffect(() => {
    if (userProfile) {
      setFormData({
        firstName: userProfile.firstName || '',
        lastName: userProfile.lastName || '',
        phoneNo: userProfile.phoneNo || '',
        team: userProfile.team || '',
        jobTitle: userProfile.jobTitle || '',
        profilePicture: userProfile.profilePicture || '',
        isSystemAdmin: userProfile.isSystemAdmin || false,
      });

      // Download profile picture if available and not already downloaded
      if (userProfile.profilePicture && !profilePictureDataUrl) {
        storageApi
          .downloadFile(userProfile.profilePicture)
          .then(dataUrl => {
            setProfilePictureDataUrl(dataUrl);
            // Sync to auth store for navbar display
            if (user) {
              setUser({ ...user, profilePicture: dataUrl });
            }
          })
          .catch(() => {
            // Use auth store's profile picture as fallback
            if (user?.profilePicture) {
              setProfilePictureDataUrl(user.profilePicture);
            }
          });
      }
    }
  }, [userProfile, profilePictureDataUrl, user, setUser]);

  // Show error if profile fetch failed
  useEffect(() => {
    if (profileError) {
      showSnackbar('error', PROFILE_MESSAGES.LOAD_ERROR, '0');
    }
  }, [profileError, showSnackbar]);

  const handleTabsChange = useCallback((event: ChangeEvent<any>, value: string): void => {
    setCurrentTab(value);
  }, []);

  // Handle form field updates
  const handleFormChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  // Determine if there are unsaved changes compared to loaded userProfile
  const hasUnsavedChanges = useMemo(() => {
    if (!userProfile) {
      return false;
    }

    const base = {
      firstName: userProfile.firstName || '',
      lastName: userProfile.lastName || '',
      phoneNo: userProfile.phoneNo || '',
      team: userProfile.team || '',
      jobTitle: userProfile.jobTitle || '',
      isSystemAdmin: userProfile.isSystemAdmin || false,
    };

    return (
      formData.firstName !== base.firstName ||
      formData.lastName !== base.lastName ||
      (formData.phoneNo || '') !== base.phoneNo ||
      (formData.team || '') !== base.team ||
      (formData.jobTitle || '') !== base.jobTitle ||
      formData.isSystemAdmin !== base.isSystemAdmin ||
      hasNewFileSelected
    );
  }, [userProfile, formData, hasNewFileSelected]);

  // Cancel handler to reset formData back to loaded userProfile and clear file selection
  const handleCancelChanges = () => {
    if (!userProfile) {
      return;
    }

    setFormData({
      firstName: userProfile.firstName || '',
      lastName: userProfile.lastName || '',
      phoneNo: userProfile.phoneNo || '',
      team: userProfile.team || '',
      jobTitle: userProfile.jobTitle || '',
      profilePicture: userProfile.profilePicture || '',
      isSystemAdmin: userProfile.isSystemAdmin || false,
    });
    setHasNewFileSelected(false);
  };

  // Handle file upload
  const handleFileUpload = async (file: File) => {
    setIsUploadingFile(true);
    setHasNewFileSelected(true);
    try {
      const uploadResponse = await storageApi.uploadFile(file);
      showSnackbar('success', PROFILE_MESSAGES.UPLOAD_SUCCESS, '0');

      setFormData(prev => ({
        ...prev,
        profilePicture: uploadResponse.objectName,
      }));
    } catch {
      showSnackbar('error', PROFILE_MESSAGES.UPLOAD_ERROR, '0');
      setHasNewFileSelected(false);
    } finally {
      setIsUploadingFile(false);
    }
  };

  // Handle user update
  const handleUpdateUser = () => {
    if (!user?.id) {
      showSnackbar('error', PROFILE_MESSAGES.USER_ID_NOT_FOUND, '0');
      return;
    }

    const updateData = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      // Clean phone number by removing spaces and brackets
      phoneNo: formData.phoneNo ? formData.phoneNo.replace(/[\s\(\)\-]/g, '') : formData.phoneNo,
      team: formData.team,
      jobTitle: formData.jobTitle,
      profilePicture: formData.profilePicture,
    };

    updateProfileMutation.mutate(
      { userId: user.id, data: updateData },
      {
        onSuccess: response => {
          // Download profile picture if updated
          if (response.profilePicture && hasNewFileSelected) {
            storageApi
              .downloadFile(response.profilePicture)
              .then(dataUrl => {
                setProfilePictureDataUrl(dataUrl);
                if (user) {
                  setUser({ ...user, profilePicture: dataUrl });
                }
              })
              .catch(() => {
                // Silently fail - object name is kept as fallback
              });
          }

          showSnackbar('success', PROFILE_MESSAGES.UPDATE_SUCCESS, '0');
          setHasNewFileSelected(false);
        },
        onError: () => {
          showSnackbar('error', PROFILE_MESSAGES.UPDATE_ERROR, '0');
        },
      }
    );
  };

  return (
    <>
      <Seo title='Dashboard: Account' />
      <Box
        component='main'
        sx={{
          flexGrow: 1,
        }}
      >
        <Container maxWidth='xl'>
          <Stack spacing={3} sx={{ mb: 3 }}>
            <Typography variant='h4'>Profile Settings</Typography>
            <div>
              <Tabs indicatorColor='primary' onChange={handleTabsChange} scrollButtons='auto' textColor='primary' value={currentTab} variant='scrollable'>
                {tabs.map(tab => (
                  <Tab key={tab.value} label={tab.label} value={tab.value} />
                ))}
              </Tabs>
              <Divider />
            </div>
          </Stack>
          {currentTab === 'general' && (
            <Stack>
              <UserGeneralSettings
                avatar={profilePictureDataUrl || user?.profilePicture || mockedUser.avatar || ''}
                email={userProfile?.email || user?.email || mockedUser.email || ''}
                name={userProfile?.fullName || user?.name || mockedUser.name || ''}
                firstName={formData.firstName}
                lastName={formData.lastName}
                jobTitle={formData.jobTitle}
                team={formData.team}
                phoneNo={formData.phoneNo}
                isSystemAdmin={formData.isSystemAdmin}
                onFormChange={handleFormChange}
                onFileUpload={handleFileUpload}
                isUploadingFile={isUploadingFile}
                resetFileSelection={!hasNewFileSelected}
                onUpdate={handleUpdateUser}
                onCancel={handleCancelChanges}
                isUpdateDisabled={
                  updateProfileMutation.isPending ||
                  isLoadingUserDetails ||
                  isUploadingFile ||
                  !hasUnsavedChanges
                }
                isUpdating={updateProfileMutation.isPending}
              />
            </Stack>
          )}
          {currentTab === 'billing' && (
            <AccountBillingSettings
              plan='standard'
              invoices={[
                {
                  id: '5547409069c59755261f5546',
                  amount: 4.99,
                  createdAt: subMonths(now, 1).getTime(),
                },
                {
                  id: 'a3e17f4b551ff8766903f31f',
                  amount: 4.99,
                  createdAt: subMonths(now, 2).getTime(),
                },
                {
                  id: '28ca7c66fc360d8203644256',
                  amount: 4.99,
                  createdAt: subMonths(now, 3).getTime(),
                },
              ]}
            />
          )}
          {currentTab === 'team' && (
            <AccountTeamSettings
              members={[
                {
                  avatar: '/assets/avatars/avatar-cao-yu.png',
                  email: 'cao.yu@devias.io',
                  name: 'Cao Yu',
                  role: 'Owner',
                },
                {
                  avatar: '/assets/avatars/avatar-siegbert-gottfried.png',
                  email: 'siegbert.gottfried@devias.io',
                  name: 'Siegbert Gottfried',
                  role: 'Standard',
                },
              ]}
            />
          )}
          {currentTab === 'notifications' && <AccountNotificationsSettings />}
          {currentTab === 'security' && (
            <AccountSecuritySettings
              loginEvents={[
                {
                  id: '1bd6d44321cb78fd915462fa',
                  createdAt: subDays(subHours(subMinutes(now, 5), 7), 1).getTime(),
                  ip: '95.130.17.84',
                  type: 'Credential login',
                  userAgent: 'Chrome, Mac OS 10.15.7',
                },
                {
                  id: 'bde169c2fe9adea5d4598ea9',
                  createdAt: subDays(subHours(subMinutes(now, 25), 9), 1).getTime(),
                  ip: '95.130.17.84',
                  type: 'Credential login',
                  userAgent: 'Chrome, Mac OS 10.15.7',
                },
              ]}
            />
          )}
        </Container>
      </Box>
    </>
  );
};

export default Page;
