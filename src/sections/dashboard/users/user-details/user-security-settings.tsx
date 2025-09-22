import React from 'react';
import type { FC } from 'react';
import { useCallback, useState } from 'react';
import { format } from 'date-fns';
import ArrowRightIcon from '@untitled-ui/icons-react/build/esm/ArrowRight';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { Dialog, DialogActions, DialogContent, IconButton, InputAdornment } from '@mui/material';
import 'src/sections/dashboard/users/create-user/dialog.css';
import { paths } from 'src/paths';
import { useRouter } from 'src/lib/hooks/use-router';
import { useUI } from 'src/lib/hooks/use-ui';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDoNotEnter } from '@fortawesome/pro-light-svg-icons';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';

export const UserSecuritySettings = () => {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [isDisabledDialogOpen, setDisabledDialogOpen] = React.useState(false);
  const [isPasswordEdit, setPasswordEdit] = React.useState<Boolean>(false);
  const [showPassword, setShowPassword] = useState(false);

  const { showSnackbar } = useUI();
  const router = useRouter();

  const handleEdit = useCallback((): void => {
    setIsEditing((prevState) => !prevState);
  }, []);

  const handleDisabledDialogOpen = () => {
    setDisabledDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setDisabledDialogOpen(false);
  };

  const handlePasswordEdit = () => {
    setPasswordEdit(!isPasswordEdit);
  };

  const handleTogglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  return (
    <>
      <Stack spacing={2}>
        <Grid
          container
          spacing={2}
        >
          <Grid
            xl={11}
            lg={12}
            sx={{ margin: '0 auto' }}
          >
            <Card>
              <CardContent>
                <Grid
                  container
                  spacing={2}
                >
                  <Grid
                    xs={12}
                    md={4}
                  >
                    <Typography variant="h6">Change password</Typography>
                    <Typography variant="body2">
                      Enter your new password to update your account security
                    </Typography>
                  </Grid>
                  <Grid
                    xs={12}
                    sm={12}
                    md={8}
                  >
                    {!isPasswordEdit && (
                      <Stack
                        alignItems="center"
                        direction="row"
                        spacing={2}
                      >
                        <TextField
                          disabled={true}
                          label="Password"
                          type="password"
                          defaultValue="Thebestpasswordever123#"
                          sx={{
                            flexGrow: 1,
                            ...(!isEditing && {
                              '& .MuiOutlinedInput-notchedOutline': {
                                borderStyle: 'dotted',
                              },
                            }),
                          }}
                        />
                        <Button
                          variant="outlined"
                          onClick={handlePasswordEdit}
                        >
                          Change
                        </Button>
                      </Stack>
                    )}
                    {isPasswordEdit && (
                      <Stack
                        alignItems="center"
                        display="flex"
                        justifyContent="flex-end"
                        spacing={2}
                      >
                        <TextField
                          label="Current Password *"
                          placeholder="Password"
                          type={showPassword ? 'text' : 'password'}
                          fullWidth
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton
                                  edge="end"
                                  onClick={handleTogglePasswordVisibility}
                                  aria-label="toggle password visibility"
                                >
                                  {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                </IconButton>
                              </InputAdornment>
                            ),
                          }}
                        />
                        <TextField
                          fullWidth={true}
                          label="New Password *"
                          type={showPassword ? 'text' : 'password'}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton
                                  edge="end"
                                  onClick={handleTogglePasswordVisibility}
                                  aria-label="toggle password visibility"
                                >
                                  {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                </IconButton>
                              </InputAdornment>
                            ),
                          }}
                        />
                        <TextField
                          fullWidth={true}
                          label="Confirm New Password *"
                          type={showPassword ? 'text' : 'password'}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton
                                  edge="end"
                                  onClick={handleTogglePasswordVisibility}
                                  aria-label="toggle password visibility"
                                >
                                  {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                </IconButton>
                              </InputAdornment>
                            ),
                          }}
                        />
                        <Grid
                          xl={12}
                          lg={12}
                          xs={12}
                          sx={{ margin: '0 auto', padding: 0 }}
                        >
                          <Stack
                            direction="row"
                            justifyContent="flex-end"
                          >
                            <Button
                              variant="contained"
                              onClick={() => {
                                handlePasswordEdit();
                              }}
                            >
                              Save
                            </Button>
                          </Stack>
                        </Grid>
                      </Stack>
                    )}
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
          <Grid
            xl={11}
            lg={12}
            sx={{ margin: '0 auto' }}
          >
            <Card>
              <CardContent>
                <Grid
                  container
                  spacing={2}
                >
                  <Grid
                    xs={12}
                    md={4}
                  >
                    <Typography variant="h6">Multi Factor Authentication</Typography>
                    <Typography variant="body2">
                      Enable additional layers of security for your account
                    </Typography>
                  </Grid>
                  <Grid
                    xs={12}
                    // sm={6}
                    md={4}
                  >
                    <Card
                      sx={{ height: '100%' }}
                      variant="outlined"
                    >
                      <CardContent>
                        <Box
                          sx={{
                            display: 'block',
                            position: 'relative',
                          }}
                        >
                          <Box
                            sx={{
                              '&::before': {
                                backgroundColor: 'error.main',
                                borderRadius: '50%',
                                content: '""',
                                display: 'block',
                                height: 8,
                                left: 4,
                                position: 'absolute',
                                top: 7,
                                width: 8,
                                zIndex: 1,
                              },
                            }}
                          >
                            <Typography
                              color="error"
                              sx={{ pl: 3 }}
                              variant="body2"
                            >
                              Off
                            </Typography>
                          </Box>
                        </Box>
                        <Typography
                          sx={{ mt: 1 }}
                          variant="subtitle2"
                        >
                          Authenticator App
                        </Typography>
                        <Typography
                          color="text.secondary"
                          sx={{ mt: 1 }}
                          variant="body2"
                        >
                          Use an authenticator app to generate one-time security codes
                        </Typography>
                        <Box sx={{ mt: 4 }}>
                          <Button
                            endIcon={<SvgIcon component={ArrowRightIcon} />}
                            variant="outlined"
                          >
                            Enable
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                  <Grid
                    sm={6}
                    // xs={12}
                    md={4}
                  >
                    <Card
                      sx={{ height: '100%' }}
                      variant="outlined"
                    >
                      <CardContent>
                        <Box sx={{ position: 'relative' }}>
                          <Box
                            sx={{
                              '&::before': {
                                backgroundColor: 'error.main',
                                borderRadius: '50%',
                                content: '""',
                                display: 'block',
                                height: 8,
                                left: 4,
                                position: 'absolute',
                                top: 7,
                                width: 8,
                                zIndex: 1,
                              },
                            }}
                          >
                            <Typography
                              color="error"
                              sx={{ pl: 3 }}
                              variant="body2"
                            >
                              Off
                            </Typography>
                          </Box>
                        </Box>
                        <Typography
                          sx={{ mt: 1 }}
                          variant="subtitle2"
                        >
                          Text Message
                        </Typography>
                        <Typography
                          color="text.secondary"
                          sx={{ mt: 1 }}
                          variant="body2"
                        >
                          Use your mobile phone to receive security codes via SMS.
                        </Typography>
                        <Box sx={{ mt: 4 }}>
                          <Button
                            endIcon={<SvgIcon component={ArrowRightIcon} />}
                            variant="outlined"
                          >
                            Enable
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
          <Grid
            xl={11}
            lg={12}
            sx={{ margin: '0 auto' }}
          >
            <Card>
              <CardContent>
                <Grid
                  container
                  spacing={2}
                >
                  <Grid
                    xs={12}
                    md={4}
                  >
                    <Typography variant="h6">Disable Account</Typography>
                    <Typography variant="body2">
                      Disable your account and all associated data
                    </Typography>
                  </Grid>
                  <Grid
                    xs={12}
                    md={8}
                  >
                    <Stack
                      alignItems="flex-start"
                      spacing={2}
                    >
                      <Typography variant="subtitle1">
                        Disabling your account will permanently delete all your data. This action
                        cannot be undone
                      </Typography>
                      <Button
                        color="error"
                        variant="outlined"
                        onClick={() => {
                          handleDisabledDialogOpen();
                        }}
                      >
                        Disable
                      </Button>
                    </Stack>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Stack>
      <CustomDialog
        isOpen={isDisabledDialogOpen}
        onClose={handleDialogClose}
        icon={faDoNotEnter}
        iconBackgroundColor="#F04438"
        title="Are you sure ?"
        content="Are you sure you want to disable your account and all of your source data? This is
        irreversible."
        button1Text="Cancel"
        button2Text="Ok"
        Button1={handleDialogClose}
        Button2={() => {
          showSnackbar('success', 'You disabled the Account!');
          // router.push(paths.dashboard.users.index);
          handleDialogClose();
        }}
      />
    </>
  );
};
