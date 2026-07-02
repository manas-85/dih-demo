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
import { border, textAlign } from '@mui/system';

interface Config {
  palette: PaletteOptions;
}

export const createComponents = ({ palette }: Config): Components => {
  return {
    MuiAvatar: {
      styleOverrides: {
        root: {
          backgroundColor: palette.neutral![200],
          color: common.black,
        },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: {
          [`&:not(.${backdropClasses.invisible})`]: {
            backgroundColor: alpha(palette.neutral![900], 0.75),
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          [`&.${paperClasses.elevation1}`]: {
            boxShadow: '0px 5px 22px rgba(0, 0, 0, 0.04), 0px 0px 0px 0.5px rgba(0, 0, 0, 0.03)',
          },
          '&.right-bordered': {
            [`&.${paperClasses.elevation1}`]: {
              boxShadow: 'none',
            },
            borderRightColor: palette.divider,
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
          borderColor: palette.neutral![200],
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
          borderColor: palette.neutral![200],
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
              borderColor: palette.neutral![200],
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
          borderColor: palette.neutral![200],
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
            backgroundColor: palette.neutral![50],
            color: palette.neutral![700],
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
          '.MuiDataGrid-withBorderColor': {
            borderColor: palette.divider,
          },
          [`& .${buttonClasses.textSizeSmall}`]: {
            color: common.black,
          },
          '&.editableDrawerTables': {
            '& .MuiDataGrid-cell--editable:hover': {
              //backgroundColor: '#F5F7FF',
              //outline: `1px solid ${(palette.primary as PaletteColor).lightest}`,
            },
            '& .MuiDataGrid-toolbarContainer': {
              borderBottomColor: '#EFF0F2',
            },
            '& .MuiDataGrid-cell': {
              borderRight: '1px solid',
              borderColor: palette.divider,

              '&.MuiDataGrid-cell--editing': {
                backgroundColor: '#EDFCF2',
              },
            },
          },
          '& .MuiDataGrid-toolbarContainer': {
            '& .toolbar-column-button, & .toolbar-filter-button, & .toolbar-density-button, & .toolbar-export-button, & .toolbar-icon-buttons':
              {
                '&:hover': {
                  backgroundColor: alpha(palette.neutral![100], 0.78),
                },
              },
          },
          '& .MuiDataGrid-cell--pinnedLeft, & .MuiDataGrid-cell--pinnedRight': {
            boxShadow: 'none',
            backgroundColor: palette.neutral![50],
            '& .MuiDataGrid-row': {
              backgroundColor:palette.neutral![50],
            },
          },
          '& .MuiDataGrid-filler--pinnedLeft': {
            //backgroundColor: palette.neutral![50],
            backgroundColor: 'transparent',
          },
          '& .MuiDataGrid-filler--pinnedRight': {
            //backgroundColor: palette.neutral![50],
            backgroundColor: 'transparent',
          },
          '& .MuiDataGrid-virtualScrollerContent': {
            '& .MuiDataGrid-row': {
              '&:hover': {
                '& .MuiDataGrid-cell--pinnedLeft, & .MuiDataGrid-cell--pinnedRight': {
                  backgroundColor: (palette.primary as PaletteColor).lightest,
                },
              },
            },
          },
          '&.multiple-headers': {
            '& .MuiDataGrid-main': {
              /* borderTop: '1px solid',
              borderTopColor: palette.divider,
              paddingTop: '8px', */
            },
          },
        },
        row: {
          backgroundColor: palette.background?.paper,
          '&.Mui-hovered, &:hover': {
            backgroundColor: (palette.primary as PaletteColor).lightest,
          },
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
          '& .top-level-header': {
            backgroundColor: '#FFFFFF !important',
            borderBottomWidth: '2px',
            borderBottomStyle: 'solid',
            borderBottomColor: (palette.primary as PaletteColor).main + '!important',

            borderRightWidth: '1px',
            borderRightStyle: 'solid',
            borderRightColor: (palette.primary as PaletteColor).main + '!important',
            color: (palette.primary as PaletteColor).main,

            '& .MuiDataGrid-columnHeaderDraggableContainer': {
              /* borderRightWidth: '2px',
              borderRightStyle: 'solid',
              borderRightColor: (palette.primary as PaletteColor).main,
              color: (palette.primary as PaletteColor).main, */
            },
            '&.last-element': {
              borderRight: 'none',
              '& .MuiDataGrid-columnHeaderDraggableContainer': {
                borderRight: 'none',
              },
            },
          },
          '& .MuiDataGrid-columnHeader--emptyGroup': {
            backgroundColor: '#FFFFFF !important',
            borderBottomWidth: '2px',
            borderBottomStyle: 'solid',
            borderBottomColor: (palette.primary as PaletteColor).main + '!important',
            '&.MuiDataGrid-columnHeader--pinnedLeft': {
              borderRightWidth: '1px',
              borderRightStyle: 'solid',
              borderRightColor: (palette.primary as PaletteColor).main + '!important',
            },
            '& .MuiDataGrid-columnHeaderDraggableContainer': {
              borderRightWidth: '0',
            },
          },
          '& > div': {
            backgroundColor: '#F3F4F6 !important',
          },
          '& .MuiDataGrid-columnHeader--pinnedLeft, & .MuiDataGrid-columnHeader--pinnedRight': {
            /* backgroundColor:  alpha(palette.neutral![100], 0.1), */
            boxShadow: 'none',
          },
        },
        cell: {
          borderBottom: '1px solid',
          borderBottomColor: palette.divider,
        },
        toolbarContainer: {
          backgroundColor: palette.background?.paper,
        },
        footerContainer: {
          backgroundColor: palette.background?.paper,
        },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          border: `1px solid ${palette.neutral![200]}`,
        },
      },
    },
    MuiAccordionDetails: {
      styleOverrides: {
        root: {
          borderTop: `1px solid ${palette.neutral![200]}`,
        },
      },
    },
    MuiTable: {
      styleOverrides: {
        root: {
          '&.editable-tasks-drawer': {
            /* '& .MuiTableCell-body': {
              borderRight: '1px solid',
              borderRightColor: palette.divider,

              '&:last-child': {
                borderRightColor: 'transparent',
              },
            }, */
          },
          '& .MuiFormLabel-root': {
            '& .MuiFormLabel-asterisk': {
              color: (palette.error as PaletteColor).main,
            },
            '&.Mui-disabled': {
              '& .MuiFormLabel-asterisk': {
                opacity: 0.5,
              },
            },
          },
          '& .required-asterisk': {
            color: (palette.error as PaletteColor).main,
            verticalAlign: 'top',
          },
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: {
          '&.rounded-tabs': {
            '& .MuiTab-root': {
              backgroundColor: palette.neutral![300],
              color: palette.neutral![900],
              '&.Mui-selected': {
                backgroundColor: (palette.primary as PaletteColor).main,
                color: palette.background?.paper,
              },
            },
          },
          '& .MuiButtonBase-root': {
            '&:hover:not(.Mui-selected)': {
              color: (palette.primary as PaletteColor).main,
            },
          },
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          '&.MuiAlert-standardError': {
            backgroundColor: (palette.error as PaletteColor).light,
            color: (palette.error as PaletteColor).darkest,
          },
        },
      },
    },
  };
};
