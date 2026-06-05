// CustomDialog.tsx
import React, { FC } from 'react';
import { Button, Dialog, DialogActions, DialogContent, Stack, Box, SvgIcon, Typography, Theme } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import 'src/custom-components/custom-dialog/dialog.css';
import { Scrollbar } from 'src/components/scrollbar';

interface CustomDialogProps {
  isAISearchDialog?: boolean;
  isOpen: boolean;
  onClose: () => void;
  icon?: IconProp;
  iconBackgroundColor?:
  | 'disabled.main'
  | 'action.main'
  | 'inherit.main'
  | 'primary.main'
  | 'secondary.main'
  | 'error.main'
  | 'info.main'
  | 'success.main'
  | 'warning.main'
  | string;
  title: string;
  id?: string;
  content: string | React.ReactNode;
  button1Text: string;
  button2Text?: string;
  button3Text?: string;
  button1Disabled?: boolean;
  button2Disabled?: boolean;
  button3Disabled?: boolean;
  Button1: () => void;
  Button2?: () => void;
  Button3?: () => void;
}

const CustomDialog: FC<CustomDialogProps> = ({
  isAISearchDialog = false,
  isOpen,
  onClose,
  icon = undefined,
  iconBackgroundColor = 'info.main',
  title,
  content,
  button1Text,
  button2Text,
  button3Text,
  button1Disabled = false,
  button2Disabled = false,
  button3Disabled = false,
  Button1,
  Button2,
  Button3,
}) => {
  return (
    <>
      <Dialog
        open={isOpen}
        onClose={onClose}
        aria-labelledby='alert-dialog-title'
        aria-describedby='alert-dialog-description'
        maxWidth='sm'
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: { xs: '16px', sm: '20px' },
            mx: { xs: 2, sm: 'auto' },
            ...(isAISearchDialog && {
              width: '100%',
              height: '100%',
              maxHeight: { xs: '85vh', sm: '700px', lg: '550px' },
              maxWidth: { xs: 'calc(100vw - 16px)', sm: '600px', lg: '500px' },
              mx: { xs: 1, sm: 'auto' },
            }),
          },
        }}
      >
        {!isAISearchDialog ? (
          <Stack alignItems='center' gap={{ xs: 1.5, sm: 2 }} justifyContent='space-between' sx={{ margin: 'auto', padding: { xs: 2.5, sm: 3 }, width: '100%' }}>
            {icon && iconBackgroundColor && (
              <Stack
                className='iconBg'
                sx={{
                  backgroundColor: iconBackgroundColor,
                  width: { xs: 72, sm: 96, md: 120 },
                  height: { xs: 72, sm: 96, md: 120 },
                  borderRadius: { xs: '20px', sm: '28px', md: '40px' },
                }}
              >
                <SvgIcon sx={{ color: 'white', fontSize: { xs: '32px', sm: '42px', md: '55px' }, margin: 'auto' }}>
                  <FontAwesomeIcon icon={icon} />
                </SvgIcon>
              </Stack>
            )}
            <DialogContent sx={{ textAlign: 'center', width: '100%', px: { xs: 0.5, sm: 3 } }}>
              <Stack
                spacing={1}
                sx={{
                  maxWidth: '500px',
                  justifyContent: 'center',
                }}
              >
                <Typography variant='h5' sx={{ fontSize: { xs: '1.15rem', sm: '1.5rem' } }}>{title}</Typography>
                {typeof content === 'string' ? (
                  <Typography variant='body2' fontWeight={500} sx={{ fontSize: { xs: '0.8125rem', sm: '0.875rem' } }}>
                    {content}
                  </Typography>
                ) : (
                  <Box sx={{ textAlign: 'left' }}>
                    <Scrollbar sx={{ maxHeight: '40vh' }}>{content}</Scrollbar>
                  </Box>
                )}
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 0 }}>
              <Stack direction='row' spacing={{ xs: 1.5, sm: 2 }}>
                <Button
                  onClick={() => {
                    onClose();
                    Button1();
                  }}
                  color='inherit'
                  disabled={button1Disabled}
                >
                  {button1Text}
                </Button>
                {button2Text && Button2 && (
                  <Button
                    onClick={() => {
                      Button2();
                    }}
                    variant='outlined'
                    disabled={button2Disabled}
                  >
                    {button2Text}
                  </Button>
                )}
                {button3Text && Button3 && (
                  <Button
                    component='a'
                    autoFocus
                    onClick={() => {
                      Button3();
                    }}
                    variant='contained'
                    disabled={button3Disabled}
                  >
                    {button3Text}
                  </Button>
                )}
              </Stack>
            </DialogActions>
          </Stack>
        ) : (
          <Stack padding={0}>
            <DialogContent sx={{ width: '100%', padding: 0 }}>{content}</DialogContent>
          </Stack>
        )}

      </Dialog>
    </>
  );
};

export default CustomDialog;
