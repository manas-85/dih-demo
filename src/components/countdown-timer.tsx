'use client';

import React, { useState, useEffect } from 'react';
import { Box, Typography, CircularProgress } from '@mui/material';

interface CountdownTimerProps {
  lockoutEndTime: string;
  onTimerComplete?: () => void;
  size?: 'small' | 'medium' | 'large';
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ lockoutEndTime, onTimerComplete, size = 'medium' }) => {
  const [timeLeft, setTimeLeft] = useState<{
    minutes: number;
    seconds: number;
    totalSeconds: number;
  }>({ minutes: 0, seconds: 0, totalSeconds: 0 });

  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date().getTime();
      const endTime = new Date(lockoutEndTime).getTime();
      const difference = endTime - now;

      if (difference > 0) {
        const minutes = Math.floor(difference / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);
        const totalSeconds = Math.floor(difference / 1000);

        setTimeLeft({ minutes, seconds, totalSeconds });
        return true;
      } else {
        setTimeLeft({ minutes: 0, seconds: 0, totalSeconds: 0 });
        setIsActive(false);
        onTimerComplete?.();
        return false;
      }
    };

    // Calculate initial time
    if (!calculateTimeLeft()) {
      return;
    }

    // Update timer every second
    const timer = setInterval(() => {
      if (!calculateTimeLeft()) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [lockoutEndTime, onTimerComplete]);

  const getSizeProps = () => {
    switch (size) {
      case 'small':
        return { width: 50, height: 50, fontSize: '0.75rem' };
      case 'large':
        return { width: 80, height: 80, fontSize: '1.25rem' };
      default:
        return { width: 60, height: 60, fontSize: '1rem' };
    }
  };

  const sizeProps = getSizeProps();
  const progress = timeLeft.totalSeconds > 0 ? (timeLeft.totalSeconds / (timeLeft.totalSeconds + 1)) * 100 : 0;

  if (!isActive) {
    return null;
  }

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 0.5,
        justifyContent: 'center',
        pt: 0.5,
      }}
    >
      <Box sx={{ position: 'relative', display: 'inline-flex' }}>
        <CircularProgress
          variant='determinate'
          value={progress}
          size={sizeProps.width}
          thickness={4}
          sx={{
            width: '50px',
            height: '50px',
            color: 'error.main',
            '& .MuiCircularProgress-circle': {
              strokeLinecap: 'round',
            },
          }}
        />
        <Box
          sx={{
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
            position: 'absolute',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Typography
            variant='body2'
            component='div'
            sx={{
              fontSize: sizeProps.fontSize,
              fontWeight: 600,
              color: 'error.main',
            }}
          >
            {`${timeLeft.minutes}:${timeLeft.seconds.toString().padStart(2, '0')}`} 
          </Typography>
        </Box>
      </Box>
      <Typography
        variant='body2'
        sx={{
          color: 'text.secondary',
          fontSize: sizeProps.fontSize,
        }}
      >
        remaining
      </Typography>
    </Box>
  );
};

export default CountdownTimer;
