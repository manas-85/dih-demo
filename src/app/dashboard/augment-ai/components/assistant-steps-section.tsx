'use client';

import React from 'react';
import { Box, Typography, Divider } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown } from '@fortawesome/pro-regular-svg-icons';

interface AssistantStepsSectionProps {
  isExpanded: boolean;
  onToggle: () => void;
  theme: any;
  showDivider?: boolean;
  children?: React.ReactNode;
}

const AssistantStepsSection: React.FC<AssistantStepsSectionProps> = ({
  isExpanded,
  onToggle,
  theme,
  showDivider = true,
  children,
}) => {
  return (
    <>
      <Box
        onClick={onToggle}
        sx={{
          display: 'flex',
          alignItems: 'center',
          cursor: 'pointer',
          my: 1,
          '&:hover': {
            opacity: 0.8,
            '& .assistant-steps-text': {
              textDecoration: 'underline',
            },
          },
        }}
      >
        <Typography
          variant='body1'
          className='assistant-steps-text'
          sx={{
            fontSize: '16px',
            fontWeight: 500,
            color: theme.palette.text.secondary,
            mr: 1,
          }}
        >
          Assistant steps
        </Typography>
        <FontAwesomeIcon
          icon={faChevronDown}
          style={{
            fontSize: '16px',
            transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.2s ease',
          }}
        />
      </Box>
      {showDivider && <Divider sx={{ mb: 2, borderColor: theme.palette.grey[300] }} />}
      {isExpanded && children && (
        <Box sx={{ mb: 2 }}>
          {children}
        </Box>
      )}
    </>
  );
};

export default React.memo(AssistantStepsSection);

