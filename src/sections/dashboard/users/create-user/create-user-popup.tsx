// import React, { FC, useEffect, useState } from 'react';
// import Container from '@mui/material/Container';
// import Stack from '@mui/material/Stack';
// import SvgIcon from '@mui/material/SvgIcon';
// import Typography from '@mui/material/Typography';
// import {
//   Box,
//   Button,
//   Dialog,
//   DialogActions,
//   DialogContent,
//   DialogContentText,
//   DialogTitle,
//   Slide,
//   SlideProps,
//   Snackbar,
// } from '@mui/material';
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// import { faFloppyDisk, faXmark } from '@fortawesome/pro-light-svg-icons';
// import { UserCreateForm } from 'src/sections/dashboard/users/create-user/user-create-form';
// import { TransitionProps } from '@mui/material/transitions';
// import { string } from 'yup';
// import { paths } from 'src/paths';
// import Link from 'next/link';
// import MuiAlert, { AlertProps } from '@mui/material/Alert';
// import { useUI } from 'src/lib/hooks/use-ui';

// interface CreateUserDrawerProps {
//   onClose?: () => void;
//   open?: boolean;
//   headerText?: string;
// }

// const Transition = React.forwardRef(function Transition(
//   props: TransitionProps & {
//     children: React.ReactElement;
//   },
//   ref: React.Ref<unknown>
// ) {
//   return (
//     <Slide
//       direction="up"
//       ref={ref}
//       {...props}
//     />
//   );
// });

// const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(props, ref) {
//   return (
//     <MuiAlert
//       elevation={6}
//       ref={ref}
//       variant="filled"
//       {...props}
//     />
//   );
// });

// function SlideTransition(props: SlideProps) {
//   return (
//     <Slide
//       {...props}
//       direction="up"
//     />
//   );
// }

// export const CreateUserDialog: FC<CreateUserDrawerProps> = (props) => {
//   const { onClose, open: propOpen, headerText } = props;
//   const [isOpen, setIsOpen] = useState(false);
//   const [isDialogOpen, setDialogOpen] = React.useState(false);
//   const [isSnackbaropen, setSnackbarOpen] = React.useState(false);
//   const { showSnackbar } = useUI();

//   useEffect(() => {
//     setIsOpen(propOpen || false);
//   }, [propOpen]);

//   const handleClickOpen = () => {
//     setIsOpen(true);
//   };

//   const handleClose = () => {
//     setIsOpen(false);
//     onClose?.();
//   };

//   const handleDialogOpen = () => {
//     setDialogOpen(true);
//   };

//   const handleDialogClose = () => {
//     setDialogOpen(false);
//     // history.push(paths.dashboard.myprojects.location.index);
//   };
//   const handleSnackbarOpen = () => {
//     showSnackbar('success', 'User added Successfully!');
//   };

//   const handleSuccessSnackbarOpen = () => {
//     showSnackbar('success', 'Added User Successfully!');
//   };

//   const handleSnackbarClose = (event?: React.SyntheticEvent | Event, reason?: string) => {
//     if (reason === 'clickaway') {
//       return;
//     }
//     setSnackbarOpen(false);
//   };

//   return (
//     <>
//         <Box sx={{ flexGrow: 1, p: 3 }}>
//           <Stack
//             direction="row"
//             justifyContent="space-between"
//           >
//             <Stack>
//               <Typography variant="h5">
//                 {headerText !== '' && headerText !== undefined && headerText !== null
//                   ? headerText
//                   : 'Add User'}{' '}
//               </Typography>
//               <Typography
//                 variant="body2"
//                 color="text.secondary"
//               >
//                 Add User Information Lorem ipsum dolor sit.
//               </Typography>
//             </Stack>
//             <Stack
//               alignItems="center"
//               direction="row"
//               spacing={1}
//             >
//               <Button
//                 type="submit"
//                 variant="contained"
//                 onClick={() => {
//                   handleDialogOpen();
//                 }}
//                 startIcon={
//                   <SvgIcon>
//                     <FontAwesomeIcon icon={faFloppyDisk} />
//                   </SvgIcon>
//                 }
//               >
//                 Save
//               </Button>
//               <Dialog
//                 open={isDialogOpen}
//                 onClose={handleDialogClose}
//                 aria-labelledby="alert-dialog-title"
//                 aria-describedby="alert-dialog-description"
//                 sx={{
//                   width: '650px',
//                   height: 'auto',
//                   margin: 'auto',
//                 }}
//               >
//                 <Stack
//                   alignItems="center"
//                   gap={2}
//                   justifyContent="space-between"
//                   sx={{ px: 1, py: 3 }}
//                 >
//                   <DialogTitle id="alert-dialog-title">
//                     {'User Account Created Successfully'}
//                   </DialogTitle>

//                   <DialogContent>
//                     <DialogContentText id="alert-dialog-description">
//                       The new user accounct has been successfully created. You can now manage this
//                       account and assign relavant permission as needed.
//                     </DialogContentText>
//                   </DialogContent>
//                   <DialogActions>
//                     <Button
//                       component="a"
//                       autoFocus
//                       onClick={() => {
//                         handleClose();
//                         handleDialogClose();
//                         handleSnackbarOpen();
//                       }}
//                       variant="contained"
//                     >
//                       Okay
//                     </Button>
//                     <Button
//                       onClick={() => {
//                         handleClose();
//                         handleDialogClose();
//                         handleSuccessSnackbarOpen();
//                       }}
//                       size="small"
//                       sx={{ ml: 2 }}
//                     >
//                       Create Another User
//                     </Button>
//                   </DialogActions>
//                 </Stack>
//               </Dialog>
//               <Button
//                 color="inherit"
//                 onClick={handleClose}
//                 startIcon={
//                   <SvgIcon>
//                     <FontAwesomeIcon icon={faXmark} />
//                   </SvgIcon>
//                 }
//               >
//                 Discard
//               </Button>
//             </Stack>
//           </Stack>
//           <Container maxWidth="lg">
//             <UserCreateForm handleCancel={handleClose} />
//           </Container>
//         </Box>
//     </>
//   );
// };
