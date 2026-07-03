import { alpha, type Theme } from '@mui/material/styles';
import type { SxProps, SystemStyleObject } from '@mui/system';

import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import { EXECUTIVE_DASHBOARD_TYPOGRAPHY, dashboardSidebarSectionTitleSx } from './tokens';

/** Semantic executive-dashboard colors derived from the active MUI theme. */
export function getExecutiveDashboardColors(theme: Theme) {
  const isDark = theme.palette.mode === 'dark';

  return {
    accent: theme.palette.warning.dark,
    card: theme.palette.background.paper,
    divider: theme.palette.divider,
    faintText: alpha(theme.palette.text.secondary, isDark ? 0.85 : 0.92),
    highlight: theme.palette.secondary.main,
    page: theme.palette.background.default,
    primary: theme.palette.primary.main,
    primaryContrast: theme.palette.primary.contrastText,
    primaryDark: theme.palette.primary.dark,
    progressTrack: isDark ? alpha(theme.palette.common.white, 0.1) : theme.palette.action.hover,
    subtlePanel: isDark ? alpha(theme.palette.common.white, 0.04) : alpha(theme.palette.common.black, 0.02),
    tableFooter: isDark ? alpha(theme.palette.common.white, 0.03) : alpha(theme.palette.common.black, 0.02),
    tableHeader: theme.palette.primary.main,
    tableHeaderText: theme.palette.primary.contrastText,
    tableZebra: isDark ? alpha(theme.palette.common.white, 0.03) : alpha(theme.palette.common.black, 0.015),
    textPrimary: theme.palette.text.primary,
    textSecondary: theme.palette.text.secondary,
  } as const;
}

/** Petrol DataGrid header row — overrides MUI per-cell backgrounds that mask the container. */
export function getExecutiveDataGridHeaderSx(theme: Theme): SxProps<Theme> {
  const colors = getExecutiveDashboardColors(theme);
  const headerBg = colors.tableHeader;
  const headerText = colors.tableHeaderText;

  return {
    '& .MuiDataGrid-columnHeaders': {
      backgroundColor: `${headerBg} !important`,
      borderBottom: 'none',
      color: headerText,
      minHeight: '36px !important',
      maxHeight: '36px !important',
    },
    '& .MuiDataGrid-columnHeadersInner': {
      backgroundColor: `${headerBg} !important`,
    },
    '& .MuiDataGrid-pinnedColumnHeaders': {
      backgroundColor: `${headerBg} !important`,
    },
    '& .MuiDataGrid-columnHeader': {
      backgroundColor: `${headerBg} !important`,
      color: `${headerText} !important`,
      display: 'flex',
      alignItems: 'center',
    },
    '& .MuiDataGrid-columnHeaderTitle': {
      color: `${headerText} !important`,
      fontFamily: DIH_FONT_FAMILY,
      fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.tableHeader,
      fontWeight: 700,
      letterSpacing: '0.06em',
      lineHeight: 1.4,
      overflow: 'visible',
      textOverflow: 'clip',
      textTransform: 'uppercase',
    },
    '& .MuiDataGrid-columnSeparator': {
      color: `${alpha(headerText, 0.35)} !important`,
    },
    '& .MuiDataGrid-iconButtonContainer .MuiIconButton-root, & .MuiDataGrid-sortIcon': {
      color: `${headerText} !important`,
    },
    '& .MuiDataGrid-columnHeaders .MuiDataGrid-filler, & .MuiDataGrid-scrollbarFiller--header': {
      backgroundColor: `${headerBg} !important`,
    },
  };
}

/** Stretch a fixed-height DataGrid to fill its parent container. */
export function getExecutiveDataGridFillHeightSx(): SystemStyleObject<Theme> {
  return {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    width: '100%',
    '& .MuiDataGrid-main': {
      flex: 1,
      minHeight: 0,
    },
  };
}

