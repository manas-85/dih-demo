// import type { FC, ReactNode } from 'react';
// import Box from '@mui/material/Box';
// import Typography from '@mui/material/Typography';
// import Stack from '@mui/material/Stack';
// import Link from '@mui/material/Link';
// import { Button } from '@mui/material';
// import type { Theme } from '@mui/material/styles/createTheme';
// import { usePathname } from 'next/navigation';

// import { RouterLink } from 'src/components/router-link';
// import { paths } from 'src/paths';
// import { Card, CardContent, Divider, useMediaQuery } from '@mui/material';
// import { width } from '@mui/system';

// interface LayoutProps {
//   children: ReactNode;
// }

// export const Layout: FC<LayoutProps> = (props) => {
//   const { children } = props;
//   const pathname = usePathname();
//   const isForgotPasswordPage = pathname?.includes('/forgot-password');
//   const isRegisterPage = pathname?.includes('/register');
//   const isVerifyPage = pathname?.includes('/verify');
//   const isCreatePasswordPage = pathname?.includes('/create-password');
//   const isProfileSetupPage = pathname?.includes('/profile-setup');
//   const macDown = useMediaQuery((theme: Theme) => theme.breakpoints.down(1420));
//   const mobileSize = useMediaQuery((theme: Theme) => theme.breakpoints.down(431));

//   return (
//     <Box
//       sx={{
//         backgroundColor: 'background.default',
//         // margin: 'auto',
//       }}
//     >
//       <Stack
//         display="flex"
//         sx={{ height: macDown ? 'calc(100dvh - 60px)' : 'calc(100dvh - 90px)' }}
//       >
//         {isRegisterPage || isVerifyPage || isCreatePasswordPage || isProfileSetupPage || isForgotPasswordPage ? (
//           // Register/Verify Page Layout (HubSpot style)
//           <Stack
//             alignItems="center"
//             display="flex"
//             justifyContent="center"
//             sx={{ height: '100%', px: 2 }}
//           >
//             {/* Header with logo and sign in link */}
//             <Stack
//               direction="row"
//               justifyContent="space-between"
//               alignItems="center"
//               mt={2}
//               sx={{
//                 width: '100%',
//                 position: 'absolute',
//                 top: 20,
//                 left: '50%',
//                 transform: 'translateX(-50%)',
//                 px: 4,
//               }}
//             >
//               <img
//                 src="/assets/augment-logo/augment-logo.svg"
//                 style={{ width: macDown ? '120px' : '140px' }}
//               />
//               {!isVerifyPage || isCreatePasswordPage || isProfileSetupPage || isForgotPasswordPage && (
//                 <Typography
//                   variant="body1"
//                   sx={{ color: (theme) => theme.palette.grey[700] }}
//                 >
//                   Have an account? <Link href={paths.auth.jwt.login}>Sign In</Link>
//                 </Typography>
//               )}
//             </Stack>

