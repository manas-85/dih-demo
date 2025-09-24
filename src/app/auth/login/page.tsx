'use client';

import * as Yup from 'yup';
import {useFormik} from 'formik';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import FormHelperText from '@mui/material/FormHelperText';

import {RouterLink} from 'src/components/router-link';
import {Seo} from 'src/components/seo';
import type {AuthContextType} from 'src/providers/auth/jwt';
import {useAuth} from 'src/lib/hooks/use-auth';
import {useMounted} from 'src/lib/hooks/use-mounted';
import {usePageView} from 'src/lib/hooks/use-page-view';
import {useRouter} from 'src/lib/hooks/use-router';
import {useSearchParams} from 'src/lib/hooks/use-search-params';
import {useAuthStore} from 'src/lib/stores/auth-store';
import {paths} from 'src/paths';
import {useAuthActions} from 'src/lib/stores/auth-store';
import SelectInput, {SelectChangeEvent} from '@mui/material/Select/SelectInput';
import LoadingButton from '@mui/lab/LoadingButton';
import {
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    Autocomplete,
    Checkbox,
    FormControlLabel,
    Divider,
    SvgIcon,
    Chip,
    InputAdornment,
    IconButton,
    useMediaQuery,
    useTheme,
} from '@mui/material';
import type {Theme} from '@mui/material/styles/createTheme';
import React, {useState} from 'react';
import {useUI} from 'src/lib/hooks/use-ui';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faEye, faEyeSlash} from '@fortawesome/pro-light-svg-icons';
import {faHandWave, faXmark} from '@fortawesome/pro-solid-svg-icons';
import {users} from 'src/app/api/auth/data';
import {authApi} from 'src/app/api/auth';
import type {User} from 'src/types/user';
import Fade from '@mui/material/Fade';
import {ClientInfoList, LoginResponseDTO, LoginResponsePassBy} from "@/types/auth";
import { storageApi } from '@/app/api/storage';

const initialValues = {
    rememberMe: true,
    email: '',
    password: '',
    tenantId: '',
    submit: null,
};

const validationSchema = Yup.object({
    email: Yup.string()
        .email('Please enter a valid email address.')
        .max(255)
        .required('Email is required'),
    password: Yup.string().max(255).required('Password is required'),

});


