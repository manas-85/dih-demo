import { inputLabelClasses } from '@mui/material/InputLabel';
import { tableCellClasses } from '@mui/material/TableCell';
import type { Components } from '@mui/material/styles/components';
import { createTheme } from '@mui/material/styles';
import gridClasses from '@mui/material/Grid';
import {
  border,
  borderRadius,
  borderRight,
  borderRightColor,
  color,
  fontWeight,
  height,
  margin,
  maxHeight,
  maxWidth,
  padding,
  textTransform,
  width,
} from '@mui/system';
import { boxShadow } from 'html2canvas/dist/types/css/property-descriptors/box-shadow';
import { nonWhiteSpace } from 'html2canvas/dist/types/css/syntax/parser';

// Used only to create transitions
const muiTheme = createTheme();

export const createComponents = (): Components => {
  return {
    MuiAvatar: {
      styleOverrides: {
        root: {
          fontSize: 14,
          minHeight: 30,
          minWidth: 30,
          fontWeight: 500,
          letterSpacing: 0,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '12px',
          textTransform: 'none',
          fontSize: '1rem',
        },
        sizeSmall: {
          padding: '6px 16px',
        },
        sizeMedium: {
          padding: '8px 20px',
        },
        sizeLarge: {
          padding: '11px 24px',
        },
        textSizeSmall: {
          padding: '7px 12px',
        },
        textSizeMedium: {
          padding: '9px 16px',
        },
        textSizeLarge: {
          padding: '12px 16px',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          '&.right-bordered': {
            borderRadius: 0,
            borderRight: '1px solid',
            '&.no-border': {
              borderRight: 'none',
            },
          },
        },
      },
    },
    MuiCardContent: {
      styleOverrides: {
        root: {
          padding: '32px 24px',
          '&:last-child': {
            paddingBottom: '32px',
          },
        },
      },
    },
    MuiCardHeader: {
      defaultProps: {
        titleTypographyProps: {
          variant: 'h6',
        },
        subheaderTypographyProps: {
          variant: 'body2',
        },
      },
      styleOverrides: {
        root: {
          padding: '32px 24px 16px',
        },
      },
    },
    MuiCheckbox: {
      defaultProps: {
        checkedIcon: (
          <svg
            fill="none"
            height="24"
            viewBox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              clipRule="evenodd"
              d="M9 3.5C5.68629 3.5 3 6.18629 3 9.5V15.5C3 18.8137 5.68629 21.5 9 21.5H15C18.3137 21.5 21 18.8137 21 15.5V9.5C21 6.18629 18.3137 3.5 15 3.5H9ZM16.7179 10.1961C17.1024 9.79966 17.0926 9.16657 16.6961 8.7821C16.2997 8.39763 15.6666 8.40737 15.2821 8.80385L10.6667 13.5635L8.7179 11.5539C8.33343 11.1574 7.70034 11.1476 7.30385 11.5321C6.90737 11.9166 6.89763 12.5497 7.2821 12.9461L9.94877 15.6961C10.1371 15.8904 10.3961 16 10.6667 16C10.9372 16 11.1962 15.8904 11.3846 15.6961L16.7179 10.1961Z"
              fill="currentColor"
              fillRule="evenodd"
            />
          </svg>
        ),
        color: 'primary',
        icon: (
          <svg
            fill="none"
            height="24"
            viewBox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect
              height="16"
              rx="5"
              stroke="currentColor"
              strokeWidth="2"
              width="16"
              x="4"
              y="4.5"
            />
          </svg>
        ),
        indeterminateIcon: (
          <svg
            fill="none"
            height="24"
            viewBox="0 0 24 24"
            width="24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              clipRule="evenodd"
              d="M9 5.5H15C17.2091 5.5 19 7.29086 19 9.5V15.5C19 17.7091 17.2091 19.5 15 19.5H9C6.79086 19.5 5 17.7091 5 15.5V9.5C5 7.29086 6.79086 5.5 9 5.5ZM3 9.5C3 6.18629 5.68629 3.5 9 3.5H15C18.3137 3.5 21 6.18629 21 9.5V15.5C21 18.8137 18.3137 21.5 15 21.5H9C5.68629 21.5 3 18.8137 3 15.5V9.5ZM8 11.5C7.44772 11.5 7 11.9477 7 12.5C7 13.0523 7.44772 13.5 8 13.5H16C16.5523 13.5 17 13.0523 17 12.5C17 11.9477 16.5523 11.5 16 11.5H8Z"
              fill="currentColor"
              fillRule="evenodd"
            />
          </svg>
        ),
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 500,
          fontSize: '14px',
        },
      },
    },
    MuiSnackbar: {
      styleOverrides: {
        root: {
          '& .MuiAlert-root': {
            alignItems: 'center',
            /* minWidth: '400px', */
            color: 'white',
            height: '60px',
            fontSize: '16px',
            /* px: 2,
            top: '70px', */
            position: 'relative',
          },
          '& .MuiAlert-icon': { fontSize: '30px' },
          '& .MuiAlert-action ': {
            paddingTop: 0,
            '& .MuiSvgIcon-root': {
              fontSize: '20px',
            },
          },
        },
      },
    },
    MuiCssBaseline: {
      styleOverrides: {
        '*': {
          boxSizing: 'border-box',
        },
        html: {
          MozOsxFontSmoothing: 'grayscale',
          WebkitFontSmoothing: 'antialiased',
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100%',
          width: '100%',
        },
        body: {
          display: 'flex',
          flex: '1 1 auto',
          flexDirection: 'column',
          minHeight: '100%',
          width: '100%',
        },
        '#root, #__next': {
          display: 'flex',
          flex: '1 1 auto',
          flexDirection: 'column',
          height: '100%',
          width: '100%',
        },
        '#nprogress': {
          pointerEvents: 'none',
        },
        '#nprogress .bar': {
          height: 3,
          left: 0,
          position: 'fixed',
          top: 0,
          width: '100%',
          zIndex: 2000,
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        sizeSmall: {
          padding: 4,
        },
      },
    },
    MuiInputBase: {
      styleOverrides: {
        input: {
          '&::placeholder': {
            opacity: 1,
          },
        },
      },
    },
    MuiInput: {
      styleOverrides: {
        input: {
          fontSize: 16,
          fontWeight: 500,
          lineHeight: '24px',
        },
      },
    },
    MuiFilledInput: {
      styleOverrides: {
        root: {
          backgroundColor: 'transparent',
          borderRadius: 8,
          borderStyle: 'solid',
          borderWidth: 1,
          overflow: 'hidden',
          transition: muiTheme.transitions.create(['border-color', 'box-shadow']),
          '&:before': {
            display: 'none',
          },
          '&:after': {
            display: 'none',
          },
        },
        input: {
          fontSize: 16,
          fontWeight: 500,
          lineHeight: '24px',
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        input: {
          fontSize: 16,
          fontWeight: 500,
          lineHeight: '24px',
        },
        notchedOutline: {
          transition: muiTheme.transitions.create(['border-color', 'box-shadow']),
        },
      },
    },
    MuiFormLabel: {
      styleOverrides: {
        root: {
          fontSize: 16,
          fontWeight: 500,
          [`&.${inputLabelClasses.filled}`]: {
            transform: 'translate(12px, 18px) scale(1)',
          },
          [`&.${inputLabelClasses.shrink}`]: {
            [`&.${inputLabelClasses.standard}`]: {
              transform: 'translate(0, -1.5px) scale(0.77)',
            },
            [`&.${inputLabelClasses.filled}`]: {
              transform: 'translate(12px, 6px) scale(0.77)',
            },
            [`&.${inputLabelClasses.outlined}`]: {
              transform: 'translate(14px, -9px) scale(0.77)',
            },
          },
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          borderRadius: 3,
          overflow: 'hidden',
        },
      },
    },
    MuiLink: {
      defaultProps: {
        underline: 'hover',
      },
    },
    MuiList: {
      styleOverrides: {
        root: {
          '& .MuiDivider-root': {
            margin: '0 !important',
          },
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        root: {
          '& .MuiMenu-paper': {
            minWidth: '200px',
            boxShadow: '0px 3px 14px 0px rgba(0, 0, 0, 0.08)',
            border: '1px solid #D2D6DB',
            marginTop: '4px',
            '& .MuiList-root': {
              paddingTop: '12px',
              paddingBottom: '12px',
              '& .MuiMenuItem-root': {
                paddingLeft: '20px',
                paddingRight: '20px',
                paddingTop: '6px',
                paddingBottom: '6px',
                marginBottom: '4px',
                marginTop: '4px',
                minHeight: '36px',
                '&:first-child': {
                  marginTop: 0,
                },
                '&:last-child': {
                  marginBottom: 0,
                },
                '& .MuiFormControlLabel-root': {
                  marginLeft: 0,
                  '& .MuiCheckbox-root': {
                    padding: 0,
                    marginRight: '4px',
                  },
                  '& .MuiFormControlLabel-label': {
                    fontSize: '16px',
                    lineHeight: 1,
                  },
                },
              },
            },
          },
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          fontSize: '1rem',
          '& .MuiTypography-body2': {
            fontSize: '1rem',
            fontWeight: 400,
          },
          '& .MuiTypography-caption': {
            fontWeight: 400,
          },
          '&.subMenu': {
            justifyContent: 'space-between',
            '& .subMenuCaret': {
              paddingLeft: '10px',
            },
          },
        },
      },
    },
    MuiListItemIcon: {
      styleOverrides: {
        root: {
          marginRight: '16px',
          minWidth: 'unset',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiPopover: {
      defaultProps: {
        elevation: 16,
      },
    },
    MuiRadio: {
      defaultProps: {
        color: 'primary',
      },
    },
    MuiSwitch: {
      defaultProps: {
        color: 'primary',
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: {
          '&.rounded-tabs': {
            '& .MuiTab-root': {
              minWidth: '88px',
              padding: '10px 20px',
              minHeight: '0',
              height: '44px',
              marginLeft: '0',
              fontWeight: 400,
              '&:first-child': {
                borderTopLeftRadius: '14px',
                borderBottomLeftRadius: '14px',
              },
              '&:last-child': {
                borderTopRightRadius: '14px',
                borderBottomRightRadius: '14px',
              },
              '&.Mui-selected': {
                fontWeight: 300,
              },
            },
            '& .MuiTabs-indicator': {
              display: 'none',
            },
          },
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          fontSize: 16,
          fontWeight: 500,
          lineHeight: 1.5,
          minWidth: 'auto',
          paddingLeft: 0,
          paddingRight: 0,
          textTransform: 'none',
          '& + &': {
            marginLeft: 24,
          },
          '&:hover:not(.Mui-selected)': {
            color: 'black',
          },
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          color: '#111927',
          padding: '12px',
          backgroundColor: '#ffffff !important',
          boxShadow: '0 3px 14px rgb(0 0 0 / 0.08)',
          fontSize: '12px',
          '& .MuiTooltip-arrow': {
            color: '#ffffff',
            '&:before': {
              boxShadow: '0 0 5px 0px rgb(0 0 0 / 0.2)',
            },
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          padding: '11px 16px',
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          borderBottom: 'none',
          [`& .${tableCellClasses.root}`]: {
            borderBottom: 'none',
            fontSize: 12,
            fontWeight: 600,
            lineHeight: 1,
            letterSpacing: 0.5,
            textTransform: 'uppercase',
            padding: '13.5px 16px',
            '& .MuiTypography-root': {
              fontSize: 12,
              fontWeight: 600,
            },
            '& .MuiCheckbox-root': {
              padding: '7.5px',
            },
          },
          [`& .${tableCellClasses.paddingCheckbox}`]: {
            paddingTop: 4,
            paddingBottom: 4,
          },
        },
      },
    },
    MuiTableBody: {
      styleOverrides: {
        root: {
          '& .MuiTableRow-root': {
            '& .MuiTableCell-body': {
              verticalAlign: 'middle',
              padding: '11.5px 16px',
              '& .SeverityPill': {
                marginTop: '-2px',
                marginBottom: '-2px',
              },
              '& .MuiAvatar-root': {
                marginTop: '-4px',
                marginBottom: '-4px',
              },
              '& .MuiButtonBase-root': {
                '& .MuiTypography-root': {
                  lineHeight: 1,
                },
              },
              '& .MuiCheckbox-root': {
                padding: '6px',
                marginTop: '-10px',
                marginBottom: '-9px',
                marginLeft: '2px',
              },
            },
          },
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'filled',
      },
      styleOverrides: {
        root: {
          '& .MuiFormLabel-asterisk': {
            color: '#f04438',
          },
        },
      },
    },
    MuiAccordion: {
      styleOverrides: {
        root: {
          backgroundColor: 'transparent',
          '&.FilterAccordian': {
            border: 'none',
            boxShadow: 'none',
            marginBottom: 0,
            '&.Mui-expanded': {
              marginBottom: 0,
            },
            '&:before': {
              backgroundColor: 'transparent',
            },
            '& .MuiAccordionSummary-root': {
              '&.Mui-expanded': {
                minHeight: '48px',
              },
            },
            '& .MuiAccordionSummary-content': {
              margin: '0',
              '&.Mui-expanded': {
                margin: '0',
              },
            },
            '& .MuiCollapse-root': {
              '& .MuiAccordionDetails-root': {
                borderTop: 'none',
                padding: '0 16px',
              },
            },
          },
        },
      },
    },
    MuiAccordionSummary: {
      styleOverrides: {
        root: {
          backgroundColor: 'transparent',
        },
      },
    },
    // @ts-ignore
    MuiDataGrid: {
      styleOverrides: {
        root: {
          width: '100%',
          '& .MuiDataGrid-virtualScroller': {
            borderRadius: '0 !important',
          },
          '& .MuiDataGrid-cell .MuiBox-root, & .MuiDataGrid-cell .MuiDataGrid-cellContent': {
            textOverflow: 'ellipsis',
            maxWidth: '100%',
            overflow: 'hidden',
          },
          '&.editableDrawerTables': {
            '& .MuiDataGrid-cell--editable:hover': {
              outline: '1px solid #6366F1',
              outlineOffset: '-1px',
              cursor: 'pointer',
            },
            '& .MuiDataGrid-cell': {
              '&.editable-Date': {
                padding: 0,
              },
              '&.error-cell': {
                backgroundColor: '#FFE7E5',
                color: '#FF2D1E',
                ['&.Mui-selected']: {
                  backgroundColor: '#ffd5d1',
                  ['&:hover']: {
                    backgroundColor: '#ffc3bd',
                  },
                },
              },
              '&.MuiDataGrid-cell--editing': {
                padding: 0,
                boxShadow: 'none',
                '& .MuiInputBase-root': {
                  borderRadius: 0,
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderWidth: 0,
                  },
                },
              },
            },
          },
          '& .MuiDataGrid-columnsManagement': {
            '& .MuiFormControlLabel-root': {
              '& .MuiTypography-root': {
                fontSize: '16px',
              },
            },
          },
          '& .MuiDataGrid-columnHeaders': {
            borderRadius: 0,

            '& .MuiDataGrid-headerFilterRow .MuiFormControl-root': {
              flexGrow: 1,
            },
          },
          '& .MuiDataGrid-cell': {
            '& .editableDrawerAutocomplete': {
              '& .avatarContainer + input': {
                minWidth: '5px',
              },
            },
          },
          '& ::-webkit-scrollbar': {
            width: '7px',
            height: '7px',
          },
          '& ::-webkit-scrollbar-track': {
            backgroundColor: 'transparent',
          },
          '& ::-webkit-scrollbar-thumb': {
            borderRadius: '7px',
            //boxShadow: 'inset 0 0 6px rgba(0,0,0,0)',
            backgroundColor: 'transparent',
          },
          '&:hover': {
            /* '& ::-webkit-scrollbar-track': {
              backgroundColor: '#f5f5f5',
            }, */
            '& ::-webkit-scrollbar-thumb': {
              //boxShadow: 'inset 0 0 6px rgba(0,0,0,.3)',
              backgroundColor: 'rgba(0,0,0,.5)',
            },
            /* '& ::-webkit-scrollbar': {
              width: '7px',
            }, */
          },
          '& .MuiDataGrid-toolbarContainer': {
            '& .MuiGrid-container': {
              '& .MuiInputBase-root': {
                borderRadius: '12px',
              },
              '& .MuiButtonBase-root': {
                fontWeight: 500,
                padding: '8.82px 16px',
                height: '42.13px',
                '&.toolbar-column-button, &.toolbar-filter-button': {
                  fontSize: '1rem',
                },
                '& .MuiButton-startIcon svg, & .MuiButton-endIcon svg, & .MuiSvgIcon-root': {
                  fontSize: '18px',
                },
                '&.toolbar-icon-buttons': {
                  borderRadius: '12px',
                  height: '42.13px',
                  minWidth: '43.5px',
                },
              },

              '& .MuiAutocomplete-root': {
                '& .MuiAutocomplete-endAdornment': {
                  right: '9px !important',
                  top: 'calc(50% - 16px)',
                  '& .MuiButtonBase-root': {
                    fontWeight: 'inherit',
                    padding: '4px',
                    height: 'auto',
                    '& .MuiIconButton-sizeMedium': {},
                    '& .MuiButton-startIcon svg, & .MuiButton-endIcon svg, & .MuiSvgIcon-root': {
                      '&.MuiSvgIcon-fontSizeMedium': {
                        fontSize: '1.5rem',
                      },
                      '&.MuiSvgIcon-fontSizeSmall': {
                        fontSize: '1.25rem',
                      },
                    },
                  },
                },
              },
            },
          },
          '& .MuiDataGrid-main': {
            // remove overflow hidden overwise sticky does not work
            //overflow: 'unset',

            '& .MuiDataGrid-overlayWrapper': {
              //height: 'calc(100vh - 310px)',
              '& .MuiDataGrid-overlayWrapperInner': {
               backgroundColor: 'white',
              },
            },
            '& .MuiDataGrid-row': {
              '& .descriptionIcon': {
                opacity: 0,
              },
              '&.Mui-hovered, &:hover': {
                '& .descriptionIcon': {
                  opacity: 1,
                },
              },
            },
          },
          '& .MuiDataGrid-footerContainer': {
            '& .MuiTablePagination-root': {
              maxHeight:'none',
            },
          },
        },
        columnHeaders: {
          textTransform: 'uppercase',
          '& .MuiDataGrid-columnHeader': {
            '&:focus, &:focus-within': {
              outline: 'none !important',
            },
          },
          '& .MuiDataGrid-columnHeader--emptyGroup': {
            '& .MuiDataGrid-columnSeparator': {
              opacity: '0 !important',
            },
          },
          '& .top-level-header': {
            '& .MuiDataGrid-columnHeaderTitleContainer': {
              justifyContent: 'center',
              /* paddingRight: '20px', */
            },
            '& .MuiDataGrid-columnSeparator': {
              opacity: '0 !important',
            },
          },
        },
        toolbarContainer: {
          '& .MuiGrid2-container': {
            width: '100%',
          },
        },
        cell: {
          borderTop: 'none',
          '&:not(.MuiDataGrid-cell--editable):focus, &:not(.MuiDataGrid-cell--editable):focus-within':
            {
              outline: 'none !important',
            },
          '& .MuiAvatarGroup-root': {
            '& .MuiAvatar-root': {
              marginLeft: '-5px',
              '&:last-child': {
                marginLeft: '0',
              },
            },
          },
          '& .editableDrawerAutocomplete': {
            '& .MuiInput-underline': {
              paddingRight: '10px',
              paddingLeft: '10px',
              '&:before, &:after': {
                display: 'none',
              },
            },
          },
          '& .editableDateField': {
            '& .MuiInputBase-input': { paddingTop: '12px' },
          },
          '& .MuiAutocomplete-root': {
            '& .MuiInputBase-root': {
              fontSize: '16px',
            },
          },
        },
      },
    },
    MuiTable: {
      styleOverrides: {
        root: {
          '&.editable-tasks-drawer': {
            '& .MuiTableCell-body': {
              paddingBottom: '0 !important',
              paddingTop: '0 !important',

              '&:last-child': {
                paddingRight: '0 !important',
              },

              '& .editableDrawerInput, & .editableDrawerSelect': {
                width: '100%',
              },
              '& .editableDrawerDate': {
                width: 'calc(100% - 2px)',
              },
              '& .autocompleteStack': {
                width: 'calc(100% - 2px)',
                paddingBottom: '2px',
                '& .MuiAvatarGroup-root .MuiAvatar-root': {
                  marginLeft: 0,
                },
                '& > .MuiStack-root': {
                  flexGrow: 1,
                  '& .MuiTypography-root': {
                    width: '100%',
                  },
                },
              },
            },
            '&.standardPadding': {
              '& .MuiTableCell-body': {
                paddingBottom: '16px !important',
              },
            },
          },
          '&.editable-dialog-table': {
            '& .MuiTableCell-body': {
              paddingBottom: '16px !important',
              paddingTop: '0 !important',

              '&:last-child': {
                paddingRight: '0 !important',
              },
              '&:first-child': {
                paddingLeft: '0 !important',
              },
            },
            '&.standardPadding': {
              '& .MuiTableCell-body': {
                paddingBottom: '16px !important',
              },
            },
            '& .MuiTableRow-root': {
              '&:last-child': {
                '& .MuiTableCell-body': {
                  paddingBottom: '0 !important',
                },
              },
            },
          },
          '&.noRowBorders': {
            '& .MuiTableCell-root': {
              borderBottom: 'none',
            },
          },
          '&.header-noWrap': {
            '& .MuiTableHead-root': {
              '& .MuiTableCell-root': {
                whiteSpace: 'nowrap',
              },
            },
          },
          '& .MuiTableCell-root': {
            '&.longHeight-Attachmentlabel': {
              verticalAlign: 'top !important',
              paddingTop: '40px !important',
            },
          },
        },
      },
    },
    MuiToggleButtonGroup: {
      styleOverrides: {
        root: {
          '& .MuiButtonBase-root': {
            fontWeight: 500,
            fontSize: '16px',
            '&.Mui-selected': {
              fontWeight: 500,
            },
          },
        },
      },
    },
    MuiBackdrop: {
      styleOverrides: {
        root: {
          '&.lighter': {
            backgroundColor: 'rgba(17, 25, 39, 0.35) !important',
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        select: {
          fontSize: '16px',
        },
      },
    },
    MuiAutocomplete: {
      styleOverrides: {
        listbox: {
          fontSize: 16,
        },
        option: {
          fontSize: 16,
        },
      },
    },
  };
};