//             {/* Main content */}
//             <Box
//               sx={{
//                 width: '100%',
//                 maxWidth: 1000,
//                 display: 'flex',
//                 justifyContent: 'center',
//                 alignItems: 'center',
//                 mt: 8,
//               }}
//             >
//               <Stack
//                 sx={{
//                   width: '100%',
//                   display: 'flex',
//                   justifyContent: 'center',
//                   alignItems: 'center',
//                 }}
//               >
//                 <Card
//                   sx={{
//                     width: '100%',
//                     padding: macDown ? '24px' : '32px',
//                     boxShadow: 'none',
//                     border: '1px solid',
//                     borderColor: 'grey.200',
//                     justifyContent: 'center',
//                     alignItems: 'center',
//                     display: 'flex',
//                   }}
//                 >
//                   {children}
//                 </Card>
//               </Stack>
//             </Box>
//           </Stack>
//         ) : (
//           // Login Page Layout (Original)
//           <Stack
//             alignItems="center"
//             display="flex"
//             justifyContent="space-around"
//             justifyItems="center"
//             sx={{ height: '100%' }}
//           >
//             <Box
//               mt={mobileSize ? 6 : 3}
//               sx={{
//                 display: 'inline-flex',
//               }}
//             >
//               <Stack
//                 display="flex"
//                 justifyContent="center"
//                 alignItems="center"
//                 gap={1}
//                 mt={2}
//               >
//                 <img
//                   src="/assets/augment-logo/augment-logo.svg"
//                   style={{ width: macDown ? '150px' : '170px' }}
//                 />
//                 <Typography
//                   variant="body1"
//                   sx={{ color: (theme) => theme.palette.grey[700] }}
//                 >
//                   Dont have an account? <Link href={paths.auth.jwt.register}>Sign up</Link>
//                 </Typography>
//               </Stack>
//             </Box>
//             <Box
//               sx={{
//                 width: macDown && !mobileSize ? 1000 : mobileSize ? 380 : 1000,
//                 height: macDown ? 'calc(100dvh - 170px)' : 'calc(100dvh - 200px)',
//                 display: 'flex',
//                 justifyContent: 'center',
//                 alignItems: 'center',
//               }}
//             >
//               <Stack
//                 sx={{
//                   width: '100%',
//                   maxWidth: 1000,
//                   // height: macDown ? '462px' : '462px',
//                   borderRadius: '15px',
//                 }}
//               >
//                 <Card sx={{ width: '100%', height: '100%', padding: macDown ? '32px' : '32px' }}>
//                   {children}
//                 </Card>
//               </Stack>
//             </Box>
//           </Stack>
//         )}
//         <Stack
//           gap={2}
//           alignItems="center"
//           sx={{ width: '100vw', left: 0, position: 'fixed', bottom: mobileSize ? '36px' : '16px' }}
//         >
//           <Stack
//             direction={mobileSize ? 'column' : 'row'}
//             alignItems="center"
//             gap={1}
//           >
//             {mobileSize && (
//               <Stack
//                 direction="row"
//                 gap={1}
//               >
//                 <Button
//                   variant="text"
//                   size="small"
//                   sx={{
//                     fontSize: '13px',
//                     color: 'inherit',
//                     fontWeight: 600,
//                   }}
//                 >
//                   Help
//                 </Button>
//                 <Button
//                   variant="text"
//                   size="small"
//                   sx={{
//                     fontSize: '13px',
//                     color: 'inherit',
//                     fontWeight: 600,
//                   }}
//                 >
//                   Privacy
//                 </Button>
//                 <Button
//                   variant="text"
//                   size="small"
//                   sx={{
//                     fontSize: '13px',
//                     color: 'inherit',
//                     fontWeight: 600,
//                   }}
//                 >
//                   Terms
//                 </Button>
//               </Stack>
//             )}

//             <Typography
//               variant="body2"
//               sx={{ color: (theme) => theme.palette.grey[700] }}
//             >
//               © {new Date().getFullYear()} Augment Group All rights reserved.
//             </Typography>
//             {!mobileSize && (
//               <>
//                 <Button
//                   variant="text"
//                   size="small"
//                   sx={{
//                     fontSize: '13px',
//                     color: 'inherit',
//                     fontWeight: 600,
//                   }}
//                 >
//                   Help
//                 </Button>
//                 <Button
//                   variant="text"
//                   size="small"
//                   sx={{
//                     fontSize: '13px',
//                     color: 'inherit',
//                     fontWeight: 600,
//                   }}
//                 >
//                   Privacy
//                 </Button>
//                 <Button
//                   variant="text"
//                   size="small"
//                   sx={{
//                     fontSize: '13px',
//                     color: 'inherit',
//                     fontWeight: 600,
//                   }}
//                 >
//                   Terms
//                 </Button>
//               </>
//             )}
//             {/* <Link
//             // component={RouterLink}
//             // href={paths.auth.jwt.forgotPassword}
//             underline="hover"
//             variant="body2"
//             sx={{
//               cursor: 'pointer',
//               textAlign: 'right',
//               fontSize: '13px',
//               color: 'inherit',
//                 fontWeight: 600,
//               }}
//             >
//               Help
//             </Link>
//             <Link
//               // component={RouterLink}
//               // href={paths.auth.jwt.forgotPassword}
//               underline="hover"
//               variant="body2"
//               sx={{
//                 cursor: 'pointer',
//                 textAlign: 'right',
//                 fontSize: '13px',
//                 color: 'inherit',
//                 fontWeight: 600,
//               }}
//             >
//               Privacy
//             </Link>
//             <Link
//               // component={RouterLink}
//               // href={paths.auth.jwt.forgotPassword}
//               underline="hover"
//               variant="body2"
//               sx={{
//                 cursor: 'pointer',
//                 textAlign: 'right',
//                 fontSize: '13px',
//                 color: 'inherit',
//                 fontWeight: 600,
//               }}
//             >
//               Terms
//             </Link> */}
//           </Stack>
//         </Stack>
//       </Stack>
//     </Box>
//   );
// };

// {
//   /* <Divider
//               orientation="vertical"
//               variant="middle"
//               flexItem
//               sx={{
//                 borderColor: (theme) => theme.palette.grey[400],
//                 '&.MuiDivider-root': { margin: '0px' },
//                 borderWidth: '1px',
//               }}
//             /> */
// }
