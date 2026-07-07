import { alpha, type Theme } from '@mui/material/styles';
import type { SxProps, SystemStyleObject } from '@mui/system';

import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import { getElevatedCardShadow } from './elevated-card-shadow';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY, dashboardSidebarSectionTitleSx } from './tokens';

/** Minimum width for executive DataGrid toolbar search (matches header search field). */
export const EXECUTIVE_TOOLBAR_SEARCH_WIDTH = 320;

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

/** Compact font for portaled DataGrid panel/menu popovers (overrides MUI 16px defaults). */
function getExecutiveDataGridCompactFontSx(important = false) {
  const suffix = important ? ' !important' : '';
  return {
    fontFamily: DIH_FONT_FAMILY,
    fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption}${suffix}`,
    fontWeight: `500${suffix}`,
    lineHeight: `1.25${suffix}`,
  } as const;
}

/** Compact menu item styling for DataGrid density/export dropdowns. */
export function getExecutiveDataGridToolbarMenuSlotProps() {
  const menuItemSx = {
    ...getExecutiveDataGridCompactFontSx(true),
    minHeight: '32px !important',
    py: '4px !important',
  } as const;

  return {
    menu: {
      sx: {
        '& .MuiMenuItem-root': menuItemSx,
        '& .MuiList-root .MuiMenuItem-root': menuItemSx,
      },
    },
    menuItem: {
      sx: menuItemSx,
    },
  } as const;
}

/** Filter panel wrapper — column/operator/value inputs and footer actions. */
export function getExecutiveDataGridFilterPanelSx(): SxProps<Theme> {
  const compactFont = getExecutiveDataGridCompactFontSx(true);
  const compactPlaceholder = {
    ...compactFont,
    opacity: '1 !important',
  };

  return {
    '& .MuiDataGrid-filterFormColumnInput .MuiSelect-select, & .MuiDataGrid-filterFormOperatorInput .MuiSelect-select':
      compactFont,
    '& .MuiDataGrid-filterFormValueInput .MuiInputBase-input, & .MuiDataGrid-filterFormValueInput .MuiInput-input':
      {
        ...compactFont,
        '&::placeholder': compactPlaceholder,
      },
    '& .MuiDataGrid-filterForm .MuiSelect-root, & .MuiDataGrid-filterForm .MuiInput-root': compactFont,
    '& .MuiDataGrid-filterForm .MuiInputBase-input, & .MuiDataGrid-filterForm .MuiInput-input, & .MuiDataGrid-filterForm .MuiSelect-select':
      compactFont,
    '& .MuiDataGrid-panelFooter .MuiButton-root, & .MuiDataGrid-panelFooter .MuiButtonBase-root': {
      ...compactFont,
      fontWeight: '600 !important',
    },
  };
}

/** Shared compact styling for filter form select/input primitives (panel only). */
function getExecutiveDataGridFilterControlSlotProps() {
  const compactFont = getExecutiveDataGridCompactFontSx(true);
  const compactMenuItemSx = {
    ...compactFont,
    minHeight: '32px !important',
    py: '4px !important',
  };

  return {
    baseSelect: {
      sx: {
        fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption} !important`,
        '& .MuiSelect-select, & .MuiInputBase-input, & .MuiInput-input': compactFont,
      },
      MenuProps: {
        sx: {
          '& .MuiMenuItem-root': compactMenuItemSx,
        },
      },
    },
    baseTextField: {
      sx: {
        '& .MuiInputBase-input, & .MuiInput-input': {
          ...compactFont,
          '&::placeholder': {
            ...compactFont,
            opacity: '1 !important',
          },
        },
      },
    },
  } as const;
}

