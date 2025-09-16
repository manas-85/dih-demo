// 'use client';

// import * as Yup from 'yup';
// import { useFormik } from 'formik';
// import Button from '@mui/material/Button';
// import Link from '@mui/material/Link';
// import Stack from '@mui/material/Stack';
// import TextField from '@mui/material/TextField';
// import Typography from '@mui/material/Typography';
// import Box from '@mui/material/Box';
// import FormHelperText from '@mui/material/FormHelperText';

// import { RouterLink } from 'src/components/router-link';
// import { Seo } from 'src/components/seo';
// import type { AuthContextType } from 'src/providers/auth/jwt';
// import { useAuth } from 'src/lib/hooks/use-auth';
// import { useMounted } from 'src/lib/hooks/use-mounted';
// import { usePageView } from 'src/lib/hooks/use-page-view';
// import { useRouter } from 'src/lib/hooks/use-router';
// import { useSearchParams } from 'src/lib/hooks/use-search-params';
// import { paths } from 'src/paths';
// import SelectInput, { SelectChangeEvent } from '@mui/material/Select/SelectInput';
// import {
//   FormControl,
//   InputLabel,
//   MenuItem,
//   Select,
//   Autocomplete,
//   Checkbox,
//   FormControlLabel,
// } from '@mui/material';
// import React, { useState } from 'react';
// import { useUI } from 'src/lib/hooks/use-ui';

// type Option = {
//   text: string;
//   value: string;
// };

// const countries: Option[] = [
//   { text: 'Super Admin', value: '1' },
//   { text: 'Area Manager', value: '2' },
//   { text: 'Field Engineer', value: '3' },
// ];

// interface Values {
//   rememberMe: boolean | undefined;
//   email: string;
//   password: string;
//   submit: null;
// }

// const initialValues: Values = {
//   rememberMe: true,
//   email: 'demo@fieldforce.com',
//   password: 'Password123!',
//   submit: null,
// };

// const validationSchema = Yup.object({
//   email: Yup.string().email('Must be a valid email').max(255).required('Email is required'),
//   password: Yup.string().max(255).required('Password is required'),
// });

// const Page = () => {
//   const isMounted = useMounted();
//   const router = useRouter();
//   const searchParams = useSearchParams();
//   const returnTo = searchParams.get('returnTo');
//   const { signIn } = useAuth<AuthContextType>();
//   const [showPasswordForm, setShowPasswordForm] = useState(false);
//   const { toggleMenu } = useUI();

//   const formik = useFormik({
//     initialValues,
//     validationSchema,
//     onSubmit: async (values, helpers): Promise<void> => {
//       try {
//         await signIn(values.email, values.password);

//         if (isMounted()) {
//           router.push(returnTo || paths.dashboard.index);
//         }
//       } catch (err) {
//         console.error(err);

//         if (isMounted()) {
//           helpers.setStatus({ success: false });
//           helpers.setErrors({ submit: err.message });
//           helpers.setSubmitting(false);
//         }
//       }
//     },
//   });

//   usePageView();

//   const handleNextClick = () => {
//     setShowPasswordForm(true);
//   };

//   const setLocalStorage = () => {
//     localStorage.setItem('changeMenu', JSON.stringify(true));
//     localStorage.setItem('Summary', 'true');
//     localStorage.setItem('Switch', 'true');
//     // localStorage.removeItem('Banner');
//   };

