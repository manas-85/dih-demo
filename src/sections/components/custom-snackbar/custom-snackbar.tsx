import { Snackbar, SlideProps, Slide } from '@mui/material';
import MuiAlert, { AlertProps } from '@mui/material/Alert';
import React from 'react';
import { useUI } from 'src/lib/hooks/use-ui';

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
      direction="right"
    />
  );
}

export const CustomSnackbar = () => {
  const { snackbardata, hideSnackbar } = useUI();
  return (
    <Snackbar
      open={snackbardata.open}
      onClose={hideSnackbar}
      autoHideDuration={3000}
      TransitionComponent={SlideTransition}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      sx={{
        '& .MuiAlert-root': {
          top: snackbardata.top,
        },
      }}
    >
      <Alert
        onClose={hideSnackbar}
        severity={snackbardata.type}
      >
        {snackbardata.message}
      </Alert>
    </Snackbar>
  );
};
