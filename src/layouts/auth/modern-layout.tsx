import type { FC, ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Link from '@mui/material/Link';
import { Button } from '@mui/material';
import type { Theme } from '@mui/material/styles/createTheme';
import { usePathname } from 'next/navigation';

import Slider from 'react-slick';
import { CookieConsentBanner } from 'src/components/cookie-consent-banner';
import { paths } from 'src/paths';
import { Card, CardContent, Divider, useMediaQuery } from '@mui/material';
import { width } from '@mui/system';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAngleLeft, faAngleRight } from '@fortawesome/pro-regular-svg-icons';

interface LayoutProps {
  children: ReactNode;
}

// Custom Next Arrow
const NextArrow = ({ onClick }) => {
  return (
    <div
      onClick={onClick}
      className='arrow-next'
    >
      <FontAwesomeIcon icon={faAngleRight} fontSize={18} color='white' />
    </div>
  );
};

// Custom Prev Arrow
const PrevArrow = ({ onClick }) => {
  return (
    <div
      onClick={onClick}
      className='arrow-prev'
    >
      <FontAwesomeIcon icon={faAngleLeft} fontSize={18} color='white' />
    </div>
  );
};

const sliderSettings = {
  arrows: true,
  dots: true,
  infinite: true,
  speed: 500,
  slidesToShow: 1,
  slidesToScroll: 1,
  nextArrow: <NextArrow onClick={undefined} />,
  prevArrow: <PrevArrow onClick={undefined} />
};

