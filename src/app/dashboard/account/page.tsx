'use client';

import Image from 'next/image';
import { useState, useEffect } from 'react';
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
import { useUserProfile, useUpdateUserProfile } from '@/lib/hooks/use-user-profile';
import { storageApi } from '@/app/api/storage';
import { useRouter } from 'next/navigation';
import { PROFILE_MESSAGES } from '@/lib/constants/profile-messages';

const Page = () => {
  const user = useAuthStore(state => state.user);
  const setUser = useAuthStore(state => state.setUser);
  const { showSnackbar } = useUI();
  const router = useRouter();

  // TanStack Query hooks for data fetching and mutations
  const { data: userProfile, isLoading: isLoadingUserDetails, error: profileError } = useUserProfile(user?.id);
  const updateProfileMutation = useUpdateUserProfile();

  // Form state - initialized empty, populated from query data
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phoneNo: '',
    team: '',
    jobTitle: '',
    profilePicture: '',
    isSystemAdmin: false,
  });

  // File upload state
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [uploadedFileObjectPath, setUploadedFileObjectPath] = useState<string>('');
  const [resetFileSelection, setResetFileSelection] = useState(false);
  // Store downloaded profile picture as base64 data URL
  const [profilePictureDataUrl, setProfilePictureDataUrl] = useState<string>('');

  usePageView();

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
            // Sync to auth store so AccountGeneralSettings component can use it
            if (user) {
              setUser({ ...user, profilePicture: dataUrl });
            }
          })
          .catch(() => {
            // Use auth store's profile picture as fallback (might have base64 from login)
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

  // Handle form field updates
  const handleFormChange = (field: string, value: string | boolean) => {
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
      showSnackbar('success', PROFILE_MESSAGES.UPLOAD_SUCCESS, '0');
    } catch {
      showSnackbar('error', PROFILE_MESSAGES.UPLOAD_ERROR, '0');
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
      profilePicture: uploadedFileObjectPath || formData.profilePicture,
    };

    updateProfileMutation.mutate(
      { userId: user.id, data: updateData },
      {
        onSuccess: response => {
          // Download profile picture if uploaded
          if (response.profilePicture && uploadedFileObjectPath) {
            storageApi.downloadFile(response.profilePicture).catch(() => {
              // Silently fail - object name is kept as fallback
            });
          }

          showSnackbar('success', PROFILE_MESSAGES.UPDATE_SUCCESS, '0');

          // Reset file selection flag
          setResetFileSelection(true);
          setTimeout(() => setResetFileSelection(false), 100);

          // Navigate to dashboard after successful update
          setTimeout(() => router.push(paths.dashboard.index), 1000);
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
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          py: 8,
        }}
      >
        <Container maxWidth='xl'>
          <Stack width={'170px'} sx={{ margin: '0 auto 40px' }}>
            <Image src='/assets/augment-logo/augment-logo.svg' alt='Logo' width={170} height={48} style={{ width: '100%', height: 'auto' }} />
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
              avatar={profilePictureDataUrl || user?.profilePicture || ''}
              email={user?.email || ''}
              name={user?.name || ''}
              firstName={formData.firstName}
              lastName={formData.lastName}
              phoneNo={formData.phoneNo}
              team={formData.team}
              jobTitle={formData.jobTitle}
              isSystemAdmin={formData.isSystemAdmin}
              onFormChange={handleFormChange}
              onFileUpload={handleFileUpload}
              isUploadingFile={isUploadingFile}
              resetFileSelection={resetFileSelection}
            />
          )}
          <Stack spacing={3} direction='column' justifyContent='center' alignItems='center' sx={{ my: 3 }} maxWidth={'400px'} width={'100%'} margin={'0 auto'}>
            <Button fullWidth variant='contained' color='primary' disabled={updateProfileMutation.isPending || isLoadingUserDetails || isUploadingFile} onClick={handleUpdateUser}>
              {updateProfileMutation.isPending ? 'Saving...' : isUploadingFile ? 'Uploading...' : 'Save & Continue'}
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
