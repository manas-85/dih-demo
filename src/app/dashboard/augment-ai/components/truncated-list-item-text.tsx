'use client';

import React, { useState, useEffect, useRef } from 'react';
import { ListItemText, Box, Tooltip } from '@mui/material';

interface TruncatedListItemTextProps {
  text: string;
  primaryTypographyProps?: any;
  [key: string]: any;
}

export const TruncatedListItemText = ({ text, primaryTypographyProps, ...props }: TruncatedListItemTextProps) => {
  const [isTruncated, setIsTruncated] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkTruncation = () => {
      if (containerRef.current) {
        const typographyElement = containerRef.current.querySelector('.MuiTypography-root') as HTMLElement;
        if (typographyElement) {
          setIsTruncated(typographyElement.scrollHeight > typographyElement.clientHeight);
        }
      }
    };

    const timeoutId = setTimeout(checkTruncation, 0);

    window.addEventListener('resize', checkTruncation);
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', checkTruncation);
    };
  }, [text]);

  const listItemText = (
    <Box ref={containerRef} sx={{ width: '100%' }}>
      <ListItemText
        {...props}
        primary={text}
        primaryTypographyProps={{
          ...primaryTypographyProps,
          sx: {
            ...primaryTypographyProps?.sx,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            lineHeight: '1.4',
          },
        }}
      />
    </Box>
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
        <Box component='span' sx={{ display: 'block', width: '100%' }}>
          {listItemText}
        </Box>
      </Tooltip>
    );
  }

  return listItemText;
};