/** Panel popover typography — filter form, columns management, footer actions. */
export function getExecutiveDataGridPanelMenuSx(): SxProps<Theme> {
  const compactFont = getExecutiveDataGridCompactFontSx(true);
  const compactLabel = {
    ...compactFont,
    fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta} !important`,
    fontWeight: '600 !important',
    letterSpacing: '0.04em',
    textTransform: 'uppercase' as const,
  };

  return {
    '&.executive-data-grid-panel .MuiPaper-root .MuiDataGrid-columnsManagement .MuiFormControlLabel-root': {
      ...compactFont,
      minHeight: '32px !important',
      paddingTop: '4px !important',
      paddingBottom: '4px !important',
    },
    '&.executive-data-grid-panel .MuiPaper-root .MuiDataGrid-columnsManagement .MuiFormControlLabel-root .MuiTypography-root':
      compactFont,
    '&.executive-data-grid-panel .MuiPaper-root .MuiDataGrid-columnsManagementFooter .MuiFormControlLabel-root':
      compactFont,
    '&.executive-data-grid-panel .MuiPaper-root .MuiDataGrid-columnsManagementFooter .MuiFormControlLabel-root .MuiTypography-root':
      compactFont,
    '&.executive-data-grid-panel .MuiPaper-root .MuiDataGrid-columnsManagementFooter .MuiFormControlLabel-label':
      compactFont,
    '&.executive-data-grid-panel .MuiPaper-root .MuiDataGrid-columnsManagementFooter .MuiButtonBase-root, &.executive-data-grid-panel .MuiPaper-root .MuiDataGrid-columnsManagementFooter .MuiButton-root':
      {
        ...compactFont,
        fontWeight: '600 !important',
        minHeight: 'unset !important',
        padding: '4px 8px !important',
        textTransform: 'none !important',
      },
    '&.executive-data-grid-panel .MuiDataGrid-columnsManagementFooter .MuiFormControlLabel-root, &.executive-data-grid-panel .MuiDataGrid-columnsManagementFooter .MuiFormControlLabel-label, &.executive-data-grid-panel .MuiDataGrid-columnsManagementFooter .MuiButton-root, &.executive-data-grid-panel .MuiDataGrid-columnsManagementFooter .MuiButtonBase-root':
      compactFont,
    '&.executive-data-grid-panel .MuiPaper-root .MuiDataGrid-columnsManagementHeader .MuiInputBase-input':
      compactFont,
    '& .MuiDataGrid-columnsManagement .MuiFormControlLabel-root .MuiTypography-root': compactFont,
    '& .MuiDataGrid-filterForm .MuiInputBase-input, & .MuiDataGrid-filterForm .MuiInput-input, & .MuiDataGrid-filterForm .MuiSelect-select, & .MuiDataGrid-filterForm .MuiNativeSelect-select':
      compactFont,
    '& .MuiDataGrid-filterFormColumnInput .MuiSelect-select, & .MuiDataGrid-filterFormOperatorInput .MuiSelect-select':
      compactFont,
    '& .MuiDataGrid-filterFormValueInput .MuiInputBase-input, & .MuiDataGrid-filterFormValueInput .MuiInput-input':
      {
        ...compactFont,
        '&::placeholder': {
          ...compactFont,
          opacity: '1 !important',
        },
      },
    '& .MuiDataGrid-filterForm .MuiSelect-root, & .MuiDataGrid-filterForm .MuiInput-root, & .MuiDataGrid-filterForm .MuiInputBase-root':
      compactFont,
    '& .MuiDataGrid-filterForm .MuiFormLabel-root, & .MuiDataGrid-filterForm .MuiInputLabel-root': compactLabel,
    '& .MuiDataGrid-filterForm .MuiTypography-root': compactFont,
    '& .MuiDataGrid-panelFooter .MuiButton-root': {
      ...compactFont,
      fontWeight: '600 !important',
    },
    '& .MuiFormControlLabel-label': compactFont,
    '& .MuiInputBase-input': compactFont,
  };
}

/** Menu popover typography — density selector, export menu. */
export function getExecutiveDataGridMenuPopperSx(): SxProps<Theme> {
  const menuItemSx = {
    ...getExecutiveDataGridCompactFontSx(true),
    minHeight: '32px !important',
    py: '4px !important',
  };

  return {
    '&.executive-data-grid-menu.MuiDataGrid-menu .MuiList-root .MuiMenuItem-root': menuItemSx,
    '&.executive-data-grid-menu .MuiList-root .MuiMenuItem-root .MuiListItemText-root .MuiTypography-root': menuItemSx,
    '&.MuiDataGrid-menu .MuiList-root .MuiMenuItem-root': menuItemSx,
    '& .MuiMenuItem-root': menuItemSx,
    '& .MuiList-root .MuiMenuItem-root': menuItemSx,
  };
}

/** Pagination rows-per-page select + portaled menu options. */
function getExecutiveDataGridPaginationSlotProps() {
  const compactFont = getExecutiveDataGridCompactFontSx(true);
  const compactMenuItemSx = {
    ...compactFont,
    minHeight: '32px !important',
    py: '4px !important',
  };

  return {
    pagination: {
      SelectProps: {
        sx: {
          fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption} !important`,
          '& .MuiSelect-select': compactFont,
        },
        MenuProps: {
          PaperProps: {
            className: 'executive-data-grid-pagination-menu',
            sx: {
              '& .MuiMenuItem-root': compactMenuItemSx,
              '& .MuiList-root .MuiMenuItem-root': compactMenuItemSx,
            },
          },
        },
      },
    },
  } as const;
}

