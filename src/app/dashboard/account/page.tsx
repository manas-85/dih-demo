'use client';

import type { ChangeEvent } from 'react';
import { useCallback, useState, useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';

import { Seo } from 'src/components/seo';
import { usePageView } from 'src/lib/hooks/use-page-view';
import { AccountGeneralSettings } from 'src/sections/dashboard/account/account-general-settings';
import { Button } from '@mui/material';
import { paths } from 'src/paths';
import { useUI } from 'src/lib/hooks/use-ui';
import { RouterLink } from 'src/components/router-link';
import { useAuthStore } from '@/lib/stores/auth-store';
import { userApi } from '@/app/api/Users';
import { storageApi } from '@/app/api/storage';
import { useRouter } from 'next/navigation';

const Page = () => {
  const authStore = useAuthStore.getState();
  const { user } = authStore;
  const { showSnackbar } = useUI();
  const router = useRouter();

  // Form state management
  const [formData, setFormData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phoneNo: (user as any)?.phoneNo || '',
    team: (user as any)?.team || '',
    jobTitle: (user as any)?.jobTitle || '',
    profilePicture: user?.profilePicture || '',
  });

  // Separate state for display-only admin status
  const [isSystemAdmin, setIsSystemAdmin] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingUserDetails, setIsLoadingUserDetails] = useState(true);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [uploadedFileObjectPath, setUploadedFileObjectPath] = useState<string>('');
  const [resetFileSelection, setResetFileSelection] = useState(false);
  const isFetchingRef = useRef(false);

  usePageView();

  // Handle case when user is not available
  useEffect(() => {
    if (!user) {
      setIsLoadingUserDetails(false);
    }
  }, [user]);

  // Listen for profile picture updates from auth store
  useEffect(() => {
    if (user?.profilePicture) {
      setFormData(prev => ({
        ...prev,
        profilePicture: user.profilePicture,
      }));
    }
  }, [user?.profilePicture]);

  // Fetch user details when user ID becomes available
  useEffect(() => {
    const fetchUserDetails = async () => {
      if (!user?.id) {
        return;
      }

      if (isFetchingRef.current) {
        return;
      }

      isFetchingRef.current = true;
      try {
        const userDetails = await userApi.getUserDetails(user.id);

        // Set form data from API response
        setFormData({
          firstName: userDetails.firstName || '',
          lastName: userDetails.lastName || '',
          phoneNo: userDetails.phoneNo || '',
          team: userDetails.team || '',
          jobTitle: userDetails.jobTitle || '',
          profilePicture: userDetails.profilePicture || '',
        });

        // Set admin status separately for display
        setIsSystemAdmin(userDetails.isSystemAdmin || false);
      } catch (error) {
        console.error('Error fetching user details:', error);
        showSnackbar('error', 'Failed to load user details', '0');
      } finally {
        setIsLoadingUserDetails(false);
        isFetchingRef.current = false;
      }
    };

    fetchUserDetails();
  }, [user?.id]); // Only depend on user?.id

  // Handle form field updates
  const handleFormChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  // Handle file upload
  const handleFileUpload = async (file: File) => {
    setIsUploadingFile(true);
    try {
      const uploadResponse = await storageApi.uploadFile(file);
      setUploadedFileObjectPath(uploadResponse.objectName);
      setFormData(prev => ({
        ...prev,
        profilePicture: uploadResponse.objectName,
      }));
      showSnackbar('success', 'Profile picture uploaded successfully', '0');
    } catch (error) {
      console.error('Error uploading file:', error);
      showSnackbar('error', 'Failed to upload profile picture. Please try again.', '0');
    } finally {
      setIsUploadingFile(false);
    }
  };

  // Handle user update
  const handleUpdateUser = async () => {
    if (!user?.id) {
      showSnackbar('error', 'User ID not found', '0');
      return;
    }

    setIsLoading(true);
    try {
      const updateData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        phoneNo: formData.phoneNo,
        team: formData.team,
        jobTitle: formData.jobTitle,
        profilePicture: uploadedFileObjectPath || formData.profilePicture,
      };

      const response = await userApi.updateUser(user.id, updateData);

      // Update the auth store with the new user data
      const updatedUser = {
        ...user,
        firstName: response.firstName,
        lastName: response.lastName,
        profilePicture: response.profilePicture,
        updatedAt: new Date(response.updatedAt),
      };

      // Add additional fields that might not be in the User type
      (updatedUser as any).phoneNo = response.phoneNo;
      (updatedUser as any).team = response.team;
      (updatedUser as any).jobTitle = response.jobTitle;
      (updatedUser as any).isSystemAdmin = response.isSystemAdmin;

      authStore.setUser(updatedUser);

      // Download the newly uploaded profile picture and update auth store
      if (response.profilePicture) {
        storageApi
          .downloadFile(response.profilePicture)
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
            // Keep the object name as fallback
          });
      }

      showSnackbar('success', 'Profile updated successfully', '0');

      // Reset file selection flag to allow auth store updates
      setResetFileSelection(true);
      setTimeout(() => {
        setResetFileSelection(false);
      }, 100);

      // Navigate to dashboard after successful update
      setTimeout(() => {
        router.push(paths.dashboard.index);
      }, 1000);
    } catch (error) {
      console.error('Error updating user:', error);
      showSnackbar('error', 'Failed to update profile. Please try again.', '0');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Seo title='Dashboard: Account' />
      <Box
        component='main'
        sx={{
          flexGrow: 1,
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          py: 8,
        }}
      >
        <Container maxWidth='xl'>
          <Stack width={'170px'} sx={{ margin: '0 auto 40px' }}>
            <img src='/assets/augment-logo/augment-logo.svg' alt='Logo' />
          </Stack>
          {/* <Stack
            spacing={3}
            sx={{ mb: 3 }}
          >
            <Typography variant="h4">Complete Your Profile</Typography>
            <Typography
              variant="subtitle1"
              sx={{ marginTop: '8px !important' }}
              color="text.secondary"
            >
              Provide your details to personalize your account
            </Typography>
          </Stack> */}
          {isLoadingUserDetails ? (
            <Card>
              <CardContent>
                <Stack spacing={3} alignItems='center' justifyContent='center' sx={{ py: 8, minHeight: 400 }}>
                  <CircularProgress
                    size={48}
                    thickness={4}
                    sx={{
                      color: 'primary.main',
                      '& .MuiCircularProgress-circle': {
                        strokeLinecap: 'round',
                      },
                    }}
                  />
                  <Stack spacing={1} alignItems='center'>
                    <Typography variant='h6' color='text.primary'>
                      Loading your profile
                    </Typography>
                    <Typography variant='body2' color='text.secondary' textAlign='center'>
                      Please wait while we fetch your account details...
                    </Typography>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>
          ) : (
            <AccountGeneralSettings
              isInitialProfile={true}
              avatar={formData.profilePicture}
              email={user.email || ''}
              name={user.name || ''}
              firstName={formData.firstName}
              lastName={formData.lastName}
              phoneNo={formData.phoneNo}
              team={formData.team}
              jobTitle={formData.jobTitle}
              isSystemAdmin={isSystemAdmin}
              onFormChange={handleFormChange}
              onFileUpload={handleFileUpload}
              isUploadingFile={isUploadingFile}
              resetFileSelection={resetFileSelection}
            />
          )}
          <Stack
            spacing={3}
            direction='column'
            justifyContent='center'
            alignItems='center'
            sx={{ my: 3 }}
            maxWidth={'400px'}
            width={'100%'}
            margin={'0 auto'}
          >
            <Button
              fullWidth
              variant='contained'
              color='primary'
              disabled={isLoading || isLoadingUserDetails || isUploadingFile}
              onClick={handleUpdateUser}
            >
              {isLoading ? 'Saving...' : isUploadingFile ? 'Uploading...' : 'Save & Continue'}
            </Button>
            <Button fullWidth variant='text' color='primary' component={RouterLink} href={paths.dashboard.index}>
              Skip for Now
            </Button>
          </Stack>
        </Container>
      </Box>
    </>
  );
};

export default Page;
