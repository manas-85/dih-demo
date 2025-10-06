import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { alpha } from '@mui/system/colorManipulator';
import Camera01Icon from '@untitled-ui/icons-react/build/esm/Camera01';
import { RouterLink } from 'src/components/router-link';
import ChevronDownIcon from '@untitled-ui/icons-react/build/esm/ChevronDown';
import { Chip, Menu, MenuItem, Skeleton, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { paths } from 'src/paths';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenToSquare } from '@fortawesome/pro-regular-svg-icons';
import { useEffect, useState, useRef } from 'react';
import { Scrollbar } from 'src/components/scrollbar';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { GetUserDetailsResponse, UpdateUserRequest, Workspace, WorkspaceChange } from '@/types/user';
import { userApi } from '@/app/api/Users';
import { useUI } from '@/lib/hooks/use-ui';
import { storageApi } from '@/app/api/storage';
import { useRouter } from 'next/navigation';
import Autocomplete from '@mui/material/Autocomplete';
import { useAuthStore } from '@/lib/stores/auth-store';

// Module-level cache to persist across component remounts
const downloadedProfilePictures = new Map<string, string>();
// Track ongoing downloads to prevent duplicate requests
const ongoingDownloads = new Map<string, Promise<string>>();

interface UserGeneralSettingsProps {
  user?: GetUserDetailsResponse | null;
  workspaces?: Workspace[];
  loading?: boolean;
  onUserUpdate?: (userId: string) => Promise<GetUserDetailsResponse>;
  isEdit?: boolean;
  onEditChange?: (isEdit: boolean) => void;
  profilePicture?: string | null;
  onProfilePictureChange?: (profilePicture: string | null) => void;
  hasNewFileSelected?: boolean;
  onHasNewFileSelectedChange?: (hasNewFileSelected: boolean) => void;
  formData?: UpdateUserRequest;
  onFormDataChange?: (formData: UpdateUserRequest) => void;
}

