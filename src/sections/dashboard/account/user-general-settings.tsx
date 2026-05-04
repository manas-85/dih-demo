import { useRef, useState, useEffect, type FC, type ChangeEvent } from 'react';
import Image from 'next/image';
import Camera01Icon from '@untitled-ui/icons-react/build/esm/Camera01';
import { alpha } from '@mui/system/colorManipulator';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { getInitials } from 'src/lib/utils/get-initials';
import MuiPhoneNumber from 'mui-phone-number';
import { Theme } from '@mui/system';
import { useMediaQuery } from '@mui/material';
import { useAuthStore } from 'src/lib/stores/auth-store';

interface UserGeneralSettingsProps {
  avatar: string;
  email: string;
  name: string;
  firstName: string;
  lastName: string;
  phoneNo?: string;
  team?: string;
  jobTitle?: string;
  isSystemAdmin?: boolean;
  isInitialProfile?: boolean;
  onFormChange?: (field: string, value: string | boolean) => void;
  onFileUpload?: (file: File) => void;
  isUploadingFile?: boolean;
  resetFileSelection?: boolean;
  onUpdate?: () => void;
  onCancel?: () => void;
  isUpdating?: boolean;
  isUpdateDisabled?: boolean;
}

export const UserGeneralSettings: FC<UserGeneralSettingsProps> = props => {
  const {
    avatar,
    email,
    name,
    firstName,
    lastName,
    phoneNo,
    team,
    jobTitle,
    isSystemAdmin,
    isInitialProfile = false,
    onFormChange,
    onFileUpload,
    isUploadingFile,
    resetFileSelection,
    onUpdate,
    onCancel,
    isUpdating,
    isUpdateDisabled,
    ...otherProps
  } = props;

  const { user } = useAuthStore();
  const [contactValue, setContactValue] = useState('');
  const [contactError, setContactError] = useState(false);
  const [profileAvatar, setProfileAvatar] = useState(avatar);
  const [hasNewFileSelected, setHasNewFileSelected] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const TabletSize = useMediaQuery((theme: Theme) => theme.breakpoints.down(1030));

  // Update profile avatar when user's profile picture changes in auth store
  // But only if no new file has been selected locally
  useEffect(() => {
    if (!hasNewFileSelected) {
      if (user?.profilePicture) {
        setProfileAvatar(user.profilePicture);
      } else if (avatar) {
        setProfileAvatar(avatar);
      }
    }
  }, [user?.profilePicture, avatar, hasNewFileSelected]);

  // Reset file selection when resetFileSelection prop changes
  useEffect(() => {
    if (resetFileSelection) {
      setHasNewFileSelected(false);
    }
  }, [resetFileSelection]);

  const validatePhone = (phone: string) => {
    const regex = /^[+]?[\d]{0,15}$/; // + optional, up to 15 digits
    return regex.test(phone);
  };

  const handleContactChange = (e: any) => {
    const newValue = e.target.value;
    setContactValue(newValue);

    if (newValue === '' || validatePhone(newValue)) {
      setContactError(false);
    } else {
      setContactError(true);
    }
  };

  const handleFileChange = (event: any) => {
    const file = event.target.files[0];
    if (file) {
      // Show preview immediately
      const imageUrl = URL.createObjectURL(file);
      setProfileAvatar(imageUrl);
      setHasNewFileSelected(true);

      // Upload file to storage
      if (onFileUpload) {
        onFileUpload(file);
      }
    }
  };
  const handleClick = () => {
    const input = fileInputRef.current;
    if (input) {
      input.click();
    }
  };

  const handleOnChange = (value: string | ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const phoneValue = typeof value === 'string' ? value : value.target.value;
    setPhoneNumber(phoneValue);
  };

  return (
    <>
      <Grid container spacing={4}>
        {/* Left column: background + avatar card */}
        <Grid lg={4} xs={12}>
          <Stack>
            <Image src='/assets/profile-img/profile-bg.png' alt='Account Background' width={800} height={200} style={{ width: '100%', height: 'auto' }} />
          </Stack>
          <Stack spacing={4} {...otherProps} mt={TabletSize ? '-60px' : '-100px'}>
            <Stack alignItems='center' direction='column' spacing={2}>
              <Box
                sx={{
                  borderColor: 'neutral.300',
                  borderRadius: '50%',
                  borderStyle: 'solid',
                  borderWidth: 2,
                  backgroundColor: 'common.white',
                  boxShadow: '0 5px 10px #d4d4d4',
                  p: '8px',
                }}
              >
                <Box
                  sx={{
                    position: 'relative',
                    height: TabletSize ? 100 : 160,
                    width: TabletSize ? 100 : 160,
                  }}
                >
                  {/* Overlay clickable area */}
                  <Box
                    onClick={isUploadingFile ? undefined : handleClick}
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
                        <CircularProgress size={20} color='inherit' />
                      ) : (
                        <SvgIcon color='inherit'>
                          <Camera01Icon />
                        </SvgIcon>
                      )}
                      <Typography color='inherit' variant='subtitle2' sx={{ fontWeight: 700 }}>
                        {isUploadingFile ? 'Uploading...' : 'Select'}
                      </Typography>
                    </Stack>
                  </Box>

                  {/* Avatar */}
                  <Avatar
                    src={profileAvatar}
                    sx={{
                      height: TabletSize ? 100 : 160,
                      width: TabletSize ? 100 : 160,
                      img: {
                        objectFit: 'contain',
                      },
                    }}
                  >
                    <Typography variant='h4' fontWeight={500}>
                      {getInitials(name)}
                    </Typography>
                  </Avatar>

                  {/* Hidden file input */}
                  <input type='file' accept='image/*' ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileChange} disabled={isUploadingFile} />
                </Box>
              </Box>
              <Typography variant='h5' fontWeight={600}>
                {name}
              </Typography>
              <Typography mt={'0 !important'} variant='subtitle1' color='text.secondary'>
                {email}
              </Typography>
            </Stack>

            <Divider
              sx={{
                borderColor: 'grey.300',
                width: '90%',
                margin: isInitialProfile ? '32px auto 0 !important' : '32px auto !important',
              }}
            />

            {isInitialProfile && (
              <Stack spacing={3} sx={{ mb: '24px !important' }} display={'flex'} flexDirection={'column'} alignItems={'center'}>
                <Typography variant='h4'>Complete Your Profile</Typography>
                <Typography variant='subtitle1' sx={{ marginTop: '8px !important' }} color='text.secondary'>
                  Provide your details to personalize your account
                </Typography>
              </Stack>
            )}
          </Stack>
        </Grid>

        {/* Right column: form fields (same bindings, new layout) */}
        <Grid lg={8} xs={12}>
          <Stack spacing={1}>
            <Typography variant='h5'>Complete your profile</Typography>
            <Typography variant='subtitle1' color='text.secondary'>
              Provide your details to personalize your account
            </Typography>
          </Stack>

          {/* Two-column field layout */}
          <Stack
            sx={{
              mt: 4,
              display: 'grid',
              gap: 2,
              gridTemplateColumns: 'repeat(2, 1fr)',
            }}
          >
            <Stack alignItems='center' direction='row' width={'100%'}>
              <TextField value={firstName} onChange={e => onFormChange?.('firstName', e.target.value)} label='First Name' sx={{ flexGrow: 1 }} />
            </Stack>
            <Stack alignItems='center' direction='row' width={'100%'} spacing={2}>
              <TextField value={lastName} onChange={e => onFormChange?.('lastName', e.target.value)} label='Last Name' sx={{ flexGrow: 1 }} />
            </Stack>
            <Stack alignItems='center' direction='row' width={'100%'}>
              <TextField
                defaultValue={email}
                disabled
                label='Email Address'
                sx={{
                  flexGrow: 1,
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderStyle: 'dashed',
                  },
                }}
              />
            </Stack>
            <Stack alignItems='center' direction='row' width={'100%'}>
              <MuiPhoneNumber
                defaultCountry={'us'} // Set a default country, e.g., 'us' for United States
                value={phoneNo || ''}
                onChange={value => onFormChange?.('phoneNo', (typeof value === 'string' ? value : '') || '')}
                disableAreaCodes={true}
                dropdownClass='phone-dropdown'
                label='Phone Number' // Label for the input field
                variant='filled' // MUI TextField variant
                fullWidth // Make the input take full width
              />
            </Stack>

            <Stack alignItems='center' direction='row' width={'100%'} spacing={2}>
              <TextField
                value={team || ''}
                onChange={e => onFormChange?.('team', e.target.value)}
                label='Team'
                sx={{ flexGrow: 1 }}
              />
            </Stack>
            <Stack alignItems='center' direction='row' width={'100%'} spacing={2}>
              <TextField
                value={jobTitle || ''}
                onChange={e => onFormChange?.('jobTitle', e.target.value)}
                label='Job Title'
                sx={{ flexGrow: 1 }}
              />
            </Stack>
          </Stack>

          {/* System admin toggle kept, placed below grid */}
          <Stack alignItems='center' direction='row' width={'100%'} spacing={2} sx={{ mt: 3 }}>
            <FormControlLabel
              control={<Switch checked={isSystemAdmin || false} onChange={e => onFormChange?.('isSystemAdmin', e.target.checked)} color='primary' />}
              label='System Admin'
              sx={{
                flexGrow: 1,
                '& .MuiFormControlLabel-label': {
                  fontSize: '0.875rem',
                  fontWeight: 500,
                },
              }}
            />
          </Stack>

          {/* Footer actions: Update + Cancel (design-only structure, functionality from props) */}
          <Stack mt={2} direction='row' spacing={2}>
            <Button
              sx={{ minWidth: '150px' }}
              variant='contained'
              color='primary'
              onClick={onUpdate}
              disabled={isUpdateDisabled}
            >
              {isUpdating ? 'Updating...' : 'Update'}
            </Button>
            <Button
              sx={{ minWidth: '150px' }}
              variant='text'
              color='inherit'
              onClick={onCancel}
            >
              Cancel
            </Button>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
};