/** Slot props for portaled DataGrid panels/menus on executive grids. */
export function getExecutiveDataGridSlotProps() {
  const filterControls = getExecutiveDataGridFilterControlSlotProps();
  const pagination = getExecutiveDataGridPaginationSlotProps();

  return {
    ...filterControls,
    ...pagination,
    filterPanel: {
      sx: getExecutiveDataGridFilterPanelSx(),
    },
    panel: {
      className: 'executive-data-grid-panel',
      sx: getExecutiveDataGridPanelMenuSx(),
    },
    basePopper: {
      className: 'executive-data-grid-menu',
      sx: getExecutiveDataGridMenuPopperSx(),
    },
  } as const;
}

/** MUI `classes` map — applies executive panel/menu class names on portaled nodes. */
export function getExecutiveDataGridClasses() {
  return {
    root: 'executive-data-grid',
    panel: 'executive-data-grid-panel',
    menu: 'executive-data-grid-menu',
  } as const;
}

export function mergeExecutiveDataGridClasses<T extends Record<string, string> | undefined>(classes?: T) {
  const executive = getExecutiveDataGridClasses();

  return {
    ...executive,
    ...classes,
    root: [executive.root, classes?.root].filter(Boolean).join(' '),
    panel: [executive.panel, classes?.panel].filter(Boolean).join(' '),
    menu: [executive.menu, classes?.menu].filter(Boolean).join(' '),
  };
}