/** Body/overlay surfaces for fixed-height grids — keeps empty space white like autoHeight grids. */
export function getExecutiveDataGridBodySx(theme: Theme): SxProps<Theme> {
  const colors = getExecutiveDashboardColors(theme);

  return {
    bgcolor: colors.card,
    '& .MuiDataGrid-main': {
      bgcolor: colors.card,
    },
    '& .MuiDataGrid-virtualScroller': {
      bgcolor: colors.card,
    },
    '& .MuiDataGrid-virtualScrollerContent .MuiDataGrid-filler': {
      backgroundColor: `${colors.card} !important`,
    },
    '& .MuiDataGrid-overlayWrapper, & .MuiDataGrid-overlayWrapperInner, & .MuiDataGrid-overlay': {
      bgcolor: colors.card,
    },
  };
}

/** Filled header search field — matches DashboardGlobalSearch variant="header". */
export function getExecutiveHeaderSearchFieldSx(theme: Theme): SystemStyleObject<Theme> {
  const isDark = theme.palette.mode === 'dark';
  const searchFill = isDark
    ? alpha(theme.palette.common.white, 0.06)
    : alpha(theme.palette.common.black, 0.04);

  return {
    '& .MuiOutlinedInput-root': {
      bgcolor: searchFill,
      borderRadius: '8px',
      color: theme.palette.text.primary,
      fontFamily: DIH_FONT_FAMILY,
      fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.search,
      height: 36,
      '& fieldset': {
        border: 'none',
      },
      '&:hover fieldset': {
        border: 'none',
      },
      '&.Mui-focused fieldset': {
        border: `1px solid ${theme.palette.primary.main}`,
      },
    },
    '& .MuiOutlinedInput-input': {
      py: 0.75,
      fontFamily: DIH_FONT_FAMILY,
      fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.search,
      fontWeight: 500,
      '&::placeholder': {
        color: theme.palette.text.secondary,
        opacity: 1,
        fontFamily: DIH_FONT_FAMILY,
        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.search,
      },
    },
    '& .MuiInputAdornment-root': {
      color: theme.palette.text.secondary,
      '& .svg-inline--fa': {
        fontSize: '12px',
      },
    },
  };
}

/** Same as getExecutiveHeaderSearchFieldSx but for a direct OutlinedInput sx prop. */
export function getExecutiveHeaderSearchOutlinedInputSx(theme: Theme): SystemStyleObject<Theme> {
  const isDark = theme.palette.mode === 'dark';
  const searchFill = isDark
    ? alpha(theme.palette.common.white, 0.06)
    : alpha(theme.palette.common.black, 0.04);

  return {
    bgcolor: searchFill,
    borderRadius: '8px',
    color: 'text.primary',
    fontFamily: DIH_FONT_FAMILY,
    fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.search,
    height: 36,
    '& .MuiOutlinedInput-notchedOutline': {
      border: 'none',
    },
    '&:hover .MuiOutlinedInput-notchedOutline': {
      border: 'none',
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      border: `1px solid ${theme.palette.primary.main}`,
    },
    '& .MuiOutlinedInput-input': {
      py: 0.75,
      '&::placeholder': {
        color: theme.palette.text.secondary,
        opacity: 1,
        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.search,
      },
    },
  };
}