export const Layout: FC<LayoutProps> = (props) => {
  const { children } = props;
  const pathname = usePathname();
  const isForgotPasswordPage = pathname?.includes('/forgot-password');
  const isRegisterPage = pathname?.includes('/register');
  const isVerifyPage = pathname?.includes('/verify');
  const isCreatePasswordPage = pathname?.includes('/create-password');
  const isProfileSetupPage = pathname?.includes('/profile-setup');
  const baseLaptopSize = useMediaQuery((theme: Theme) => theme.breakpoints.down(1610));
  const macDown = useMediaQuery((theme: Theme) => theme.breakpoints.down(1450));
  const smallLaptop = useMediaQuery((theme: Theme) => theme.breakpoints.down(1370));
  const TabletSize = useMediaQuery((theme: Theme) => theme.breakpoints.down(1030));
  const mobileSize = useMediaQuery((theme: Theme) => theme.breakpoints.down(500));

  return (
    <Box
      sx={{
        backgroundColor: 'background.default',
        // margin: 'auto',
      }}
    >
      <Stack
        display="flex"
        sx={{ height: '100vh' }}
      >
        {isRegisterPage || isVerifyPage || isCreatePasswordPage || isProfileSetupPage ? (
          // Register/Verify Page Layout (Typeform style)
          <Stack
            direction="row"
            sx={{ height: '100%', width: '100%' }}
          >
            {/* Left Panel - Branded Section */}
            <Box
              sx={{
                width: '40%',
                backgroundColor: (theme) =>
                  theme.palette.mode === 'dark'
                    ? theme.palette.primary.darkest
                    : theme.palette.primary.light,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                position: 'relative',
                px: 4,
              }}
            >
              {/* Header with logo and sign in link */}
              <Stack
                direction="row"
                justifyContent="space-between"
                alignItems="center"
                sx={{
                  width: '100%',
                  position: 'absolute',
                  top: 30,
                  left: 0,
                  px: 4,
                }}
              >
                <img
                  src="/assets/augment-logo/augment-logo.svg"
                  style={{ width: macDown ? '120px' : '180px' }}
                />
                {(!isVerifyPage || isCreatePasswordPage || isProfileSetupPage) && (
                  <Typography
                    variant="body1"
                    sx={{ color: 'white' }}
                  >
                    Have an account?{' '}
                    <Link
                      href={paths.auth.login}
                      sx={{ color: 'white', textDecoration: 'underline' }}
                    >
                      Sign In
                    </Link>
                  </Typography>
                )}
              </Stack>

              {/* Main content for left panel */}
              <Stack
                spacing={4}
                alignItems="center"
                sx={{ textAlign: 'center', maxWidth: 400 }}
              >
                <Typography
                  variant="h4"
                  color={(theme) =>
                    theme.palette.mode === 'dark'
                      ? theme.palette.primary.light
                      : theme.palette.primary.main
                  }
                  sx={{
                    lineHeight: 1.2,
                  }}
                >
                  Sign up and come on in
                </Typography>
              </Stack>

              {/* Copyright */}
              <Stack
                textAlign="center"
                bottom={30}
                position="absolute"
                left={0}
                right={0}
                direction="row"
                justifyContent="center"
                alignItems="center"
                spacing={2}
              >
                <Typography
                  variant="body2"
                  sx={{ color: (theme) => theme.palette.grey[700] }}
                >
                  © {new Date().getFullYear()} Augment Group All rights reserved.
                </Typography>
              </Stack>
            </Box>

            {/* Right Panel - Form Section */}
            <Box
              sx={{
                width: '61%',
                backgroundColor: 'background.paper',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                px: 4,
                py: 6,
                overflow: 'auto',
                borderTopLeftRadius: 24,
                borderBottomLeftRadius: 24,
                zIndex: 1,
                position: 'relative',
                marginLeft: '-1%',
              }}
            >
              <Stack
                sx={{
                  width: '100%',
                }}
              >
                {children}
              </Stack>
            </Box>
          </Stack>
        ) : (
          // Login Page Layout (Typeform style with right panel)
          <Stack
            direction="row"
            sx={{ height: '100%', width: '100%' }}
          >
            {/* Left Panel - Form Section */}
            <Box
              sx={{
                width: TabletSize ? '100%' : '32%',
                textAlign: TabletSize ? 'center' : 'left',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                px: smallLaptop ? 2.5 : baseLaptopSize ? 4 : 8,
                py: smallLaptop ? 2.5 : 4,
                overflow: 'auto',
                zIndex: 1,
                position: 'relative',
              }}
            >
              {/* Logo at top-left */}              
              <Stack
                sx={{
                  width: '100%',
                }}
              >
                <Box mb={4}>
                  <img
                    src="/assets/augment-logo/augment-logo.svg"
                    style={{ width: macDown ? '120px' : '160px' }}
                    alt="Augment Logo"
                  />
                </Box>
                {children}
              </Stack>

              {TabletSize && (
                <>
                  {!isRegisterPage && !isVerifyPage && !isCreatePasswordPage && !isProfileSetupPage && (
                    <Stack sx={{ position: 'absolute',
                      bottom: 30,
                      width: 'calc(100% - 40px)',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      zIndex: 10,
                      }}>
                      <Typography
                        variant="caption"
                        sx={{                      
                          color: (theme) => theme.palette.grey[800],
                          fontSize: '14px',
                          textAlign: 'center',
                          fontWeight: 400,                      
                        }}
                      >
                          © {new Date().getFullYear()} Augment Group, Inc. All Rights Reserved. <Link href="#" sx={{ color: (theme) => theme.palette.grey[800], }}>Privacy Policy</Link>  |  <Link href="#" sx={{ color: (theme) => theme.palette.grey[800], }}>Manage Cookies</Link>
                        </Typography>
                  </Stack>
                  )}
                </>
              )}

              
            </Box>

            {/* Right Panel - Branded Section */}
            <Box
              sx={{
                width: '68%',
                display: TabletSize ? 'none' : 'flex',
                height: '100vh',
                backgroundImage: 'url(/assets/login-images/login-bg.png)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                position: 'relative',
              }}
            >
              <Box
                    sx={{
                      width: '60%',
                      height: 'calc(100vh - 80px)',
                      display: 'flex',
                      margin: '0 auto',
                      flexDirection: 'column',
                      justifyContent: 'center',

                      '& .slick-slide img' : {
                        margin: '0 auto',
                        maxWidth: '100%',
                      },

                      '& .arrow-next': {
                        position: 'absolute',
                        right: "34%",
                        bottom: '-42px',
                        zIndex: 2,
                        cursor: 'pointer',
                      },
                      
                      '& .arrow-prev': {
                        position: 'absolute',
                        left: '34%',
                        bottom: '-42px',
                        zIndex: 2,
                        cursor: 'pointer',
                      },


                       /* '& .slick-list': {
                        borderRadius: 2,
                        boxShadow: 12,
                      }, */
                     '& .slick-dots': {
                        bottom: '-40px',
                      },
                      '& .slick-dots li button': {
                        '&:before': {
                          fontSize: 10,
                          color: 'common.white',
                        },
                      },
                      '& .slick-dots li.slick-active button': {
                        '&:before': {
                          color: 'common.white',
                        },
                      },
                    }}
                  >
                    <Slider {...sliderSettings}>
                      <Stack>
                          <img
                            src="/assets/login-images/login-slider-1.png"
                          />
                          <Stack sx={{ maxWidth: '580px', margin: '0 auto', textAlign: 'center', color: 'common.white' }}>
                            <Typography variant="h5" sx={{ fontWeight: 600, marginTop: 3, marginBottom: 1 }}>
                              Introducing AutoReports 2.0®
                            </Typography>
                            <Typography variant="body1">
                              Powerful, self-serve product and growth analytics to help you convert, engage, and retain more users.
                            </Typography>
                          </Stack>
                      </Stack>
                      <Stack>
                          <img
                            src="/assets/login-images/login-slider-1.png"
                          />
                          <Stack sx={{ width: '580px', margin: '0 auto', textAlign: 'center', color: 'common.white' }}>
                          <Typography variant="h5" sx={{ fontWeight: 600, marginTop: 3, marginBottom: 1 }}>
                              Introducing AutoReports 2.0®
                            </Typography>
                            <Typography variant="body1">
                              Powerful, self-serve product and growth analytics to help you convert, engage, and retain more users.
                            </Typography>
                          </Stack>
                      </Stack>
                      
                      <Stack>
                          <img
                            src="/assets/login-images/login-slider-1.png"
                          />
                          <Stack sx={{ width: '580px', margin: '0 auto', textAlign: 'center', color: 'common.white' }}>
                          <Typography variant="h5" sx={{ fontWeight: 600, marginTop: 3 , marginBottom: 1 }}>
                              Introducing AutoReports 2.0®
                            </Typography>
                            <Typography variant="body1">
                              Powerful, self-serve product and growth analytics to help you convert, engage, and retain more users.
                            </Typography>
                          </Stack>
                      </Stack>
                    </Slider>
              </Box>

              {/* Copyright at bottom center of entire screen */}
              {!isRegisterPage && !isVerifyPage && !isCreatePasswordPage && !isProfileSetupPage && (
                <Stack sx={{ position: 'absolute',
                  bottom: 30,
                  width: 'calc(100% - 40px)',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  zIndex: 10,
                   }}>
                  <Typography
                    variant="caption"
                    sx={{                      
                      color: (theme) => theme.palette.common.white,
                      fontSize: '14px',
                      textAlign: 'center',
                      fontWeight: 400,                      
                    }}
                  >
                      © {new Date().getFullYear()} Augment Group, Inc. All Rights Reserved. <Link href="#" sx={{ color: (theme) => theme.palette.common.white, }}>Privacy Policy</Link>  |  <Link href="#" sx={{ color: (theme) => theme.palette.common.white, }}>Manage Cookies</Link>
                    </Typography>
              </Stack>
              )}

            </Box>
          </Stack>
        )}

        
      </Stack>

      {/* Cookie Consent Banner */}
      <CookieConsentBanner
        onAccept={() => {
          console.log('Cookies accepted');
        }}
        onManageSettings={() => {
          console.log('Cookie settings clicked');
        }}
      />
    </Box>
  );
};

{
  /* <Divider
              orientation="vertical"
              variant="middle"
              flexItem
              sx={{
                borderColor: (theme) => theme.palette.grey[400],
                '&.MuiDivider-root': { margin: '0px' },
                borderWidth: '1px',
              }}
            /> */
}
