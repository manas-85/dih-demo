import { SxProps } from '@mui/system';
import { gridClasses } from '@mui/x-data-grid-pro';

export const dataGridStylesListView: SxProps = {
  // 🚀 PERFORMANCE: Skip layout/paint for off-screen rows (10x faster for large grids)
  // content-visibility: auto tells browser to skip rendering rows not in viewport
  // contain-intrinsic-size provides estimated height to prevent layout shifts during scroll
  '& .MuiDataGrid-row': {
    contentVisibility: 'auto',
    containIntrinsicSize: '0 52px', // Standard density row height
  },
  [`& .${gridClasses.columnHeader}, & .${gridClasses.cell}`]: {
    outline: 'transparent',
  },
  [`& .${gridClasses.columnHeader}:focus-within, & .${gridClasses.cell}:focus-within`]: {
    outline: 'none',
  },
  '& .MuiDataGrid-columnSeparator': {
    color: 'neutral.400',
    visibility: 'hidden',
    '& .MuiSvgIcon-root': {
      fontSize: '1rem',
    },
  },
  '& .MuiDataGrid-columnHeaders:hover .MuiDataGrid-columnSeparator': {
    visibility: 'visible',
  },
  /* '& .MuiDataGrid-columnHeaders': {
    borderRadius: 0,
    textTransform: 'uppercase',
    fontSize: 12,
    position: 'sticky',
    top: 78,
    zIndex: 1,
  }, */
  '& .MuiDataGrid-columnHeaderTitle': {
    fontWeight: '600',
  },
  /* '& .MuiDataGrid-footerContainer': {
    position: 'sticky',
    bottom: 0,
  }, */
  /* '& .MuiDataGrid-virtualScroller': {
    overflow: 'hidden',
  }, */
  '& .MuiDataGrid-row .option-cell .MuiIconButton-root': {
    opacity: 0,
  },
  '& .MuiDataGrid-row:hover .option-cell .MuiIconButton-root, & .MuiDataGrid-row.Mui-hovered .option-cell .MuiIconButton-root':
    {
      opacity: 1,
    },
  '&.MuiDataGrid-root': {
    //minHeight: 'calc(100dvh - 142px)',
  },
  /* '& .MuiDataGrid-toolbarContainer': {
    position: 'sticky',
    top: 0,
    zIndex: 1,
  }, */
};

export const dataGridStylesDrawerFullpage: SxProps = {
  // 🚀 PERFORMANCE: Skip layout/paint for off-screen rows
  '& .MuiDataGrid-row': {
    contentVisibility: 'auto',
    containIntrinsicSize: '0 52px',
  },
  [`& .${gridClasses.columnHeader}, & .${gridClasses.cell}`]: {
    outline: 'transparent',
  },
  [`& .${gridClasses.columnHeader}:focus-within, & .${gridClasses.cell}:focus-within`]: {
    outline: 'none',
  },
  '& .MuiDataGrid-columnSeparator': {
    color: 'neutral.400',
  },
  '&.MuiDataGrid-root': {
    '& .MuiDataGrid-row:hover, & .MuiDataGrid-row.Mui-hovered,': {
      //backgroundColor: 'transparent',
    },
  },
  '& .MuiDataGrid-toolbarContainer': {
    borderBottom: '1px solid #EFEFEF',
  },
  /* '& .MuiDataGrid-main': {
    px: 2,
    pt: 2,
  }, */
  '& .MuiDataGrid-columnHeaderTitle': {
    fontWeight: '600',
  },

  '& .MuiDataGrid-row .option-cell .MuiIconButton-root': {
    opacity: 0,
  },
  '& .MuiDataGrid-row:hover .option-cell .MuiIconButton-root, & .MuiDataGrid-row.Mui-hovered .option-cell .MuiIconButton-root':
    {
      opacity: 1,
    },
};

export const dataGridStylesDrawerListView: SxProps = {
  // 🚀 PERFORMANCE: Skip layout/paint for off-screen rows
  '& .MuiDataGrid-row': {
    contentVisibility: 'auto',
    containIntrinsicSize: '0 52px',
  },
  [`& .${gridClasses.columnHeader}, & .${gridClasses.cell}`]: {
    outline: 'transparent',
  },
  [`& .${gridClasses.columnHeader}:focus-within, & .${gridClasses.cell}:focus-within`]: {
    outline: 'none',
  },
  '& .MuiDataGrid-columnSeparator': {
    color: 'neutral.400',
  },
  '& .MuiDataGrid-toolbarContainer': {
    px: 2,
    pt: 0,
  },
  /* '& .MuiDataGrid-columnHeaders': {
    borderRadius: 0,
    textTransform: 'uppercase',
    fontSize: 12,
  }, */
  '& .MuiDataGrid-columnHeaderTitle': {
    fontWeight: '600',
  },
  /* '& .MuiDataGrid-footerContainer': {
    position: 'sticky',
    bottom: 0,
  }, */
  /* '& .MuiDataGrid-virtualScroller': {
    overflow: 'hidden',
  }, */
  '& .MuiDataGrid-row .option-cell .MuiIconButton-root': {
    opacity: 0,
  },
  '& .MuiDataGrid-row:hover .option-cell .MuiIconButton-root, & .MuiDataGrid-row.Mui-hovered .option-cell .MuiIconButton-root':
    {
      opacity: 1,
    },
  /* '&.MuiDataGrid-root': {
    minHeight: 'calc(100dvh - 148px)',
    minWidth: '100%',
    border: 'none',
  },
  '& .MuiDataGrid-toolbarContainer': {
    position: 'sticky',
    top: 0,
    zIndex: 1,
  }, */
};

