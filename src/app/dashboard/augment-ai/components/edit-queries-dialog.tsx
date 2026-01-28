'use client';

import React from 'react';
import { Box, Typography, Button, IconButton, SvgIcon, TextField, Stack, CircularProgress } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark, faRefresh } from '@fortawesome/pro-regular-svg-icons';
import { faRefresh as faRefreshLight } from '@fortawesome/pro-light-svg-icons';

interface EditQueriesDialogProps {
  open: boolean;
  onClose: () => void;
  queriesText: string;
  setQueriesText: (text: string) => void;
  onSave: () => void;
  onRestore: () => void;
  isLoading: boolean;
  isSaving: boolean;
  isRestoring: boolean;
  hasSelectedDashboard: boolean;
}

export default function EditQueriesDialog({
  open,
  onClose,
  queriesText,
  setQueriesText,
  onSave,
  onRestore,
  isLoading,
  isSaving,
  isRestoring,
  hasSelectedDashboard,
}: EditQueriesDialogProps) {
  const theme = useTheme();

  if (!open) return null;

  const handleClose = () => {
    if (!isSaving) {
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
          maxWidth: '600px',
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
            Edit Dashboard Queries
          </Typography>
          <IconButton
            onClick={handleClose}
            disabled={isSaving}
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
            overflow: 'hidden',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
          }}
        >
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
              <CircularProgress />
            </Box>
          ) : (
            <Stack spacing={2} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Typography
                variant='body2'
                sx={{
                  fontSize: '13px',
                  color: 'text.secondary',
                  marginBottom: '8px',
                  flexShrink: 0,
                }}
              >
                These are the Python queries that are executed when refreshing this dashboard. You can edit them and save; future refreshes will use the updated queries.
              </Typography>
              <Typography
                variant='caption'
                sx={{
                  fontSize: '11px',
                  color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.6)' : '#9ca3af',
                  marginBottom: '8px',
                  flexShrink: 0,
                }}
              >
                If you have multiple queries, separate them with a line containing:{' '}
                <code
                  style={{
                    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                    padding: '2px 4px',
                    borderRadius: '4px',
                    fontFamily: 'monospace',
                    fontSize: '11px',
                  }}
                >
                  # ---- NEXT QUERY ----
                </code>
              </Typography>
              <TextField
                multiline
                fullWidth
                value={queriesText}
                onChange={e => setQueriesText(e.target.value)}
                sx={{
                  flex: 1,
                  '& .MuiInputBase-root': {
                    fontFamily: 'monospace',
                    fontSize: '12px',
                    height: '100%',
                    alignItems: 'flex-start',
                  },
                  '& .MuiInputBase-input': {
                    padding: '8px',
                    lineHeight: '1.5',
                    overflowY: 'auto !important',
                    height: '100% !important',
                    minHeight: '260px',
                    maxHeight: 'calc(90vh - 300px)',
                  },
                }}
                placeholder='Enter Python queries here...'
                variant='outlined'
              />
            </Stack>
          )}
        </Box>

        {/* Footer */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
            padding: '16px 24px',
            borderTop: `1px solid ${theme.palette.divider}`,
            flexShrink: 0,
          }}
        >
          <Button
            variant='outlined'
            onClick={onRestore}
            disabled={isSaving || isRestoring || !hasSelectedDashboard}
            startIcon={
              <SvgIcon sx={{ fontSize: '14px' }}>
                <FontAwesomeIcon icon={faRefreshLight} />
              </SvgIcon>
            }
            sx={{
              textTransform: 'none',
              borderRadius: '6px',
              padding: '6px 16px',
              borderColor: '#dc2626',
              color: '#dc2626',
              '&:hover': {
                borderColor: '#b91c1c',
                backgroundColor: 'rgba(220, 38, 38, 0.1)',
              },
              '&:disabled': {
                borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)',
              },
            }}
            title='Restore to original (ground truth) state'
          >
            {isRestoring ? 'Restoring...' : 'Restore'}
          </Button>
          <Stack direction='row' gap={2}>
            <Button
              variant='outlined'
              onClick={handleClose}
              disabled={isSaving || isRestoring}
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
              onClick={onSave}
              disabled={isSaving || isRestoring}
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
              {isSaving ? 'Saving...' : 'Save Queries'}
            </Button>
          </Stack>
        </Box>
      </Box>
    </Box>
  );
}

