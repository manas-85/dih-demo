import React, { FC, useEffect, useState } from 'react';
import './dialog.css';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Drawer,
  Grid,
  IconButton,
  TextField,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSquarePlus } from '@fortawesome/pro-thin-svg-icons';
import { useUI } from 'src/lib/hooks/use-ui';
import CloseIcon from '@mui/icons-material/Close';

interface AddOptionProps {
  open?: boolean;
  onClose?: (value?: string) => void;
  headerText?: string;
}

export const AddOption: FC<AddOptionProps> = (props) => {
  const { onClose, open, headerText } = props;
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const { showSnackbar } = useUI();

  useEffect(() => {
    setIsOpen(open || false);
  }, [open]);

  const handleClose = () => {
    setIsOpen(false);
    onClose?.(inputValue);
  };

  return (
    <Drawer
      anchor="right"
      open={isOpen}
      onClose={handleClose}
      ModalProps={{
        BackdropProps: {
          invisible: true,
        },
      }}
      PaperProps={{
        elevation: 24,
        sx: {
          maxWidth: '100%',
          width: 600,
          borderTopLeftRadius: { xs: 0, lg: 20 },
          borderBottomLeftRadius: { xs: 0, lg: 20 },
        },
      }}
    >
      <Stack
        direction="row"
        gap={2}
        justifyContent="space-between"
        alignItems="center"
        py={2}
        px={3}
      >
        <DialogTitle
          id="customized-dialog-title"
          sx={{
            padding: 0,
            maxWidth: { xs: 160, lg: 'none' },
            lineHeight: { xs: 1.3, lg: 1.2 },
          }}
        >
          <Box>
            <Typography
              variant="body1"
              color="text.secondary"
            >
              Users & Groups
            </Typography>
            <Typography
              variant="subtitle1"
              color="text.primary"
            >
              Create New {headerText}
            </Typography>
          </Box>
        </DialogTitle>
        <DialogActions sx={{ padding: 0 }}>
          <Stack
            direction="row"
            spacing={2}
          >
            <Button
              color="inherit"
              onClick={() => {
                handleClose();
                showSnackbar('warning', `${headerText} did not added!`);
              }}
              variant="text"
            >
              Discard
            </Button>
            <Button
              type="submit"
              variant="contained"
              onClick={() => {
                handleClose();
                showSnackbar('success', `${headerText} Successfully added!`);
              }}
            >
              Save
            </Button>
          </Stack>
        </DialogActions>
      </Stack>
      <DialogContent dividers>
        <Stack
          alignItems="right"
          gap={2}
          justifyContent="flex-start"
        >
          <Stack gap={1}>
            <Typography variant="h6">{headerText}</Typography>
            <Typography variant="body2">
              Select a role for team members that you are about to invite
            </Typography>
          </Stack>
          <TextField
            fullWidth
            label={headerText}
            name="employeeID"
            inputProps={{ maxLength: 30 }}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
        </Stack>
      </DialogContent>
    </Drawer>
  );
};
