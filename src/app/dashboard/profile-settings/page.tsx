'use client';

import type { ChangeEvent } from 'react';
import { useCallback, useState, useEffect, useRef, useMemo } from 'react';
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
import { Button } from '@mui/material';
import { useUI } from 'src/lib/hooks/use-ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { userApi } from '@/app/api/Users';
import { useAuthStore } from 'src/lib/stores/auth-store';
import type { GetUserDetailsResponse, UpdateUserRequest, User } from '@/types/user';
import { storageApi } from '@/app/api/storage';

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

  // API-related state
  const [userDetails, setUserDetails] = useState<GetUserDetailsResponse | null>(null);
  const [isLoadingUserDetails, setIsLoadingUserDetails] = useState<boolean>(false);
  const [isUpdatingUser, setIsUpdatingUser] = useState<boolean>(false);
  const [isUploadingFile, setIsUploadingFile] = useState<boolean>(false);
  const [hasNewFileSelected, setHasNewFileSelected] = useState<boolean>(false);
  const [formData, setFormData] = useState<UpdateUserRequest>({
    firstName: '',
    lastName: '',
    jobTitle: '',
    team: '',
    phoneNo: '',
    profilePicture: '',
    isSystemAdmin: false,
  });

  // Get current user from auth store
  const currentUser = useAuthStore(state => state.user);
  const authStore = useAuthStore();
  const isFetchingRef = useRef(false);

  usePageView();

  // Clear the dashboard welcome component when this page loads
  useEffect(() => {
    if (isMounted()) {
      clearComponent();
    }
  }, [isMounted, clearComponent]);

  // Fetch user details when general tab is active and user ID is available
  useEffect(() => {
    const fetchUserDetails = async () => {
      if (currentTab !== 'general' || !currentUser?.id) {
        return;
      }

      if (isFetchingRef.current) {
        return;
      }

      isFetchingRef.current = true;
      setIsLoadingUserDetails(true);

      try {
        const userDetailsResponse = await userApi.getUserDetails(currentUser.id);
        setUserDetails(userDetailsResponse);

        // Update the auth store with the new user data, preserving existing user properties
        const updatedUser = {
          ...currentUser, // Preserve existing user properties
          ...userDetailsResponse,
          firstName: userDetailsResponse.firstName,
          lastName: userDetailsResponse.lastName,
          profilePicture: userDetailsResponse.profilePicture,
          updatedAt: new Date(userDetailsResponse.updatedAt),
          createdAt: new Date(userDetailsResponse.createdAt),
        };

        // Add additional fields that might not be in the User type
        (updatedUser as any).phoneNo = userDetailsResponse.phoneNo;
        (updatedUser as any).team = userDetailsResponse.team;
        (updatedUser as any).jobTitle = userDetailsResponse.jobTitle;
        (updatedUser as any).isSystemAdmin = userDetailsResponse.isSystemAdmin;

        // Download the profile picture and update auth store
        if (userDetailsResponse.profilePicture) {
          storageApi
            .downloadFile(userDetailsResponse.profilePicture)
            .then(profilePictureDataUrl => {
              // Update the user with the downloaded profile picture data URL
              const userWithProfilePicture = {
                ...updatedUser,
                profilePicture: profilePictureDataUrl,
              };
              authStore.setUser(userWithProfilePicture);
              console.log('Profile picture downloaded and updated in auth store');
            })
            .catch(error => {
              console.warn('Failed to download updated profile picture:', error);
              // Set user without profile picture data URL, keeping the object name as fallback
              authStore.setUser(updatedUser);
            });
        } else {
          // No profile picture, just set the user
          authStore.setUser(updatedUser);
        }

        // Set form data from API response
        setFormData({
          firstName: userDetailsResponse.firstName || '',
          lastName: userDetailsResponse.lastName || '',
          phoneNo: userDetailsResponse.phoneNo || '',
          team: userDetailsResponse.team || '',
          jobTitle: userDetailsResponse.jobTitle || '',
          profilePicture: userDetailsResponse.profilePicture || '',
          isSystemAdmin: userDetailsResponse.isSystemAdmin || false,
        });
      } catch (error) {
        console.error('Error fetching user details:', error);
        showSnackbar('error', 'Failed to load user details', '0');
      } finally {
        setIsLoadingUserDetails(false);
        isFetchingRef.current = false;
      }
    };

    fetchUserDetails();
  }, [currentTab, currentUser?.id, showSnackbar]);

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

  // Determine if there are unsaved changes compared to loaded userDetails
  const hasUnsavedChanges = useMemo(() => {
    if (!userDetails) {
      return false;
    }

    const base = {
      firstName: userDetails.firstName || '',
      lastName: userDetails.lastName || '',
      phoneNo: userDetails.phoneNo || '',
      team: userDetails.team || '',
      jobTitle: userDetails.jobTitle || '',
      isSystemAdmin: userDetails.isSystemAdmin || false,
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
  }, [userDetails, formData, hasNewFileSelected]);

  // Cancel handler to reset formData back to loaded userDetails and clear file selection
  const handleCancelChanges = () => {
    if (!userDetails) {
      return;
    }

    setFormData({
      firstName: userDetails.firstName || '',
      lastName: userDetails.lastName || '',
      phoneNo: userDetails.phoneNo || '',
      team: userDetails.team || '',
      jobTitle: userDetails.jobTitle || '',
      profilePicture: userDetails.profilePicture || '',
      isSystemAdmin: userDetails.isSystemAdmin || false,
    });
    setHasNewFileSelected(false);
  };

  // Handle file upload
  const handleFileUpload = async (file: File) => {
    try {
      setIsUploadingFile(true);
      setHasNewFileSelected(true);

      // Upload file to storage
      const uploadResponse = await storageApi.uploadFile(file);
      showSnackbar('success', 'Profile picture uploaded successfully', '0');

      // Update form data with the new profile picture path (object name)
      setFormData(prev => ({
        ...prev,
        profilePicture: uploadResponse.objectName,
      }));

      console.log('Profile picture uploaded successfully:', uploadResponse.objectName);
      
    } catch (error) {
      console.error('Error uploading profile picture:', error);
      showSnackbar('error', 'Failed to upload profile picture', '0');
      setHasNewFileSelected(false);
    } finally {
      setIsUploadingFile(false);
    }
  };

  const { user } = authStore;

  // Update user function
  const updateUser = async () => {
    if (!currentUser?.id) {
      showSnackbar('error', 'User ID not found', '0');
      return;
    }

    try {
      setIsUpdatingUser(true);

      // Clean phone number by removing spaces and brackets
      const cleanedFormData = {
        ...formData,
        phoneNo: formData.phoneNo ? formData.phoneNo.replace(/[\s\(\)\-]/g, '') : formData.phoneNo,
      };

      await userApi.updateUser(currentUser.id, cleanedFormData);
      showSnackbar('success', 'Profile updated successfully', '0');

      // Refetch user details to get updated data
      const updatedUserDetails = await userApi.getUserDetails(currentUser.id);
      setUserDetails(updatedUserDetails);

      // Update auth store with the new user data, preserving existing user properties
      const updatedUser = {
        ...user, // Preserve existing user properties
        firstName: updatedUserDetails.firstName,
        lastName: updatedUserDetails.lastName,
        profilePicture: updatedUserDetails.profilePicture,
        updatedAt: new Date(updatedUserDetails.updatedAt),
        createdAt: new Date(updatedUserDetails.createdAt),
        phoneNo: updatedUserDetails.phoneNo,
        team: updatedUserDetails.team,
        jobTitle: updatedUserDetails.jobTitle,
        isSystemAdmin: updatedUserDetails.isSystemAdmin,
      };

      // Download the profile picture and update auth store
      if (updatedUserDetails.profilePicture) {
        storageApi
          .downloadFile(updatedUserDetails.profilePicture)
          .then(profilePictureDataUrl => {
            // Update the user with the downloaded profile picture data URL
            const userWithProfilePicture = {
              ...updatedUser,
              profilePicture: profilePictureDataUrl,
            };
            authStore.setUser(userWithProfilePicture);
            console.log('Profile picture downloaded and updated in auth store after update');
          })
          .catch(error => {
            console.warn('Failed to download updated profile picture after update:', error);
            // Set user without profile picture data URL, keeping the object name as fallback
            authStore.setUser(updatedUser);
          });
      } else {
        // No profile picture, just set the user
        authStore.setUser(updatedUser);
      }

      // Reset file selection state after successful update
      setHasNewFileSelected(false);
    } catch (error) {
      console.error('Error updating user:', error);
      showSnackbar('error', 'Failed to update profile', '0');
    } finally {
      setIsUpdatingUser(false);
    }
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
                avatar={userDetails?.profilePicture || mockedUser.avatar || ''}
                email={userDetails?.email || currentUser?.email || mockedUser.email || ''}
                name={userDetails?.fullName || currentUser?.name || mockedUser.name || ''}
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
                onUpdate={updateUser}
                onCancel={handleCancelChanges}
                isUpdateDisabled={
                  isUpdatingUser ||
                  isLoadingUserDetails ||
                  isUploadingFile ||
                  !hasUnsavedChanges
                }
                isUpdating={isUpdatingUser}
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