/** Compact toolbar search, filter/columns buttons, and pagination for executive dashboards. */
export function getExecutiveDataGridToolbarFooterSx(theme: Theme): SxProps<Theme> {
  const executiveGridControlFontSx = {
    fontFamily: DIH_FONT_FAMILY,
    fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
    fontWeight: 500,
    lineHeight: 1.25,
  } as const;

  return {
    '& .MuiDataGrid-toolbarContainer': {
      minHeight: 'unset',
      /* padding: '0 !important', */
      '& .MuiGrid-container': {
        padding: '0 !important',
      },
      ...getExecutiveHeaderSearchFieldSx(theme),
      '& .MuiInputBase-input': {
        fontFamily: DIH_FONT_FAMILY,
        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.search,
        fontWeight: 500,
        lineHeight: 1.25,
        '&::placeholder': {
          fontFamily: DIH_FONT_FAMILY,
          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.search,
          fontWeight: 500,
          color: theme.palette.text.secondary,
          opacity: 1,
        },
      },
      '& .MuiGrid-container .MuiButtonBase-root.toolbar-filter-button, & .MuiGrid-container .MuiButtonBase-root.toolbar-column-button':
        {
          ...executiveGridControlFontSx,
          fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption} !important`,
          fontWeight: '600 !important',
          height: 'auto !important',
          minHeight: 32,
          padding: '6px 12px !important',
        },
      '& .MuiGrid-container .MuiButtonBase-root.toolbar-density-button, & .MuiGrid-container .MuiButtonBase-root.toolbar-export-button':
        {
          fontSize: '0 !important',
          lineHeight: 0,
          maxWidth: 40,
          minWidth: 40,
          padding: '6px !important',
          '& .MuiButton-startIcon': {
            margin: 0,
          },
          '& .MuiButton-startIcon .svg-inline--fa': {
            fontSize: '14px !important',
          },
        },
    },
    '& .MuiDataGrid-footerContainer': {
      '& .MuiTablePagination-toolbar': {
        minHeight: 40,
      },
      '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
        ...executiveGridControlFontSx,
        color: theme.palette.text.secondary,
      },
      '& .MuiTablePagination-select': {
        ...executiveGridControlFontSx,
      },
      '& .MuiInputBase-root': {
        ...executiveGridControlFontSx,
      },
    },
  };
}

export { getElevatedCardShadow } from './elevated-card-shadow';

const executiveDrawerCompactControlFontSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  fontWeight: 500,
  lineHeight: 1.25,
} as const;

export const executiveDrawerActionButtonSx = {
  borderRadius: '6px',
  boxShadow: 'none',
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  fontWeight: 600,
  lineHeight: 1.25,
  minHeight: 32,
  px: 1.25,
  py: 0.5,
  textTransform: 'none',
} as const;

export const executiveDrawerSectionLabelSx = {
  ...dashboardSidebarSectionTitleSx,
  color: 'primary.main',
  display: 'block',
  mb: 0.5,
} as const;

export const executiveDrawerValueSx = {
  ...executiveDrawerCompactControlFontSx,
  color: 'text.primary',
  fontWeight: 600,
} as const;

const executiveDrawerFieldInputSx = {
  backgroundColor: 'background.paper',
  '&:hover': {
    backgroundColor: 'background.paper',
  },
  '&.Mui-focused': {
    backgroundColor: 'background.paper',
  },
} as const;

const executiveDrawerLabelSx = {
  ...executiveDrawerCompactControlFontSx,
  color: 'text.secondary',
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
  fontWeight: 600,
  letterSpacing: '0.02em',
  lineHeight: 1.2,
  transform: 'translate(12px, 12px) scale(1)',
  '&.MuiInputLabel-shrink': {
    transform: 'translate(12px, 8px) scale(0.92)',
  },
} as const;

const executiveDrawerFilledInputRootSx = {
  minHeight: 40,
  pt: 1.25,
  pb: 0.625,
  ...executiveDrawerFieldInputSx,
  '& .MuiInputBase-input': {
    padding: '7px 4px 2px',
  },
  '&.MuiInputBase-multiline': {
    alignItems: 'flex-start',
    pt: 1.5,
    pb: 1,
  },
} as const;

const executiveDrawerInputSx = {
  ...executiveDrawerCompactControlFontSx,
  marginTop: '8px',
  py: 0.25,
} as const;

/** Filled drawer TextField styling — matches Triage / executive drawer forms. */
export const executiveDrawerTextFieldSx = {
  '& .MuiFilledInput-root': executiveDrawerFilledInputRootSx,
  '& .MuiInputBase-input': executiveDrawerInputSx,
  '& .MuiInputBase-inputMultiline': {
    marginTop: '8px',
    paddingTop: '2px',
  },
  '& .MuiInputLabel-root': executiveDrawerLabelSx,
  '& .MuiOutlinedInput-notchedOutline': {
    borderStyle: 'solid',
  },
  '&.MuiTextField-root .MuiInputBase-root:hover': {
    borderColor: 'neutral.200',
  },
  '& .MuiFormLabel-asterisk': {
    color: 'error.main',
  },
  '& .MuiInputBase-root': {
    overflow: 'hidden',
  },
} as const;

export function getExecutiveDrawerPanelSx(colors: ReturnType<typeof getExecutiveDashboardColors>) {
  return {
    bgcolor: colors.subtlePanel,
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: '8px',
    p: 1.5,
  };
}
