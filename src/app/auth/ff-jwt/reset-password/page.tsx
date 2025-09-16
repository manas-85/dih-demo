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
import type { AuthContextType } from 'src/contexts/auth/jwt';
import { useAuth } from 'src/hooks/use-auth';
import { useMounted } from 'src/hooks/use-mounted';
import { usePageView } from 'src/hooks/use-page-view';
import { useRouter } from 'src/hooks/use-router';
import { useSearchParams } from 'src/hooks/use-search-params';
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
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEye,
  faEyeSlash,
  faInfo,
  faInfoCircle,
  faSquareExclamation,
} from '@fortawesome/pro-light-svg-icons';
import { faCheckCircle, faCircle } from '@fortawesome/pro-solid-svg-icons';
import { faCircleExclamation } from '@fortawesome/pro-solid-svg-icons';
import { useUI } from 'src/hooks/use-ui';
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
  const [verifyCode, setVerifyCode] = useState(false);
  const username = searchParams.get('username') || undefined;
  const { forgotPasswordSubmit } = useAuth<AuthContextType>();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordTooltipOpen, setPasswordTooltipOpen] = useState(false);
  // const [timeLeft, setTimeLeft] = useState(90);
  // const [timerFinished, setTimerFinished] = useState(false);
  const [buttonLoading, setbuttonLoading] = React.useState(false);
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
          const href = paths.auth.jwt.login + `?${searchParams}`;
          router.push(href);
        }
      } catch (err) {
        console.error(err);

        if (isMounted()) {
          helpers.setStatus({ success: false });
          helpers.setErrors({ submit: err.message });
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
          mt={verifyCode ? '0' : '8px'}
          alignItems="center"
        >
          {!verifyCode && (
            <>
              <Typography variant="h5">Verification Code</Typography>
              <Typography
                variant="body2"
                sx={{ textAlign: 'center' }}
              >
                An email with a verification code has been sent to ja•••••ks@netcom.com. Please
                enter the code below.
              </Typography>
            </>
          )}
          {verifyCode && (
            <>
              <Typography variant="h5">Change your password</Typography>
              <Typography
                variant="body2"
                sx={{ textAlign: 'center' }}
              >
                Enter a new password below to change your password
              </Typography>
            </>
          )}
        </Stack>
        <form
          noValidate
          onSubmit={formik.handleSubmit}
        >
          <Stack spacing={3}>
            {!verifyCode && (
              <FormControl sx={{ maxWidth: '490px' }}>
                <Stack
                  spacing={3}
                  my={7}
                >
                  <Stack>
                    <TextField
                      fullWidth
                      variant="outlined"
                      label="Enter code"
                      error={!!(formik.touched.code && formik.errors.code)}
                      onBlur={() => formik.handleBlur('code')}
                      // onChange={(value) => formik.setFieldValue('code', value)}
                      onChange={formik.handleChange}
                      onFocus={() => formik.setFieldTouched('code')}
                      type="text"
                      name="code"
                      value={formik.values.code}
                    />
                    {formik.errors.code && (
                      <FormHelperText error>{formik.errors.code}</FormHelperText>
                    )}
                  </Stack>
                  <Button
                    fullWidth
                    size="large"
                    type="button"
                    variant="contained"
                    color="success"
                    onClick={() => {
                      if (!formik.values.code) {
                        formik.setFieldError('code', 'Code is required');
                        formik.setFieldTouched('code');
                      } else if (!formik.errors.code) {
                        setVerifyCode(true);
                      }
                    }}
                  >
                    Verify
                  </Button>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'center',
                    }}
                  >
                    <Stack
                      alignItems="center"
                      direction="row"
                      gap={0.5}
                    >
                      <Typography variant="subtitle2">Didn&apos;t receive the code?</Typography>
                      <Link
                        component={RouterLink}
                        href={paths.auth.jwt.resetPassword}
                        underline="hover"
                        variant="subtitle2"
                        onClick={() => {
                          showSnackbar('success', 'The code has been sent to your email.', '0');
                          router.push(paths.auth.jwt.resetPassword);
                        }}
                      >
                        Resend
                      </Link>
                    </Stack>
                  </Box>
                </Stack>
              </FormControl>
            )}
            {verifyCode && (
              <>
                <Fade
                  in={verifyCode}
                  timeout={1000}
                >
                  <Stack
                    spacing={3}
                    my={3}
                  >
                    <Tooltip
                      arrow
                      placement="right-start"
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
                      sx={{ mt: 3 }}
                      type="submit"
                      variant="contained"
                      color="success"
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
                      href={paths.auth.jwt.login}
                    >
                      Back to login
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