export function mergeExecutiveDataGridSlotProps<T extends Record<string, unknown>>(slotProps: T) {
  const executive = getExecutiveDataGridSlotProps();
  const panelSlot = slotProps.panel as { className?: string; sx?: SxProps<Theme> } | undefined;
  const basePopperSlot = slotProps.basePopper as { className?: string; sx?: SxProps<Theme> } | undefined;
  const filterPanelSlot = slotProps.filterPanel as { sx?: SxProps<Theme> } | undefined;
  const baseSelectSlot = slotProps.baseSelect as
    | { sx?: SxProps<Theme>; MenuProps?: { sx?: SxProps<Theme> } }
    | undefined;
  const baseTextFieldSlot = slotProps.baseTextField as { sx?: SxProps<Theme> } | undefined;
  const paginationSlot = slotProps.pagination as
    | { SelectProps?: { sx?: SxProps<Theme>; MenuProps?: { PaperProps?: { className?: string; sx?: SxProps<Theme> } } } }
    | undefined;

  return {
    ...executive,
    ...slotProps,
    filterPanel: {
      ...executive.filterPanel,
      ...filterPanelSlot,
      sx: {
        ...executive.filterPanel.sx,
        ...(filterPanelSlot?.sx ?? {}),
      },
    },
    baseSelect: {
      ...executive.baseSelect,
      ...baseSelectSlot,
      sx: {
        ...executive.baseSelect.sx,
        ...(baseSelectSlot?.sx ?? {}),
      },
      MenuProps: {
        ...executive.baseSelect.MenuProps,
        ...baseSelectSlot?.MenuProps,
        sx: {
          ...executive.baseSelect.MenuProps?.sx,
          ...(baseSelectSlot?.MenuProps?.sx ?? {}),
        },
      },
    },
    baseTextField: {
      ...executive.baseTextField,
      ...baseTextFieldSlot,
      sx: {
        ...executive.baseTextField.sx,
        ...(baseTextFieldSlot?.sx ?? {}),
      },
    },
    pagination: {
      ...executive.pagination,
      ...paginationSlot,
      SelectProps: {
        ...executive.pagination.SelectProps,
        ...paginationSlot?.SelectProps,
        sx: {
          ...executive.pagination.SelectProps?.sx,
          ...(paginationSlot?.SelectProps?.sx ?? {}),
        },
        MenuProps: {
          ...executive.pagination.SelectProps?.MenuProps,
          ...paginationSlot?.SelectProps?.MenuProps,
          PaperProps: {
            ...executive.pagination.SelectProps?.MenuProps?.PaperProps,
            ...paginationSlot?.SelectProps?.MenuProps?.PaperProps,
            className: [
              executive.pagination.SelectProps?.MenuProps?.PaperProps?.className,
              paginationSlot?.SelectProps?.MenuProps?.PaperProps?.className,
            ]
              .filter(Boolean)
              .join(' ') || undefined,
            sx: {
              ...executive.pagination.SelectProps?.MenuProps?.PaperProps?.sx,
              ...(paginationSlot?.SelectProps?.MenuProps?.PaperProps?.sx ?? {}),
            },
          },
        },
      },
    },
    panel: {
      ...executive.panel,
      ...panelSlot,
      className: [executive.panel.className, panelSlot?.className].filter(Boolean).join(' ') || undefined,
      sx: {
        ...executive.panel.sx,
        ...(panelSlot?.sx ?? {}),
      },
    },
    basePopper: {
      ...executive.basePopper,
      ...basePopperSlot,
      className: [executive.basePopper.className, basePopperSlot?.className].filter(Boolean).join(' ') || undefined,
      sx: {
        ...executive.basePopper.sx,
        ...(basePopperSlot?.sx ?? {}),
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

  const executiveGridPanelLabelSx = {
    ...executiveGridControlFontSx,
    fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
    fontWeight: 600,
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
  } as const;

  return {
    '& .MuiDataGrid-toolbarContainer': {
      minHeight: 'unset',
      /* padding: '0 !important', */
      '& .MuiGrid-container': {
        padding: '0 !important',
      },
      '& .executive-toolbar-search-form': {
        flex: '0 0 auto',
        minWidth: EXECUTIVE_TOOLBAR_SEARCH_WIDTH,
        width: EXECUTIVE_TOOLBAR_SEARCH_WIDTH,
      },
      '& .executive-toolbar-search-form .MuiFormControl-root': {
        minWidth: '100%',
        width: '100%',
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
    '& .MuiDataGrid-panelContent': {
      '& .MuiFormLabel-root, & .MuiInputLabel-root': executiveGridPanelLabelSx,
      '& .MuiInputBase-input, & .MuiSelect-select, & .MuiNativeSelect-select, & .MuiTypography-root, & .MuiFormControlLabel-label':
        {
          ...executiveGridControlFontSx,
          fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption} !important`,
        },
      '& .MuiButton-root': {
        ...executiveGridControlFontSx,
        fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption} !important`,
        fontWeight: 600,
      },
      '& .MuiDataGrid-filterFormColumnInput, & .MuiDataGrid-filterFormOperatorInput, & .MuiDataGrid-filterFormValueInput':
        executiveGridControlFontSx,
      '& .MuiDataGrid-columnsPanelRow': executiveGridControlFontSx,
      '& .MuiDataGrid-panelFooter': executiveGridControlFontSx,
    },
    '& .MuiDataGrid-columnsManagement .MuiFormControlLabel-root .MuiTypography-root': {
      ...executiveGridControlFontSx,
      fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption} !important`,
    },
    '& .MuiDataGrid-menu .MuiList-root .MuiMenuItem-root, & .MuiDataGrid-menuList .MuiMenuItem-root': {
      ...executiveGridControlFontSx,
      fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption} !important`,
      minHeight: '32px !important',
      py: '4px !important',
    },
    '& .MuiDataGrid-overlayWrapper': {
      '& svg': {
        height: 80,
        width: 96,
      },
      '& .MuiTypography-h5, & .MuiTypography-h6': {
        color: theme.palette.primary.main,
        fontFamily: DIH_FONT_FAMILY,
        fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption} !important`,
        fontWeight: '700 !important',
        letterSpacing: '0.04em',
        lineHeight: '1.25 !important',
        textTransform: 'uppercase',
      },
      '& .MuiTypography-body2': {
        color: theme.palette.text.secondary,
        fontFamily: DIH_FONT_FAMILY,
        fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta} !important`,
        fontWeight: '500 !important',
        lineHeight: '1.25 !important',
      },
    },
    '& .MuiDataGrid-footerContainer': {
      minHeight: 40,
      '& .MuiTablePagination-toolbar': {
        minHeight: '40px !important',
        pl: 1,
      },
      '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
        ...executiveGridControlFontSx,
        color: theme.palette.text.secondary,
        fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption} !important`,
        fontWeight: '500 !important',
        m: 0,
      },
      '& .MuiTablePagination-select, & .MuiTablePagination-input': {
        ...executiveGridControlFontSx,
        fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption} !important`,
        fontWeight: '500 !important',
      },
      '& .MuiInputBase-input, & .MuiSelect-select': {
        ...executiveGridControlFontSx,
        fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption} !important`,
        fontWeight: '500 !important',
      },
      '& .MuiInputBase-root': {
        ...executiveGridControlFontSx,
        fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption} !important`,
        marginLeft: '4px !important',
        marginRight: '8px !important',
      },
      '& .MuiTablePagination-actions .MuiIconButton-root': {
        padding: '4px !important',
        '& .MuiSvgIcon-root': {
          fontSize: '1rem !important',
        },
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

/** Compact typography for top-nav notification / account popovers. */
export const executiveHeaderPopoverTitleSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  fontWeight: 700,
  letterSpacing: '0.08em',
  lineHeight: 1.3,
  textTransform: 'uppercase',
} as const;

export const executiveHeaderPopoverBodySx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  fontWeight: 500,
  lineHeight: 1.4,
} as const;

export const executiveHeaderPopoverMetaSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
  fontWeight: 500,
  lineHeight: 1.35,
} as const;

