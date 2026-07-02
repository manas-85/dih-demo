import { alpha } from '@mui/system/colorManipulator';
import { backdropClasses } from '@mui/material/Backdrop';
import { filledInputClasses } from '@mui/material/FilledInput';
import { outlinedInputClasses } from '@mui/material/OutlinedInput';
import { buttonClasses } from '@mui/material/Button';
import { paperClasses } from '@mui/material/Paper';
import { tableCellClasses } from '@mui/material/TableCell';
import { common } from '@mui/material/colors';
import type { Components } from '@mui/material/styles/components';
import type { PaletteColor, PaletteOptions } from '@mui/material/styles/createPalette';
import { typographyClasses } from '@mui/material';
import type { ColorPreset } from '..';
import { isDihColorPreset } from '../utils';

interface Config {
  palette: PaletteOptions;
  colorPreset?: ColorPreset;
}

export const createComponents = ({ palette, colorPreset }: Config): Components => {
  const isDihPreset = isDihColorPreset(colorPreset);

  return {
    MuiAvatar: {
      styleOverrides: {
        root: {
          backgroundColor: palette.neutral![300],
          color: common.black,
        },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: {
          [`&:not(.${backdropClasses.invisible})`]: {
            backgroundColor: alpha(common.black, 0.5),
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          [`&.${paperClasses.elevation1}`]: {
            boxShadow: '0px 5px 22px rgba(0, 0, 0, 0.08), 0px 0px 0px 0.5px rgba(0, 0, 0, 0.06)',
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        icon: {
          color: palette.action!.active,
        },
        root: {
          borderColor: palette.neutral![700],
        },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        '#nprogress .bar': {
          backgroundColor: (palette.primary as PaletteColor).main,
        },
        '.slick-dots li button': {
          '&:before': {
            fontSize: 10,
            color: (palette.primary as PaletteColor).main,
          },
        },
        '.slick-dots li.slick-active button': {
          '&:before': {
            color: (palette.primary as PaletteColor).main,
          },
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        input: {
          '&::placeholder': {
            color: palette.text!.secondary,
          },
        },
      },
    },
    MuiFilledInput: {
      styleOverrides: {
        root: {
          borderColor: palette.divider,
          '&:hover': {
            backgroundColor: palette.action!.hover,
          },
          [`&.${filledInputClasses.disabled}`]: {
            backgroundColor: 'transparent',
          },
          [`&.${filledInputClasses.focused}`]: {
            backgroundColor: 'transparent',
            borderColor: (palette.primary as PaletteColor).main,
            boxShadow: `${(palette.primary as PaletteColor).main} 0 0 0 2px`,
          },
          [`&.${filledInputClasses.error}`]: {
            borderColor: (palette.error as PaletteColor).main,
            boxShadow: `${(palette.error as PaletteColor).main} 0 0 0 2px`,
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          '&:hover': {
            backgroundColor: palette.action!.hover,
            [`& .${outlinedInputClasses.notchedOutline}`]: {
              borderColor: palette.divider,
            },
          },
          [`&.${outlinedInputClasses.focused}`]: {
            backgroundColor: 'transparent',
            [`& .${outlinedInputClasses.notchedOutline}`]: {
              borderColor: (palette.primary as PaletteColor).main,
              borderWidth: '3px',
            },
          },
          [`&.${filledInputClasses.error}`]: {
            [`& .${outlinedInputClasses.notchedOutline}`]: {
              borderColor: (palette.error as PaletteColor).main,
              borderWidth: '3px',
            },
          },
        },
        notchedOutline: {
          borderColor: palette.divider,
        },
      },
    },
    MuiSwitch: {
      styleOverrides: {
        switchBase: {
          color: palette.neutral![500],
        },
        track: {
          backgroundColor: palette.neutral![400],
          opacity: 1,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottomColor: palette.divider,
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          [`& .${tableCellClasses.root}`]: {
            backgroundColor: palette.neutral![800],
            color: palette.neutral![400],
          },
        },
      },
    },
    // @ts-ignore
    MuiTimelineConnector: {
      styleOverrides: {
        root: {
          backgroundColor: palette.divider,
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backdropFilter: 'blur(6px)',
          background: alpha(palette.neutral![900], 0.8),
        },
      },
    },
    MuiDataGrid: {
      styleOverrides: {
        root: {
          borderColor: 'transparent',
          '.MuiDataGrid-withBorderColor': {
            borderColor: palette.divider,
          },
          '.MuiDataGrid-panel': {
            [`& .${paperClasses.root}`]: {
              backgroundImage:
                'linear-gradient(rgba(255, 255, 255, 0.12), rgba(255, 255, 255, 0.12))',
            },
          },
          [`& .${buttonClasses.textSizeSmall}`]: {
            color: common.white,
          },
          '&.editableDrawerTables': {
            '& .MuiDataGrid-cell--editable:hover': {
              backgroundColor: '#f3f4f60a',
            },
            '& .MuiDataGrid-toolbarContainer': {
              borderBottomColor: '#2D3748',
            },
            '& .MuiDataGrid-cell': {
              borderRight: '1px solid',
              borderColor: palette.divider,

              '&.MuiDataGrid-cell--editing': {
                backgroundColor: '#253029',
              },
            },
          },
          '& .MuiDataGrid-toolbarContainer': {
            '& .toolbar-column-button, & .toolbar-filter-button, & .toolbar-density-button, & .toolbar-export-button, & .toolbar-icon-buttons':
              {
                '&:hover': {
                  backgroundColor: alpha(palette.neutral![100], 0.04),
                },
              },
          },
          '& .MuiDataGrid-cell--pinnedLeft, & .MuiDataGrid-cell--pinnedRight': {
            boxShadow: 'none',
            backgroundColor: palette.neutral![800],
            '& .MuiDataGrid-row': {
              backgroundColor: palette.neutral![800],
            },
          },
          '& .MuiDataGrid-filler--pinnedLeft': {
            backgroundColor: palette.neutral![800],
          },
        },
        row: {
          backgroundColor: palette.neutral![900],
          /* '&.Mui-hovered': {
            backgroundColor: '#1A222F',
          }, */
        },
        columnHeaders: {
          backgroundColor: (palette.primary as PaletteColor).main,
          color: (palette.primary as PaletteColor).contrastText,
          '& .MuiDataGrid-columnHeaderTitle': {
            fontSize: '12px',
            fontWeight: 700,
          },
          '& .MuiDataGrid-columnHeader': {
            backgroundColor: `${(palette.primary as PaletteColor).main} !important`,
            color: (palette.primary as PaletteColor).contrastText,
          },
          '& .MuiDataGrid-columnHeadersInner, & .MuiDataGrid-pinnedColumnHeaders': {
            backgroundColor: `${(palette.primary as PaletteColor).main} !important`,
          },
          '& .MuiDataGrid-columnSeparator': {
            color: alpha((palette.primary as PaletteColor).contrastText ?? '#fff', 0.35),
          },
          '& .MuiDataGrid-columnHeader--pinnedLeft, & .MuiDataGrid-columnHeader--pinnedRight': {
            backgroundColor: (palette.primary as PaletteColor).dark,
            backgroundImage: 'none',
            boxShadow: 'none',
          },
        },
        cell: {
          borderBottom: '1px solid',
          borderBottomColor: palette.divider,
        },
        toolbarContainer: {
          backgroundColor: palette.neutral![900],
        },
        footerContainer: {
          backgroundColor: palette.neutral![900],
        },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        root: {
          [`& .${filledInputClasses.root}`]: {
            backgroundColor: palette.neutral![900],
            '&:hover': {
              backgroundColor: palette.action!.hover,
            },
          },
        },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          border: `1px solid ${palette.divider}`,
        },
      },
    },
    MuiAccordionDetails: {
      styleOverrides: {
        root: {
          borderTop: `1px solid ${palette.divider}`,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          '&.MuiAlert-standardError': {
            backgroundColor: '#1c0000',
            color: '#ff8f87',
          },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: {
          '& .MuiButtonBase-root': {
            '&:hover:not(.Mui-selected)': {
              color: (palette.primary as PaletteColor).main,
            },
          },
          ...(isDihPreset && {
            '& .MuiTab-root.Mui-selected': {
              color: (palette.info as PaletteColor).main,
            },
            '& .MuiTabs-indicator': {
              backgroundColor: (palette.info as PaletteColor).main,
            },
          }),
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          ...(isDihPreset && {
            '&.Mui-selected': {
              color: (palette.info as PaletteColor).main,
              borderColor: alpha((palette.info as PaletteColor).main, 0.5),
              backgroundColor: alpha((palette.info as PaletteColor).main, 0.12),
            },
            '&.Mui-selected:hover': {
              backgroundColor: alpha((palette.info as PaletteColor).main, 0.2),
            },
          }),
        },
      },
    },
    MuiToggleButtonGroup: {
      styleOverrides: {
        grouped: {
          ...(isDihPreset && {
            '&.Mui-selected:not(:first-of-type)': {
              borderLeftColor: alpha((palette.info as PaletteColor).main, 0.5),
            },
          }),
        },
      },
    },
  };
};
