'use client';

import Image from 'next/image';
import { useState, useEffect, useRef, type FC, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Link from '@mui/material/Link';
import { Button } from '@mui/material';
import type { Theme } from '@mui/material/styles/createTheme';
import { usePathname } from 'next/navigation';

import Slider from 'react-slick';
import { CookieConsentBanner } from 'src/components/cookie-consent-banner';
import { CookieSettingsModal } from 'src/components/cookie-settings-modal';
import { paths } from 'src/paths';
import { Card, CardContent, Divider, useMediaQuery } from '@mui/material';
import { width } from '@mui/system';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAngleLeft, faAngleRight } from '@fortawesome/pro-regular-svg-icons';

interface LayoutProps {
  children: ReactNode;
}

// Custom Next Arrow
const NextArrow = ({ onClick }: any) => {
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
const PrevArrow = ({ onClick }: any) => {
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
  autoplay: true,
  autoplaySpeed: 4000,
  pauseOnHover: true,
  pauseOnFocus: true,
  pauseOnDotsHover: false,
  nextArrow: <NextArrow onClick={undefined} />,
  prevArrow: <PrevArrow onClick={undefined} />
};

export const Layout: FC<LayoutProps> = (props) => {
  const { children } = props;
  const pathname = usePathname();
  const [cookieSettingsOpen, setCookieSettingsOpen] = useState(false);
  const sliderRef = useRef<Slider>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isForgotPasswordPage = pathname?.includes('/forgot-password');
  const isRegisterPage = pathname?.includes('/register');
  const isVerifyPage = pathname?.includes('/verify');
  const isCreatePasswordPage = pathname?.includes('/create-password');
  const isProfileSetupPage = pathname?.includes('/profile-setup');
  const isResetPasswordPage = pathname?.includes('/reset-password');
  const baseLaptopSize = useMediaQuery((theme: Theme) => theme.breakpoints.down('xl'));
  const macDown = useMediaQuery((theme: Theme) => theme.breakpoints.down('xl'));
  const smallLaptop = useMediaQuery((theme: Theme) => theme.breakpoints.down('lg'));
  const TabletSize = useMediaQuery((theme: Theme) => theme.breakpoints.down('lg'));
  const mobileSize = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'));
  const SmallMobileSize = useMediaQuery((theme: Theme) => theme.breakpoints.down(480));

  // Detect if running on DIH domain
  const [isDihDomain, setIsDihDomain] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsDihDomain(window.location.hostname === 'dih.augmentgroup.ai');
    }
  }, []);

  // Force autoplay to start after component mounts
  useEffect(() => {
    const timer = setTimeout(() => {
      if (sliderRef.current) {
        sliderRef.current.slickPlay();
      }
    }, 1000); // Start autoplay after 1 second

    return () => clearTimeout(timer);
  }, []);

  // Ensure video always plays and never stalls
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const ensurePlaying = () => {
      if (video.paused || video.ended) {
        video.play().catch(() => {});
      }
    };

    // Force play on mount
    ensurePlaying();

    // Re-play if it ends or stalls
    video.addEventListener('ended', ensurePlaying);
    video.addEventListener('pause', ensurePlaying);
    video.addEventListener('stalled', ensurePlaying);
    video.addEventListener('waiting', ensurePlaying);

    // Periodic check as a safety net
    const interval = setInterval(ensurePlaying, 3000);

    return () => {
      video.removeEventListener('ended', ensurePlaying);
      video.removeEventListener('pause', ensurePlaying);
      video.removeEventListener('stalled', ensurePlaying);
      video.removeEventListener('waiting', ensurePlaying);
      clearInterval(interval);
    };
  }, []);

  const handleOpenCookieSettings = (e?: React.MouseEvent) => {
    e?.preventDefault();
    setCookieSettingsOpen(true);
  };

  const handleCloseCookieSettings = () => {
    setCookieSettingsOpen(false);
  };

  return (
    <Box
      sx={{
        backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.default : theme.palette.common.white,
        // margin: 'auto',
      }}
    >
      <Stack
        display="flex"
        sx={{ minHeight: '100vh' }}
      >
        {isRegisterPage || isVerifyPage || isCreatePasswordPage || isProfileSetupPage || isForgotPasswordPage || isResetPasswordPage ? (
          // Register/Verify Page Layout (Typeform style)
          <>
            <Stack
              direction="row"
              sx={{ height: '100%', width: '100%' }}
            >

              {/* Right Panel - Form Section */}
              <Box
                sx={{
                  width: mobileSize ? '100%' : '576px',
                  margin: '0 auto',
                  backgroundImage: 'url("/assets/login-images/forgot-password-bg.png")',
                  backgroundSize: 'contain',
                  backgroundPosition: SmallMobileSize ? '0 82px' : '0 142px',
                  backgroundRepeat: 'no-repeat',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.default : theme.palette.common.white,
                    opacity: (theme) => theme.palette.mode === 'dark' ? 0.85 : 0,
                    zIndex: 0,
                  },
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-start',
                  alignItems: 'center',
                  height: 'calc(100% + 96px)',
                  px: mobileSize ? 2.5 : 12,
                  pt: SmallMobileSize ? 6 : 12,
                  pb: SmallMobileSize ? 14 : 12,
                  zIndex: 1,
                  position: 'relative',
                }}
              >
                <Stack
                  sx={{
                    width: '100%',
                    position: 'relative',
                    zIndex: 1,
                  }}
                >
                  <Box sx={{ textAlign: 'center' }}>
                    <Image
                      src={isDihDomain ? '/assets/dih-logo/DIH.svg' : '/assets/augment-logo/augment-logo.svg'}
                      width={macDown ? 120 : 175}
                      height={48}
                      style={{ width: macDown ? '120px' : '175px', height: 'auto' }}
                      alt={isDihDomain ? 'DIH Logo' : 'Augment Logo'}
                    />
                  </Box>
                  {children}
                </Stack>
              </Box>
            </Stack>

            <Typography
              variant="caption"
              sx={{
                position: 'fixed',
                bottom: 0,
                left: '50%',
                width: '100%',
                py: 3.75,
                px: 2.5,
                backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.default : theme.palette.common.white,
                transform: 'translateX(-50%)',
                color: (theme) => theme.palette.text.secondary,
                fontSize: '14px',
                textAlign: 'center',
                zIndex: 10,
              }}
            >
              © {new Date().getFullYear()} Augment Group, Inc. All Rights Reserved. <Link href="#" sx={{ color: (theme) => theme.palette.primary.main, }}>Privacy Policy</Link>  |  <Link href="#" onClick={handleOpenCookieSettings} sx={{ color: (theme) => theme.palette.primary.main, cursor: 'pointer' }}>Cookie settings</Link>
            </Typography>
          </>
        ) : (
          // Login Page Layout (Typeform style with right panel)
          <Stack
            direction="row"
            sx={{ height: '100vh', width: '100%' }}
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
                backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.default : theme.palette.common.white,
              }}
            >
              {/* Logo at top-left */}
              <Stack
                sx={{
                  width: '100%',
                  py: mobileSize ? '112px' : '0',
                }}
              >
                <Box mb={4}>
                  <Image
                    src={isDihDomain ? '/assets/dih-logo/DIH.svg' : '/assets/augment-logo/augment-logo.svg'}
                    width={macDown ? 120 : 175}
                    height={48}
                    style={{ width: macDown ? '120px' : '175px', height: 'auto' }}
                    alt={isDihDomain ? 'DIH Logo' : 'Augment Logo'}
                  />
                </Box>
                {children}
              </Stack>

              {TabletSize && (
                <>
                  {!isRegisterPage && !isVerifyPage && !isCreatePasswordPage && !isProfileSetupPage && (
                    <Stack sx={{
                      position: 'fixed',
                      bottom: 0,
                      backgroundColor: (theme) => theme.palette.mode === 'dark' ? theme.palette.background.default : theme.palette.common.white,
                      py: 3.75,
                      px: 2.5,
                      width: '100%',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      zIndex: 10,
                    }}>
                      <Typography
                        variant="caption"
                        sx={{
                          color: (theme) => theme.palette.text.secondary,
                          fontSize: '14px',
                          textAlign: 'center',
                        }}
                      >
                        © {new Date().getFullYear()} Augment Group, Inc. All Rights Reserved. <Link href="#" sx={{ color: (theme) => theme.palette.primary.main, }}>Privacy Policy</Link>  |  <Link href="#" onClick={handleOpenCookieSettings} sx={{ color: (theme) => theme.palette.primary.main, cursor: 'pointer' }}>Cookie settings</Link>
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
                /* backgroundImage: 'url(/assets/login-images/login-bg.png)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat', */
                backgroundColor: 'common.black',
                position: 'relative',
              }}
            >
              <Box sx={{ position: 'absolute', width: '100%', height: '100%', opacity: 0.5, background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 100%)' }}>
                <video
                  ref={videoRef}
                  src="/assets/login-images/augment-loop.mp4"
                  loop
                  preload="auto"
                  muted
                  autoPlay
                  playsInline
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'block',
                    objectFit: 'fill',
                    objectPosition: '50% 50%',
                  }}
                />
              </Box>
              <Box
                sx={{
                  width: '60%',
                  height: 'calc(100dvh - 80px)',
                  display: 'flex',
                  margin: '0 auto',
                  flexDirection: 'column',
                  justifyContent: 'center',

                  '& .slick-slide img': {
                    margin: '0 auto',
                    maxWidth: '100%',
                  },

                  '& .arrow-next': {
                    position: 'absolute',
                    right: '34%',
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
                <Slider ref={sliderRef} {...sliderSettings}>
                  <Stack>
                    {/* <img
                            src="/assets/login-images/login-slider-1.png"
                          /> */}
                    <Stack
                      sx={{
                        maxWidth: '580px',
                        margin: '0 auto',
                        textAlign: 'center',
                        color: 'common.white',
                        '& .MuiTypography-body1': {
                          maxWidth: '80%',
                          margin: '0 auto',
                        },
                      }}
                    >
                      <Typography
                        variant="h5"
                        sx={{ fontWeight: 600, marginTop: 3, marginBottom: 1 }}
                      >
                        Amplify Human Intelligence with AI
                      </Typography>
                      <Typography variant="body1">
                        The Augment AI Suite becomes your teams’ insight engine — faster decisions,
                        clearer focus, stronger performance
                      </Typography>
                    </Stack>
                  </Stack>
                  <Stack>
                    {/* <img
                            src="/assets/login-images/login-slider-1.png"
                          /> */}
                    <Stack
                      sx={{
                        maxWidth: '580px',
                        width: '100%',
                        margin: '0 auto',
                        textAlign: 'center',
                        color: 'common.white',
                        '& .MuiTypography-body1': {
                          maxWidth: '80%',
                          margin: '0 auto',
                        },
                      }}
                    >
                      <Typography
                        variant="h5"
                        sx={{ fontWeight: 600, marginTop: 3, marginBottom: 1 }}
                      >
                        A Unified View of Your Organizational Data
                      </Typography>
                      <Typography variant="body1">
                        Provide your teams with one clear place to access the information they need
                      </Typography>
                    </Stack>
                  </Stack>

                  <Stack>
                    {/* <img
                            src="/assets/login-images/login-slider-1.png"
                          /> */}
                    <Stack
                      sx={{
                        maxWidth: '580px',
                        width: '100%',
                        margin: '0 auto',
                        textAlign: 'center',
                        color: 'common.white',
                        '& .MuiTypography-body1': {
                          maxWidth: '80%',
                          margin: '0 auto',
                        },
                      }}
                    >
                      <Typography
                        variant="h5"
                        sx={{ fontWeight: 600, marginTop: 3, marginBottom: 1 }}
                      >
                        Workflows that Enable Team Productivity
                      </Typography>
                      <Typography variant="body1">
                        Automated processes and timely alerts that help teams stay focused and
                        efficient
                      </Typography>
                    </Stack>
                  </Stack>

                  <Stack>
                    <Stack
                      sx={{
                        maxWidth: '580px',
                        width: '100%',
                        margin: '0 auto',
                        textAlign: 'center',
                        color: 'common.white',
                        '& .MuiTypography-body1': {
                          maxWidth: '80%',
                          margin: '0 auto',
                        },
                      }}
                    >
                      <Typography
                        variant="h5"
                        sx={{ fontWeight: 600, marginTop: 3, marginBottom: 1 }}
                      >
                        Timely insights, driven by real-time data
                      </Typography>
                      <Typography variant="body1">
                        Real-Time Analytics That Keep Up With Your Business
                      </Typography>
                    </Stack>
                  </Stack>
                </Slider>
              </Box>

              {/* Copyright at bottom center of entire screen */}
              <Stack
                sx={{
                  position: 'absolute',
                  bottom: 30,
                  width: 'calc(100% - 40px)',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  zIndex: 10,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    color: (theme) => theme.palette.common.white,
                    fontSize: '14px',
                    textAlign: 'center',
                    fontWeight: 400,
                  }}
                >
                  © {new Date().getFullYear()} Augment Group, Inc. All Rights Reserved.{' '}
                  <Link
                    href="#"
                    sx={{ color: (theme) => theme.palette.common.white }}
                  >
                    Privacy Policy
                  </Link>{' '}
                  |{' '}
                  <Link
                    href="#"
                    sx={{ color: (theme) => theme.palette.common.white }}
                  >
                    Manage Cookies
                  </Link>
                </Typography>
              </Stack>
            </Box>
            {/* <Box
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
                  height: 'calc(100dvh - 80px)',
                  display: 'flex',
                  margin: '0 auto',
                  flexDirection: 'column',
                  justifyContent: 'center',

                  '& .slick-slide img': {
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


                 '& .slick-list': {
                    borderRadius: 2,
                   boxShadow: 12,
                 }, 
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
                    <Image
                      src="/assets/login-images/login-slider-1.png"
                      width={580}
                      height={400}
                      alt="AutoReports 2.0"
                      style={{ width: '100%', height: 'auto' }}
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
                    <Image
                      src="/assets/login-images/login-slider-1.png"
                      width={580}
                      height={400}
                      alt="AutoReports 2.0"
                      style={{ width: '100%', height: 'auto' }}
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
                    <Image
                      src="/assets/login-images/login-slider-1.png"
                      width={580}
                      height={400}
                      alt="AutoReports 2.0"
                      style={{ width: '100%', height: 'auto' }}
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
                </Slider>
              </Box>

              {!isRegisterPage && !isVerifyPage && !isCreatePasswordPage && !isProfileSetupPage && (
                <Stack sx={{
                  position: 'absolute',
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

            </Box> */}
          </Stack>
        )}


      </Stack>

      {/* Cookie Consent Banner */}
      <CookieConsentBanner
        onAccept={() => {
          // Consent is handled by the banner itself
        }}
        onManageSettings={handleOpenCookieSettings}
      />

      {/* Cookie Settings Modal */}
      <CookieSettingsModal open={cookieSettingsOpen} onClose={handleCloseCookieSettings} />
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
