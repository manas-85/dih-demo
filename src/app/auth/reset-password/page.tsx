'use client';

import React, { FC, useEffect, useState } from 'react';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import { MuiOtpInput } from 'mui-one-time-password-input';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardHeader from '@mui/material/CardHeader';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import FormLabel from '@mui/material/FormLabel';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';

import { RouterLink } from 'src/components/router-link';
import { Seo } from 'src/components/seo';
import type { AuthContextType } from 'src/providers/auth/jwt';
import { useAuth } from 'src/lib/hooks/use-auth';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { usePageView } from 'src/lib/hooks/use-page-view';
import { useRouter } from 'src/lib/hooks/use-router';
import { useSearchParams } from 'src/lib/hooks/use-search-params';
import { paths } from 'src/paths';
import {
  Chip,
  Divider,
  Typography,
  Tooltip,
  SvgIcon,
  InputAdornment,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Popover,
  Snackbar,
  Alert,
  useTheme,
  useMediaQuery,
  Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faAsterisk,
  faEye,
  faEyeSlash,
  faInfo,
  faInfoCircle,
  faKey,
  faSquareExclamation,
} from '@fortawesome/pro-light-svg-icons';
import { faCheckCircle, faCircle } from '@fortawesome/pro-solid-svg-icons';
import { faCircleExclamation } from '@fortawesome/pro-solid-svg-icons';
import { users } from 'src/app/api/auth/data';
import type { User } from 'src/types/user';
import { useUI } from 'src/lib/hooks/use-ui';
import { PasswordTooltipContent } from 'src/custom-components/password-tooltip-content/password-tooltip-content';
import LoadingButton from '@mui/lab/LoadingButton';
import Fade from '@mui/material/Fade';

interface Requirement {
  text: string;
  valid: boolean;
}
interface Values {
  code: string;
  email: string;
  password: string;
  passwordConfirm: string;
  submit: null;
}

