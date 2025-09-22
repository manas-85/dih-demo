import React, { FC } from 'react';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import MuiAlert, { AlertProps } from '@mui/material/Alert';
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Slide,
  SlideProps,
  Snackbar,
  Stack,
} from '@mui/material';

interface DropdownButtonProps {
  onAddTask: () => void;
  onAssignTo: () => void;
  onDelete: () => void;
}

const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(props, ref) {
  return (
    <MuiAlert
      elevation={6}
      ref={ref}
      variant="filled"
      {...props}
    />
  );
});

function SlideTransition(props: SlideProps) {
  return (
    <Slide
      {...props}
      direction="up"
    />
  );
}

const DropdownButton: FC<DropdownButtonProps> = ({ onAddTask, onAssignTo, onDelete }) => {
  const [isAction, setIsAction] = React.useState<null | HTMLElement>(null);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [isSnackbaropen, setSnackbarOpen] = React.useState(false);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setIsAction(event.currentTarget);
  };

  const handleClose = () => {
    setIsAction(null);
  };

  const handleDialogOpen = () => {
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
  };

  const handleSnackbarOpen = () => {
    setSnackbarOpen(true);
  };

  const handleSnackbarClose = (event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbarOpen(false);
  };

  return (
    <div>
      <Button
        color="inherit"
        size="small"
        aria-controls="action-menu"
        aria-haspopup="true"
        onClick={handleClick}
      >
        Actions
      </Button>
      <Menu
        id="action-menu"
        anchorEl={isAction}
        keepMounted
        open={Boolean(isAction)}
        onClose={handleClose}
      >
        <MenuItem
          onClick={() => {
            onAddTask();
            handleClose();
          }}
        >
          Add Task
        </MenuItem>
        <MenuItem
          onClick={() => {
            onAssignTo();
            handleClose();
          }}
        >
          Assign To
        </MenuItem>
        <MenuItem
          onClick={() => {
            onDelete();
            handleDialogOpen();
            handleClose();
          }}
        >
          Delete
        </MenuItem>
      </Menu>
      <Dialog
        open={isDialogOpen}
        onClose={handleDialogClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <Stack
          alignItems="center"
          gap={2}
          justifyContent="space-between"
          sx={{ px: 1, py: 3 }}
        >
          <DialogTitle id="alert-dialog-title">{'Delete Work Order'}</DialogTitle>

          <DialogContent>
            <DialogContentText id="alert-dialog-description">
              Are you sure you would like to Delete the selected Work order ?
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button
              onClick={() => {
                handleDialogClose();
                handleSnackbarOpen();
              }}
              sx={{
                '&:hover': {
                  backgroundColor: 'red',
                  color: 'white',
                },
              }}
              size="small"
              variant="contained"
            >
              Yes
            </Button>
            <Button
              onClick={handleDialogClose}
              autoFocus
              sx={{ color: 'black' }}
            >
              Discard
            </Button>
          </DialogActions>
        </Stack>
      </Dialog>
      <Snackbar
        open={isSnackbaropen}
        autoHideDuration={4000}
        onClose={handleSnackbarClose}
        TransitionComponent={SlideTransition}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={handleSnackbarClose}
          sx={{ width: '100%', color: 'white', px: 2 }}
          // icon={false}
        >
          The selected Work order has been Deleted !
        </Alert>
      </Snackbar>
    </div>
  );
};

export default DropdownButton;
