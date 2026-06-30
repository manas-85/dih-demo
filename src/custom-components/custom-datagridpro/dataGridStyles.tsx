import { alpha, SxProps, Theme } from '@mui/system';
import { gridClasses } from '@mui/x-data-grid-pro';

import { DIH_COLORS, DIH_TYPOGRAPHY } from '@/theme/dih/tokens';

const DIH_PRIMARY_COLORS = new Set(
  [DIH_COLORS.petrol, DIH_COLORS.teal, DIH_COLORS.navy, DIH_COLORS.darkestTeal].map((c) =>
    c.toLowerCase()
  )
);

/** Shared DIH-aligned DataGrid surface styles (petrol header, card-fill stripes, Arial scale). */
export const getDihDataGridBaseStyles = (theme: Theme): SxProps<Theme> => {
  const primary = theme.palette.primary.main?.toLowerCase() ?? '';
  if (!DIH_PRIMARY_COLORS.has(primary)) {
    return {};
  }

  return {
    border: 'none',
    boxShadow: 'none',
    fontFamily: 'Arial, Helvetica, sans-serif',
    fontSize: DIH_TYPOGRAPHY.dataGridCell,
    '& .MuiDataGrid-columnHeaders': {
      backgroundColor: DIH_COLORS.petrol,
      color: DIH_COLORS.white,
      borderBottom: 'none',
      minHeight: '44px !important',
      maxHeight: '44px !important',
      textTransform: 'none',
    },
    '& .MuiDataGrid-columnHeaderTitle': {
      fontSize: DIH_TYPOGRAPHY.dataGridHeader,
      fontWeight: 700,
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
    },
  };
};

const performanceRowStyles: SxProps = {
  '& .MuiDataGrid-row': {
    contentVisibility: 'auto',
    containIntrinsicSize: '0 52px',
  },
};

const focusStyles: SxProps = {
  [`& .${gridClasses.columnHeader}, & .${gridClasses.cell}`]: {
    outline: 'transparent',
  },
  [`& .${gridClasses.columnHeader}:focus-within, & .${gridClasses.cell}:focus-within`]: {
    outline: 'none',
  },
};

const optionCellStyles: SxProps = {
  '& .MuiDataGrid-row .option-cell .MuiIconButton-root': {
    opacity: 0,
  },
  '& .MuiDataGrid-row:hover .option-cell .MuiIconButton-root, & .MuiDataGrid-row.Mui-hovered .option-cell .MuiIconButton-root':
    {
      opacity: 1,
    },
};

const mergeStyles = (...styles: SxProps[]): SxProps => styles;

export const dataGridStylesListView: SxProps<Theme> = (theme) =>
  mergeStyles(performanceRowStyles, focusStyles, optionCellStyles, getDihDataGridBaseStyles(theme), {
    '& .MuiDataGrid-columnHeaders:hover .MuiDataGrid-columnSeparator': {
      visibility: 'hidden',
    },
  });

export const dataGridStylesDrawerFullpage: SxProps<Theme> = (theme) =>
  mergeStyles(performanceRowStyles, focusStyles, optionCellStyles, getDihDataGridBaseStyles(theme), {
    '& .MuiDataGrid-columnSeparator': {
      color: 'transparent',
    },
    '& .MuiDataGrid-toolbarContainer': {
      borderBottom: `1px solid ${DIH_COLORS.divider}`,
    },
  });

export const dataGridStylesDrawerListView: SxProps<Theme> = (theme) =>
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

export const dataGridStylesMediaView: SxProps<Theme> = (theme) =>
  mergeStyles(performanceRowStyles, focusStyles, optionCellStyles, getDihDataGridBaseStyles(theme), {
    '& .MuiDataGrid-columnSeparator': {
      color: 'transparent',
    },
  });

export const dataGridStylesDrawerMediaView: SxProps<Theme> = (theme) =>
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

export const dataGridStylesSummaryView: SxProps<Theme> = (theme) =>
  mergeStyles(performanceRowStyles, focusStyles, optionCellStyles, getDihDataGridBaseStyles(theme), {
    '& .MuiDataGrid-columnSeparator': {
      color: 'transparent',
    },
    '& .MuiDataGrid-row:hover, & .MuiDataGrid-row.Mui-hovered': {
      backgroundColor: alpha(DIH_COLORS.petrol, 0.08),
    },
  });
