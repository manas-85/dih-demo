import type { SxProps, Theme } from '@mui/material/styles';
import { alpha } from '@mui/material/styles';
import { gridClasses } from '@mui/x-data-grid-pro';

import { DIH_COLORS, DIH_TYPOGRAPHY } from '@/theme/dih/tokens';

const DIH_PRIMARY_COLORS = new Set(
  [DIH_COLORS.petrol, DIH_COLORS.teal, DIH_COLORS.navy, DIH_COLORS.darkestTeal].map((c) =>
    c.toLowerCase()
  )
);

/** Shared DIH-aligned DataGrid surface styles (theme primary header, striped rows, Arial scale). */
export const getDihDataGridBaseStyles = (theme: Theme): SxProps<Theme> => {
  const primary = theme.palette.primary.main?.toLowerCase() ?? '';
  if (!DIH_PRIMARY_COLORS.has(primary)) {
    return {};
  }

  const isDark = theme.palette.mode === 'dark';

  return {
    border: 'none',
    boxShadow: 'none',
    fontFamily: 'Arial, Helvetica, sans-serif',
    fontSize: DIH_TYPOGRAPHY.dataGridCell,
    '& .MuiDataGrid-columnHeaders': {
      backgroundColor: isDark ? alpha(theme.palette.common.white, 0.08) : `${theme.palette.primary.main} !important`,
      color: isDark ? theme.palette.text.primary : theme.palette.primary.contrastText,
      borderBottom: 'none',
      minHeight: '44px !important',
      maxHeight: '44px !important',
      textTransform: 'none',
    },
    '& .MuiDataGrid-columnHeadersInner, & .MuiDataGrid-pinnedColumnHeaders': {
      backgroundColor: isDark ? alpha(theme.palette.common.white, 0.08) : `${theme.palette.primary.main} !important`,
    },
    '& .MuiDataGrid-columnHeader': {
      backgroundColor: isDark ? alpha(theme.palette.common.white, 0.08) : `${theme.palette.primary.main} !important`,
      color: isDark ? theme.palette.text.primary : theme.palette.primary.contrastText,
    },
    '& .MuiDataGrid-columnHeaderTitle': {
      fontSize: DIH_TYPOGRAPHY.dataGridHeader,
      fontWeight: 700,
    },
    '& .MuiDataGrid-columnSeparator': {
      color: 'transparent',
    },
    '& .MuiDataGrid-cell': {
      color: theme.palette.text.primary,
      fontSize: DIH_TYPOGRAPHY.dataGridCell,
      borderBottom: `1px solid ${theme.palette.background.paper}`,
      '& .MuiTypography-root': {
        fontSize: DIH_TYPOGRAPHY.dataGridCell,
      },
    },
    '& .MuiDataGrid-row:nth-of-type(even)': {
      backgroundColor: isDark ? alpha(theme.palette.common.white, 0.03) : theme.palette.action.hover,
    },
    '& .MuiDataGrid-row:hover': {
      backgroundColor: alpha(theme.palette.primary.main, isDark ? 0.12 : 0.06),
    },
    '& .MuiDataGrid-footerContainer': {
      borderTop: `1px solid ${theme.palette.divider}`,
    },
    '& .MuiDataGrid-toolbarContainer': {
      borderBottom: `1px solid ${theme.palette.divider}`,
    },
  };
};

const performanceRowStyles: SxProps<Theme> = {
  '& .MuiDataGrid-row': {
    contentVisibility: 'auto',
    containIntrinsicSize: '0 52px',
  },
};

const focusStyles: SxProps<Theme> = {
  [`& .${gridClasses.columnHeader}, & .${gridClasses.cell}`]: {
    outline: 'transparent',
  },
  [`& .${gridClasses.columnHeader}:focus-within, & .${gridClasses.cell}:focus-within`]: {
    outline: 'none',
  },
};

const optionCellStyles: SxProps<Theme> = {
  '& .MuiDataGrid-row .option-cell .MuiIconButton-root': {
    opacity: 0,
  },
  '& .MuiDataGrid-row:hover .option-cell .MuiIconButton-root, & .MuiDataGrid-row.Mui-hovered .option-cell .MuiIconButton-root':
    {
      opacity: 1,
    },
};

const mergeStyles = (...styles: SxProps<Theme>[]): SxProps<Theme> => styles as SxProps<Theme>;

export const dataGridStylesListView = (theme: Theme): SxProps<Theme> =>
  mergeStyles(performanceRowStyles, focusStyles, optionCellStyles, getDihDataGridBaseStyles(theme), {
    '& .MuiDataGrid-columnHeaders:hover .MuiDataGrid-columnSeparator': {
      visibility: 'visible',
    },
  });

export const dataGridStylesDrawerFullpage = (theme: Theme): SxProps<Theme> =>
  mergeStyles(performanceRowStyles, focusStyles, optionCellStyles, getDihDataGridBaseStyles(theme), {
    '& .MuiDataGrid-columnSeparator': {
      color: 'transparent',
    },
    '& .MuiDataGrid-toolbarContainer': {
      borderBottom: `1px solid ${DIH_COLORS.divider}`,
    },
  });

export const dataGridStylesDrawerListView = (theme: Theme): SxProps<Theme> =>
  mergeStyles(performanceRowStyles, focusStyles, optionCellStyles, getDihDataGridBaseStyles(theme), {
    '& .MuiDataGrid-columnSeparator': {
      color: 'transparent',
    },
    '& .MuiDataGrid-toolbarContainer': {
      px: 2,
      pt: 0,
      borderBottom: `1px solid ${DIH_COLORS.divider}`,
    },
  });

export const dataGridStylesMediaView = (theme: Theme): SxProps<Theme> =>
  mergeStyles(performanceRowStyles, focusStyles, optionCellStyles, getDihDataGridBaseStyles(theme), {
    '& .MuiDataGrid-columnSeparator': {
      color: 'transparent',
    },
  });

export const dataGridStylesDrawerMediaView = (theme: Theme): SxProps<Theme> =>
  mergeStyles(performanceRowStyles, focusStyles, optionCellStyles, getDihDataGridBaseStyles(theme), {
    '& .MuiDataGrid-columnSeparator': {
      color: 'transparent',
    },
    '& .MuiDataGrid-toolbarContainer': {
      px: 2,
      pt: 0,
      borderBottom: `1px solid ${DIH_COLORS.divider}`,
    },
  });

export const dataGridStylesSummaryView = (theme: Theme): SxProps<Theme> =>
  mergeStyles(performanceRowStyles, focusStyles, optionCellStyles, getDihDataGridBaseStyles(theme), {
    '& .MuiDataGrid-columnSeparator': {
      color: 'transparent',
    },
    '& .MuiDataGrid-row:hover, & .MuiDataGrid-row.Mui-hovered': {
      backgroundColor: alpha(DIH_COLORS.petrol, 0.08),
    },
  });
