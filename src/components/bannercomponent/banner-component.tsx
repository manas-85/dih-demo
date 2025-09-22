'use client';
import './banner.css';
import React, { useState, useEffect } from 'react';
import { Button, Typography, Stack } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import SvgIcon from '@mui/material/SvgIcon';
import { faXmark } from '@fortawesome/pro-light-svg-icons';
import ReportGmailerrorredIcon from '@mui/icons-material/ReportGmailerrorred';

interface BannerComponentProps {
  isButtonsVisible: boolean;
  bannerText: string;
  title: string;
  showShadow?: boolean;
  onBannerStateChange?: (state: boolean) => void; // Optional callback prop
}

const BannerComponent: React.FC<BannerComponentProps> = ({
  isButtonsVisible,
  bannerText,
  title,
  showShadow = false,
  onBannerStateChange,
}) => {
  const theme = useTheme();
  const [isBannerClosed, setIsBannerClosed] = useState<boolean | null>(null);

  useEffect(() => {
    const storedBannerState = localStorage.getItem('Banner') === 'true';
    setIsBannerClosed(storedBannerState);
  }, []);

  useEffect(() => {
    if (isBannerClosed !== null) {
      localStorage.setItem('Banner', isBannerClosed.toString());
      if (onBannerStateChange) {
        onBannerStateChange(isBannerClosed); // Call the callback with the new state
      }
    }
  }, [isBannerClosed, onBannerStateChange]);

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
          display="flex"
          direction="column"
          height="auto"
          width="100%"
          sx={{
            position: 'relative',
            backgroundColor: (theme) =>
              theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
            padding: '4px 20px 16px 20px',
            borderRadius: '16px',
            marginBottom: '16px',
            borderLeft: '5px solid',
            borderLeftColor: theme.palette.info.main,
            boxShadow: showShadow ? '0 0 8px rgba(0, 0, 0, 0.1)' : '0 0 8px rgba(0, 0, 0, 0)',
          }}
        >
          <div className="hint">
            <ReportGmailerrorredIcon />
            <span>
              <b>{title}</b>
            </span>
            <div
              className="close_hint"
              onClick={closeBanner}
            >
              <SvgIcon
                sx={{
                  color: (theme) =>
                    theme.palette.mode === 'dark' ? 'common.white' : 'neutral.800',
                }}
              >
                <FontAwesomeIcon icon={faXmark} />
              </SvgIcon>
            </div>
          </div>
          <div className="banner_text">
            <Typography variant="subtitle2">{bannerText}</Typography>
          </div>
          {isButtonsVisible && (
            <div className="buttons">
              <Button
                variant="contained"
                sx={{ width: 30, height: 30, backgroundColor: '#06aed4' }}
              >
                Read
              </Button>
              <Button
                variant="contained"
                sx={{ ml: 2, width: 30, height: 30, backgroundColor: '#e2e3e5', color: '#93969d' }}
              >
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
