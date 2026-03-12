'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Typography, Box, Tooltip } from '@mui/material';

interface TruncatedTypographyProps {
  text: string;
  sx?: any;
  [key: string]: any;
}

export const TruncatedTypography = React.memo(({ text, sx, ...props }: TruncatedTypographyProps) => {
  const [isTruncated, setIsTruncated] = useState(false);
  const textRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const checkTruncation = () => {
      if (textRef.current) {
        const element = textRef.current;
        setIsTruncated(element.scrollHeight > element.clientHeight);
      }
    };

    const timeoutId = setTimeout(checkTruncation, 0);

    window.addEventListener('resize', checkTruncation);
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', checkTruncation);
    };
  }, [text]);

  const typography = (
    <Typography
      ref={textRef}
      {...props}
      sx={{
        ...sx,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        lineHeight: '1.4',
      }}
    >
      {text}
    </Typography>
  );

  if (isTruncated) {
    return (
      <Tooltip
        title={text}
        placement='right'
        arrow
        componentsProps={{
          tooltip: {
            sx: {
              maxWidth: '400px',
              fontSize: '14px',
            },
          },
        }}
      >
        <Box component='span' sx={{ display: 'inline-block', width: '100%' }}>
          {typography}
        </Box>
      </Tooltip>
    );
  }

  return typography;
});

