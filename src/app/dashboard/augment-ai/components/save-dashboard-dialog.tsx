'use client';

import React, { useState, useRef } from 'react';
import { Box, Typography, Stack, TextField, Button, IconButton, SvgIcon, Grid, Popover } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark, faPlus, faImage } from '@fortawesome/pro-regular-svg-icons';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';

interface SaveDashboardDialogProps {
  open: boolean;
  onClose: () => void;
  dashboardName: string;
  setDashboardName: (name: string) => void;
  categoryName: string;
  setCategoryName: (name: string) => void;
  categoryDescription?: string;
  setCategoryDescription?: (description: string) => void;
  selectedCategory: string | null;
  setSelectedCategory: (category: string | null) => void;
  isNewCategoryMode: boolean;
  setIsNewCategoryMode: (mode: boolean) => void;
  isSavingDashboard: boolean;
  categoryMenuItems: Array<{ title: string; onClick: () => void }>;
  selectedIcon?: string;
  setSelectedIcon?: (icon: string) => void;
  onConfirm: () => void;
}

export default function SaveDashboardDialog({
  open,
  onClose,
  dashboardName,
  setDashboardName,
  categoryName,
  setCategoryName,
  categoryDescription,
  setCategoryDescription,
  selectedCategory,
  setSelectedCategory,
  isNewCategoryMode,
  setIsNewCategoryMode,
  isSavingDashboard,
  categoryMenuItems,
  selectedIcon,
  setSelectedIcon,
  onConfirm,
}: SaveDashboardDialogProps) {
  const theme = useTheme();
  const [iconPopoverOpen, setIconPopoverOpen] = useState(false);
  const [showAllIcons, setShowAllIcons] = useState(false);
  const iconButtonRef = useRef<HTMLButtonElement>(null);

  // Generate array of available icons
  const availableIcons = Array.from({ length: 89 }, (_, i) => {
    if (i === 0) return 'Logomark.svg';
    return `Logomark-${i}.svg`;
  });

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

          {/* Icon Selection */}
          <Stack direction='column' gap={1} sx={{ width: '100%' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
              <Button
                ref={iconButtonRef}
                variant='outlined'
                onClick={() => setIconPopoverOpen(true)}
                disabled={isSavingDashboard}
                startIcon={
                  selectedIcon ? (
                    <Box
                      component='img'
                      src={`/assets/ai-suites-dashboard-card-avatar-icons/${selectedIcon}`}
                      alt='Selected icon'
                      sx={{ width: 20, height: 20 }}
                    />
                  ) : (
                    <SvgIcon sx={{ fontSize: '20px' }}>
                      <FontAwesomeIcon icon={faImage} />
                    </SvgIcon>
                  )
                }
                sx={{
                  width: '100%',
                  textTransform: 'none',
                  borderRadius: '8px',
                  padding: '8px',
                  borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
                  color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                  '&:hover': {
                    borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)',
                    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                  },
                }}
              >
                {selectedIcon ? 'Change Icon' : 'Select Icon for Avatar'}
              </Button>
            </Box>

            {/* Icon Selector Popover */}
            <Popover
              open={iconPopoverOpen}
              anchorEl={iconButtonRef.current}
              onClose={() => {
                setIconPopoverOpen(false);
                setShowAllIcons(false);
              }}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'left',
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'left',
              }}
              sx={{
                width: '100%',
                '& .MuiPopover-paper': {
                  backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'background.paper',
                  borderRadius: '8px',
                  boxShadow: theme.shadows[8],
                  border: `1px solid ${theme.palette.divider}`,
                  maxWidth: '450px',
                  maxHeight: '500px',
                  overflow: 'hidden',
                },
              }}
            >
              <Box sx={{ p: 2 }}>
                <Typography
                  variant='subtitle2'
                  sx={{
                    fontSize: '14px',
                    fontWeight: 600,
                    color: 'text.primary',
                    mb: 2,
                  }}
                >
                  Choose an Avatar Icon
                </Typography>
                
                <Grid container spacing={1} sx={{ maxHeight: showAllIcons ? '400px' : '200px', overflow: 'auto' }}>
                  {(showAllIcons ? availableIcons : availableIcons.slice(0, 18)).map((icon, index) => (
                    <Grid item xs={2} key={icon}>
                      <Box
                        component='button'
                        onClick={() => {
                          setSelectedIcon?.(icon);
                          setIconPopoverOpen(false);
                          setShowAllIcons(false);
                        }}
                        sx={{
                          width: '100%',
                          height: '48px',
                          border: selectedIcon === icon 
                            ? `2px solid ${theme.palette.primary.main}` 
                            : `1px solid ${theme.palette.divider}`,
                          borderRadius: '6px',
                          backgroundColor: selectedIcon === icon 
                            ? theme.palette.mode === 'dark' ? 'rgba(25, 118, 210, 0.1)' : 'rgba(25, 118, 210, 0.05)'
                            : 'transparent',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                            borderColor: theme.palette.primary.main,
                          },
                        }}
                      >
                        <Box
                          component='img'
                          src={`/assets/ai-suites-dashboard-card-avatar-icons/${icon}`}
                          alt={`Icon ${index + 1}`}
                          sx={{ 
                            width: 32, 
                            height: 32,
                            objectFit: 'contain',
                          }}
                        />
                      </Box>
                    </Grid>
                  ))}
                </Grid>

                {!showAllIcons && availableIcons.length > 18 && (
                  <Box sx={{ mt: 2, textAlign: 'center' }}>
                    <Button
                      variant='text'
                      onClick={() => setShowAllIcons(true)}
                      sx={{
                        textTransform: 'none',
                        fontSize: '14px',
                        color: theme.palette.primary.main,
                        '&:hover': {
                          backgroundColor: 'transparent',
                          textDecoration: 'underline',
                        },
                      }}
                    >
                      See All Icons
                    </Button>
                  </Box>
                )}
              </Box>
            </Popover>
          </Stack>

          {/* Category selection / creation */}
          <Stack direction='column' gap={1}>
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
              <Stack direction='column' gap={1}>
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
              <TextField
                fullWidth
                value={categoryDescription || ''}
                onChange={e => setCategoryDescription?.(e.target.value)}
                placeholder='Category description'
                label='Category description'
                variant='outlined'
                disabled={isSavingDashboard}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !isSavingDashboard && (categoryDescription?.trim() || '')) {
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
              </Stack>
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

