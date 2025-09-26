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
import { GetUserDetailsResponse, UpdateUserRequest } from '@/types/user';
import { userApi } from '@/app/api/Users';
import { useUI } from '@/lib/hooks/use-ui';
import { storageApi } from '@/app/api/storage';
import { useRouter } from 'next/navigation';

interface UserGeneralSettingsProps {
  user?: GetUserDetailsResponse | null;
  loading?: boolean;
  onUserUpdate?: (userId: string) => Promise<GetUserDetailsResponse>;
}

export const UserGeneralSettings = ({ user, loading = false, onUserUpdate }: UserGeneralSettingsProps) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isEdit, setEdit] = useState<Boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [profilePicture, setProfilePicture] = useState<string | null>(null);
  const [isUploadingFile, setIsUploadingFile] = useState<boolean>(false);
  const [hasNewFileSelected, setHasNewFileSelected] = useState<boolean>(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { showSnackbar } = useUI();

  // Form state
  const [formData, setFormData] = useState<UpdateUserRequest>({
    firstName: '',
    lastName: '',
    jobTitle: '',
    team: '',
    phoneNo: '',
    profilePicture: '',
  });

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleEdit = () => {
    // Initialize form data with current user data
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        jobTitle: user.jobTitle || '',
        team: user.team || '',
        phoneNo: user.phoneNo || '',
        profilePicture: user.profilePicture || '',
      });
    }
    setEdit(true);
    handleClose();
  };

  useEffect(() => {
    if (user?.profilePicture && !hasNewFileSelected) {
      downloadProfilePicture(user.profilePicture);
    }
  }, [user?.profilePicture, hasNewFileSelected]);

  const downloadProfilePicture = async (profilePath: string) => {
    try {
      const profilePictureDataUrl = await storageApi.downloadFile(profilePath);
      setProfilePicture(profilePictureDataUrl);
    } catch (error) {
      console.error('Error downloading profile picture:', error);
      throw error;
    }
  };

  const handleSave = async () => {
    if (!user?.id) {
      showSnackbar('error', 'User ID not found');
      return;
    }

    try {
      setIsSaving(true);
      await userApi.updateUser(user.id, formData);
      showSnackbar('success', 'User updated successfully');

      // Refetch user details to get the updated data
      if (onUserUpdate) {
        await onUserUpdate(user.id);
      }

      setEdit(false);
      handleClose();
    } catch (error) {
      console.error('Error updating user:', error);
      showSnackbar('error', 'Failed to update user');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEdit(false);
    handleClose();
    setHasNewFileSelected(false);
    // Reset form data to original user data
    if (user) {
      setFormData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        jobTitle: user.jobTitle || '',
        team: user.team || '',
        phoneNo: user.phoneNo || '',
        profilePicture: user.profilePicture || '',
      });
      // Reset profile picture to original
      if (user.profilePicture) {
        downloadProfilePicture(user.profilePicture);
      }
    }
  };

  const handleInputChange = (field: keyof UpdateUserRequest, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleFileChange = async (event: any) => {
    const file = event.target.files[0];
    if (file) {
      try {
        setIsUploadingFile(true);

        // Show preview immediately
        const imageUrl = URL.createObjectURL(file);
        setProfilePicture(imageUrl);
        setHasNewFileSelected(true);

        // Upload file to storage
        const uploadResponse = await storageApi.uploadFile(file);

        // Update form data with the new profile picture path
        setFormData(prev => ({
          ...prev,
          profilePicture: uploadResponse.objectName,
        }));

        showSnackbar('success', 'Profile picture uploaded successfully');
      } catch (error) {
        console.error('Error uploading profile picture:', error);
        showSnackbar('error', 'Failed to upload profile picture');
        // Revert to original profile picture on error
        if (user?.profilePicture) {
          downloadProfilePicture(user.profilePicture);
        }
        setHasNewFileSelected(false);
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
                      src={profilePicture}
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
                    <input
                      type='file'
                      accept='image/*'
                      ref={fileInputRef}
                      style={{ display: 'none' }}
                      onChange={handleFileChange}
                      disabled={isUploadingFile}
                    />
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
                    {loading ? (
                      <Skeleton width={120} height={10} animation='wave' variant='rounded' sx={{ marginTop: 1 }} />
                    ) : (
                      user?.jobTitle || 'Job Title'
                    )}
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
                      {loading ? (
                        <Skeleton width={270} height={25} animation='wave' variant='rounded' />
                      ) : (
                        'Personal and Contact Information'
                      )}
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
                        <Grid lg={6} md={12} xs={12}>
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
                        </Grid>
                        <Grid lg={6} md={12} xs={12}>
                          {!isEdit && (
                            <>
                              {loading ? (
                                <Skeleton height={53} animation='wave' variant='rounded' sx={{ maxWidth: '495px' }} />
                              ) : (
                                <TextField
                                  fullWidth
                                  defaultValue={user?.jobTitle || ''}
                                  label='Role'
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
                                  label='Role'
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
                cancel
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
