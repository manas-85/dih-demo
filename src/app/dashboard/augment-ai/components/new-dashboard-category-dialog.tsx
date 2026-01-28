'use client';

import React from 'react';
import { Box, Typography, TextField, Button, IconButton, SvgIcon } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/pro-regular-svg-icons';

interface NewDashboardCategoryDialogProps {
  open: boolean;
  onClose: () => void;
  categoryName: string;
  setCategoryName: (name: string) => void;
  onConfirm: () => void;
}

export default function NewDashboardCategoryDialog({
  open,
  onClose,
  categoryName,
  setCategoryName,
  onConfirm,
}: NewDashboardCategoryDialogProps) {
  const theme = useTheme();

  if (!open) return null;

  const handleClose = () => {
    onClose();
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
        zIndex: 1300,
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
          maxWidth: '400px',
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
            New Dashboard Category
          </Typography>
          <IconButton
            onClick={handleClose}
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
            Enter a category name for your new dashboard:
          </Typography>
          <TextField
            fullWidth
            value={categoryName}
            onChange={e => setCategoryName(e.target.value)}
            placeholder='Category name'
            variant='outlined'
            autoFocus
            onKeyDown={e => {
              if (e.key === 'Enter' && categoryName.trim()) {
                onConfirm();
              }
            }}
            sx={{
              '& .MuiInputBase-root': {
                fontSize: '14px',
              },
            }}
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
            variant='outlined'
            onClick={handleClose}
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
            }}
          >
            Cancel
          </Button>
          <Button
            variant='contained'
            onClick={onConfirm}
            disabled={!categoryName.trim()}
            sx={{
              textTransform: 'none',
              borderRadius: '6px',
              padding: '6px 16px',
              backgroundColor: theme.palette.primary.main,
              color: '#ffffff',
              '&:hover': {
                backgroundColor: theme.palette.primary.main,
              },
              '&:disabled': {
                backgroundColor: theme.palette.primary.main,
                opacity: 0.6,
                color: '#ffffff',
              },
            }}
          >
            Continue
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

