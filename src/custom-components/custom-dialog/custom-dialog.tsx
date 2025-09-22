// CustomDialog.tsx
import React, { FC } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  Stack,
  Box,
  SvgIcon,
  Typography,
  Theme,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import 'src/custom-components/custom-dialog/dialog.css';
import { Scrollbar } from 'src/components/scrollbar';

interface CustomDialogProps {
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
  id?:string;
  content: string | React.ReactNode;
  button1Text: string;
  button2Text?: string;
  Button1: () => void;
  Button2: () => void;
}

const CustomDialog: FC<CustomDialogProps> = ({
  isOpen,
  onClose,
  icon = undefined,
  iconBackgroundColor = 'info.main',
  title,
  content,
  button1Text,
  button2Text,
  Button1,
  Button2,
}) => {
  return (
    <>
      <Dialog
        open={isOpen}
        onClose={onClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: '20px',
          },
        }}
      >
        <Stack
          alignItems="center"
          gap={2}
          justifyContent="space-between"
          sx={{ margin: 'auto', padding: 3, width: '100%' }}
        >
          {icon && iconBackgroundColor && (
            <Stack
              className="iconBg"
              sx={{ backgroundColor: iconBackgroundColor }}
            >
              <SvgIcon sx={{ color: 'white', fontSize: '55px', margin: 'auto' }}>
                <FontAwesomeIcon icon={icon} />
              </SvgIcon>
            </Stack>
          )}
          <DialogContent sx={{ textAlign: 'center', width: '100%' }}>
            <Stack
              spacing={1}
              sx={{
                maxWidth: '500px',
                justifyContent: 'center',
              }}
            >
              <Typography variant="h5">{title}</Typography>
              {typeof content === 'string' ? (
                <Typography
                  variant="body2"
                  fontWeight={500}
                >
                  {content}
                </Typography>
              ) : (
                <Box sx={{ textAlign: 'left' }}>
                  <Scrollbar sx={{ maxHeight: '40vh' }}>{content}</Scrollbar>
                </Box>
              )}
            </Stack>
          </DialogContent>
          <DialogActions>
            <Stack
              direction="row"
              spacing={2}
            >
              <Button
                onClick={() => {
                  onClose();
                  Button1();
                }}
                color="inherit"
              >
                {button1Text}
              </Button>
              <Button
                component="a"
                autoFocus
                onClick={() => {
                  Button2();
                }}
                variant="contained"
              >
                {button2Text}
              </Button>
            </Stack>
          </DialogActions>
        </Stack>
      </Dialog>
    </>
  );
};

export default CustomDialog;
