// 'use client';
//
// import { useState } from 'react';
// import { useRouter } from 'next/navigation';
// import Button from '@mui/material/Button';
// import Link from '@mui/material/Link';
// import Stack from '@mui/material/Stack';
// import TextField from '@mui/material/TextField';
// import Typography from '@mui/material/Typography';
// import FormHelperText from '@mui/material/FormHelperText';
// import LoadingButton from '@mui/lab/LoadingButton';
// import {
//   Checkbox,
//   FormControlLabel,
//   Divider,
//   SvgIcon,
//   InputAdornment,
//   IconButton,
//   useMediaQuery,
//   Select,
//   MenuItem,
//   FormControl,
//   InputLabel,
// } from '@mui/material';
// import type { Theme } from '@mui/material/styles/createTheme';
// import { useForm } from 'react-hook-form';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { z } from 'zod';
// import Fade from '@mui/material/Fade';
// import { useAuth } from '@/lib/hooks/use-auth';
// import type { LoginCredentials, ClientListResponse } from '@/types/auth';
// import { authService } from '@/lib/api/auth';
// import {
//   Visibility,
//   VisibilityOff,
//   WavingHand,
//   Close
// } from '@mui/icons-material';
//
// const validationSchema = z.object({
//   email: z
//       .string()
//       .email('Please enter a valid email address.')
//       .max(255)
//       .min(1, 'Email is required'),
//   password: z.string().max(255).optional(), // Make password optional for first step
//   tenantId: z.string().optional(), // Add tenantId to schema
//   rememberMe: z.boolean().optional(),
// });
//
// const initialValues = {
//   rememberMe: true,
//   email: '',
//   password: '',
//   tenantId: '',
// };
//
// export function LoginForm() {
//   const router = useRouter();
//   const { login } = useAuth();
//   const [showPasswordForm, setShowPasswordForm] = useState(false);
//   const macDown = useMediaQuery((theme: Theme) => theme.breakpoints.down(1420));
//   const [showPassword, setShowPassword] = useState(false);
//   const [buttonLoading, setButtonLoading] = useState(false);
//   const [clientList, setClientList] = useState<any[]>([]);
//   const [isLoadingClients, setIsLoadingClients] = useState(false);
//   const [showTenantSelect, setShowTenantSelect] = useState(false);
//
//   const {
//     register,
//     handleSubmit,
//     formState: { errors, touchedFields },
//     watch,
//     setError,
//     setValue,
//   } = useForm({
//     resolver: zodResolver(validationSchema),
//     defaultValues: initialValues,
//   });
//
//   const watchedValues = watch();
//
//   const getClientRegisterDb = async (email: string) => {
//     setIsLoadingClients(true);
//     try {
//       console.log('Calling getClientList API for email:', email);
//       const response = await authService.getClientList(email);
//       console.log('Client list response:', response);
//       setClientList(response.clientInfoList || []);
//       return response;
//     } catch (error) {
//       console.error('Error fetching client list:', error);
//       setClientList([]);
//     } finally {
//       setIsLoadingClients(false);
//     }
//   };
//
//   const handleContinueClick = async () => {
//     const email = watchedValues.email;
//     console.log('Continue clicked - Email:', email);
//
//     if (email && !errors.email) {
//       console.log('Valid email, calling getClientRegisterDb');
//       const response = await getClientRegisterDb(email);
//
//       if (response && response.clientInfoList && response.clientInfoList.length > 0) {
//         if (response.clientInfoList.length === 1) {
//           // Single client - auto select and show password form
//           const firstClient = response.clientInfoList[0];
//           console.log('Single client found, auto-selecting:', firstClient);
//           setValue('tenantId', firstClient?.tenantId || '');
//           setShowPasswordForm(true);
//           setShowTenantSelect(false); // Hide dropdown for single client
//         } else if (response.clientInfoList.length > 1) {
//           // Multiple clients - show dropdown and password form together
//           console.log('Multiple clients found, showing dropdown with password');
//           setShowTenantSelect(true);
//           setShowPasswordForm(true);
//         }
//       } else {
//         // No organizations found - show error
//         console.log('No organizations found for this email');
//         setError('email', { message: 'No organizations found for this email address' });
//       }
//     } else {
//       console.log('Invalid email or email error:', errors.email);
//     }
//   };
//
//   const onSubmit = async (values: any) => {
//     console.log('onSubmit called with values:', values);
//     setButtonLoading(true);
//
//     if (!showPasswordForm) {
//       // First step - call getClientRegisterDb and then show password form
//       if (values.email) {
//         await getClientRegisterDb(values.email);
//         setShowPasswordForm(true);
//       }
//       setButtonLoading(false);
//     } else {
//       // Second step - actual login
//       try {
//         // Ensure we have tenantId for login
//         const loginCredentials = {
//           ...values,
//           tenantId: values.tenantId || (clientList.length === 1 ? clientList[0].tenantId : undefined)
//         };
//         console.log('Login credentials with tenantId:', loginCredentials);
//
//         await login(loginCredentials, {
//           onSuccess: () => {
//             router.push('/dashboard');
//           },
//         });
//       } catch (err) {
//         console.error(err);
//         setError('password', { message: 'Wrong password' });
//       }
//       setButtonLoading(false);
//     }
//   };
//
//   return (
//       <>
//         <div>
//           <Stack
//               gap={0.5}
//               mb={macDown ? 2 : 2}
//               sx={{ alignItems: 'center' }}
//           >
//             <Stack
//                 direction="row"
//                 gap={1}
//                 alignItems="center"
//             >
//               <Typography sx={{ fontWeight: '500', fontSize: '18px' }}>Hello!</Typography>
//               <SvgIcon sx={{ color: '#FFB300', fontSize: '20px', mb: '8px' }}>
//                 <WavingHand />
//               </SvgIcon>
//             </Stack>
//             <Stack
//                 sx={{ alignItems: 'center' }}
//                 gap={0.25}
//             >
//               <Typography variant="h6" sx={{ fontSize: '18px', fontWeight: 500 }}>Great to have you back!</Typography>
//               <Typography variant="body2" sx={{ fontSize: '14px' }}>Please enter your user credentials below:</Typography>
//             </Stack>
//           </Stack>
//           <form
//               noValidate
//               onSubmit={handleSubmit(onSubmit)}
//           >
//             <Stack
//                 pb={1.5}
//                 gap={1.5}
//             >
//               <Stack gap={1.5}>
//                 <Stack>
//                   <TextField
//                       {...register('email')}
//                       variant="outlined"
//                       autoFocus
//                       disabled={showPasswordForm}
//                       error={!!(touchedFields.email && errors.email)}
//                       fullWidth
//                       label="Email Address"
//                       type="email"
//                       InputProps={{
//                         endAdornment: showPasswordForm && (
//                             <InputAdornment position="end">
//                               <IconButton
//                                   onClick={() => {
//                                     setShowPasswordForm(false);
//                                   }}
//                               >
//                                 <SvgIcon sx={{ fontSize: '16px' }}>
//                                   <Close />
//                                 </SvgIcon>
//                               </IconButton>
//                             </InputAdornment>
//                         ),
//                       }}
//                   />
//                   <FormHelperText
//                       sx={{ pl: 2 }}
//                       error={!!errors.email}
//                   >
//                     {errors.email?.message}
//                   </FormHelperText>
//                 </Stack>
//
//                 {showTenantSelect && showPasswordForm && (
//                     <Fade in={showTenantSelect} timeout={1000}>
//                       <Stack>
//                         <FormControl fullWidth variant="outlined">
//                           <InputLabel>Select Organization</InputLabel>
//                           <Select
//                               value={watchedValues.tenantId || ''}
//                               label="Select Organization"
//                               onChange={(e) => {
//                                 setValue('tenantId', e.target.value);
//                               }}
//                           >
//                             {clientList.map((client) => (
//                                 <MenuItem key={client.tenantId} value={client.tenantId}>
//                                   {client.tenantName}
//                                 </MenuItem>
//                             ))}
//                           </Select>
//                         </FormControl>
//                       </Stack>
//                     </Fade>
//                 )}
//
//                 {showPasswordForm && (
//                     <Fade
//                         in={showPasswordForm}
//                         timeout={1000}
//                     >
//                       <Stack>
//                         <TextField
//                             {...register('password')}
//                             variant="outlined"
//                             error={!!(touchedFields.password && errors.password)}
//                             fullWidth
//                             label="Password"
//                             type={showPassword ? 'text' : 'password'}
//                             InputProps={{
//                               endAdornment: (
//                                   <InputAdornment position="end">
//                                     <IconButton
//                                         onClick={() => {
//                                           setShowPassword(!showPassword);
//                                         }}
//                                     >
//                                       <SvgIcon>
//                                         {showPassword ? <Visibility /> : <VisibilityOff />}
//                                       </SvgIcon>
//                                     </IconButton>
//                                   </InputAdornment>
//                               ),
//                             }}
//                         />
//                         {errors.password && (
//                             <FormHelperText
//                                 error
//                                 sx={{ pl: 2 }}
//                             >
//                               {errors.password.message}
//                             </FormHelperText>
//                         )}
//                       </Stack>
//                     </Fade>
//                 )}
//               </Stack>
//               <Stack>
//                 {!showPasswordForm && !showTenantSelect && (
//                     <>
//                       <Fade in={!showPasswordForm && !showTenantSelect}>
//                         <LoadingButton
//                             fullWidth
//                             size="large"
//                             type="button"
//                             onClick={handleContinueClick}
//                             variant="contained"
//                             loading={buttonLoading || isLoadingClients}
//                             loadingPosition="end"
//                             disabled={!watchedValues.email || !!errors.email || isLoadingClients}
//                         >
//                           <span>Continue</span>
//                         </LoadingButton>
//                       </Fade>
//                     </>
//                 )}
//
//                 {showPasswordForm && (
//                     <Fade
//                         in={showPasswordForm}
//                         style={{ transformOrigin: '0 0 0' }}
//                         {...(showPasswordForm ? { timeout: 1000 } : {})}
//                     >
//                       <LoadingButton
//                           fullWidth
//                           size="large"
//                           type="submit"
//                           variant="contained"
//                           loading={buttonLoading}
//                           loadingPosition="end"
//                           disabled={showTenantSelect && !watchedValues.tenantId}
//                       >
//                         <span>Login</span>
//                       </LoadingButton>
//                     </Fade>
//                 )}
//                 <Stack
//                     direction="row"
//                     alignItems="center"
//                     width="100%"
//                     justifyContent="space-between"
//                 >
//                   <Stack
//                       direction="row"
//                       alignItems="center"
//                   >
//                     <Checkbox
//                         {...register('rememberMe')}
//                         checked={watchedValues.rememberMe}
//                         aria-label="remember me"
//                         color="default"
//                     />
//                     <p>Remember me</p>
//                   </Stack>
//                   <Link
//                       href="/auth/forgot-password"
//                       underline="hover"
//                       variant="subtitle2"
//                       sx={{ textAlign: 'right', fontSize: '14px', mt: '4px', mr: '8px' }}
//                   >
//                     Forgot password?
//                   </Link>
//                 </Stack>
//               </Stack>
//               {!showPasswordForm && (
//                   <Stack
//                       gap={2.25}
//                       sx={{ marginTop: '-16px' }}
//                   >
//                     <Divider
//                         sx={{
//                           color: (theme) => theme.palette.grey[500],
//                           '&:before, &:after': { borderColor: (theme) => theme.palette.grey[300] },
//                         }}
//                     >
//                       <Typography px={7}>OR</Typography>
//                     </Divider>
//                     <Button
//                         fullWidth
//                         size="large"
//                         variant="outlined"
//                     >
//                       Sign In with SSO
//                     </Button>
//                   </Stack>
//               )}
//             </Stack>
//           </form>
//         </div>
//       </>
//   );
// }
