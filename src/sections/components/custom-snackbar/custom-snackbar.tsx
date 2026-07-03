import { Snackbar, SlideProps, Slide } from '@mui/material';
import MuiAlert, { AlertProps } from '@mui/material/Alert';
import React, { useState, useEffect } from 'react';
import { useUI } from 'src/lib/hooks/use-ui';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

const SNACKBAR_FONT_SIZE = '0.8125rem';

const snackbarAlertSx = {
  alignItems: 'center',
  fontFamily: DIH_FONT_FAMILY,
  fontSize: SNACKBAR_FONT_SIZE,
  fontWeight: 600,
  height: 'auto',
  minHeight: 40,
  py: 0.75,
  '& .MuiAlert-message': {
    fontSize: SNACKBAR_FONT_SIZE,
    lineHeight: 1.25,
    p: 0,
  },
  '& .MuiAlert-icon': {
    fontSize: '1.125rem',
    mr: 1,
    p: 0,
  },
  '& .MuiAlert-action': {
    pt: 0,
    '& .MuiSvgIcon-root': {
      fontSize: '1rem',
    },
  },
} as const;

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
  const { snackbars, hideSnackbar } = useUI();
  const [openSnackbars, setOpenSnackbars] = useState<Set<string>>(new Set());
  
  // Update open snackbars when snackbars array changes
  useEffect(() => {
    const newSnackbarIds = snackbars.map(s => s.id);
    setOpenSnackbars(prev => {
      const updated = new Set(prev);
      // Add new snackbars
      newSnackbarIds.forEach(id => updated.add(id));
      // Remove snackbars that are no longer in the array
      prev.forEach(id => {
        if (!newSnackbarIds.includes(id)) {
          updated.delete(id);
        }
      });
      return updated;
    });
  }, [snackbars]);
  
  const handleClose = (id: string) => {
    // Set to closing state (remove from open set) to trigger exit animation
    setOpenSnackbars(prev => {
      const updated = new Set(prev);
      updated.delete(id);
      return updated;
    });
  };
  
  const handleExited = (id: string) => {
    // Actually remove from the array after animation completes
    hideSnackbar(id);
  };
  
  return (
    <>
      {snackbars.map((snackbar, index) => {
        const isOpen = openSnackbars.has(snackbar.id);
        
        return (
          <Snackbar
            key={snackbar.id}
            open={isOpen}
            onClose={() => handleClose(snackbar.id)}
            TransitionProps={{
              onExited: () => handleExited(snackbar.id),
            }}
            autoHideDuration={4000}
            TransitionComponent={SlideTransition}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            sx={{
              '& .MuiAlert-root': {
                ...snackbarAlertSx,
                minWidth: 'calc(100vw - 32px)',
                '@media (min-width: 600px)': {
                  minWidth: '300px',
                },
              },
            }}
          >
            <Alert
              onClose={() => handleClose(snackbar.id)}
              severity={snackbar.type}
            >
              {snackbar.message}
            </Alert>
          </Snackbar>
        );
      })}
    </>
  );
};
