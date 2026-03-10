'use client';

import React from 'react';
import { Box, Typography, Stack, IconButton, Tooltip } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPencil, faCopy } from '@fortawesome/pro-regular-svg-icons';

interface QuestionHeaderProps {
  query: string;
  isExpanded: boolean;
  showExpandButton: boolean;
  onToggleExpand: () => void;
  onEdit: () => void;
  onCopy: () => void;
  theme: any;
  textRef?: React.Ref<HTMLDivElement>;
  hasMultipleLines?: boolean;
}

const QuestionHeader: React.FC<QuestionHeaderProps> = ({
  query,
  isExpanded,
  showExpandButton,
  onToggleExpand,
  onEdit,
  onCopy,
  theme,
  textRef,
  hasMultipleLines = false,
}) => {
  return (
    <Box
      sx={{
        pt: 1,
        position: 'relative',
        '&:hover .action-buttons': {
          opacity: 1,
        },
      }}
    >
      <Stack direction='row' display='flex' alignItems='center' gap={2}>
        <Box sx={{ width: '93%' }}>
          <Typography
            ref={textRef}
            variant='h5'
            sx={{
              fontWeight: 600,
              color: theme.palette.text.primary,
              display: '-webkit-box',
              WebkitLineClamp: isExpanded ? 'unset' : 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {query}
          </Typography>
          {showExpandButton && (
            <Typography
              onClick={onToggleExpand}
              sx={{
                mt: 0.5,
                cursor: 'pointer',
                color: theme.palette.primary.main,
                fontSize: '0.875rem',
                fontWeight: 500,
                '&:hover': {
                  textDecoration: 'underline',
                },
              }}
            >
              {isExpanded ? 'Show less' : 'Show more'}
            </Typography>
          )}
        </Box>
        <Box
          className='action-buttons'
          sx={{
            ...(hasMultipleLines && {
              position: 'absolute',
              right: 0,
              top: 0,
            }),
            display: 'flex',
            borderRadius: '8px',
            border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
            backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
            overflow: 'hidden',
            opacity: 0,
            transition: 'opacity 0.2s ease',
          }}
        >
          <Tooltip title='Edit' arrow>
            <IconButton
              onClick={onEdit}
              size='small'
              sx={{
                borderRadius: 0,
                backgroundColor: 'transparent',
                color: theme.palette.text.secondary,
                '&:hover': {
                  backgroundColor: theme.palette.mode === 'dark' ? 'neutral.700' : 'grey.200',
                },
                px: 1.5,
                py: 1,
              }}
            >
              <FontAwesomeIcon icon={faPencil} style={{ fontSize: '14px' }} />
            </IconButton>
          </Tooltip>
          <Tooltip title='Copy' arrow>
            <IconButton
              onClick={onCopy}
              size='small'
              sx={{
                borderRadius: 0,
                borderRight: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                backgroundColor: 'transparent',
                color: theme.palette.text.secondary,
                '&:hover': {
                  backgroundColor: theme.palette.mode === 'dark' ? 'neutral.700' : 'grey.200',
                },
                px: 1.5,
                py: 1,
              }}
            >
              <FontAwesomeIcon icon={faCopy} style={{ fontSize: '14px' }} />
            </IconButton>
          </Tooltip>
        </Box>
      </Stack>
    </Box>
  );
};

export default React.memo(QuestionHeader);