const Page = () => {
    const isMounted = useMounted();
    const router = useRouter();
    const searchParams = useSearchParams();
    const returnTo = searchParams.get('returnTo');
    const {signIn} = useAuth<AuthContextType>();
    const {setAuth} = useAuthActions();
    const {setUser} = useAuthActions();
    const [showWelcomeScreen, setShowWelcomeScreen] = useState(false);
    const [allClientList, setAllClientList] = useState([] as ClientInfoList[]);
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const {toggleMenu} = useUI();
    const theme = useTheme();
    const macDown = useMediaQuery((theme: Theme) => theme.breakpoints.down(1420));
    const [showPassword, setShowPassword] = useState(false);
    const [buttonLoading, setButtonLoading] = React.useState(false);

    const formik = useFormik({
        initialValues,
        onSubmit: async (values, helpers) => {
            console.log('Form submitted with values:', values);

            console.log('Form submitted with values:', values);
            console.log('showWelcomeScreen:', showWelcomeScreen);
            setButtonLoading(true);

            
            const response = await authApi.getClientList({'email': formik.values.email});
            console.log('Client list response:', response);

            
            if (response && response.clientInfoList.length == 0) {
                helpers.setFieldError('email', 'Invalid email address');
                setButtonLoading(false);
            } else {
                if (!showWelcomeScreen) {
                    console.log('Showing welcome screen');
                    setShowWelcomeScreen(true);
                    setButtonLoading(false);
                    if (response.clientInfoList.length > 0) {
                        let singularTenantId = response.clientInfoList[0]?.tenantId || 0;
                        formik.values.tenantId = singularTenantId as string;
                    }
                    setAllClientList(response.clientInfoList);

                } else {
                    console.log('Proceeding with password authentication');
                    try {
                        
                        let signInResponse: LoginResponsePassBy = await authApi.login(formik.values);
                        let profilePicture = signInResponse?.LoginResponseDTO.user?.profilePicture;
                        let passingJWT = signInResponse?.LoginResponseDTO.accessToken;
                        let passingJWTExpiry = new Date(signInResponse?.LoginResponseDTO.expiresAt);
                        let passingAccessToken = signInResponse?.LoginResponseDTO.accessToken;
                        const userDetailSet = signInResponse?.LoginResponseDTO.user;
                        const refreshToken = signInResponse?.LoginResponseDTO.refreshToken;

                        // Store JWT token and user data in auth store
                        if (passingJWT && userDetailSet && passingJWTExpiry) {
                            const userData = {
                                id: userDetailSet.id,
                                email: userDetailSet.email,
                                name: userDetailSet.name,
                                role: userDetailSet.role,
                                tenantId: userDetailSet.tenantId,
                                tenantName: userDetailSet.tenantName,
                                profilePicture: userDetailSet?.profilePicture,
                                isSystemAdmin:userDetailSet?.isSystemAdmin || false
                            };

                            
                            setAuth({
                                token: passingJWT,
                                refreshToken: refreshToken || '',
                                expiresAt: new Date(passingJWTExpiry),
                                user: userData
                            });

                            
                            // Set user data separately as well
                            setUser(userData);

                            // Download profile picture asynchronously without blocking UI
                            if(profilePicture) {
                                // Fire and forget - don't await this
                                storageApi.downloadFile(profilePicture)
                                    .then((response) => {
                                        // Update user data in auth store when download completes
                                        const authStore = useAuthStore.getState();
                                        const currentUser = authStore.user;
                                        if (currentUser) {
                                            authStore.setUser({
                                                ...currentUser,
                                                profilePicture: response
                                            });
                                        }
                                        console.log('Profile picture downloaded successfully in background');
                                    })
                                    .catch((error) => {
                                        console.warn('Failed to download profile picture in background:', error);
                                        // Optionally update user with null profile picture
                                        const authStore = useAuthStore.getState();
                                        const currentUser = authStore.user;
                                        if (currentUser) {
                                            authStore.setUser({
                                                ...currentUser,
                                                profilePicture: null
                                            });
                                        }
                                    });
                            }

                            // Store in cookies for middleware access (simplified storage)
                            if (typeof window !== 'undefined') {
                                // Set cookie for middleware (server-side auth)
                                // document.cookie = `auth-token=${passingJWT}; path=/; max-age=${Math.floor((new Date(passingJWTExpiry).getTime() - Date.now()) / 1000)}; secure; samesite=strict`;

                                // Note: Removed sessionStorage - it's redundant with localStorage in auth store
                                // The auth store already handles localStorage persistence
                            }
                        }

                        if (isMounted()) {
                            router.push(returnTo || paths.dashboard.index);
                        }
                    } catch (err) {
                        console.error(err);
                        if (isMounted()) {
                            helpers.setStatus({success: false});
                            helpers.setErrors({password: 'Wrong password'});
                            helpers.setSubmitting(false);
                        }
                    }
                    setButtonLoading(false);
                }
            }
            setButtonLoading(false);
        },
    });

    usePageView();

    const setLocalStorage = () => {
        localStorage.setItem('changeMenu', JSON.stringify(true));
        localStorage.setItem('Summary', 'true');
        localStorage.setItem('Switch', 'true');
    };


    return (
        <>
            <Seo title="Login"/>
            <div>
                <form
                    noValidate
                    onSubmit={formik.handleSubmit}
                    style={{width: '100%'}}
                >
                    {showWelcomeScreen ? (
                        // Welcome Screen
                        <Stack
                            spacing={4}
                            alignItems="flex-start"
                            justifyContent="center"
                            mx="auto"
                            /* sx={{
                                minHeight: '400px',
                            }} */
                        >
                            <Stack gap={0.5} width='100%'>
                                    {/* <Typography
                                        variant="h5"
                                        sx={{fontWeight: 600, color: 'text.primary'}}
                                    >
                                        Welcome back, {currentUser?.name?.split(' ')[0] || 'User'}
                                    </Typography> */}
                                    <Typography
                                        variant="h5"
                                        sx={{fontWeight: 600, color: 'text.primary'}}
                                    >
                                        Welcome back
                                    </Typography>
                                    <Typography
                                        variant="body1"
                                        sx={{color: 'text.secondary'}}
                                    >
                                        Enter your password to continue
                                    </Typography>
                                </Stack> 


                            <Stack
                                spacing={2}
                                sx={{width: '100%'}}
                            >

                                {allClientList && allClientList.length > 1 && (
                                    <FormControl fullWidth>
                                        <InputLabel id="tenant-selection-label">Tenant</InputLabel>
                                        <Select
                                            labelId="tenant-selection-label"
                                            id="tenant-id"
                                            name="tenantId"
                                            value={formik.values.tenantId}
                                            onBlur={formik.handleBlur}
                                            onChange={formik.handleChange}
                                            label="Tenant"
                                            fullWidth
                                            sx={{
                                                '& .MuiSelect-select': {
                                                    textAlign: 'left'
                                                }
                                            }}
                                        >
                                            {allClientList.map((client) => (
                                                <MenuItem key={client.tenantId} value={client.tenantId}>
                                                    {client.tenantName}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                    </FormControl>
                                )}


                                <TextField
                                    variant="outlined"
                                    error={!!(formik.touched.password && formik.errors.password)}
                                    fullWidth
                                    label="Password"
                                    name="password"
                                    onBlur={formik.handleBlur}
                                    onChange={formik.handleChange}
                                    type={showPassword ? 'text' : 'password'}
                                    value={formik.values.password}
                                    placeholder="Enter your password"
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    onClick={() => {
                                                        setShowPassword(!showPassword);
                                                    }}
                                                >
                                                    <SvgIcon>
                                                        <FontAwesomeIcon icon={showPassword ? faEye : faEyeSlash}/>
                                                    </SvgIcon>
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                                {formik.errors.password && (
                                    <FormHelperText
                                        error
                                        sx={{pl: 2}}
                                    >
                                        {formik.errors.password}
                                    </FormHelperText>
                                )}

                                <Link
                                    component={RouterLink}
                                    href={`${paths.auth.forgotPassword}${formik.values.tenantId ? `?tenantId=${formik.values.tenantId}` : ''}`}
                                    underline="hover"
                                    variant="subtitle2"
                                    sx={{textAlign: 'left', fontSize: '14px', mt: '4px', pl: '8px'}}
                                >
                                    Forgot password?
                                </Link>

                                <LoadingButton
                                    fullWidth
                                    id="password-client-submission-btn"
                                    size="large"
                                    type="submit"
                                    variant="contained"
                                    disabled={!formik.values.email || !formik.values.tenantId || !formik.values.password}
                                    onClick={() => {
                                        setLocalStorage(), toggleMenu();
                                    }}
                                    loading={buttonLoading}
                                    loadingPosition="end"
                                    sx={{mt: 2}}
                                >
                                    Sign in
                                </LoadingButton>
                                <Button
                                    onClick={() => {
                                    setShowWelcomeScreen(false);
                                    setCurrentUser(null);
                                    }}
                                    fullWidth
                                    size="large"
                                    type="button"
                                    variant="text"
                                >
                                    Back to Email
                                </Button>
                            </Stack>
                        </Stack>
                    ) : (
                        // Original Login Form
                        <Stack
                            direction={{xs: 'column', md: 'row'}}
                            spacing={4}
                            gap={2}
                            alignItems="center"
                            justifyContent="center"
                            mx="auto"
                        >
                            {/* Left Side - Email Authentication */}
                            <Box
                                sx={{
                                    flex: 1,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 4,
                                    minWidth: {xs: '100%', md: '300px'},
                                }}
                            >
                                <Stack gap={0.5}>
                                    <Typography
                                        variant="h5"
                                        sx={{fontWeight: 600, color: 'text.primary'}}
                                    >
                                        Sign in
                                    </Typography>
                                    <Typography
                                        variant="body1"
                                        sx={{color: 'text.secondary'}}
                                    >
                                        Enter your email to continue
                                    </Typography>
                                </Stack>                                
                                <Stack gap={2}>
                                    <Stack>
                                        <TextField
                                            variant="outlined"
                                            autoFocus
                                            disabled={showWelcomeScreen}
                                            error={!!(formik.touched.email && formik.errors.email)}
                                            fullWidth
                                            label="Email Address"
                                            name="email"
                                            onBlur={formik.handleBlur}
                                            onChange={formik.handleChange}
                                            type="email"
                                            value={formik.values.email}
                                            InputProps={{
                                                endAdornment: showWelcomeScreen && (
                                                    <InputAdornment position="end">
                                                        <IconButton
                                                            onClick={() => {
                                                                setShowWelcomeScreen(false);
                                                                setCurrentUser(null);
                                                            }}
                                                        >
                                                            <SvgIcon sx={{fontSize: '16px'}}>
                                                                <FontAwesomeIcon icon={faXmark}/>
                                                            </SvgIcon>
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                        <FormHelperText
                                            sx={{pl: 2}}
                                            error={!!formik.errors.email}
                                        >
                                            {formik.errors.email}
                                        </FormHelperText>
                                    </Stack>
                                    <Stack>
                                    <FormControlLabel
                                        sx={{color: 'text.secondary'}}
                                        control={
                                            <Checkbox
                                                checked={formik.values.rememberMe}
                                                onChange={formik.handleChange}
                                                name="rememberMe"
                                                aria-label="remember me"
                                                color="default"
                                            />
                                        }
                                        label="Remember me"
                                    />
                                    </Stack>
                                    <Stack>
                                        {!showWelcomeScreen && (
                                            <Fade in={!showWelcomeScreen}>
                                                <LoadingButton
                                                    id="email-button-continue"
                                                    fullWidth
                                                    size="large"
                                                    disabled={!formik.values.email || !formik.isValid || !!formik.errors.email}
                                                    type="submit"
                                                    variant="contained"
                                                    loading={buttonLoading}
                                                    loadingPosition="end"
                                                    onClick={async () => {


                                                        // await handleGetClientList();

                                                    }}
                                                >
                                                    <span>Continue with Email</span>
                                                </LoadingButton>
                                            </Fade>
                                        )}
                                    </Stack>
                                </Stack>
                                <Stack sx={{position: 'relative'}}>
                                    <Divider sx={{borderColor: (theme) => theme.palette.grey[300]}}/>
                                    <Box sx={{position:'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', backgroundColor: 'common.white', px: 1, zIndex: 2}}>
                                        <Typography sx={{color: 'text.secondary'}}>OR</Typography>
                                    </Box>
                                    
                                </Stack>                                
                                <Stack gap={2}>
                                    {/* Google Sign In */}
                                    <Button
                                        fullWidth
                                        size="large"
                                        variant="outlined"
                                        startIcon={
                                            <Box
                                                component="img"
                                                src="/assets/accounts-logo/google.png"
                                                alt="Google"
                                                sx={{width: 20, height: 20}}
                                            />
                                        }
                                        sx={{
                                            justifyContent: 'center',
                                            textTransform: 'none',
                                            color: 'text.secondary',
                                            py: 1.5,
                                            borderColor: 'grey.300',
                                            position: 'relative',
                                            backgroundColor: 'common.white',
                                            '&:hover': {
                                                color: theme.palette.primary.main,
                                                borderColor: theme.palette.primary.main,
                                                backgroundColor: 'common.white',
                                            },
                                            /* '& .MuiButton-startIcon': {
                                                position: 'absolute',
                                                left: 16,
                                            }, */
                                        }}
                                    >
                                        Continue with Google
                                    </Button>

                                    {/* Microsoft Sign In */}
                                    <Button
                                        fullWidth
                                        size="large"
                                        variant="outlined"
                                        startIcon={
                                            <Box
                                                component="img"
                                                src="/assets/accounts-logo/microsoft.png"
                                                alt="Microsoft"
                                                sx={{width: 20, height: 20}}
                                            />
                                        }
                                        sx={{
                                            justifyContent: 'center',
                                            textTransform: 'none',
                                            color: 'text.secondary',
                                            py: 1.5,
                                            borderColor: 'grey.300',
                                            position: 'relative',
                                            backgroundColor: 'common.white',
                                            '&:hover': {
                                                color: theme.palette.primary.main,
                                                borderColor: theme.palette.primary.main,
                                                backgroundColor: 'common.white',
                                            },
                                            /* '& .MuiButton-startIcon': {
                                                position: 'absolute',
                                                left: 16,
                                            }, */
                                        }}
                                    >
                                        Continue with Microsoft
                                    </Button>

                                    {/* Login with SSO */}
                                    {!showWelcomeScreen && (     
                                        <Button
                                            fullWidth
                                            size="large"
                                            variant="outlined"
                                            startIcon={
                                                <Box
                                                    component="img"
                                                    src="/assets/accounts-logo/person.png"
                                                    alt="user"
                                                    sx={{width: 20, height: 20,}}
                                                />
                                            }
                                            sx={{
                                                justifyContent: 'center',
                                                textTransform: 'none',
                                                color: 'text.secondary',
                                                py: 1.5,
                                                borderColor: 'grey.300',
                                                position: 'relative',
                                                backgroundColor: 'common.white',
                                                '&:hover': {
                                                    color: theme.palette.primary.main,
                                                    borderColor: theme.palette.primary.main,
                                                    backgroundColor: 'common.white',
                                                },
                                                /* '& .MuiButton-startIcon': {
                                                    position: 'absolute',
                                                    left: 16,
                                                }, */
                                            }}
                                        >
                                            Login with SSO
                                        </Button>
                                     )}
                                </Stack>
                            </Box>
                        </Stack>
                    )}
                </form>
            </div>
        </>
    );
};

export default Page;
