// import type { FC, ReactNode } from 'react';
// import Box from '@mui/material/Box';
// import Typography from '@mui/material/Typography';
// import Stack from '@mui/material/Stack';

// import { RouterLink } from 'src/components/router-link';
// import { paths } from 'src/paths';

// interface LayoutProps {
//   children: ReactNode;
// }

// export const Layout: FC<LayoutProps> = (props) => {
//   const { children } = props;

//   return (
//     <Box
//       sx={{
//         backgroundColor: 'background.default',
//         display: 'flex',
//         flex: '1 1 auto',
//         flexDirection: {
//           xs: 'column-reverse',
//           md: 'row',
//         },
//       }}
//     >
//       <Box
//         sx={{
//           alignItems: 'flex-start',
//           backgroundColor: 'transparent',
//           backgroundImage: 'url("/assets/ff-login-bg.jpg")',
//           backgroundPosition: 'top center',
//           backgroundRepeat: 'no-repeat',
//           backgroundSize: '100% 100%',
//           color: 'common.white',
//           display: 'flex',
//           flex: {
//             xs: '0 0 auto',
//             md: '1 1 auto',
//           },
//           justifyContent: 'center',
//           p: {
//             xs: 4,
//             md: 8,
//             xl: 12,
//           },
//         }}
//       >
//         <Box maxWidth="md">
//           <Box
//             sx={{
//               display: 'inline-flex',
//               height: 36,
//               mb: 4,
//             }}
//           >
//             <img src="/assets/augment-logo/logo-fieldforce-white.svg" />
//           </Box>
//           <Typography
//             sx={{ mb: 4, maxWidth: 520 }}
//             variant="h2"
//           >
//             Enabling infrastructure of the future
//           </Typography>
//           <Typography
//             color="common.white"
//             variant="h5"
//             sx={{ mb: 4, maxWidth: 520 }}
//           >
//             Fieldforce powers the deployment and operations of next-generation infrastructure
//           </Typography>
//         </Box>
//       </Box>
//       <Box
//         sx={{
//           backgroundColor: 'background.paper',
//           display: 'flex',
//           flex: {
//             xs: '1 1 auto',
//             md: '0 0 auto',
//           },
//           flexDirection: 'column',
//           justifyContent: {
//             md: 'center',
//           },
//           maxWidth: '100%',
//           p: {
//             xs: 4,
//             md: 8,
//           },
//           width: {
//             md: 600,
//           },
//         }}
//       >
//         <div>
//           <Box sx={{ mb: 4 }}>
//             <Stack
//               alignItems="center"
//               component={RouterLink}
//               direction="row"
//               display="inline-flex"
//               href={paths.index}
//               spacing={1}
//               sx={{ textDecoration: 'none' }}
//             >
//               {/* <Box
//                 sx={{
//                   display: 'inline-flex',
//                   height: 36,
//                 }}
//               >
//                 <img src="/assets/augment-logo/logo-fieldforce.svg" />
//               </Box> */}
//             </Stack>
//           </Box>
//           {children}
//         </div>
//       </Box>
//     </Box>
//   );
// };