//   return (
//     <>
//       <Seo title="Login" />
//       <div>
//         <Stack
//           sx={{ mb: 4 }}
//           spacing={1}
//         >
//           {!showPasswordForm && (
//             <>
//               <Typography variant="h5">Welcome to FieldForce</Typography>
//               <Typography
//                 variant="body2"
//                 sx={{
//                   marginTop: '0px !important',
//                 }}
//               >
//                 Please enter your user credentials below:
//               </Typography>
//               <Typography
//                 color="text.secondary"
//                 variant="body2"
//               >
//                 Don&apos;t have an account? &nbsp;
//                 <Link
//                   href="#"
//                   underline="hover"
//                   variant="subtitle2"
//                 >
//                   Sign up
//                 </Link>
//               </Typography>
//             </>
//           )}
//           {showPasswordForm && (
//             <>
//               <Stack
//                 sx={{
//                   marginTop: '30px !important',
//                 }}
//               >
//                 <Typography variant="h5">Great to have you back!</Typography>
//                 <Typography
//                   variant="body1"
//                   sx={{
//                     color: '#6366F1',
//                   }}
//                 >
//                   {formik.values.email}
//                 </Typography>
//               </Stack>
//             </>
//           )}
//         </Stack>
//         <form
//           noValidate
//           onSubmit={formik.handleSubmit}
//         >
//           <Stack spacing={0}>
//             {!showPasswordForm && (
//               <>
//                 <TextField
//                   autoFocus
//                   error={!!(formik.touched.email && formik.errors.email)}
//                   fullWidth
//                   helperText={formik.touched.email && formik.errors.email}
//                   label="Email Address"
//                   name="email"
//                   onBlur={formik.handleBlur}
//                   onChange={formik.handleChange}
//                   type="email"
//                   value={formik.values.email}
//                 />
//                 <>
//                   <Stack direction="row">
//                     <Checkbox
//                       checked={formik.values.rememberMe}
//                       onChange={formik.handleChange}
//                       name="rememberMe"
//                       aria-label="remember me"
//                       color="default"
//                     />
//                     <p style={{}}>Remember me</p>
//                   </Stack>
//                 </>
//               </>
//             )}
//             {showPasswordForm && (
//               <>
//                 <TextField
//                   error={!!(formik.touched.password && formik.errors.password)}
//                   fullWidth
//                   helperText={formik.touched.password && formik.errors.password}
//                   label="Password"
//                   name="password"
//                   onBlur={formik.handleBlur}
//                   onChange={formik.handleChange}
//                   type="password"
//                   value={formik.values.password}
//                 />
//                 <Link
//                   component={RouterLink}
//                   href={paths.auth.jwt.forgotPassword}
//                   underline="hover"
//                   variant="subtitle2"
//                   sx={{ textAlign: 'right', margin: '12px 10px 4px 0px', fontSize: '14px' }}
//                 >
//                   Forgot password?
//                 </Link>
//                 <Button
//                   disabled={formik.isSubmitting}
//                   fullWidth
//                   sx={{ mt: 3 }}
//                   size="large"
//                   type="submit"
//                   variant="contained"
//                 >
//                   Log in
//                 </Button>
//               </>
//             )}
//           </Stack>
//           {formik.errors.submit && (
//             <FormHelperText
//               error
//               sx={{ mt: 3 }}
//             >
//               {formik.errors.submit as string}
//             </FormHelperText>
//           )}
//           {!showPasswordForm && (
//             <Button
//               onClick={() => {
//                 handleNextClick(), setLocalStorage(), toggleMenu();
//               }}
//               disabled={formik.isSubmitting}
//               fullWidth
//               sx={{ mt: 1 }}
//               size="large"
//               type="button"
//               variant="contained"
//             >
//               Next
//             </Button>
//           )}
//         </form>
//       </div>
//     </>
//   );
// };

// export default Page;
// {
//   /* <Autocomplete
//     getOptionLabel={(option: Option) => option.text}
//     options={countries}
//     renderInput={(params): JSX.Element => (
//       <TextField
//         {...params}
//         fullWidth
//         label="Login as"
//         name="tasktype"
//       />
//     )}
//   /> */
// }



// {showPasswordForm && (
//     <>
//       <Chip
//         label={formik.values.email}
//         variant="outlined"
//         color="primary"
//         onDelete={() => {
//           setShowPasswordForm(false);
//         }}
//       />
//     </>
//   )}