export const executiveHeaderPopoverLinkSx = {
  ...executiveHeaderPopoverBodySx,
  fontWeight: 600,
  textDecoration: 'none',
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

const EXECUTIVE_DRAWER_FIELD_PADDING_X = 12;

const executiveDrawerLabelSx = {
  ...executiveDrawerCompactControlFontSx,
  color: 'text.secondary',
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
  fontWeight: 600,
  letterSpacing: '0.02em',
  lineHeight: 1.2,
  transformOrigin: 'top left',
  transform: `translate(${EXECUTIVE_DRAWER_FIELD_PADDING_X}px, 16px) scale(1)`,
  '&.MuiInputLabel-shrink': {
    transform: `translate(${EXECUTIVE_DRAWER_FIELD_PADDING_X}px, 8px) scale(0.92)`,
  },
} as const;

const executiveDrawerFilledInputRootSx = {
  minHeight: 40,
  pt: 1.25,
  pb: 0.625,
  px: 0,
  ...executiveDrawerFieldInputSx,
  '& .MuiInputBase-input': {
    ...executiveDrawerCompactControlFontSx,
    boxSizing: 'border-box',
    marginTop: '8px',
    paddingTop: '8px',
    paddingBottom: '4px',
    paddingLeft: `${EXECUTIVE_DRAWER_FIELD_PADDING_X}px`,
    paddingRight: `${EXECUTIVE_DRAWER_FIELD_PADDING_X}px`,
  },
  '&.MuiInputBase-multiline': {
    alignItems: 'flex-start',
    pt: 1.5,
    pb: 1,
    px: 0,
  },
} as const;

/** Filled drawer TextField styling — matches Triage / executive drawer forms. */
export const executiveDrawerTextFieldSx = {
  '& .MuiFilledInput-root': executiveDrawerFilledInputRootSx,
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

/** Filled drawer Autocomplete styling — matches executive drawer TextFields. */
export const executiveDrawerAutocompleteSx = {
  '& .MuiFilledInput-root': executiveDrawerFilledInputRootSx,
  '& .MuiInputLabel-root': executiveDrawerLabelSx,
  '&.MuiAutocomplete-root': {
    '&.Mui-focused': {
      '& .MuiFormLabel-root.Mui-focused': {
        color: 'primary.main',
      },
    },
  },
} as const;

const executiveDrawerTagsFilledInputRootSx = {
  minHeight: 40,
  alignItems: 'center',
  display: 'flex',
  flexWrap: 'wrap',
  gap: 0.5,
  pt: '9px !important',
  pb: '9px !important',
  pl: `${EXECUTIVE_DRAWER_FIELD_PADDING_X}px !important`,
  pr: `${EXECUTIVE_DRAWER_FIELD_PADDING_X}px !important`,
  ...executiveDrawerFieldInputSx,
  '&:before, &:after': {
    borderBottom: 'none',
  },
  '& .MuiInputAdornment-root.MuiInputAdornment-positionStart': {
    alignItems: 'center',
    alignSelf: 'center',
    display: 'flex',
    flexWrap: 'wrap',
    gap: 0.5,
    height: 'auto',
    margin: 0,
    maxHeight: 'none',
    mr: 0.5,
  },
  '& .MuiAutocomplete-input': {
    ...executiveDrawerCompactControlFontSx,
    boxSizing: 'border-box',
    margin: '0 !important',
    padding: '0 !important',
    minWidth: 72,
    minHeight: 20,
    flexGrow: 1,
    height: 'auto',
    lineHeight: 1.25,
    alignSelf: 'center',
  },
  '& .MuiAutocomplete-input::placeholder': {
    color: 'text.disabled',
    opacity: 1,
  },
  '& .MuiChip-root, & .MuiAutocomplete-tag': {
    height: 22,
    margin: '0 !important',
    maxWidth: '100%',
    borderRadius: '6px',
    '& .MuiChip-label': {
      ...executiveDrawerCompactControlFontSx,
      fontWeight: 600,
      lineHeight: 1.2,
      px: 0.75,
    },
    '& .MuiChip-deleteIcon': {
      fontSize: '0.875rem',
      margin: '0 2px 0 -2px',
    },
  },
} as const;

/** Multi-select chip Autocomplete for drawer sections with external labels (no floating label). */
export const executiveDrawerTagsAutocompleteSx = {
  '& .MuiFilledInput-root': executiveDrawerTagsFilledInputRootSx,
  '&.MuiAutocomplete-root': {
    '&.Mui-focused': {
      '& .MuiFormLabel-root.Mui-focused': {
        color: 'primary.main',
      },
    },
  },
} as const;

const executiveDrawerInlineFilledInputRootSx = {
  minHeight: 40,
  alignItems: 'center',
  display: 'flex',
  pt: '9px !important',
  pb: '9px !important',
  pl: `${EXECUTIVE_DRAWER_FIELD_PADDING_X}px !important`,
  pr: `${EXECUTIVE_DRAWER_FIELD_PADDING_X}px !important`,
  ...executiveDrawerFieldInputSx,
  '&:before, &:after': {
    borderBottom: 'none',
  },
  '& .MuiInputBase-input': {
    ...executiveDrawerCompactControlFontSx,
    boxSizing: 'border-box',
    margin: '0 !important',
    padding: '0 !important',
    height: 'auto',
    lineHeight: 1.25,
  },
  '& .MuiInputBase-input::placeholder': {
    ...executiveDrawerCompactControlFontSx,
    color: 'text.secondary',
    opacity: 1,
  },
  '&.MuiInputBase-multiline': {
    alignItems: 'flex-start',
    pt: '10px !important',
    pb: '10px !important',
    '& .MuiInputBase-input': {
      lineHeight: 1.35,
      minHeight: 40,
      padding: '0 !important',
    },
  },
} as const;

/** Drawer TextField with external label — centered placeholder, no floating label overlap. */
export const executiveDrawerInlineTextFieldSx = {
  '& .MuiFilledInput-root': executiveDrawerInlineFilledInputRootSx,
  '& .MuiOutlinedInput-notchedOutline': {
    borderStyle: 'solid',
  },
  '&.MuiTextField-root .MuiInputBase-root:hover': {
    borderColor: 'neutral.200',
  },
  '& .MuiInputBase-root': {
    overflow: 'hidden',
  },
} as const;

/** Drawer Autocomplete with external label — matches inline TextFields. */
export const executiveDrawerInlineAutocompleteSx = {
  '& .MuiFilledInput-root': executiveDrawerInlineFilledInputRootSx,
  '&.MuiAutocomplete-root': {
    '&.Mui-focused': {
      '& .MuiFormLabel-root.Mui-focused': {
        color: 'primary.main',
      },
    },
  },
} as const;

export const executiveDrawerInlineFieldLabelSx = {
  ...executiveDrawerCompactControlFontSx,
  color: 'text.secondary',
  display: 'block',
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
  fontWeight: 600,
  letterSpacing: '0.02em',
  mb: 0.5,
} as const;

export const drawerNestedPanelSx = {
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: '8px',
  p: 1.25,
} as const;

export const executiveDrawerAutocompleteListboxProps = {
  sx: {
    '& .MuiAutocomplete-option': {
      ...executiveDrawerCompactControlFontSx,
      fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
      minHeight: 32,
      py: 0.5,
    },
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

export const executiveFilterSelectControlFontSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  fontWeight: 500,
  lineHeight: 1.25,
} as const;

const executiveFilterSelectValueSx = {
  fontFamily: `${DIH_FONT_FAMILY} !important`,
  fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption} !important`,
  fontWeight: '500 !important',
  lineHeight: '1.25 !important',
} as const;

export const executiveFilterSelectLabelSx = {
  ...executiveFilterSelectControlFontSx,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
  fontWeight: 700,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
} as const;

/** External label above compact filter controls — avoids outlined notch misalignment. */
export const executiveFilterExternalLabelSx = {
  ...executiveFilterSelectControlFontSx,
  color: 'text.secondary',
  display: 'block',
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
  fontWeight: 700,
  letterSpacing: '0.06em',
  mb: 0.5,
  textTransform: 'uppercase',
} as const;

const executiveFilterOutlinedRootSx = {
  bgcolor: 'background.paper',
  borderRadius: '8px',
  minHeight: 36,
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: 'divider',
    top: 0,
    '& legend': {
      display: 'none',
    },
  },
  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: 'neutral.400',
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderWidth: '1px',
    borderColor: 'primary.main',
  },
} as const;

export const executiveFilterSelectSx = {
  width: '100%',
  ...executiveFilterSelectControlFontSx,
  '& .MuiSelect-select': {
    ...executiveFilterSelectValueSx,
    alignItems: 'center',
    display: 'flex',
    minHeight: 'unset !important',
    py: '8px !important',
    px: '14px !important',
  },
  '& .MuiOutlinedInput-input': executiveFilterSelectValueSx,
  '& .MuiInputBase-input': executiveFilterSelectValueSx,
  '& .MuiOutlinedInput-root': executiveFilterOutlinedRootSx,
  '& .MuiSelect-icon': {
    color: 'text.secondary',
    fontSize: '0.75rem !important',
    right: 8,
  },
} as const;

export const executiveFilterSelectMenuProps = {
  PaperProps: {
    sx: {
      '& .MuiMenuItem-root': {
        ...executiveFilterSelectControlFontSx,
        fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption} !important`,
        minHeight: 32,
        py: 0.5,
      },
    },
  },
} as const;

