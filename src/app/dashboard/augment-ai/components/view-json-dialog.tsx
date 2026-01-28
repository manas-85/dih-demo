'use client';

import React from 'react';
import { Box, Typography, Button, IconButton, SvgIcon, TextField, Stack, Tooltip } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark, faCopy } from '@fortawesome/pro-regular-svg-icons';

interface ViewJsonDialogProps {
  open: boolean;
  onClose: () => void;
  jsonText: string;
  onCopy: () => void;
}

export default function ViewJsonDialog({
  open,
  onClose,
  jsonText,
  onCopy,
}: ViewJsonDialogProps) {
  const theme = useTheme();

  if (!open) return null;

  return (
    <Box
      onClick={onClose}
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        zIndex: 1400,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Box
        onClick={e => e.stopPropagation()}
        sx={{
          backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'background.paper',
          borderRadius: '8px',
          boxShadow: theme.shadows[24],
          width: '90%',
          maxWidth: '800px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '20px 24px',
            borderBottom: `1px solid ${theme.palette.divider}`,
            flexShrink: 0,
          }}
        >
          <Typography
            variant='h6'
            sx={{
              fontSize: '18px',
              fontWeight: 600,
              color: 'text.primary',
            }}
          >
            View JSON
          </Typography>
          <Stack direction='row' gap={1} alignItems='center'>
            <Tooltip title='Copy' arrow>
              <IconButton
                onClick={onCopy}
                size='small'
                sx={{
                  color: 'text.secondary',
                  border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                  borderRadius: '6px',
                  padding: '6px',
                  '&:hover': {
                    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(130, 2, 99, 0.2)' : 'rgba(130, 2, 99, 0.1)',
                    borderColor: '#820263',
                    color: '#820263',
                  },
                  transition: 'all 0.2s ease-in-out',
                }}
              >
                <SvgIcon sx={{ fontSize: '16px' }}>
                  <FontAwesomeIcon icon={faCopy} />
                </SvgIcon>
              </IconButton>
            </Tooltip>
            <IconButton
              onClick={onClose}
              size='small'
              sx={{
                color: 'text.secondary',
                '&:hover': {
                  backgroundColor: 'action.hover',
                },
              }}
            >
              <SvgIcon sx={{ fontSize: '20px' }}>
                <FontAwesomeIcon icon={faXmark} />
              </SvgIcon>
            </IconButton>
          </Stack>
        </Box>

        {/* Body */}
        <Box
          sx={{
            padding: '20px 24px',
            overflow: 'auto',
            flex: 1,
            minHeight: 0,
          }}
        >
          <TextField
            multiline
            fullWidth
            value={jsonText}
            disabled
            sx={{
              '& .MuiInputBase-root': {
                fontFamily: 'monospace',
                fontSize: '12px',
              },
              '& .MuiInputBase-input': {
                padding: '12px',
                lineHeight: '1.5',
              },
            }}
            variant='outlined'
          />
        </Box>

        {/* Footer */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 2,
            padding: '16px 24px',
            borderTop: `1px solid ${theme.palette.divider}`,
            flexShrink: 0,
          }}
        >
          <Button
            variant='contained'
            onClick={onClose}
            sx={{
              textTransform: 'none',
              borderRadius: '6px',
              padding: '6px 16px',
              backgroundColor: theme.palette.primary.main,
              color: '#ffffff',
              '&:hover': {
                backgroundColor: theme.palette.primary.main,
              },
            }}
          >
            Close
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

