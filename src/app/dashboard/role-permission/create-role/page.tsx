'use client';

import React from 'react';

const Page = () => {
  return <>Page</>;
};

// 'use client';

// import React, { useEffect } from 'react';
// import 'src/sections/dashboard/users/create-user/dialog.css';
// import Stack from '@mui/material/Stack';

// import { Box, Button, Grid, Slide, SlideProps, SvgIcon } from '@mui/material';
// import { RolePermissionCreateForm } from 'src/sections/dashboard/role-permission/create-role/general/create-role-permission-form';
// import { paths } from 'src/paths';
// import { useRouter } from 'src/lib/hooks/use-router';
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// import { faPenToSquare } from '@fortawesome/pro-regular-svg-icons';

// const Page = () => {
//   const router = useRouter();
//   const [editMode, setEditMode] = React.useState<boolean>(false);

//   useEffect(() => {
//     const storedEditMode = localStorage.getItem('Edit') === 'true';
//     setEditMode(storedEditMode);
//   }, []);

//   const handleEditClick = () => {
//     setEditMode(false);
//     localStorage.setItem('Input', 'true');
//   };
//   return (
//     <>
//       <RolePermissionCreateForm />
//       {!editMode && (
//         <Grid
//           container
//           spacing={0}
//           sx={{ mt: 2 }}
//         >
//           <Grid
//             xl={11}
//             lg={12}
//             sx={{ margin: '0 auto' }}
//           >
//             <Stack
//               direction="row"
//               justifyContent="flex-end"
//               gap={2}
//             >
//               <Button
//                 variant="text"
//                 sx={{ color: 'inherit' }}
//                 onClick={() => {
//                   router.push(paths.dashboard.rolePermission.index);
//                   localStorage.removeItem('Edit');
//                   localStorage.removeItem('Input');
//                 }}
//               >
//                 Cancel
//               </Button>
//               <Button
//                 type="submit"
//                 variant="contained"
//                 onClick={() => {
//                   router.push(paths.dashboard.rolePermission.createRole.permissions);
//                 }}
//               >
//                 Next
//               </Button>
//             </Stack>
//           </Grid>
//         </Grid>
//       )}
//       {editMode && (
//         <Grid
//           container
//           spacing={0}
//           sx={{ mt: 2 }}
//         >
//           <Grid
//             xl={11}
//             lg={12}
//             sx={{ margin: '0 auto' }}
//             display="flex"
//             justifyContent="flex-end"
//           >
//             <Button
//               type="submit"
//               variant="outlined"
//               onClick={handleEditClick}
//               startIcon={
//                 <SvgIcon sx={{ width: '18px', height: '18px' }}>
//                   <FontAwesomeIcon icon={faPenToSquare} />
//                 </SvgIcon>
//               }
//             >
//               Edit
//             </Button>
//           </Grid>
//         </Grid>
//       )}
//     </>
//   );
// };

export default Page;
