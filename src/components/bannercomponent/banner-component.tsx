'use client';
import './banner.css';
import React, { useState, useEffect } from 'react';
import { Button, Typography, Stack } from '@mui/material';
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
          <Stack direction='row' className='banner_text' sx={{ alignItems: 'start', gap: 2, justifyContent: 'start' }}>
            {customIcon && <SvgIcon sx={{ fontSize: '24px', color: customIconColor }}>{customIcon as React.ReactNode}</SvgIcon>}
            <Typography variant='subtitle2'>{bannerText}</Typography>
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