export const executiveFilterOutlinedFieldSx = {
  width: '100%',
  ...executiveFilterSelectControlFontSx,
  '& .MuiOutlinedInput-input': {
    ...executiveFilterSelectValueSx,
    py: 0.875,
    px: '14px',
  },
  '& .MuiInputBase-input': executiveFilterSelectValueSx,
  '& .MuiOutlinedInput-root': executiveFilterOutlinedRootSx,
} as const;

export const executiveAdvancedFiltersTabsSx = {
  borderBottom: '1px solid',
  borderColor: 'divider',
  minHeight: 36,
  '& .MuiTab-root': {
    fontFamily: DIH_FONT_FAMILY,
    fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
    fontWeight: 600,
    letterSpacing: '0.02em',
    lineHeight: 1.25,
    minHeight: 36,
    px: 1.5,
    textTransform: 'none',
  },
} as const;

/** Advanced filter panel (Contacts, Atlas, etc.) — compact executive typography and controls. */
export function getExecutiveAdvancedFiltersPanelSx(theme: Theme): SxProps<Theme> {
  const isDark = theme.palette.mode === 'dark';
  const searchFill = isDark
    ? alpha(theme.palette.common.white, 0.06)
    : alpha(theme.palette.common.black, 0.04);

  return {
    border: '1px solid',
    borderColor: 'divider',
    borderRadius: '12px',
    boxShadow: getElevatedCardShadow(theme),
    overflow: 'hidden',
    '& .MuiCardContent-root': {
      p: 1.5,
      '&:last-child': { pb: 1 },
    },
    '& .MuiTabs-root': executiveAdvancedFiltersTabsSx,
    '& .MuiAccordionSummary-root': {
      minHeight: '32px !important',
      px: '4px !important',
      '&.Mui-expanded': {
        minHeight: '32px !important',
      },
    },
    '& .MuiAccordionDetails-root': {
      px: '0 !important',
      py: 0,
    },
    '& .MuiTypography-button, & .MuiTypography-subtitle2, & .MuiFormControlLabel-label': {
      fontFamily: DIH_FONT_FAMILY,
      fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption} !important`,
      fontWeight: '600 !important',
      lineHeight: '1.25 !important',
    },
    '& .MuiTypography-body2': {
      fontFamily: DIH_FONT_FAMILY,
      fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption} !important`,
      lineHeight: '1.25 !important',
    },
    '& .MuiFormControlLabel-root': {
      height: 28,
      mr: 0,
      py: 0,
    },
    '& .MuiCheckbox-root': {
      p: 0.5,
    },
    '& .MuiChip-root': {
      height: 22,
      minWidth: 36,
      borderColor: 'primary.main',
      bgcolor: 'background.paper',
      '& .MuiChip-label': {
        fontFamily: DIH_FONT_FAMILY,
        fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta} !important`,
        fontWeight: 600,
        lineHeight: 1.25,
        px: 0.75,
      },
    },
    '& .MuiOutlinedInput-root': {
      bgcolor: searchFill,
      borderRadius: '8px',
      fontFamily: DIH_FONT_FAMILY,
      fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.search,
      height: 36,
      width: '100%',
      '& fieldset': { border: 'none' },
      '&:hover fieldset': { border: 'none' },
      '&.Mui-focused fieldset': {
        border: `1px solid ${theme.palette.primary.main}`,
      },
      '& .MuiOutlinedInput-input': {
        fontFamily: DIH_FONT_FAMILY,
        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.search,
        fontWeight: 500,
        py: 0.75,
        '&::placeholder': {
          color: theme.palette.text.secondary,
          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.search,
          opacity: 1,
        },
      },
    },
    '& .MuiInputAdornment-root .svg-inline--fa': {
      fontSize: 12,
    },
    '& .MuiSvgIcon-root': {
      fontSize: '12px !important',
    },
    '& .MuiCardActions-root .MuiButton-root': {
      ...executiveDrawerActionButtonSx,
      fontSize: `${EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption} !important`,
    },
    '& .MuiCardActions-root .MuiButton-text': {
      color: theme.palette.text.secondary,
      fontWeight: 600,
    },
    '& .MuiCardActions-root .MuiButton-contained': {
      boxShadow: 'none',
    },
  };
}

export function getExecutiveAdvancedFiltersSearchInputSx(theme: Theme): SystemStyleObject<Theme> {
  return {
    width: '100%',
    maxWidth: '100%',
    minWidth: 0,
    ...getExecutiveHeaderSearchOutlinedInputSx(theme),
    '& .MuiOutlinedInput-input': {
      py: 0.75,
    },
  };
}
