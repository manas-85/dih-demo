import type { Components } from '@mui/material/styles/components';

/** Align key DIH surfaces with standard theme body scale (1rem / 16px). */
export const createDihDrawerComponents = (): Components =>
  ({
    MuiTypography: {
    styleOverrides: {
      root: {
        '&.page-header-subtitle.MuiTypography-body2': {
          fontSize: '1rem',
          lineHeight: 1.57,
        },
      },
    },
  },
  MuiDataGrid: {
    styleOverrides: {
      root: {
        fontSize: '1rem',
        '& .MuiDataGrid-columnHeaderTitle': {
          fontSize: '1rem',
        },
        '& .MuiDataGrid-cell': {
          fontSize: '1rem',
          '& .MuiTypography-root': {
            fontSize: '1rem',
          },
        },
      },
    },
  },
  MuiDrawer: {
    styleOverrides: {
      paper: {
        '& .MuiDialogTitle-root .MuiTypography-body1': {
          fontSize: '1rem',
          lineHeight: 1.5,
        },
        '& .MuiDialogTitle-root .MuiTypography-subtitle1': {
          fontSize: '1rem',
          fontWeight: 500,
          lineHeight: 1.57,
        },
        '& .MuiDialogActions-root .MuiButton-root': {
          fontSize: '0.875rem',
        },
        '& .MuiDialogContent-root': {
          fontSize: '1rem',
          '& .MuiTypography-body1': {
            fontSize: '1rem',
          },
          '& .MuiTypography-body2': {
            fontSize: '1rem',
          },
          '& .MuiTypography-caption': {
            fontSize: '0.875rem',
            lineHeight: 1.66,
          },
          '& .MuiTypography-subtitle2': {
            fontSize: '1rem',
          },
          '& .MuiInputLabel-root': {
            fontSize: '1rem',
          },
          '& .MuiInputBase-input': {
            fontSize: '1rem',
          },
          '& .MuiSelect-select': {
            fontSize: '1rem',
          },
          '& .MuiFormHelperText-root': {
            fontSize: '0.875rem',
          },
          '& .MuiTableCell-body': {
            fontSize: '1rem',
          },
        },
      },
    },
  },
  }) as Components;
