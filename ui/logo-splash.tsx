import type { FC } from 'react';
import { useTheme } from '@mui/material/styles';
import React from 'react';

export const LogoSplash: FC = () => {
  const theme = useTheme();

  return (
    <div
      style={{
        width: '300px',
        height: '100px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <img
        src="/assets/augment-logo/augment-logo.svg"
        alt="Augment Logo"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'contain',
        }}
      />
    </div>
  );
};
