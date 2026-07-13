'use client';

import Image from 'next/image';
import { useState, useEffect, useRef, type FC, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Link from '@mui/material/Link';
import type { Theme } from '@mui/material/styles/createTheme';
import { usePathname } from 'next/navigation';

import Slider from 'react-slick';
import { CookieConsentBanner } from 'src/components/cookie-consent-banner';
import { CookieSettingsModal } from 'src/components/cookie-settings-modal';
import { useMediaQuery } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAngleLeft, faAngleRight } from '@fortawesome/pro-regular-svg-icons';

const SIDEBAR_BG = '#0B192E';
const PAGE_BG = '#F7F9FC';
const CARD_RADIUS = 12;
const CARD_BORDER = '#E2E8F0';

const loginSliderTextSx = {
  maxWidth: '580px',
  width: '100%',
  margin: '0 auto',
  textAlign: 'center' as const,
  color: 'common.white',
  '& .MuiTypography-root': { color: 'common.white' },
  '& .MuiTypography-body1': { maxWidth: '80%', margin: '0 auto' },
};

interface LayoutProps {
  children: ReactNode;
}

const NextArrow = ({ onClick }: any) => (
  <div onClick={onClick} className="arrow-next">
    <FontAwesomeIcon icon={faAngleRight} fontSize={18} color="white" />
  </div>
);

const PrevArrow = ({ onClick }: any) => (
  <div onClick={onClick} className="arrow-prev">
    <FontAwesomeIcon icon={faAngleLeft} fontSize={18} color="white" />
  </div>
);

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
  prevArrow: <PrevArrow onClick={undefined} />,
};

const CopyrightFooter: FC<{
  variant: 'light' | 'dark';
  onManageCookies?: (e?: React.MouseEvent) => void;
}> = ({ variant, onManageCookies }) => {
  const isLight = variant === 'light';
  return (
    <Typography
      variant="caption"
      sx={{
        color: isLight ? 'text.secondary' : 'common.white',
        fontSize: '13px',
        textAlign: 'center',
        fontWeight: 400,
        fontFamily: 'Arial, Helvetica, sans-serif',
      }}
    >
      &copy; {new Date().getFullYear()} Augment Group, Inc. All Rights Reserved.{' '}
      <Link href="#" sx={{ color: isLight ? 'primary.main' : 'common.white' }}>
        Privacy Policy
      </Link>{' '}
      |{' '}
      <Link
        href="#"
        onClick={onManageCookies}
        sx={{ color: isLight ? 'primary.main' : 'common.white', cursor: 'pointer' }}
      >
        Manage Cookies
      </Link>
    </Typography>
  );
};

const DihBranding: FC = () => (
  <Stack alignItems="center" direction="row" spacing={1.5}>
    <Box sx={{ display: 'inline-flex', flexShrink: 0, width: 36, height: 36 }}>
      <Image
        src="/assets/dih-logo/DIH-Icon.svg"
        alt="Digital Infrastructure"
        width={36}
        height={36}
        style={{ objectFit: 'contain' }}
      />
    </Box>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, minWidth: 0 }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography
          sx={{
            color: '#FFFFFF',
            fontFamily: 'Arial, Helvetica, sans-serif',
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: 1.2,
            lineHeight: 1.25,
            textTransform: 'uppercase',
          }}
        >
          Digital
        </Typography>
        <Typography
          sx={{
            color: '#FFFFFF',
            fontFamily: 'Arial, Helvetica, sans-serif',
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: 1.2,
            lineHeight: 1.25,
            textTransform: 'uppercase',
          }}
        >
          Infrastructure
        </Typography>
      </Box>
      <Typography
        sx={{
          color: '#94A3B8',
          flexShrink: 0,
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: 10,
          fontWeight: 700,
          letterSpacing: 0.8,
          lineHeight: 1.25,
          textTransform: 'uppercase',
        }}
      >
        AI OS
      </Typography>
    </Box>
  </Stack>
);