export const dataGridStylesMediaView: SxProps = {
  // 🚀 PERFORMANCE: Skip layout/paint for off-screen rows
  '& .MuiDataGrid-row': {
    contentVisibility: 'auto',
    containIntrinsicSize: '0 52px',
  },
  [`& .${gridClasses.columnHeader}, & .${gridClasses.cell}`]: {
    outline: 'transparent',
  },
  [`& .${gridClasses.columnHeader}:focus-within, & .${gridClasses.cell}:focus-within`]: {
    outline: 'none',
  },
  '& .MuiDataGrid-columnSeparator': {
    color: 'neutral.400',
  },
  /* '& .MuiDataGrid-columnHeaders': {
    borderRadius: 0,
    position: 'sticky',
    top: 78,
    zIndex: 1,
    textTransform: 'uppercase',
    fontSize: 12,
    minHeight: '39px !important',
    maxHeight: '39px !important',
    lineHeight: '39px !important',
  }, */
  '& .MuiDataGrid-columnHeaderTitle': {
    fontWeight: '600',
  },
  /* '& .MuiDataGrid-footerContainer': {
    position: 'sticky',
    bottom: 0,
  },
  '& .MuiDataGrid-virtualScroller': {
    overflow: 'hidden',
  }, */
  '& .MuiDataGrid-row .option-cell .MuiIconButton-root': {
    opacity: 0,
  },
  /* '& .MuiDataGrid-main': {
    overflow: 'unset',
  }, */
  '& .MuiDataGrid-row:hover .option-cell .MuiIconButton-root, & .MuiDataGrid-row.Mui-hovered .option-cell .MuiIconButton-root':
    {
      opacity: 1,
    },
  /* '&.MuiDataGrid-root': {
    minHeight: 'calc(100dvh - 142px)',
  }, */
  /* '& .MuiDataGrid-toolbarContainer': {
    position: 'sticky',
    top: 0,
    zIndex: 1,
  }, */
};

export const dataGridStylesDrawerMediaView: SxProps = {
  // 🚀 PERFORMANCE: Skip layout/paint for off-screen rows
  '& .MuiDataGrid-row': {
    contentVisibility: 'auto',
    containIntrinsicSize: '0 52px',
  },
  [`& .${gridClasses.columnHeader}, & .${gridClasses.cell}`]: {
    outline: 'transparent',
  },
  [`& .${gridClasses.columnHeader}:focus-within, & .${gridClasses.cell}:focus-within`]: {
    outline: 'none',
  },
  '& .MuiDataGrid-columnSeparator': {
    color: 'neutral.400',
  },
  '& .MuiDataGrid-toolbarContainer': {
    px: 2,
    pt: 0,
  },
  /* '& .MuiDataGrid-columnHeaders': {
    borderRadius: 0,
    textTransform: 'uppercase',
    fontSize: 12,
    minHeight: '39px !important',
    maxHeight: '39px !important',
    lineHeight: '39px !important',
  }, */
  '& .MuiDataGrid-columnHeaderTitle': {
    fontWeight: '600',
  },
  /* '& .MuiDataGrid-footerContainer': {
    position: 'sticky',
    bottom: 0,
  }, */
  /* '& .MuiDataGrid-virtualScroller': {
    overflow: 'hidden',
  }, */
  '& .MuiDataGrid-row .option-cell .MuiIconButton-root': {
    opacity: 0,
  },
  '& .MuiDataGrid-row:hover .option-cell .MuiIconButton-root, & .MuiDataGrid-row.Mui-hovered .option-cell .MuiIconButton-root':
    {
      opacity: 1,
    },
  /* '&.MuiDataGrid-root': {
    minHeight: 'calc(100dvh - 148px)',
    minWidth: '100%',
    border: 'none',
  },
  '& .MuiDataGrid-toolbarContainer': {
    position: 'sticky',
    top: 0,
    zIndex: 1,
  }, */
};

export const dataGridStylesSummaryView: SxProps = {
  // 🚀 PERFORMANCE: Skip layout/paint for off-screen rows
  '& .MuiDataGrid-row': {
    contentVisibility: 'auto',
    containIntrinsicSize: '0 52px',
  },
  [`& .${gridClasses.columnHeader}, & .${gridClasses.cell}`]: {
    outline: 'transparent',
  },
  [`& .${gridClasses.columnHeader}:focus-within, & .${gridClasses.cell}:focus-within`]: {
    outline: 'none',
  },
  '& .MuiDataGrid-columnSeparator': {
    color: 'neutral.400',
  },
  /* '& .MuiDataGrid-columnHeaders': {
    borderRadius: 0,
    textTransform: 'uppercase',
    fontSize: 12,
    position: 'sticky',
    top: 0,
    zIndex: 1,
  }, */
  '& .MuiDataGrid-columnHeaderTitle': {
    fontWeight: '600',
  },
  /* '& .MuiDataGrid-footerContainer': {
    position: 'sticky',
    bottom: 0,
    minHeight: 0,
  },
  '& .MuiDataGrid-virtualScroller': {
    overflow: 'hidden',
  }, */
  '& .MuiDataGrid-row .option-cell .MuiIconButton-root': {
    opacity: 0,
  },
  '& .MuiDataGrid-row:hover .option-cell .MuiIconButton-root, & .MuiDataGrid-row.Mui-hovered .option-cell .MuiIconButton-root':
    {
      opacity: 1,
    },
  '& .MuiDataGrid-row:hover, & .MuiDataGrid-row.Mui-hovered': {
    backgroundColor: 'primary.lightest',
  },
  /* '&.MuiDataGrid-root': {
    minHeight: 'auto',
  }, */
  /* '& .MuiDataGrid-toolbarContainer': {
    position: 'sticky',
    top: 0,
    zIndex: 1,
  }, */
};
