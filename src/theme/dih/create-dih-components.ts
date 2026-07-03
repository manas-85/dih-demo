import { alpha } from '@mui/system/colorManipulator';
import type { Components } from '@mui/material/styles/components';
import type { Theme } from '@mui/material/styles';
import { tableCellClasses } from '@mui/material/TableCell';
import { paperClasses } from '@mui/material/Paper';

import { DIH_COLORS, DIH_SPACING, DIH_TYPOGRAPHY, DIH_FONT_FAMILY } from './tokens';

/** DIH MUI component overrides — flat surfaces, Arial, no shadows. */
export const createDihComponents = (): Components =>
  ({
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          fontFamily: DIH_FONT_FAMILY,
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontSize: DIH_TYPOGRAPHY.bodyLarge,
          fontWeight: 700,
          fontFamily: DIH_FONT_FAMILY,
          minHeight: DIH_SPACING.inputMinHeight,
          paddingLeft: DIH_SPACING.unit * 2,
          paddingRight: DIH_SPACING.unit * 2,
          textTransform: 'none',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundColor: DIH_COLORS.cardFill,
          border: `1px solid ${DIH_COLORS.divider}`,
          borderRadius: 8,
          boxShadow: 'none',
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          boxShadow: 'none',
          [`&.${paperClasses.elevation1}, &.${paperClasses.elevation2}, &.${paperClasses.elevation3}`]: {
            boxShadow: 'none',
          },
        },
        rounded: {
          borderRadius: 8,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontFamily: DIH_FONT_FAMILY,
          fontSize: DIH_TYPOGRAPHY.caption,
          fontWeight: 500,
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontFamily: DIH_FONT_FAMILY,
          fontSize: DIH_TYPOGRAPHY.bodyLarge,
        },
        input: {
          fontSize: DIH_TYPOGRAPHY.bodyLarge,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: ({ theme }: { theme: Theme }) => ({
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: DIH_COLORS.divider,
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: DIH_COLORS.mutedSlate,
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.primary.main,
          },
        }),
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: ({ theme }: { theme: Theme }) => ({
          color: DIH_COLORS.mutedSlate,
          fontFamily: DIH_FONT_FAMILY,
          fontSize: DIH_TYPOGRAPHY.bodyLarge,
          '&.Mui-focused': {
            color: theme.palette.primary.main,
          },
        }),
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          fontFamily: DIH_FONT_FAMILY,
          fontSize: DIH_TYPOGRAPHY.caption,
          color: DIH_COLORS.mutedSlate,
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: ({ theme }: { theme: Theme }) => ({
          fontFamily: DIH_FONT_FAMILY,
          fontSize: DIH_TYPOGRAPHY.bodyLarge,
          minHeight: DIH_SPACING.inputMinHeight,
          '&.Mui-selected': {
            backgroundColor: alpha(theme.palette.primary.main, 0.08),
          },
          '&.Mui-selected:hover': {
            backgroundColor: alpha(theme.palette.primary.main, 0.14),
          },
        }),
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 8,
          boxShadow: 'none',
          border: `1px solid ${DIH_COLORS.divider}`,
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          [`& .${tableCellClasses.root}`]: {
            backgroundColor: DIH_COLORS.petrol,
            color: DIH_COLORS.white,
            fontFamily: DIH_FONT_FAMILY,
            fontSize: DIH_TYPOGRAPHY.tableHeader,
            fontWeight: 700,
            letterSpacing: 'normal',
            textTransform: 'none',
            borderBottom: `1px solid ${DIH_COLORS.white}`,
          },
        },
      },
    },
    MuiTableBody: {
      styleOverrides: {
        root: {
          [`& .${tableCellClasses.root}`]: {
            color: DIH_COLORS.bodyText,
            fontFamily: DIH_FONT_FAMILY,
            fontSize: DIH_TYPOGRAPHY.tableBody,
            borderBottom: `1px solid ${DIH_COLORS.white}`,
          },
          '& .MuiTableRow-root:nth-of-type(even)': {
            backgroundColor: DIH_COLORS.cardFill,
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: `${DIH_SPACING.unit * 1.5}px ${DIH_SPACING.unit * 2}px`,
        },
        head: {
          textAlign: 'center',
        },
        body: {
          '&:not(:first-of-type)': {
            textAlign: 'right',
          },
        },
      },
    },
    MuiDataGrid: {
      styleOverrides: {
        columnHeaders: {
          textTransform: 'none',
          letterSpacing: 'normal',
        },
        root: {
          border: 'none',
          boxShadow: 'none',
          fontFamily: DIH_FONT_FAMILY,
          fontSize: DIH_TYPOGRAPHY.dataGridCell,
          '& .MuiDataGrid-columnHeaders': {
            backgroundColor: `${DIH_COLORS.petrol} !important`,
            color: DIH_COLORS.white,
            borderBottom: 'none',
            minHeight: '44px !important',
            maxHeight: '44px !important',
          },
          '& .MuiDataGrid-columnHeadersInner, & .MuiDataGrid-pinnedColumnHeaders': {
            backgroundColor: `${DIH_COLORS.petrol} !important`,
          },
          '& .MuiDataGrid-columnHeaderTitle': {
            fontSize: DIH_TYPOGRAPHY.dataGridHeader,
            fontWeight: 700,
          },
          '& .MuiDataGrid-columnHeader': {
            backgroundColor: `${DIH_COLORS.petrol} !important`,
            color: DIH_COLORS.white,
          },
          '& .MuiDataGrid-columnSeparator': {
            color: 'transparent',
          },
          '& .MuiDataGrid-cell': {
            color: DIH_COLORS.bodyText,
            fontSize: DIH_TYPOGRAPHY.dataGridCell,
            borderBottom: `1px solid ${DIH_COLORS.white}`,
            '& .MuiTypography-root': {
              fontSize: DIH_TYPOGRAPHY.dataGridCell,
            },
          },
          '& .MuiDataGrid-row:nth-of-type(even)': {
            backgroundColor: DIH_COLORS.cardFill,
          },
          '& .MuiDataGrid-row:hover': {
            backgroundColor: alpha(DIH_COLORS.petrol, 0.06),
          },
          '& .MuiDataGrid-footerContainer': {
            borderTop: `1px solid ${DIH_COLORS.divider}`,
          },
          '& .MuiDataGrid-toolbarContainer': {
            borderBottom: `1px solid ${DIH_COLORS.divider}`,
            padding: `${DIH_SPACING.unit}px ${DIH_SPACING.unit * 2}px`,
          },
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: DIH_COLORS.divider,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontFamily: DIH_FONT_FAMILY,
          fontSize: DIH_TYPOGRAPHY.caption,
          boxShadow: 'none',
        },
      },
    },
    MuiSnackbar: {
      styleOverrides: {
        root: {
          '& .MuiAlert-root': {
            alignItems: 'center',
            color: 'white',
            fontFamily: DIH_FONT_FAMILY,
            fontSize: '0.8125rem',
            fontWeight: 600,
            height: 'auto',
            minHeight: 40,
            py: 0.75,
          },
          '& .MuiAlert-message': {
            fontSize: '0.8125rem',
            lineHeight: 1.25,
            padding: 0,
          },
          '& .MuiAlert-icon': {
            fontSize: '1.125rem',
            marginRight: 8,
            padding: 0,
          },
          '& .MuiAlert-action': {
            paddingTop: 0,
            '& .MuiSvgIcon-root': {
              fontSize: '1rem',
            },
          },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: {
          minHeight: DIH_SPACING.inputMinHeight,
        },
        indicator: ({ theme }: { theme: Theme }) => ({
          backgroundColor: theme.palette.primary.main,
          height: 3,
        }),
      },
    },
    MuiTab: {
      styleOverrides: {
        root: ({ theme }: { theme: Theme }) => ({
          fontFamily: DIH_FONT_FAMILY,
          fontSize: DIH_TYPOGRAPHY.bodyLarge,
          fontWeight: 700,
          minHeight: DIH_SPACING.inputMinHeight,
          textTransform: 'none',
          '&.Mui-selected': {
            color: theme.palette.primary.main,
          },
        }),
      },
    },
    MuiTypography: {
      styleOverrides: {
        root: {
          fontFamily: DIH_FONT_FAMILY,
          '&.page-header-title': {
            fontSize: DIH_TYPOGRAPHY.title,
            fontWeight: 700,
            color: DIH_COLORS.petrol,
            lineHeight: 1.2,
          },
          '&.page-header-subtitle.MuiTypography-body2, &.page-header-subtitle.MuiTypography-subtitle1':
            {
              fontSize: DIH_TYPOGRAPHY.subtitle,
              fontStyle: 'italic',
              lineHeight: 1.4,
            },
          '&.dih-stat': {
            fontSize: DIH_TYPOGRAPHY.stat,
            fontWeight: 700,
            color: DIH_COLORS.petrol,
            lineHeight: 1.1,
          },
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          '& .MuiDialogTitle-root .MuiTypography-body1': {
            fontSize: DIH_TYPOGRAPHY.bodyLarge,
            lineHeight: 1.5,
          },
          '& .MuiDialogTitle-root .MuiTypography-subtitle1': {
            fontSize: DIH_TYPOGRAPHY.subtitle,
            fontWeight: 400,
            fontStyle: 'italic',
            lineHeight: 1.4,
          },
          '&:not(.dih-drawer-compact) .MuiDialogActions-root .MuiButton-root': {
            fontSize: DIH_TYPOGRAPHY.bodyLarge,
          },
          '&:not(.dih-drawer-compact) .MuiDialogContent-root': {
            fontSize: DIH_TYPOGRAPHY.bodyLarge,
            '& .MuiTypography-body1': {
              fontSize: DIH_TYPOGRAPHY.bodyLarge,
            },
            '& .MuiTypography-body2': {
              fontSize: DIH_TYPOGRAPHY.body,
            },
            '& .MuiTypography-caption': {
              fontSize: DIH_TYPOGRAPHY.caption,
              lineHeight: 1.66,
            },
            '& .MuiTypography-subtitle2': {
              fontSize: DIH_TYPOGRAPHY.body,
            },
            '& .MuiInputLabel-root': {
              fontSize: DIH_TYPOGRAPHY.bodyLarge,
            },
            '& .MuiInputBase-input': {
              fontSize: DIH_TYPOGRAPHY.bodyLarge,
            },
            '& .MuiSelect-select': {
              fontSize: DIH_TYPOGRAPHY.bodyLarge,
            },
            '& .MuiFormHelperText-root': {
              fontSize: DIH_TYPOGRAPHY.caption,
            },
            '& .MuiTableCell-body': {
              fontSize: DIH_TYPOGRAPHY.tableBody,
            },
          },
        },
      },
    },
  }) as Components;

/** @deprecated Use createDihComponents */
export const createDihDrawerComponents = createDihComponents;
