'use client';
import './banner.css';
import React, { useState, useEffect } from 'react';
import { Button, Divider, Typography, Stack } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import SvgIcon from '@mui/material/SvgIcon';
import { faXmark } from '@fortawesome/pro-light-svg-icons';
import ReportGmailerrorredIcon from '@mui/icons-material/ReportGmailerrorred';
import { IconProp } from '@fortawesome/fontawesome-svg-core';

interface BannerComponentProps {
  isButtonsVisible: boolean;
  bannerText: string;
  title?: string;
  bannerBorderColor?: string;
  customIcon?: IconProp | React.ReactNode;
  customIconColor?: string;
  showShadow?: boolean;
  onBannerStateChange?: (state: boolean) => void; // Optional callback prop
  alwaysVisible?: boolean;
  statValue?: string | number;
  statLabel?: string;
}

const BannerComponent: React.FC<BannerComponentProps> = ({
  isButtonsVisible,
  bannerText,
  title,
  showShadow = false,
  customIcon,
  bannerBorderColor = 'info.main',
  customIconColor = 'primary.main',
  onBannerStateChange,
  alwaysVisible = false,
  statValue,
  statLabel,
}) => {
  const theme = useTheme();
  const [isBannerClosed, setIsBannerClosed] = useState<boolean | null>(null);

  useEffect(() => {
    if (alwaysVisible) {
      setIsBannerClosed(false);
      return;
    }
    const storedBannerState = localStorage.getItem('Banner') === 'true';
    setIsBannerClosed(storedBannerState);
  }, [alwaysVisible]);

  useEffect(() => {
    if (alwaysVisible) {
      return;
    }
    if (isBannerClosed !== null) {
      localStorage.setItem('Banner', isBannerClosed.toString());
      if (onBannerStateChange) {
        onBannerStateChange(isBannerClosed); // Call the callback with the new state
      }
    }
  }, [alwaysVisible, isBannerClosed, onBannerStateChange]);

  const closeBanner = () => {
    setIsBannerClosed(true);
  };

  if (isBannerClosed === null) {
    return null;
  }
  return (
    <>
      {!isBannerClosed && (
        <Stack
          display='flex'
          direction='column'
          height='auto'
          width='100%'
          sx={{
            position: 'relative',
            backgroundColor: theme => (theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white'),
            padding: title ? '4px 20px 16px 20px' : '16px 20px',
            borderRadius: '16px',
            marginBottom: '16px',
            borderLeft: '5px solid',
            borderLeftColor: bannerBorderColor,
            boxShadow: showShadow ? '0 0 8px rgba(0, 0, 0, 0.1)' : '0 0 8px rgba(0, 0, 0, 0)',
          }}
        >
          {title && (
            <div className='hint'>
              <ReportGmailerrorredIcon />
              <span>
                <b>{title}</b>
              </span>
              {!alwaysVisible && (
                <div className='close_hint' onClick={closeBanner}>
                  <SvgIcon
                    sx={{
                      color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'neutral.800'),
                    }}
                  >
                    <FontAwesomeIcon icon={faXmark} />
                  </SvgIcon>
                </div>
              )}
            </div>
          )}
          <Stack
            direction='row'
            alignItems='center'
            justifyContent='space-between'
            width='100%'
            sx={{ gap: 2 }}
          >
            <Stack direction='row' className='banner_text' sx={{ alignItems: 'start', gap: 2, justifyContent: 'start', flex: 1, minWidth: 0 }}>
              {customIcon && <SvgIcon sx={{ fontSize: '24px', color: customIconColor }}>{customIcon as React.ReactNode}</SvgIcon>}
              <Typography variant='subtitle2'>{bannerText}</Typography>
            </Stack>
            {statValue !== undefined && statLabel && (
              <Stack direction='row' alignItems='center' spacing={2} sx={{ flexShrink: 0 }}>
                <Divider orientation='vertical' flexItem sx={{ height: 32, display: { xs: 'none', sm: 'block' } }} />
                <Stack direction='row' alignItems='baseline' spacing={1}>
                  <Typography variant='h3' sx={{ fontWeight: 700, lineHeight: 1 }}>
                    {typeof statValue === 'number' ? statValue.toLocaleString() : statValue}
                  </Typography>
                  <Typography variant='body2' color='text.secondary'>
                    {statLabel}
                  </Typography>
                </Stack>
              </Stack>
            )}
          </Stack>
          {isButtonsVisible && (
            <div className='buttons'>
              <Button variant='contained' sx={{ width: 30, height: 30, backgroundColor: '#06aed4' }}>
                Read
              </Button>
              <Button variant='contained' sx={{ ml: 2, width: 30, height: 30, backgroundColor: '#e2e3e5', color: '#93969d' }}>
                Watch
              </Button>
            </div>
          )}
        </Stack>
      )}
    </>
  );
};

export default BannerComponent;
