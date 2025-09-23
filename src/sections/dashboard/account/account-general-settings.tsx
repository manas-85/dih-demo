import { useRef, useState, useEffect, type FC, type ChangeEvent } from 'react';
import Camera01Icon from '@untitled-ui/icons-react/build/esm/Camera01';
import User01Icon from '@untitled-ui/icons-react/build/esm/User01';
import { alpha } from '@mui/system/colorManipulator';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { getInitials } from 'src/lib/utils/get-initials';
import MuiPhoneNumber from 'mui-phone-number';
import { margin } from '@mui/system';
import { useAuthStore } from 'src/lib/stores/auth-store';

interface AccountGeneralSettingsProps {
  avatar: string;
  email: string;
  name: string;
  firstName: string;
  lastName: string;
  phoneNo?: string;
  team?: string;
  jobTitle?: string;
  onFormChange?: (field: string, value: string) => void;
  onFileUpload?: (file: File) => void;
  isUploadingFile?: boolean;
  resetFileSelection?: boolean;
}

export const AccountGeneralSettings: FC<AccountGeneralSettingsProps> = (props) => {
  const { avatar, email, name, firstName, lastName, phoneNo, team, jobTitle, onFormChange, onFileUpload, isUploadingFile, resetFileSelection, ...otherProps } = props;

  const { user } = useAuthStore();
  const [contactValue, setContactValue] = useState("");
  const [contactError, setContactError] = useState(false);
  const [profileAvatar, setProfileAvatar] = useState(avatar);
  const [hasNewFileSelected, setHasNewFileSelected] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [phoneNumber, setPhoneNumber] = useState('');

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

    if (newValue === "" || validatePhone(newValue)) {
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
    <Stack
      spacing={4}
      {...otherProps}
    >
      <Card>
        <CardContent>
          <Grid
            container
            spacing={3}
          >
            {/* <Grid
              xs={12}
              md={4}
            >
              <Typography variant="h6">Basic details</Typography>
            </Grid> */}
            <Grid
              xs={12}
              md={12}
            >
              <Stack spacing={3} alignItems="center">
                <Stack
                  alignItems="center"
                  direction="row"
                  spacing={2}
                >
                  {/* <Box
                    sx={{
                      borderColor: 'neutral.300',
                      borderRadius: '50%',
                      borderStyle: 'dashed',
                      borderWidth: 1,
                      p: '4px',
                    }}
                  >
                    <Box
                      sx={{
                        borderRadius: '50%',
                        height: '100%',
                        width: '100%',
                        position: 'relative',
                      }}
                    >
                      <Box
                        sx={{
                          alignItems: 'center',
                          backgroundColor: (theme) => alpha(theme.palette.neutral[700], 0.5),
                          borderRadius: '50%',
                          color: 'common.white',
                          cursor: 'pointer',
                          display: 'flex',
                          height: '100%',
                          justifyContent: 'center',
                          left: 0,
                          opacity: 0,
                          position: 'absolute',
                          top: 0,
                          width: '100%',
                          zIndex: 1,
                          '&:hover': {
                            opacity: 1,
                          },
                        }}
                      >
                        <Stack
                          alignItems="center"
                          direction="row"
                          spacing={1}
                        >
                          <SvgIcon color="inherit">
                            <Camera01Icon />
                          </SvgIcon>
                          <Typography
                            color="inherit"
                            variant="subtitle2"
                            sx={{ fontWeight: 700 }}
                          >
                            Select
                          </Typography>
                        </Stack>
                      </Box>
                      <Avatar
                        src={avatar}
                        sx={{
                          height: 100,
                          width: 100,
                        }}
                      >
                        <SvgIcon>
                          <User01Icon />
                        </SvgIcon>
                      </Avatar>
                    </Box>
                  </Box> */}
                  <Box
                    sx={{
                      borderColor: 'neutral.300',
                      borderRadius: '50%',
                      borderStyle: 'dashed',
                      borderWidth: 1,
                      p: '4px',
                    }}
                  >
                    <Box sx={{ position: 'relative', height: 100, width: 100 }}>
                        {/* Overlay clickable area */}
                        <Box
                          onClick={isUploadingFile ? undefined : handleClick}
                          sx={{
                            alignItems: 'center',
                            backgroundColor: (theme) => alpha(theme.palette.grey[700], 0.5),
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
                              opacity: isUploadingFile ? 1 : 1,
                            },
                          }}
                        >
                          <Stack alignItems="center" direction="row" spacing={1}>
                            {isUploadingFile ? (
                              <CircularProgress size={20} color="inherit" />
                            ) : (
                              <SvgIcon color="inherit">
                                <Camera01Icon />
                              </SvgIcon>
                            )}
                            <Typography color="inherit" variant="caption" sx={{ fontWeight: 700 }}>
                              {isUploadingFile ? 'Uploading...' : 'Select'}
                            </Typography>
                          </Stack>
                        </Box>

                        {/* Avatar */}
                        <Avatar
                          src={profileAvatar}
                          sx={{
                            height: 100,
                            width: 100,
                            img: {
                              objectFit: 'contain',
                            }
                          }}
                        >

                          {/* <SvgIcon>
                            <User01Icon />
                          </SvgIcon> */}
                          <Typography variant="h5">
                            {getInitials(name)}
                          </Typography>
                        </Avatar>

                        {/* Hidden file input */}
                        <input
                          type="file"
                          accept="image/*"
                          ref={fileInputRef}
                          style={{ display: 'none' }}
                          onChange={handleFileChange}
                          disabled={isUploadingFile}
                        />
                    </Box>
                  </Box>
                  {/* <Button
                    color="inherit"
                    size="small"
                  >
                    Change
                  </Button> */}
                </Stack>
                <Stack
                  direction={"row"}
                  spacing={3}
                  width={"100%"}
                >
                  <Stack
                    direction={"column"}
                    spacing={3}
                    width={"50%"}
                  >
                    <Stack
                    alignItems="center"
                    direction="row"
                  >
                    <TextField
                      value={firstName}
                      onChange={(e) => onFormChange?.('firstName', e.target.value)}
                      label="First Name"
                      sx={{ flexGrow: 1 }}
                    />
                  {/* <Button
                    color="inherit"
                    size="small"
                  >
                    Save
                  </Button> */}
                    </Stack>
                    <Stack
                      alignItems="center"
                      direction="row"
                    >
                      <TextField
                        defaultValue={email}
                        disabled
                        label="Email Address"
                        sx={{
                          flexGrow: 1,
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderStyle: 'dashed',
                          },
                        }}
                      />
                      {/* <Button
                        color="inherit"
                        size="small"
                      >
                        Edit
                      </Button> */}
                    </Stack>
                    <Stack
                        alignItems="center"
                        direction="row"
                      >
                        {/* <TextField
                          label="Phone Number"
                          type="tel"
                          value={contactValue}
                          onChange={handleContactChange}
                          sx={{ flexGrow: 1 }}
                          error={contactError}
                          helperText={contactError ? "Enter a valid phone number (e.g. +1234567890)" : ""}
                          inputProps={{
                            inputMode: "tel",
                            maxLength: 16, // + plus 15 digits
                          }}
                        /> */}
                        <MuiPhoneNumber
                          defaultCountry={'us'} // Set a default country, e.g., 'us' for United States
                          value={phoneNo || ''}
                          onChange={(value) => onFormChange?.('phoneNo', value || '')}
                          disableAreaCodes={true}
                          dropdownClass="phone-dropdown"
                          label="Phone Number" // Label for the input field
                          variant="filled" // MUI TextField variant
                          fullWidth // Make the input take full width
                        />
                    </Stack>
                  </Stack>

                  <Stack
                    direction={"column"}
                    spacing={3}
                    width={"50%"}
                  >
                    <Stack
                  alignItems="center"
                  direction="row"
                  spacing={2}
                >
                  <TextField
                    value={lastName}
                    onChange={(e) => onFormChange?.('lastName', e.target.value)}
                    label="Last Name"
                    sx={{ flexGrow: 1 }}
                  />
                    </Stack>

                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={2}
                    >
                      <TextField
                        defaultValue="Team Lead"
                        disabled
                        label="Role"
                        sx={{
                          flexGrow: 1,
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderStyle: 'dashed',
                          },
                        }}
                      />
                    </Stack>

                    <Stack
                      alignItems="center"
                      direction="row"
                      spacing={2}
                    >
                      <TextField
                        value={team || ''}
                        onChange={(e) => onFormChange?.('team', e.target.value)}
                        label="Team"
                        sx={{ flexGrow: 1 }}
                      />
                    </Stack>
                  </Stack>
                    
                </Stack>
                <Stack
                  alignItems="center"
                  direction="row"
                  spacing={2}
                  width={"100%"}
                >
                  <TextField
                    value={jobTitle || ''}
                    onChange={(e) => onFormChange?.('jobTitle', e.target.value)}
                    label="Job Title"
                    sx={{ flexGrow: 1 }}
                  />
                </Stack>
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      {/* <Card>
        <CardContent>
          <Grid
            container
            spacing={3}
          >
            <Grid
              xs={12}
              md={4}
            >
              <Typography variant="h6">Public profile</Typography>
            </Grid>
            <Grid
              xs={12}
              sm={12}
              md={8}
            >
              <Stack
                divider={<Divider />}
                spacing={3}
              >
                <Stack
                  alignItems="flex-start"
                  direction="row"
                  justifyContent="space-between"
                  spacing={3}
                >
                  <Stack spacing={1}>
                    <Typography variant="subtitle1">Make Contact Info Public</Typography>
                    <Typography
                      color="text.secondary"
                      variant="body2"
                    >
                      Means that anyone viewing your profile will be able to see your contacts
                      details.
                    </Typography>
                  </Stack>
                  <Switch />
                </Stack>
                <Stack
                  alignItems="flex-start"
                  direction="row"
                  justifyContent="space-between"
                  spacing={3}
                >
                  <Stack spacing={1}>
                    <Typography variant="subtitle1">Available to hire</Typography>
                    <Typography
                      color="text.secondary"
                      variant="body2"
                    >
                      Toggling this will let your teammates know that you are available for
                      acquiring new projects.
                    </Typography>
                  </Stack>
                  <Switch defaultChecked />
                </Stack>
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <Card>
        <CardContent>
          <Grid
            container
            spacing={3}
          >
            <Grid
              xs={12}
              md={4}
            >
              <Typography variant="h6">Delete Account</Typography>
            </Grid>
            <Grid
              xs={12}
              md={8}
            >
              <Stack
                alignItems="flex-start"
                spacing={3}
              >
                <Typography variant="subtitle1">
                  Delete your account and all of your source data. This is irreversible.
                </Typography>
                <Button
                  color="error"
                  variant="outlined"
                >
                  Delete account
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card> */}
    </Stack>
  );
};