const getInitialValues = (username?: string): Values => ({
  code: '',
  email: username || '',
  password: '',
  passwordConfirm: '',
  submit: null,
});
// interface PasswordTooltipContentProps {
//   requirement?: Requirement[];
// }
const validationSchema = Yup.object({
  code: Yup.string().min(6).max(6).required('Code is required'),
  email: Yup.string().email('Invalid email format').max(255).required('Email address is required'),
  password: Yup.string()
    .min(8, 'Must be at least 8 characters')
    .max(255)
    .required('Password is Required')
    .test('passwordRequirements', 'Password does not meet the requirements', function (value) {
      const passwordRequirements = [
        { text: '8 characters long', valid: value && value.length >= 8 },
        { text: '1 special character', valid: /[!@#$%^&*]/.test(value || '') },
        { text: '1 number', valid: /\d/.test(value || '') },
        { text: '1 uppercase letter', valid: /[A-Z]/.test(value || '') },
      ];

      return passwordRequirements.every((req) => req.valid);
    }),
  passwordConfirm: Yup.string()
    .oneOf([Yup.ref('password')], 'Password not matched')
    .required('Password is Required'),
});
// export const PasswordTooltipContent: FC<PasswordTooltipContentProps> = (props) => {
//   const { requirement = [] } = props;
//   return (
//     <>
//       <List dense>
//         {requirement.map((req: any, index: number) => (
//           <ListItem key={index}>
//             <ListItemIcon>
//               <SvgIcon>
//                 <FontAwesomeIcon
//                   icon={req.valid ? faCheckCircle : faCheckCircle}
//                   color={req.valid ? '#5aba8a' : '#cdcdcd'}
//                 />
//               </SvgIcon>
//             </ListItemIcon>
//             <ListItemText primary={req.text} />
//           </ListItem>
//         ))}
//       </List>
//     </>
//   );
// };

const Page = () => {
  const isMounted = useMounted();
  const router = useRouter();
  const { showSnackbar } = useUI();
  const searchParams = useSearchParams();
  const theme = useTheme();
  const [verifyCode, setVerifyCode] = useState(false);
  const username = searchParams.get('username') || undefined;
  const { forgotPasswordSubmit } = useAuth<AuthContextType>();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [passwordTooltipOpen, setPasswordTooltipOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState(5);
  const [timerFinished, setTimerFinished] = useState(false);
  const [buttonLoading, setbuttonLoading] = React.useState(false);
  const TabletSize = useMediaQuery((theme: Theme) => theme.breakpoints.down(900));
  const SmallMobileSize = useMediaQuery((theme: Theme) => theme.breakpoints.down(400));

  // Find user by email when component mounts
  useEffect(() => {
    if (username) {
      const user = users.find((user) => user.email === username);
      if (user) {
        setCurrentUser(user);
      }
    }
  }, [username]);

  // Countdown timer effect
  useEffect(() => {
    if (timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setTimerFinished(true);
      return () => {}; // Return empty cleanup function
    }
  }, [timeLeft]);

  const handleResend = () => {
    setTimeLeft(60);
    setTimerFinished(false);
    showSnackbar('success', 'The code has been sent to your email.', '0');
  };

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: getInitialValues(username),
    validationSchema,
    onSubmit: async (values, helpers): Promise<void> => {
      try {
        const allValid = passwordRequirements.every((req) => req.valid);
        console.log('allValid', allValid);
        if (!allValid) {
          helpers.setErrors({ password: 'Password does not meet the requirements' });
          return;
        }
        setbuttonLoading(true);
        await forgotPasswordSubmit(values.email, values.code, values.password);

        if (isMounted()) {
          const searchParams = new URLSearchParams({ username: values.email }).toString();
          const href = paths.auth.login + `?${searchParams}`;
          router.push(href);
        }
      } catch (err) {
        console.error(err);

        if (isMounted()) {
          helpers.setStatus({ success: false });
          const errorMessage = err instanceof Error ? err.message : 'Password reset failed. Please try again.';
          helpers.setErrors({ submit: errorMessage });
          helpers.setSubmitting(false);
        }
      }
    },
  });

  // const formatTime = (seconds: number) => {
  //   const minutes = Math.floor(seconds / 60);
  //   const secs = seconds % 60;
  //   return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
  // };

  // const handleResendCode = () => {
  //   setTimeLeft(60); // Reset the timer
  //   setTimerFinished(false);
  //   // Logic to resend the code
  // };

  usePageView();

  // useEffect(() => {
  //   const timer = setInterval(() => {
  //     setTimeLeft((prevTime) => {
  //       if (prevTime > 0) {
  //         return prevTime - 1;
  //       } else {
  //         setTimerFinished(true);
  //         clearInterval(timer);
  //         return 0;
  //       }
  //     });
  //   }, 1000);

  //   return () => clearInterval(timer);
  // }, [handleResendCode]);
  const passwordRequirements = [
    { text: '8 characters long', valid: formik.values.password.length >= 8 },
    { text: '1 special character', valid: /[!@#$%^&*]/.test(formik.values.password) },
    { text: '1 number', valid: /\d/.test(formik.values.password) },
    { text: '1 uppercase letter', valid: /[A-Z]/.test(formik.values.password) },
  ];

  return (
    <>
      <Seo title="Reset Password" />
      <div>
        <Stack
          spacing={4}
          alignItems="center"
          textAlign="center"
        >
          <Stack
              spacing={1}
              alignItems="center"
            >
            {!verifyCode && (
              <>
                <Box sx={{ textAlign: 'center', width: '56px', height: '56px', backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.paper : theme.palette.common.white, my: '32px !important', border: '1px solid', borderColor: (theme) => theme.palette.divider, borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <FontAwesomeIcon icon={faAsterisk} color='primary.main' size='xl' />
                </Box>
                <Typography
                  variant="h5"
                  sx={{fontWeight: 600, color: 'text.primary'}}
                >
                  Check your email
                </Typography>
                <Typography
                  variant="body1"
                  sx={{color: 'text.secondary'}}
                >
                  We've sent your verification link to{' '}
                  <strong>{currentUser?.email || formik.values.email}</strong>
                </Typography>
              </>
            )}
            {verifyCode && (
              <>
                <Box sx={{ textAlign: 'center', width: '56px', height: '56px', backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.paper : theme.palette.common.white, my: '32px !important', border: '1px solid', borderColor: (theme) => theme.palette.divider, borderRadius: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <FontAwesomeIcon icon={faKey} color='primary.main' size='xl' />
                </Box>
                <Typography variant="h5"
                      sx={{fontWeight: 600, color: 'text.primary'}}>Change your password</Typography>
                <Typography
                  variant="body1"
                  sx={{color: 'text.secondary'}}
                >
                  Enter a new password below to change your password
                </Typography>
              </>
            )}
          </Stack>
        </Stack>
        <form
          noValidate
          onSubmit={formik.handleSubmit}
        >
          <Stack
            spacing={2}
            alignItems="center"
            textAlign="center"
          >
            {!verifyCode && (
              <FormControl sx={{ width: '100%' }}>
                <Stack
                  spacing={3}
                  my={3}
                >
                  <Stack spacing={2}
                   alignItems="flex-start">
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 500, color: 'text.primary' }}
                    >
                      Verification code
                    </Typography>
                    <Stack
                      direction="row"
                      spacing={2}
                      justifyContent="center"
                      alignItems="center"
                      sx={{ width: '100%' }}
                    >
                      {[0, 1, 2, 3, 4, 5].map((index) => (
                        <TextField
                          key={index}
                          variant="outlined"
                          inputProps={{
                            maxLength: 1,
                            style: {
                              textAlign: 'center',
                              fontSize: '24px',
                              fontWeight: 'bold',
                            },
                          }}
                          sx={{
                            width: '50px',
                            backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.paper : theme.palette.common.white,
                            '& .MuiOutlinedInput-root': {
                              '& fieldset': {
                                borderColor: (theme) => theme.palette.divider,
                              },
                              '&:hover fieldset': {
                                borderColor: (theme) => theme.palette.action.active,
                              },
                              '&.Mui-focused fieldset': {
                                borderColor: theme.palette.primary.main,
                              },
                            },
                          }}
                          value={formik.values.code[index] || ''}
                          onChange={(e) => {
                            const value = e.target.value;
                            if (value.length <= 1) {
                              const newCode = formik.values.code.split('');
                              newCode[index] = value;
                              formik.setFieldValue('code', newCode.join(''));

                              // Auto-focus next field
                              if (value && index < 5) {
                                const nextField = document.querySelector(
                                  `input[name="code-${index + 1}"]`
                                ) as HTMLInputElement;
                                if (nextField) nextField.focus();
                              }
                            }
                          }}
                          onKeyDown={(e) => {
                            // Handle backspace to go to previous field
                            if (e.key === 'Backspace' && !formik.values.code[index] && index > 0) {
                              const prevField = document.querySelector(
                                `input[name="code-${index - 1}"]`
                              ) as HTMLInputElement;
                              if (prevField) prevField.focus();
                            }
                          }}
                          name={`code-${index}`}
                          error={!!(formik.touched.code && formik.errors.code)}
                        />
                      ))}
                    </Stack>
                    {formik.errors.code && (
                      <FormHelperText
                        sx={{ textAlign: 'left' }}
                      >
                        {formik.errors.code}
                      </FormHelperText>
                    )}
                    {timerFinished ? (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={SmallMobileSize ? { width: '100%', display: 'flex', justifyContent: 'center', flexDirection: 'column' } : undefined}
                      >
                        Didn't get the code?{' '}
                        <Link
                          component={RouterLink}
                          href={paths.auth.resetPassword}
                          underline="hover"
                          variant="subtitle2"
                          onClick={handleResend}
                          sx={{ color: 'primary.main', fontWeight: 500 }}
                        >
                          Resend
                        </Link>
                        {' or '}
                        <Link
                          component={RouterLink}
                          href={paths.auth.forgotPassword}
                          underline="hover"
                          variant="subtitle2"
                          sx={{ color: 'primary.main', fontWeight: 500 }}
                        >
                          edit your email address
                        </Link>
                      </Typography>
                    ) : (
                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        Get another code in {timeLeft}s
                      </Typography>
                    )}
                  </Stack>

                  {/* Divider */}
                  {/* <Divider sx={{ my: 2, width: '100%', borderColor: 'grey.200' }} /> */}

                  <Stack
                     spacing={2}
                     alignItems="center"
                     sx={{ width: '100%' }}
                  >
                    <Button
                      size="large"
                      type="button"
                      fullWidth
                      variant="contained"
                      disabled={formik.values.code.length !== 6}
                      onClick={() => {
                        if (!formik.values.code) {
                          formik.setFieldError('code', 'Code is required');
                          formik.setFieldTouched('code');
                        } else if (!formik.errors.code) {
                          setVerifyCode(true);
                        }
                      }}
                    >
                      Next
                    </Button>
                  </Stack>
                </Stack>
              </FormControl>
            )}
            {verifyCode && (
              <>
                <Fade
                  in={verifyCode}
                  timeout={1000}
                  style={{ width: '100%', marginTop: '32px' }}
                >
                  <Stack
                    spacing={3}
                    my={3}
                  >
                    <Tooltip
                      arrow
                      placement = {TabletSize ? "top-start" : "right-start"}
                      title={<PasswordTooltipContent requirement={passwordRequirements} />}
                      open={passwordTooltipOpen && formik.values.password.length >= 3}
                    >
                      <TextField
                        error={!!(formik.touched.password && formik.errors.password)}
                        fullWidth
                        variant="outlined"
                        helperText={formik.touched.password && formik.errors.password}
                        label="New Password"
                        name="password"
                        sx={{ backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.paper : theme.palette.common.white }}
                        onBlur={(e) => {
                          formik.handleBlur(e);
                          setPasswordTooltipOpen(false);
                        }}
                        onFocus={() => setPasswordTooltipOpen(true)}
                        onChange={formik.handleChange}
                        type={showPassword ? 'text' : 'password'}
                        value={formik.values.password}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              <IconButton
                                onClick={() => {
                                  setShowPassword(!showPassword);
                                }}
                              >
                                <SvgIcon>
                                  <FontAwesomeIcon icon={showPassword ? faEye : faEyeSlash} />
                                </SvgIcon>
                              </IconButton>
                            </InputAdornment>
                          ),
                        }}
                      />
                    </Tooltip>

                    <TextField
                      error={!!(formik.touched.passwordConfirm && formik.errors.passwordConfirm)}
                      fullWidth
                      variant="outlined"
                      helperText={formik.touched.passwordConfirm && formik.errors.passwordConfirm}
                      label="Confirm New Password"
                      name="passwordConfirm"
                      sx={{ backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.paper : theme.palette.common.white }}
                      onBlur={formik.handleBlur}
                      onChange={formik.handleChange}
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={formik.values.passwordConfirm}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton
                              onClick={() => {
                                setShowConfirmPassword(!showConfirmPassword);
                              }}
                            >
                              <SvgIcon>
                                <FontAwesomeIcon icon={showConfirmPassword ? faEye : faEyeSlash} />
                              </SvgIcon>
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                    <LoadingButton
                      fullWidth
                      size="large"
                      sx={{ mt: 2 }}
                      type="submit"
                      variant="contained"
                      color="primary"
                      onClick={() => {
                        formik.handleSubmit();
                      }}
                      loading={buttonLoading}
                      loadingPosition="end"
                    >
                      <span>Reset Password</span>
                    </LoadingButton>
                    {/* <Button
                      // disabled={formik.isSubmitting}
                      fullWidth
                      size="large"
                      sx={{ mt: 3 }}
                      type="submit"
                      variant="contained"
                      color="success"
                      //href={paths.auth.jwt.login}
                      onClick={() => {
                        formik.handleSubmit();
                      }}
                    >
                      Reset Password
                    </Button> */}
                    <Button
                      disabled={formik.isSubmitting}
                      fullWidth
                      size="large"
                      type="submit"
                      variant="text"
                      href={paths.auth.login}
                    >
                      Back to Login
                    </Button>
                  </Stack>
                </Fade>
              </>
            )}
          </Stack>
          {formik.errors.submit && (
            <FormHelperText
              error
              sx={{ mt: 3 }}
            >
              {formik.errors.submit as string}
            </FormHelperText>
          )}
        </form>
      </div>
    </>
  );
};

export default Page;

{
  /* <Stack
  alignItems="center"
  spacing={1}
>
  <Chip
    label={formik.values.email}
    variant="outlined"
    color="primary"
    sx={{ width: '250px', fontSize: '14px' }}
  />
  <Typography
    variant="body2"
    color="textSecondary"
  >
    {`Time Remaining: ${formatTime(timeLeft)}`}
  </Typography>
</Stack> */
}

{
  /* <Stack
  mx="auto"
  direction="row"
  alignItems="center"
  spacing={1}
>
  <Chip
    label={formik.values.email}
    variant="outlined"
    color="primary"
    sx={{ width: '250px', fontSize: '14px' }}
  />
</Stack> */
}
