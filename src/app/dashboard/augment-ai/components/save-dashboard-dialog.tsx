'use client';

import React from 'react';
import { Box, Typography, Stack, TextField, Button, IconButton, SvgIcon } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark, faPlus } from '@fortawesome/pro-regular-svg-icons';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';

interface SaveDashboardDialogProps {
  open: boolean;
  onClose: () => void;
  dashboardName: string;
  setDashboardName: (name: string) => void;
  categoryName: string;
  setCategoryName: (name: string) => void;
  selectedCategory: string | null;
  setSelectedCategory: (category: string | null) => void;
  isNewCategoryMode: boolean;
  setIsNewCategoryMode: (mode: boolean) => void;
  isSavingDashboard: boolean;
  categoryMenuItems: Array<{ title: string; onClick: () => void }>;
  onConfirm: () => void;
}

export default function SaveDashboardDialog({
  open,
  onClose,
  dashboardName,
  setDashboardName,
  categoryName,
  setCategoryName,
  selectedCategory,
  setSelectedCategory,
  isNewCategoryMode,
  setIsNewCategoryMode,
  isSavingDashboard,
  categoryMenuItems,
  onConfirm,
}: SaveDashboardDialogProps) {
  const theme = useTheme();

  if (!open) return null;

  const handleClose = () => {
    if (!isSavingDashboard) {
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
            Save Dashboard
          </Typography>
          <IconButton
            onClick={handleClose}
            disabled={isSavingDashboard}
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
          {/* Dashboard name */}
          <Stack direction='column' gap={1}>
            <Typography
              variant='body2'
              sx={{
                fontSize: '14px',
                color: 'text.primary',
                fontWeight: 600,
              }}
            >
              Enter a name for this dashboard:
            </Typography>
            <TextField
              fullWidth
              value={dashboardName}
              onChange={e => setDashboardName(e.target.value)}
              placeholder='Dashboard name'
              label='Dashboard name'
              variant='outlined'
              disabled={isSavingDashboard}
              autoFocus={!!selectedCategory}
              onKeyDown={e => {
                if (e.key === 'Enter' && !isSavingDashboard && dashboardName.trim() && (selectedCategory || categoryName.trim())) {
                  onConfirm();
                }
              }}
              sx={{
                '& .MuiInputBase-root': {
                  fontSize: '16px',
                },
              }}
            />
          </Stack>

          {/* Category selection / creation */}
          <Stack direction='column' gap={1} sx={{ mt: 2 }}>
            <Typography
              variant='body2'
              sx={{
                fontSize: '14px',
                color: 'text.primary',
                fontWeight: 600,
              }}
            >
              Move Dashboard to category:
            </Typography>

            {/* Category menu using CustomMenuButton */}
            <Box sx={{ width: '100%', '& button': { width: '100%', justifyContent: 'space-between' } }}>
              <CustomMenuButton
                isIconButton={false}
                buttonText={selectedCategory}
                buttonVariant='outlined'
                buttonColor='inherit'
                menuItems={[
                  {
                    title: 'New Category',
                    icon: faPlus,
                    onClick: () => {
                      setIsNewCategoryMode(true);
                      setSelectedCategory('New Category');
                      setCategoryName('');
                    },
                  },
                  ...(categoryMenuItems.length
                    ? [
                        {
                          title: 'divider',
                          onClick: () => {},
                        },
                        ...categoryMenuItems,
                      ]
                    : []),
                ]}
              />
            </Box>

            {/* When "New Category" is selected, show a text field to enter the category name */}
            {isNewCategoryMode && (
              <TextField
                fullWidth
                value={categoryName}
                onChange={e => setCategoryName(e.target.value)}
                placeholder='Category name'
                label='Category name'
                variant='outlined'
                disabled={isSavingDashboard}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !isSavingDashboard && categoryName.trim()) {
                    const dashboardInput = document.querySelector('input[placeholder="Dashboard name"]') as HTMLInputElement;
                    if (dashboardInput) {
                      dashboardInput.focus();
                    }
                  }
                }}
                sx={{
                  marginTop: '8px',
                  '& .MuiInputBase-root': {
                    fontSize: '16px',
                  },
                }}
              />
            )}
          </Stack>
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
            disabled={isSavingDashboard}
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
            disabled={isSavingDashboard || !dashboardName.trim() || (!selectedCategory && !categoryName.trim())}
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
            {isSavingDashboard ? 'Saving...' : 'Save'}
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

