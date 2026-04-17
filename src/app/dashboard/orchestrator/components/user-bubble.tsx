'use client';

import React from 'react';
import { Box, type Theme } from '@mui/material';

interface UserBubbleProps {
  content: string;
  theme: Theme;
}

const UserBubble: React.FC<UserBubbleProps> = ({ content, theme }) => (
  <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2.5 }}>
    <Box
      sx={{
        maxWidth: '70%',
        px: 2,
        py: 1.25,
        borderRadius: '16px 16px 4px 16px',
        background: theme.palette.primary.main,
        color: theme.palette.primary.contrastText,
        fontSize: 14,
        lineHeight: 1.6,
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
      }}
    >
      {content}
    </Box>
  </Box>
);

export default React.memo(UserBubble);
