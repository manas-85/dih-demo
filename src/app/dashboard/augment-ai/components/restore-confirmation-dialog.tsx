'use client';

import React from 'react';
import { Box, Typography, Button, IconButton, SvgIcon } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/pro-regular-svg-icons';

interface RestoreConfirmationDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isRestoring: boolean;
}

export default function RestoreConfirmationDialog({
  open,
  onClose,
  onConfirm,
  isRestoring,
}: RestoreConfirmationDialogProps) {
  const theme = useTheme();

  if (!open) return null;

  const handleClose = () => {
    if (!isRestoring) {
      onClose();
    }
  };

  return (
    <Box
      onClick={handleClose}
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
          maxWidth: '500px',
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
            Confirm Restore
          </Typography>
          <IconButton
            onClick={handleClose}
            disabled={isRestoring}
            size='small'
            sx={{
              color: 'text.secondary',
              '&:hover': {
                backgroundColor: 'action.hover',
              },
              '&:disabled': {
                opacity: 0.5,
              },
            }}
          >
            <SvgIcon sx={{ fontSize: '20px' }}>
              <FontAwesomeIcon icon={faXmark} />
            </SvgIcon>
          </IconButton>
        </Box>

        {/* Body */}
        <Box
          sx={{
            padding: '20px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <Typography
            variant='body2'
            sx={{
              fontSize: '14px',
              color: 'text.secondary',
            }}
          >
            Are you sure you want to restore this dashboard to its original (ground truth) state?
            This will overwrite any changes made after the dashboard was first saved.
          </Typography>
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
            variant='outlined'
            onClick={handleClose}
            disabled={isRestoring}
            sx={{
              textTransform: 'none',
              borderRadius: '6px',
              padding: '6px 16px',
              borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
              color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
              '&:hover': {
                borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)',
                backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
              },
              '&:disabled': {
                borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)',
              },
            }}
          >
            Cancel
          </Button>
          <Button
            variant='contained'
            onClick={onConfirm}
            disabled={isRestoring}
            sx={{
              textTransform: 'none',
              borderRadius: '6px',
              padding: '6px 16px',
              backgroundColor: '#dc2626',
              color: '#ffffff',
              '&:hover': {
                backgroundColor: '#b91c1c',
              },
              '&:disabled': {
                backgroundColor: '#dc2626',
                opacity: 0.6,
                color: '#ffffff',
              },
            }}
          >
            {isRestoring ? 'Restoring...' : 'Restore'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

