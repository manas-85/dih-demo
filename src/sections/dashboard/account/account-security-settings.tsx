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
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';
import { IconButton, InputAdornment, Tooltip } from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

import { Scrollbar } from 'src/components/scrollbar';
import { authApi } from 'src/app/api/auth';
import { useMediaQuery, useTheme } from '@mui/material';
import { PasswordTooltipContent } from 'src/custom-components/password-tooltip-content/password-tooltip-content';

interface LoginEvent {
  id: string;
  createdAt: number;
  ip: string;
  type: string;
  userAgent: string;
}

interface Requirement {
  text: string;
  valid: boolean;
}

interface AccountSecuritySettingsProps {
  loginEvents: LoginEvent[];
}

export const AccountSecuritySettings: FC<AccountSecuritySettingsProps> = props => {
  const { loginEvents } = props;
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordTooltipOpen, setPasswordTooltipOpen] = useState(false);
  const theme = useTheme();
  const mobileSize = useMediaQuery(theme.breakpoints.down(500));

  // Password form state
  const [oldPassword, setOldPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');

  // Form validation errors
  const [errors, setErrors] = useState<{
    oldPassword?: string;
    newPassword?: string;
    confirmPassword?: string;
  }>({});

  // Password requirements
  const passwordRequirements: Requirement[] = [
    { text: '12 characters long', valid: newPassword.length >= 12 },
    { text: '1 special character', valid: /[!@#$%^&*]/.test(newPassword) },
    { text: '1 number', valid: /\d/.test(newPassword) },
    { text: '1 uppercase letter', valid: /[A-Z]/.test(newPassword) },
  ];

  const handleTogglePasswordVisibility = () => {
    setShowPassword(prev => !prev);
  };

  const handleToggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(prev => !prev);
  };

  const validateForm = useCallback((): boolean => {
    const newErrors: typeof errors = {};

    if (!oldPassword.trim()) {
      newErrors.oldPassword = 'Old password is required';
    }

    if (!newPassword.trim()) {
      newErrors.newPassword = 'New password is required';
    } else {
      const allValid = passwordRequirements.every(req => req.valid);
      if (!allValid) {
        newErrors.newPassword = 'Password does not meet the requirements';
      }
    }

    if (!confirmPassword.trim()) {
      newErrors.confirmPassword = 'Confirm password is required';
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [oldPassword, newPassword, confirmPassword, passwordRequirements]);

  const handleEdit = useCallback((): void => {
    if (isEditing) {
      // Save logic
      if (validateForm()) {
        handleSave();
      }
    } else {
      // Edit mode - clear previous state
      setError(null);
      setSuccess(null);
      setErrors({});
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordTooltipOpen(false);
      setIsEditing(true);
    }
  }, [isEditing, validateForm]);

  const handleSave = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      await authApi.resetPassword({
        oldPassword,
        newPassword,
        confirmPassword,
      });

      setSuccess('Password updated successfully!');
      setIsEditing(false);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setErrors({});
      setPasswordTooltipOpen(false);
    } catch (err: any) {
      setError(err ? err?.error?.error : 'Failed to update password');
    } finally {
      setIsLoading(false);
    }
  }, [oldPassword, newPassword, confirmPassword]);

  return (
    <Stack spacing={4}>
      <Card>
        <CardContent>
          <Grid container spacing={3}>
            <Grid xs={12} md={4}>
              <Typography variant='h6'>Change password</Typography>
            </Grid>
            <Grid xs={12} sm={12} md={8}>
              <Stack spacing={3}>
                {/* Error and Success Messages */}
                {error && (
                  <Alert severity='error' onClose={() => setError(null)}>
                    {error}
                  </Alert>
                )}
                {success && (
                  <Alert severity='success' onClose={() => setSuccess(null)}>
                    {success}
                  </Alert>
                )}

                <Stack alignItems='center' direction={mobileSize ? 'column' : 'row'} spacing={3}>
                  <TextField
                    disabled={!isEditing || isLoading}
                    label='Old Password'
                    type={showPassword ? 'text' : 'password'}
                    placeholder='Enter current password'
                    value={oldPassword}
                    onChange={e => setOldPassword(e.target.value)}
                    error={!!errors.oldPassword}
                    helperText={errors.oldPassword}
                    required
                    sx={{
                      flexGrow: 1,
                      width: mobileSize ? '100%' : 'auto',
                      ...(!isEditing && {
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderStyle: 'dotted',
                        },
                      }),
                    }}
                    InputProps={{
                      endAdornment: isEditing ? (
                        <InputAdornment position='end'>
                          <IconButton edge='end' onClick={handleTogglePasswordVisibility} aria-label='toggle old password visibility'>
                            {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                          </IconButton>
                        </InputAdornment>
                      ) : undefined,
                    }}
                  />
                  <Tooltip arrow placement='top-start' title={<PasswordTooltipContent requirement={passwordRequirements} />} open={passwordTooltipOpen}>
                    <TextField
                      disabled={!isEditing || isLoading}
                      label='New Password'
                      type={showPassword ? 'text' : 'password'}
                      placeholder='Enter new password'
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      onFocus={() => setPasswordTooltipOpen(true)}
                      onBlur={() => setPasswordTooltipOpen(false)}
                      error={!!errors.newPassword}
                      helperText={errors.newPassword}
                      required
                      sx={{
                        flexGrow: 1,
                        width: mobileSize ? '100%' : 'auto',
                        ...(!isEditing && {
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderStyle: 'dotted',
                          },
                        }),
                      }}
                      InputProps={{
                        endAdornment: isEditing ? (
                          <InputAdornment position='end'>
                            <IconButton edge='end' onClick={handleTogglePasswordVisibility} aria-label='toggle password visibility'>
                              {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                            </IconButton>
                          </InputAdornment>
                        ) : undefined,
                      }}
                    />
                  </Tooltip>
                  <TextField
                    disabled={!isEditing || isLoading}
                    label='Confirm Password'
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder='Confirm new password'
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    error={!!errors.confirmPassword}
                    helperText={errors.confirmPassword}
                    required
                    sx={{
                      flexGrow: 1,
                      width: mobileSize ? '100%' : 'auto',
                      ...(!isEditing && {
                        '& .MuiOutlinedInput-notchedOutline': {
                          borderStyle: 'dotted',
                        },
                      }),
                    }}
                    InputProps={{
                      endAdornment: isEditing ? (
                        <InputAdornment position='end'>
                          <IconButton edge='end' onClick={handleToggleConfirmPasswordVisibility} aria-label='toggle confirm password visibility'>
                            {showConfirmPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                          </IconButton>
                        </InputAdornment>
                      ) : undefined,
                    }}
                  />
                  <Button onClick={handleEdit} disabled={isLoading} startIcon={isLoading ? <CircularProgress size={20} /> : null}>
                    {isLoading ? 'Saving...' : isEditing ? 'Save' : 'Edit'}
                  </Button>
                </Stack>
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <Card>
        <CardHeader title='Multi Factor Authentication' />
        <CardContent sx={{ pt: 0 }}>
          <Grid container spacing={4}>
            <Grid xs={12} sm={6}>
              <Card sx={{ height: '100%' }} variant='outlined'>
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
                      <Typography color='error' sx={{ pl: 3 }} variant='body2'>
                        Off
                      </Typography>
                    </Box>
                  </Box>
                  <Typography sx={{ mt: 1 }} variant='subtitle2'>
                    Authenticator App
                  </Typography>
                  <Typography color='text.secondary' sx={{ mt: 1 }} variant='body2'>
                    Use an authenticator app to generate one time security codes.
                  </Typography>
                  <Box sx={{ mt: 4 }}>
                    <Button
                      endIcon={
                        <SvgIcon>
                          <ArrowRightIcon />
                        </SvgIcon>
                      }
                      variant='outlined'
                    >
                      Set Up
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid sm={6} xs={12}>
              <Card sx={{ height: '100%' }} variant='outlined'>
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
                      <Typography color='error' sx={{ pl: 3 }} variant='body2'>
                        Off
                      </Typography>
                    </Box>
                  </Box>
                  <Typography sx={{ mt: 1 }} variant='subtitle2'>
                    Text Message
                  </Typography>
                  <Typography color='text.secondary' sx={{ mt: 1 }} variant='body2'>
                    Use your mobile phone to receive security codes via SMS.
                  </Typography>
                  <Box sx={{ mt: 4 }}>
                    <Button
                      endIcon={
                        <SvgIcon>
                          <ArrowRightIcon />
                        </SvgIcon>
                      }
                      variant='outlined'
                    >
                      Set Up
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <Card>
        <CardHeader title='Login history' subheader='Your recent login activity' />
        <Scrollbar>
          <Table sx={{ minWidth: 500 }}>
            <TableHead>
              <TableRow>
                <TableCell>Login type</TableCell>
                <TableCell>IP Address</TableCell>
                <TableCell>Client</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loginEvents.map(event => {
                const createdAt = format(event.createdAt, 'HH:mm a MM/dd/yyyy');

                return (
                  <TableRow key={event.id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                    <TableCell>
                      <Typography variant='subtitle2'>{event.type}</Typography>
                      <Typography variant='body2' color='body2'>
                        on {createdAt}
                      </Typography>
                    </TableCell>
                    <TableCell>{event.ip}</TableCell>
                    <TableCell>{event.userAgent}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Scrollbar>
      </Card>
    </Stack>
  );
};