export const Layout: FC<LayoutProps> = (props) => {
  const { children } = props;
  const pathname = usePathname();
  const [cookieSettingsOpen, setCookieSettingsOpen] = useState(false);
  const sliderRef = useRef<Slider>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const isLoginPage =
    !pathname?.includes('/forgot-password') &&
    !pathname?.includes('/register') &&
    !pathname?.includes('/verify') &&
    !pathname?.includes('/create-password') &&
    !pathname?.includes('/profile-setup') &&
    !pathname?.includes('/reset-password');

  const tabletDown = useMediaQuery((theme: Theme) => theme.breakpoints.down('lg'));
  const mobileDown = useMediaQuery((theme: Theme) => theme.breakpoints.down('sm'));
  const smallMobileDown = useMediaQuery((theme: Theme) => theme.breakpoints.down(480));

  useEffect(() => {
    const timer = setTimeout(() => {
      if (sliderRef.current) {
        sliderRef.current.slickPlay();
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const ensurePlaying = () => {
      if (video.paused || video.ended) {
        video.play().catch(() => {});
      }
    };

    ensurePlaying();
    video.addEventListener('ended', ensurePlaying);
    video.addEventListener('pause', ensurePlaying);
    video.addEventListener('stalled', ensurePlaying);
    video.addEventListener('waiting', ensurePlaying);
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
    <Box sx={{ backgroundColor: PAGE_BG }}>
      {isLoginPage ? (
        /* ── Login Page ─ split layout: branded left, form right ──────── */
        <Stack direction="row" sx={{ minHeight: '100vh', width: '100%' }}>
          {/* Left Panel — dark navy branding (mirrors dashboard sidebar) */}
          <Box
            sx={{
              width: tabletDown ? 0 : '40%',
              display: tabletDown ? 'none' : 'flex',
              flexDirection: 'column',
              backgroundColor: SIDEBAR_BG,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Video background */}
            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                opacity: 0.4,
                background: `linear-gradient(135deg, ${SIDEBAR_BG} 0%, #1a1a2e 100%)`,
              }}
            >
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
                  objectFit: 'cover',
                  objectPosition: '50% 50%',
                }}
              />
            </Box>

            {/* Branding content */}
            <Stack
              sx={{
                position: 'relative',
                zIndex: 1,
                flex: 1,
                px: 4,
                py: 3,
              }}
            >
              {/* DIH logo + text — matches sidebar header */}
              <DihBranding />

              {/* Carousel */}
              <Box
                sx={{
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  px: 2,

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
                  '& .slick-dots': { bottom: '-40px' },
                  '& .slick-dots li button::before': {
                    fontSize: 10,
                    color: 'white',
                  },
                  '& .slick-dots li.slick-active button::before': {
                    color: 'white',
                  },
                }}
              >
                <Slider ref={sliderRef} {...sliderSettings}>
                  <Stack>
                    <Stack sx={loginSliderTextSx}>
                      <Typography variant="h5" sx={{ fontWeight: 600, mt: 3, mb: 1 }}>
                        Amplify Human Intelligence with AI
                      </Typography>
                      <Typography variant="body1">
                        The Augment AI Suite becomes your teams&rsquo; insight engine &mdash; faster
                        decisions, clearer focus, stronger performance
                      </Typography>
                    </Stack>
                  </Stack>
                  <Stack>
                    <Stack sx={loginSliderTextSx}>
                      <Typography variant="h5" sx={{ fontWeight: 600, mt: 3, mb: 1 }}>
                        A Unified View of Your Organizational Data
                      </Typography>
                      <Typography variant="body1">
                        Provide your teams with one clear place to access the information they need
                      </Typography>
                    </Stack>
                  </Stack>
                  <Stack>
                    <Stack sx={loginSliderTextSx}>
                      <Typography variant="h5" sx={{ fontWeight: 600, mt: 3, mb: 1 }}>
                        Workflows that Enable Team Productivity
                      </Typography>
                      <Typography variant="body1">
                        Automated processes and timely alerts that help teams stay focused and
                        efficient
                      </Typography>
                    </Stack>
                  </Stack>
                  <Stack>
                    <Stack sx={loginSliderTextSx}>
                      <Typography variant="h5" sx={{ fontWeight: 600, mt: 3, mb: 1 }}>
                        Timely insights, driven by real-time data
                      </Typography>
                      <Typography variant="body1">
                        Real-Time Analytics That Keep Up With Your Business
                      </Typography>
                    </Stack>
                  </Stack>
                </Slider>
              </Box>

              {/* Copyright */}
              <Box sx={{ pt: 6, textAlign: 'center' }}>
                <CopyrightFooter variant="dark" onManageCookies={handleOpenCookieSettings} />
              </Box>
            </Stack>
          </Box>

          {/* Right Panel — light form area with white card */}
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: PAGE_BG,
              px: mobileDown ? 2.5 : 6,
              py: 4,
              overflow: 'auto',
              minHeight: '100vh',
            }}
          >
            <Box
              sx={{
                width: '100%',
                maxWidth: 440,
                backgroundColor: 'common.white',
                border: `1px solid ${CARD_BORDER}`,
                borderRadius: `${CARD_RADIUS}px`,
                px: mobileDown ? 3 : 5,
                py: mobileDown ? 4 : 5,
              }}
            >
              <Box sx={{ mb: 4 }}>
                <Image
                  src="/assets/dih-logo/DIH.svg"
                  width={140}
                  height={40}
                  style={{ width: '140px', height: 'auto' }}
                  alt="Digital Infrastructure"
                />
              </Box>
              {children}
            </Box>

            {/* Mobile / tablet footer */}
            {tabletDown && (
              <Box sx={{ mt: 4, textAlign: 'center' }}>
                <CopyrightFooter variant="light" onManageCookies={handleOpenCookieSettings} />
              </Box>
            )}
          </Box>
        </Stack>
      ) : (
        /* ── Secondary auth pages ─ centered card on light background ── */
        <Stack
          sx={{
            minHeight: '100vh',
            backgroundColor: PAGE_BG,
            alignItems: 'center',
            justifyContent: 'center',
            px: mobileDown ? 2.5 : 4,
            py: smallMobileDown ? 6 : 8,
          }}
        >
          <Box
            sx={{
              width: '100%',
              maxWidth: 480,
              backgroundColor: 'common.white',
              border: `1px solid ${CARD_BORDER}`,
              borderRadius: `${CARD_RADIUS}px`,
              px: mobileDown ? 3 : 5,
              py: mobileDown ? 4 : 5,
            }}
          >
            <Box sx={{ textAlign: 'center', mb: 3 }}>
              <Image
                src="/assets/dih-logo/DIH.svg"
                width={140}
                height={40}
                style={{ width: '140px', height: 'auto' }}
                alt="Digital Infrastructure"
              />
            </Box>
            {children}
          </Box>

          {/* Footer */}
          <Box sx={{ mt: 4, textAlign: 'center' }}>
            <CopyrightFooter variant="light" onManageCookies={handleOpenCookieSettings} />
          </Box>
        </Stack>
      )}

      <CookieConsentBanner onAccept={() => {}} onManageSettings={handleOpenCookieSettings} />
      <CookieSettingsModal open={cookieSettingsOpen} onClose={handleCloseCookieSettings} />
    </Box>
  );
};