export const UserGeneralSettings = ({
  user,
  workspaces = [],
  loading = false,
  onUserUpdate,
  isEdit = false,
  onEditChange,
  profilePicture: propProfilePicture = null,
  onProfilePictureChange,
  hasNewFileSelected: propHasNewFileSelected = false,
  onHasNewFileSelectedChange,
  formData: propFormData,
  onFormDataChange,
}: UserGeneralSettingsProps) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isUploadingFile, setIsUploadingFile] = useState<boolean>(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { showSnackbar } = useUI();

  // Get current user's system admin status
  const currentUser = useAuthStore(state => state.user);
  const isCurrentUserSystemAdmin = currentUser?.isSystemAdmin || false;

  // Use form data from props or create default
  const formData = propFormData || {
    firstName: '',
    lastName: '',
    jobTitle: '',
    team: '',
    phoneNo: '',
    profilePicture: '',
    workspaces: [],
    isSystemAdmin: false,
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleEdit = () => {
    onEditChange?.(true);
    handleClose();
  };

  const downloadProfilePicture = async (profilePath: string) => {
    // Check module-level cache to prevent duplicate downloads across remounts
    if (downloadedProfilePictures.has(profilePath)) {
      console.log('Using cached profile picture for:', profilePath);
      const cachedUrl = downloadedProfilePictures.get(profilePath)!;
      onProfilePictureChange?.(cachedUrl);
      return;
    }

    // Check if download is already in progress
    if (ongoingDownloads.has(profilePath)) {
      console.log('Waiting for ongoing download:', profilePath);
      const profilePictureDataUrl = await ongoingDownloads.get(profilePath)!;
      onProfilePictureChange?.(profilePictureDataUrl);
      return;
    }

    // Start new download
    console.log('Downloading profile picture:', profilePath);
    const downloadPromise = storageApi.downloadFile(profilePath);
    ongoingDownloads.set(profilePath, downloadPromise);

    try {
      const profilePictureDataUrl = await downloadPromise;

      // Cache the downloaded URL
      downloadedProfilePictures.set(profilePath, profilePictureDataUrl);
      ongoingDownloads.delete(profilePath);

      onProfilePictureChange?.(profilePictureDataUrl);
    } catch (error) {
      console.error('Error downloading profile picture:', error);
      ongoingDownloads.delete(profilePath);
      throw error;
    }
  };

  useEffect(() => {
    // Only download if user has a profile picture and no new file has been selected
    if (user?.profilePicture && !propHasNewFileSelected) {
      downloadProfilePicture(user.profilePicture);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.profilePicture, propHasNewFileSelected]);

  const handleSave = async () => {
    if (!user?.id) {
      showSnackbar('error', 'User ID not found');
      return;
    }

    try {
      setIsSaving(true);

      // Calculate workspace changes (only if current user is system admin)
      const workspaceChanges = isCurrentUserSystemAdmin ? getWorkspaceChanges() : [];
      console.log('Workspace changes:', workspaceChanges);

      // Prepare update data - exclude workspaces and isSystemAdmin from formData if not system admin
      const { workspaces, isSystemAdmin, ...otherFormData } = formData;
      const updateData = {
        ...otherFormData,
        // Clean phone number by removing spaces and brackets
        phoneNo: otherFormData.phoneNo ? otherFormData.phoneNo.replace(/[\s\(\)\-]/g, '') : otherFormData.phoneNo,
        // Only include workspace changes if current user is system admin
        ...(isCurrentUserSystemAdmin && workspaceChanges.length > 0 && { workspaces: workspaceChanges }),
        // Only include isSystemAdmin if current user is system admin
        ...(isCurrentUserSystemAdmin && { isSystemAdmin }),
      };

      const response = await userApi.updateUser(user.id, updateData);
      showSnackbar('success', 'User updated successfully');

      // Clear cache for this profile picture so the updated one can be downloaded
      if (user.profilePicture) {
        downloadedProfilePictures.delete(user.profilePicture);
      }

      // Refetch user details to get the updated data
      if (onUserUpdate) {
        await onUserUpdate(user.id);
      }

      // Reset file selection flag so the new profile picture from server will be displayed
      onHasNewFileSelectedChange?.(false);

      onEditChange?.(false);
      handleClose();
    } catch (error) {
      console.error('Error updating user:', error);
      showSnackbar('error', error?.error?.error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    onEditChange?.(false);
    handleClose();
    onHasNewFileSelectedChange?.(false);
    // Reset form data to original user data
    if (user) {
      onFormDataChange?.({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        jobTitle: user.jobTitle || '',
        team: user.team || '',
        phoneNo: user.phoneNo || '',
        profilePicture: user.profilePicture || '',
        workspaces: user.workspaces || [],
        isSystemAdmin: user.isSystemAdmin || false,
      });
      // Reset profile picture to original (use cached version if available)
      if (user.profilePicture) {
        downloadProfilePicture(user.profilePicture);
      }
    }
  };

  const handleInputChange = (field: keyof UpdateUserRequest, value: string) => {
    onFormDataChange?.({
      ...formData,
      [field]: value,
    });
  };

  const handleCheckboxChange = (field: keyof UpdateUserRequest, value: boolean) => {
    onFormDataChange?.({
      ...formData,
      [field]: value,
    });
  };

  const handleWorkspaceChange = (selectedWorkspaces: number[]) => {
    console.log('Workspace selection changed:', selectedWorkspaces);
    onFormDataChange?.({
      ...formData,
      workspaces: selectedWorkspaces,
    });
  };

  // Helper function to calculate workspace changes
  const getWorkspaceChanges = (): WorkspaceChange[] => {
    if (!user?.workspaces) return [];

    const originalWorkspaces = user.workspaces;
    const currentWorkspaces = (formData.workspaces as number[]) || [];

    const changes: WorkspaceChange[] = [];

    // Find removed workspaces (in original but not in current)
    originalWorkspaces.forEach(workspaceId => {
      if (!currentWorkspaces.includes(workspaceId)) {
        changes.push({ id: workspaceId, isDeleted: true });
      }
    });

    // Find added workspaces (in current but not in original)
    currentWorkspaces.forEach(workspaceId => {
      if (!originalWorkspaces.includes(workspaceId)) {
        changes.push({ id: workspaceId, isDeleted: false });
      }
    });

    return changes;
  };

  const handleFileChange = async (event: any) => {
    const file = event.target.files[0];
    if (file) {
      try {
        setIsUploadingFile(true);

        // Show preview immediately
        const imageUrl = URL.createObjectURL(file);
        onProfilePictureChange?.(imageUrl);
        onHasNewFileSelectedChange?.(true);

        // Upload file to storage
        const uploadResponse = await storageApi.uploadFile(file);

        // Update form data with the new profile picture path
        const updated = {
          ...formData,
          profilePicture: uploadResponse.objectName,
        };
        console.log('Updated form data with new profile picture:', updated);
        onFormDataChange?.(updated);

        // Keep the preview image displayed (don't reset hasNewFileSelected)
        // The preview will remain until the user saves or cancels
        showSnackbar('success', 'Profile picture uploaded successfully');
      } catch (error) {
        console.error('Error uploading profile picture:', error);
        showSnackbar('error', 'Failed to upload profile picture');
        // Revert to original profile picture on error
        if (user?.profilePicture) {
          downloadProfilePicture(user.profilePicture);
        }
        onHasNewFileSelectedChange?.(false);
      } finally {
        setIsUploadingFile(false);
      }
    }
  };

  const handleAvatarClick = () => {
    if (isEdit && !isUploadingFile) {
      const input = fileInputRef.current;
      if (input) {
        input.click();
      }
    }
  };

  const handleDeleteClick = () => {
    setIsDeleteModalOpen(true);
    handleClose();
  };

  const handleDeleteConfirm = async () => {
    if (!user?.id) {
      showSnackbar('error', 'User ID not found');
      return;
    }

    try {
      setIsDeleting(true);
      await userApi.DeleteUserIndividual(user.id);
      showSnackbar('success', 'User deleted successfully');

      // Navigate to user list page
      router.push(paths.dashboard.users.index);
    } catch (error) {
      console.error('Error deleting user:', error);
      showSnackbar('error', 'Failed to delete user');
    } finally {
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
    }
  };

  const handleDeleteCancel = () => {
    setIsDeleteModalOpen(false);
  };

  return (
    <>
      <Grid container spacing={2}>
        <Grid xl={12} lg={12} sx={{ margin: '0 auto' }}>
          <Stack alignItems='flex-start' mb={2} direction={{ xs: 'column', md: 'row' }} justifyContent='space-between' spacing={4}>
            <Stack alignItems='center' direction='row' spacing={2}>
              {loading ? (
                <Skeleton width={60} height={60} animation='wave' variant='circular' />
              ) : (
                <Box
                  sx={{
                    borderColor: isEdit ? 'primary.main' : 'neutral.300',
                    borderRadius: '50%',
                    borderStyle: 'dashed',
                    borderWidth: 1,
                    p: '4px',
                    transition: 'border-color 0.3s',
                  }}
                >
                  <Box sx={{ position: 'relative', height: 60, width: 60 }}>
                    {/* Overlay clickable area */}
                    {isEdit && (
                      <Box
                        onClick={handleAvatarClick}
                        sx={{
                          alignItems: 'center',
                          backgroundColor: theme => alpha(theme.palette.grey[700], 0.5),
                          borderRadius: '50%',
                          color: 'common.white',
                          cursor: isUploadingFile ? 'not-allowed' : 'pointer',
                          display: 'flex',
                          height: '100%',
                          justifyContent: 'center',
                          left: 0,
                          opacity: isUploadingFile ? 1 : 0,
                          position: 'absolute',
                          top: 0,
                          width: '100%',
                          zIndex: 1,
                          transition: 'opacity 0.3s',
                          '&:hover': {
                            opacity: 1,
                          },
                        }}
                      >
                        <Stack alignItems='center' direction='row' spacing={1}>
                          {isUploadingFile ? (
                            <CircularProgress size={16} color='inherit' />
                          ) : (
                            <SvgIcon color='inherit' sx={{ fontSize: 16 }}>
                              <Camera01Icon />
                            </SvgIcon>
                          )}
                          <Typography color='inherit' variant='caption' sx={{ fontWeight: 700, fontSize: '10px' }}>
                            {isUploadingFile ? 'Uploading...' : 'Select'}
                          </Typography>
                        </Stack>
                      </Box>
                    )}

                    {/* Avatar */}
                    <Avatar
                      src={propProfilePicture}
                      sx={{
                        height: 60,
                        width: 60,
                        fontSize: 22,
                        fontWeight: 500,
                        backgroundColor: '#ECE3FF',
                        cursor: isEdit ? 'pointer' : 'default',
                        img: {
                          objectFit: 'contain',
                        },
                      }}
                    >
                      {user?.firstName?.charAt(0) || 'U'}
                      {user?.lastName?.charAt(0) || ''}
                    </Avatar>

                    {/* Hidden file input */}
                    <input type='file' accept='image/*' ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileChange} disabled={isUploadingFile} />
                  </Box>
                </Box>
              )}
              <Stack spacing={0}>
                <Typography variant='h6'>
                  {loading ? (
                    <Skeleton width={150} height={25} animation='wave' variant='rounded' />
                  ) : (
                    `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'User Name'
                  )}
                </Typography>
                <Stack alignItems='center' direction='row' spacing={1}>
                  <Typography variant='subtitle2'>
                    {loading ? <Skeleton width={120} height={10} animation='wave' variant='rounded' sx={{ marginTop: 1 }} /> : user?.jobTitle || 'Job Title'}
                  </Typography>
                </Stack>
              </Stack>
            </Stack>

            <Grid container spacing={0}>
              <Grid xl={12} lg={12} display='flex' justifyContent='flex-end'>
                <Stack direction='row' gap={2} alignItems='center' justifyContent='center'>
                  {loading ? (
                    <Skeleton width={90} height={42} animation='wave' variant='rounded' />
                  ) : (
                    <Button
                      variant='outlined'
                      onClick={handleEdit}
                      disabled={isEdit ? true : false}
                      startIcon={
                        <SvgIcon sx={{ width: '18px', height: '18px' }}>
                          <FontAwesomeIcon icon={faPenToSquare} />
                        </SvgIcon>
                      }
                    >
                      Edit
                    </Button>
                  )}
                  {loading ? (
                    <Skeleton width={117} height={42} animation='wave' variant='rounded' />
                  ) : (
                    <Button
                      aria-controls='simple-menu'
                      aria-haspopup='true'
                      endIcon={
                        <SvgIcon>
                          <ChevronDownIcon />
                        </SvgIcon>
                      }
                      variant='outlined'
                      onClick={handleClick}
                    >
                      Actions
                    </Button>
                  )}
                  <Menu id='simple-menu' anchorEl={anchorEl} keepMounted open={Boolean(anchorEl)} onClose={handleClose}>
                    <MenuItem onClick={handleDeleteClick}>Delete</MenuItem>
                  </Menu>
                </Stack>
              </Grid>
            </Grid>
          </Stack>
        </Grid>
      </Grid>

      <Scrollbar
        sx={{
          maxHeight: isEdit ? 'calc(100vh - 262px)' : 'calc(100vh - 204px)',
          overflowX: 'hidden',
        }}
        autoHide={true}
      >
        <Grid container spacing={2}>
          <Grid xl={12} lg={12} sx={{ margin: '0 auto' }}>
            <Card>
              <CardContent>
                <Grid container spacing={2}>
                  <Grid xs={12} md={4}>
                    <Typography variant='h6'>
                      {loading ? <Skeleton width={270} height={25} animation='wave' variant='rounded' /> : 'Personal and Contact Information'}
                    </Typography>
                    <Typography variant='body2'>
                      {loading ? (
                        <Skeleton height={10} animation='wave' variant='rounded' sx={{ marginTop: 1, maxWidth: '430px' }} />
                      ) : (
                        'Enter personal details and contact information for user creation'
                      )}
                    </Typography>
                  </Grid>
                  <Grid xs={12} md={8}>
                    <Stack spacing={2} gap={3}>
                      <Stack spacing={2}>
                        <Grid container spacing={3}>
                          <Grid lg={6} md={12} xs={12}>
                            {!isEdit && (
                              <>
                                {loading ? (
                                  <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '495px' }} />
                                ) : (
                                  <TextField
                                    fullWidth
                                    defaultValue={user?.firstName || ''}
                                    required
                                    label='First Name'
                                    name='fName'
                                    InputProps={{ readOnly: true }}
                                    sx={{
                                      flexGrow: 1,
                                      '&.MuiFormControl-root': {
                                        pointerEvents: isEdit ? 'auto' : 'none',
                                      },
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: isEdit ? 'solid' : 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root': {
                                        borderColor: isEdit ? '' : 'transparent',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                  />
                                )}
                              </>
                            )}
                            {isEdit && (
                              <>
                                {loading ? (
                                  <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '495px' }} />
                                ) : (
                                  <TextField
                                    fullWidth
                                    value={formData.firstName}
                                    onChange={e => handleInputChange('firstName', e.target.value)}
                                    label='First Name'
                                    name='fName'
                                    InputProps={{ readOnly: false }}
                                    sx={{
                                      flexGrow: 1,
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                  />
                                )}
                              </>
                            )}
                          </Grid>
                          <Grid lg={6} md={12} xs={12}>
                            {!isEdit && (
                              <>
                                {loading ? (
                                  <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '495px' }} />
                                ) : (
                                  <TextField
                                    fullWidth
                                    defaultValue={user?.lastName || ''}
                                    label='Last Name'
                                    name='lName'
                                    InputProps={{ readOnly: true }}
                                    sx={{
                                      flexGrow: 1,
                                      '&.MuiFormControl-root': {
                                        pointerEvents: isEdit ? 'auto' : 'none',
                                      },
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: isEdit ? 'solid' : 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root': {
                                        borderColor: isEdit ? '' : 'transparent',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                  />
                                )}
                              </>
                            )}
                            {isEdit && (
                              <>
                                {loading ? (
                                  <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '495px' }} />
                                ) : (
                                  <TextField
                                    fullWidth
                                    value={formData.lastName}
                                    onChange={e => handleInputChange('lastName', e.target.value)}
                                    label='Last Name'
                                    name='lName'
                                    InputProps={{ readOnly: false }}
                                    sx={{
                                      flexGrow: 1,
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                  />
                                )}
                              </>
                            )}
                          </Grid>
                          <Grid lg={6} md={12} xs={12}>
                            {!isEdit && (
                              <>
                                {loading ? (
                                  <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '495px' }} />
                                ) : (
                                  <TextField
                                    fullWidth
                                    defaultValue={user?.email || ''}
                                    label='Email Address'
                                    name='email'
                                    InputProps={{ readOnly: true }}
                                    sx={{
                                      flexGrow: 1,
                                      '&.MuiFormControl-root': {
                                        pointerEvents: isEdit ? 'auto' : 'none',
                                      },
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: isEdit ? 'solid' : 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root': {
                                        borderColor: isEdit ? '' : 'transparent',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                  />
                                )}
                              </>
                            )}
                            {isEdit && (
                              <>
                                {loading ? (
                                  <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '495px' }} />
                                ) : (
                                  <TextField
                                    fullWidth
                                    defaultValue={user?.email || ''}
                                    label='Email Address'
                                    name='email'
                                    InputProps={{ readOnly: true }}
                                    sx={{
                                      flexGrow: 1,
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                  />
                                )}
                              </>
                            )}
                          </Grid>
                          <Grid lg={6} md={12} xs={12}>
                            {!isEdit && (
                              <>
                                {loading ? (
                                  <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '495px' }} />
                                ) : (
                                  <TextField
                                    fullWidth
                                    defaultValue={user?.phoneNo || ''}
                                    label='Phone Number *'
                                    name='phone'
                                    InputProps={{ readOnly: true }}
                                    sx={{
                                      flexGrow: 1,
                                      '&.MuiFormControl-root': {
                                        pointerEvents: isEdit ? 'auto' : 'none',
                                      },
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: isEdit ? 'solid' : 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root': {
                                        borderColor: isEdit ? '' : 'transparent',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                  />
                                )}
                              </>
                            )}
                            {isEdit && (
                              <>
                                {loading ? (
                                  <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '495px' }} />
                                ) : (
                                  <TextField
                                    fullWidth
                                    value={formData.phoneNo}
                                    onChange={e => handleInputChange('phoneNo', e.target.value)}
                                    label='Phone Number *'
                                    name='phone'
                                    InputProps={{ readOnly: false }}
                                    sx={{
                                      flexGrow: 1,
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                  />
                                )}
                              </>
                            )}
                          </Grid>
                          {/* Address field commented out as requested
                          <Grid lg={12} md={12} xs={12}>
                            {!isEdit && (
                              <>
                                {loading ? (
                                  <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '1023px' }} />
                                ) : (
                                  <TextField
                                    fullWidth
                                    multiline
                                    rows={2}
                                    defaultValue={user?.team || ''}
                                    InputProps={{ readOnly: true }}
                                    sx={{
                                      flexGrow: 1,
                                      '&.MuiFormControl-root': {
                                        pointerEvents: isEdit ? 'auto' : 'none',
                                      },
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: isEdit ? 'solid' : 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root': {
                                        borderColor: isEdit ? '' : 'transparent',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                    label='Address'
                                    name='address'
                                  />
                                )}
                              </>
                            )}
                            {isEdit && (
                              <>
                                {loading ? (
                                  <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '1023px' }} />
                                ) : (
                                  <TextField
                                    fullWidth
                                    multiline
                                    rows={2}
                                    value={formData.team}
                                    onChange={e => handleInputChange('team', e.target.value)}
                                    InputProps={{ readOnly: false }}
                                    sx={{
                                      flexGrow: 1,
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                    label='Address'
                                    name='address'
                                  />
                                )}
                              </>
                            )}
                          </Grid>
                          */}
                        </Grid>
                      </Stack>
                    </Stack>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          <Grid xl={12} lg={12} sx={{ margin: '0 auto' }}>
            <Card>
              <CardContent>
                <Grid container spacing={3}>
                  <Grid xs={12} md={4}>
                    <Typography variant='h6'>
                      {loading ? <Skeleton width={270} height={25} animation='wave' variant='rounded' /> : 'Employee details'}
                    </Typography>
                    <Typography variant='body2'>
                      {loading ? (
                        <Skeleton height={10} animation='wave' variant='rounded' sx={{ marginTop: 1, maxWidth: '430px' }} />
                      ) : (
                        'Provide essential employment details to complete the user profile'
                      )}
                    </Typography>
                  </Grid>
                  <Grid xs={12} md={8}>
                    <Stack spacing={2}>
                      <Grid container spacing={3}>
                        {/* <Grid lg={6} md={12} xs={12}>
                          {!isEdit && (
                            <>
                              {loading ? (
                                <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '495px' }} />
                              ) : (
                                <TextField
                                  fullWidth
                                  defaultValue={user?.id || ''}
                                  label='Employee ID'
                                  name='employeeID'
                                  InputProps={{ readOnly: true }}
                                  sx={{
                                    flexGrow: 1,
                                    '&.MuiFormControl-root': {
                                      pointerEvents: isEdit ? 'auto' : 'none',
                                    },
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderStyle: isEdit ? 'solid' : 'dashed',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root': {
                                      borderColor: isEdit ? '' : 'transparent',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                  }}
                                />
                              )}
                            </>
                          )}
                          {isEdit && (
                            <>
                              {loading ? (
                                <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '495px' }} />
                              ) : (
                                <TextField
                                  fullWidth
                                  defaultValue={user?.id || ''}
                                  label='Employee ID'
                                  name='employeeID'
                                  InputProps={{ readOnly: false }}
                                  sx={{
                                    flexGrow: 1,
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderStyle: 'dashed',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                  }}
                                />
                              )}
                            </>
                          )}
                        </Grid> */}
                        <Grid lg={6} md={12} xs={12}>
                          {!isEdit && (
                            <>
                              {loading ? (
                                <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '495px' }} />
                              ) : (
                                <TextField
                                  fullWidth
                                  defaultValue={user?.jobTitle || ''}
                                  label='Job Title'
                                  name='role'
                                  InputProps={{ readOnly: true }}
                                  sx={{
                                    flexGrow: 1,
                                    '&.MuiFormControl-root': {
                                      pointerEvents: isEdit ? 'auto' : 'none',
                                    },
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderStyle: isEdit ? 'solid' : 'dashed',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root': {
                                      borderColor: isEdit ? '' : 'transparent',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                  }}
                                />
                              )}
                            </>
                          )}
                          {isEdit && (
                            <>
                              {loading ? (
                                <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '495px' }} />
                              ) : (
                                <TextField
                                  fullWidth
                                  value={formData.jobTitle}
                                  onChange={e => handleInputChange('jobTitle', e.target.value)}
                                  label='Job Title'
                                  name='role'
                                  InputProps={{ readOnly: false }}
                                  sx={{
                                    flexGrow: 1,
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderStyle: 'dashed',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                  }}
                                />
                              )}
                            </>
                          )}
                        </Grid>

                        {/* Commented out extra fields as requested
                        <Grid lg={6} md={12}>
                          <TextField
                            fullWidth
                            defaultValue={'Shaukat Sarwar'}
                            label="Supervisor"
                            name="supervisor"
                            InputProps={{ readOnly: true }}
                            sx={{
                              flexGrow: 1,
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderStyle: 'dashed',
                              },
                              '&.MuiTextField-root .MuiInputBase-root': {
                                borderColor: 'transparent',
                              },
                              '&.MuiTextField-root .MuiInputBase-root:hover': {
                                borderColor: 'neutral.200',
                              },
                            }}
                          />
                        </Grid>
                        <Grid lg={6} md={12}>
                          <TextField
                            fullWidth
                            label="Director"
                            name="director"
                            defaultValue={'Basit Malik'}
                            InputProps={{ readOnly: true }}
                            sx={{
                              flexGrow: 1,
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderStyle: 'dashed',
                              },
                              '&.MuiTextField-root .MuiInputBase-root': {
                                borderColor: 'transparent',
                              },
                              '&.MuiTextField-root .MuiInputBase-root:hover': {
                                borderColor: 'neutral.200',
                              },
                            }}
                          />
                        </Grid> */}

                        <Grid lg={6} md={12} xs={12}>
                          {!isEdit && (
                            <>
                              {loading ? (
                                <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '495px' }} />
                              ) : (
                                <TextField
                                  fullWidth
                                  label='Team/Department'
                                  name='department'
                                  defaultValue={user?.team || ''}
                                  InputProps={{ readOnly: true }}
                                  sx={{
                                    flexGrow: 1,
                                    '&.MuiFormControl-root': {
                                      pointerEvents: isEdit ? 'auto' : 'none',
                                    },
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderStyle: isEdit ? 'solid' : 'dashed',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root': {
                                      borderColor: isEdit ? '' : 'transparent',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                  }}
                                />
                              )}
                            </>
                          )}
                          {isEdit && (
                            <>
                              {loading ? (
                                <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '495px' }} />
                              ) : (
                                <TextField
                                  fullWidth
                                  label='Team/Department'
                                  name='department'
                                  value={formData.team}
                                  onChange={e => handleInputChange('team', e.target.value)}
                                  InputProps={{ readOnly: false }}
                                  sx={{
                                    flexGrow: 1,
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderStyle: 'dashed',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                  }}
                                />
                              )}
                            </>
                          )}
                        </Grid>

                        {/* Workspaces Multi-Select */}
                        <Grid lg={6} md={12} xs={12}>
                          {!isEdit && (
                            <>
                              {loading ? (
                                <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '350px' }} />
                              ) : (
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, px: 1.5 }}>
                                  <Typography variant='body2' sx={{ fontWeight: 400, color: 'text.secondary' }}>
                                    Workspaces
                                  </Typography>
                                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, minHeight: 40, alignItems: 'center' }}>
                                    {user?.workspaces && user.workspaces.length > 0 ? (
                                      user.workspaces.map(workspaceId => {
                                        const workspace = workspaces.find(w => w.id === workspaceId);
                                        return workspace ? (
                                          <Chip
                                            key={workspaceId}
                                            label={workspace.name}
                                            size='small'
                                            variant='outlined'
                                            sx={{
                                              borderStyle: 'dashed',
                                              borderColor: 'neutral.300',
                                              backgroundColor: 'transparent',
                                            }}
                                          />
                                        ) : null;
                                      })
                                    ) : (
                                      <Typography variant='body2' sx={{ color: 'text.disabled', fontStyle: 'italic' }}>
                                        No workspaces assigned
                                      </Typography>
                                    )}
                                  </Box>
                                </Box>
                              )}
                            </>
                          )}
                          {isEdit && (
                            <>
                              {loading ? (
                                <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '350px' }} />
                              ) : (
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, px: 1.5 }}>
                                  <Typography variant='body2' sx={{ fontWeight: 400, color: 'text.secondary' }}>
                                    Workspaces
                                    {!isCurrentUserSystemAdmin && (
                                      <Typography component='span' variant='caption' sx={{ color: 'text.disabled', marginLeft: 1 }}>
                                        (System Admin only)
                                      </Typography>
                                    )}
                                  </Typography>
                                  <Autocomplete
                                    fullWidth
                                    multiple
                                    options={workspaces}
                                    getOptionLabel={option => option.name}
                                    value={workspaces.filter(workspace => (formData.workspaces as number[])?.includes(workspace.id))}
                                    onChange={(event, newValue) => {
                                      const selectedWorkspaceIds = newValue?.map(workspace => workspace.id) || [];
                                      handleWorkspaceChange(selectedWorkspaceIds);
                                    }}
                                    disabled={!isCurrentUserSystemAdmin}
                                    renderTags={(value, getTagProps) =>
                                      value.map((option, index) => <Chip variant='outlined' label={option.name} {...getTagProps({ index })} key={option.id} />)
                                    }
                                    renderInput={params => <TextField {...params} label='Select Workspaces' placeholder='Select workspaces' />}
                                  />
                                </Box>
                              )}
                            </>
                          )}
                        </Grid>

                        {/* System Admin Checkbox */}
                        <Grid lg={6} md={12} xs={12}>
                          {!isEdit && (
                            <>
                              {loading ? (
                                <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '200px' }} />
                              ) : (
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, px: 1.5 }}>
                                  <Typography variant='body2' sx={{ fontWeight: 400, color: 'text.secondary' }}>
                                    System Admin
                                  </Typography>
                                  <Box sx={{ display: 'flex', alignItems: 'center', minHeight: 40 }}>
                                    <Chip
                                      label={user?.isSystemAdmin ? 'Yes' : 'No'}
                                      size='small'
                                      variant='outlined'
                                      color={user?.isSystemAdmin ? 'success' : 'default'}
                                      sx={{
                                        borderStyle: 'dashed',
                                        borderColor: 'neutral.300',
                                        backgroundColor: 'transparent',
                                      }}
                                    />
                                  </Box>
                                </Box>
                              )}
                            </>
                          )}
                          {isEdit && (
                            <>
                              {loading ? (
                                <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '200px' }} />
                              ) : (
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, px: 1.5 }}>
                                  <Typography variant='body2' sx={{ fontWeight: 400, color: 'text.secondary' }}>
                                    System Admin
                                    {!isCurrentUserSystemAdmin && (
                                      <Typography component='span' variant='caption' sx={{ color: 'text.disabled', marginLeft: 1 }}>
                                        (System Admin only)
                                      </Typography>
                                    )}
                                  </Typography>
                                  <Box sx={{ display: 'flex', alignItems: 'center', minHeight: 40, transform: 'translateX(-12px)' }}>
                                    <Switch
                                      checked={formData.isSystemAdmin || false}
                                      onChange={e => handleCheckboxChange('isSystemAdmin', e.target.checked)}
                                      color='primary'
                                      disabled={!isCurrentUserSystemAdmin}
                                    />
                                    <Typography variant='body2' sx={{ marginLeft: 1 }}>
                                      {formData.isSystemAdmin ? 'Yes' : 'No'}
                                    </Typography>
                                  </Box>
                                </Box>
                              )}
                            </>
                          )}
                        </Grid>

                        {/* Organization Name field commented out as requested
                        <Grid lg={6} md={12} xs={12}>
                          {!isEdit && (
                            <>
                              {loading ? (
                                <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '495px' }} />
                              ) : (
                                <TextField
                                  fullWidth
                                  label='Organization Name'
                                  name='organizationName'
                                  defaultValue={user?.team || ''}
                                  InputProps={{ readOnly: true }}
                                  sx={{
                                    flexGrow: 1,
                                    '&.MuiFormControl-root': {
                                      pointerEvents: isEdit ? 'auto' : 'none',
                                    },
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderStyle: isEdit ? 'solid' : 'dashed',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root': {
                                      borderColor: isEdit ? '' : 'transparent',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                  }}
                                />
                              )}
                            </>
                          )}
                          {isEdit && (
                            <>
                              {loading ? (
                                <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '495px' }} />
                              ) : (
                                <TextField
                                  fullWidth
                                  label='Organization Name'
                                  name='organizationName'
                                  value={formData.team}
                                  onChange={e => handleInputChange('team', e.target.value)}
                                  InputProps={{ readOnly: false }}
                                  sx={{
                                    flexGrow: 1,
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderStyle: 'dashed',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                  }}
                                />
                              )}
                            </>
                          )}
                        </Grid>
                        */}

                        {/* Commented out extra fields as requested
                        <Grid lg={6} md={12}>
                          <TextField
                            fullWidth
                            label="Designation"
                            name="designation"
                            defaultValue={'Principal Software Engineer'}
                            InputProps={{ readOnly: true }}
                            sx={{
                              flexGrow: 1,
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderStyle: 'dashed',
                              },
                              '&.MuiTextField-root .MuiInputBase-root': {
                                borderColor: 'transparent',
                              },
                              '&.MuiTextField-root .MuiInputBase-root:hover': {
                                borderColor: 'neutral.200',
                              },
                            }}
                          />
                        </Grid>
                        <Grid lg={6} md={12}>
                          <TextField
                            fullWidth
                            label="Employee Grade"
                            name="employeeGrade"
                            defaultValue={'Level 7'}
                            InputProps={{ readOnly: true }}
                            sx={{
                              flexGrow: 1,
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderStyle: 'dashed',
                              },
                              '&.MuiTextField-root .MuiInputBase-root': {
                                borderColor: 'transparent',
                              },
                              '&.MuiTextField-root .MuiInputBase-root:hover': {
                                borderColor: 'neutral.200',
                              },
                            }}
                          />
                        </Grid> */}
                      </Grid>
                    </Stack>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* License details card commented out as requested
          <Grid xl={12} lg={12} sx={{ margin: '0 auto' }}>
            <Card>
              <CardContent>
                <Grid container spacing={3}>
                  <Grid xs={12} md={4}>
                    <Typography variant='h6'>
                      {loading ? <Skeleton width={270} height={25} animation='wave' variant='rounded' /> : 'License details'}
                    </Typography>
                    <Typography variant='body2'>
                      {loading ? (
                        <Skeleton height={10} animation='wave' variant='rounded' sx={{ marginTop: 1, maxWidth: '430px' }} />
                      ) : (
                        'Specify licensing details for access to the user account'
                      )}
                    </Typography>
                  </Grid>
                  <Grid xs={12} md={8}>
                    <Stack spacing={2}>
                      <Grid container spacing={3}>
                        <Grid lg={12} md={12} xs={12}>
                          {!isEdit && (
                            <>
                              {loading ? (
                                <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '1023px' }} />
                              ) : (
                                <TextField
                                  fullWidth
                                  defaultValue={'Enterprise'}
                                  label='License'
                                  name='license'
                                  InputProps={{ readOnly: true }}
                                  sx={{
                                    flexGrow: 1,
                                    '&.MuiFormControl-root': {
                                      pointerEvents: isEdit ? 'auto' : 'none',
                                    },
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderStyle: isEdit ? 'solid' : 'dashed',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root': {
                                      borderColor: isEdit ? '' : 'transparent',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                  }}
                                />
                              )}
                            </>
                          )}
                          {isEdit && (
                            <>
                              {loading ? (
                                <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '1023px' }} />
                              ) : (
                                <TextField
                                  fullWidth
                                  defaultValue={'Enterprise'}
                                  label='License'
                                  name='license'
                                  InputProps={{ readOnly: false }}
                                  sx={{
                                    flexGrow: 1,
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderStyle: 'dashed',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                  }}
                                />
                              )}
                            </>
                          )}
                        </Grid>
                      </Grid>
                    </Stack>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
          */}
        </Grid>
      </Scrollbar>

      {isEdit && (
        <Grid
          container
          spacing={0}
          sx={{
            paddingTop: 2,
            position: 'sticky',
            bottom: 0,
            width: '100%',
            backgroundColor: theme => (theme.palette.mode === 'dark' ? '#0B0F19' : 'neutral.50'),
            zIndex: 1,
          }}
        >
          <Grid xl={12} lg={12} xs={12} sx={{ margin: '0 auto' }} display='flex' gap={2} justifyContent='flex-end'>
            {loading ? (
              <Skeleton width={86} height={42} animation='wave' variant='rounded' />
            ) : (
              <Button variant='outlined' onClick={handleCancel}>
                Cancel
              </Button>
            )}
            {loading ? (
              <Skeleton width={73} height={42} animation='wave' variant='rounded' />
            ) : (
              <Button variant='contained' onClick={handleSave} disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save'}
              </Button>
            )}
          </Grid>
        </Grid>
      )}

      {/* Delete Confirmation Modal */}
      <Dialog open={isDeleteModalOpen} onClose={handleDeleteCancel} maxWidth='sm' fullWidth>
        <DialogTitle>Delete User</DialogTitle>
        <DialogContent>
          <Typography variant='body1'>
            Are you sure you want to delete{' '}
            <strong>
              {user?.firstName} {user?.lastName}
            </strong>
            ? This action cannot be undone and will permanently remove the user from the system.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDeleteCancel} disabled={isDeleting} variant='outlined'>
            Cancel
          </Button>
          <Button onClick={handleDeleteConfirm} disabled={isDeleting} variant='contained' color='error'>
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
