import { alpha, type Theme } from '@mui/material/styles';
import type { SxProps } from '@mui/system';

import {
  getExecutiveDashboardColors,
  getExecutiveDataGridBodySx,
  getExecutiveDataGridFillHeightSx,
  getExecutiveDataGridHeaderSx,
  getExecutiveDataGridToolbarFooterSx,
  mergeExecutiveDataGridSlotProps,
  mergeExecutiveDataGridClasses,
} from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { EXECUTIVE_DASHBOARD_TYPOGRAPHY } from '@/components/dashboard/page-layout/tokens';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

const ATLAS_CONTACTS_TABLE_MIN_WIDTH = 1180;

/** Executive top-nav title block + page shell padding for full-height contacts grid. */
export const ATLAS_CONTACTS_GRID_VIEWPORT_OFFSET = '130px';

export const atlasContactsGridContainerSx = {
  display: 'flex',
  flexDirection: 'column',
  height: { xs: '70vh', lg: `calc(100vh - ${ATLAS_CONTACTS_GRID_VIEWPORT_OFFSET})` },
  minHeight: 420,
  minWidth: 0,
  width: '100%',
} as const;

/** Stack wrapper when a banner sits above the grid card — same total height as atlasContactsGridContainerSx. */
export const atlasContactsPageGridStackSx = {
  display: 'flex',
  flexDirection: 'column',
  gap: 1.25,
  height: { xs: '70vh', lg: `calc(100vh - ${ATLAS_CONTACTS_GRID_VIEWPORT_OFFSET})` },
  minHeight: 420,
  minWidth: 0,
  width: '100%',
} as const;

/** Flex child that lets the grid fill remaining stack/card height. */
export const atlasContactsGridFillSx = {
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  height: '100%',
  minHeight: 0,
  minWidth: 0,
  width: '100%',
} as const;

export { mergeExecutiveDataGridSlotProps, mergeExecutiveDataGridClasses };

export const atlasContactsCaptionSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.caption,
  lineHeight: 1.4,
} as const;

export const atlasContactsTableCellSx = {
  fontFamily: DIH_FONT_FAMILY,
  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.tableCell,
  lineHeight: 1.4,
} as const;

export function getAtlasContactsGridSx(theme: Theme, extension: SxProps<Theme> = {}): SxProps<Theme> {
  const colors = getExecutiveDashboardColors(theme);
  const listStyles =
    typeof dataGridStylesListView === 'function' ? dataGridStylesListView(theme) : dataGridStylesListView;

  return [
    ...(Array.isArray(listStyles) ? listStyles : [listStyles]),
    {
      minWidth: ATLAS_CONTACTS_TABLE_MIN_WIDTH,
      border: 'none',
      ...getExecutiveDataGridFillHeightSx(),
      ...getExecutiveDataGridHeaderSx(theme),
      ...getExecutiveDataGridBodySx(theme),
      ...getExecutiveDataGridToolbarFooterSx(theme),
      '& .MuiDataGrid-cell': {
        ...atlasContactsTableCellSx,
        alignItems: 'center',
        display: 'flex',
        py: 1,
      },
      '& .MuiDataGrid-row:nth-of-type(even)': {
        bgcolor: colors.tableZebra,
      },
      ...(typeof extension === 'object' && extension !== null && !Array.isArray(extension) ? extension : {}),
    },
  ];
}

export function getAtlasContactsAccentPillSx(theme: Theme, accentColor: string): SxProps<Theme> {
  return {
    bgcolor: theme.palette.mode === 'dark' ? 'transparent' : alpha(accentColor, 0.1),
    borderColor: accentColor,
    borderStyle: 'solid',
    borderWidth: 1,
    color: accentColor,
    fontFamily: DIH_FONT_FAMILY,
    fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
    fontWeight: 700,
    letterSpacing: '0.04em',
    px: 0.75,
    py: 0.2,
  };
}

export function getAtlasContactsOutlinePillSx(theme: Theme, accentColor: string): SxProps<Theme> {
  return {
    bgcolor: theme.palette.mode === 'dark' ? 'transparent' : theme.palette.background.paper,
    borderColor: alpha(accentColor, theme.palette.mode === 'dark' ? 0.72 : 0.4),
    borderStyle: 'solid',
    borderWidth: 1,
    color: accentColor,
    fontFamily: DIH_FONT_FAMILY,
    fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
    fontWeight: 700,
    letterSpacing: '0.04em',
    px: 0.75,
    py: 0.2,
  };
}

export const atlasContactsBorderlessSelectSx = {
  maxWidth: '100%',
  minWidth: 0,
  width: '100%',
  '& .MuiSelect-select': {
    ...atlasContactsTableCellSx,
    display: 'block',
    minWidth: 0,
    overflow: 'hidden',
    pl: 0,
    pr: '28px !important',
    py: 0.5,
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  '& .MuiSelect-icon': {
    color: 'text.secondary',
    fontSize: '0.75rem',
    right: 0,
  },
  '&:before, &:after': {
    display: 'none',
  },
} as const;

export const atlasContactsSelectMenuItemSx = {
  ...atlasContactsTableCellSx,
  minHeight: 36,
  py: 0.75,
} as const;
