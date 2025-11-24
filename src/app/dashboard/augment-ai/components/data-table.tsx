'use client';

import React from 'react';
import { Box } from '@mui/material';
import { StyledDataGrid, CustomNoRowsOverlay, CustomNoResultOverlay } from 'src/custom-components/reusable-functions/functions';
import { GridColDef } from '@mui/x-data-grid-pro';
import { dataGridStylesSummaryView } from 'src/custom-components/custom-datagridpro/dataGridStyles';

interface DataTableProps {
  columns: string[];
  rows: string[][];
  title?: string;
}

const DataTable: React.FC<DataTableProps> = ({ columns, rows, title }) => {
  // Convert columns array to GridColDef format
  const gridColumns: GridColDef[] = columns.map((col, index) => ({
    field: `col${index}`,
    headerName: col,
    flex: 1,
    minWidth: 150,
    headerAlign: 'left',
    align: 'left',
  }));

  // Convert rows array to objects with id
  const gridRows = rows.map((row, rowIndex) => {
    const rowObj: any = { id: rowIndex };
    row.forEach((cell, colIndex) => {
      rowObj[`col${colIndex}`] = cell;
    });
    return rowObj;
  });

  return (
    <Box sx={{ width: '100%', mb: 3, mt: 2 }}>
      {title && (
        <Box
          sx={{
            fontSize: '18px',
            fontWeight: 600,
            mb: 2,
            color: 'text.primary',
          }}
        >
          {title}
        </Box>
      )}
      <Box sx={{ height: Math.min(400, (gridRows.length + 1) * 52 + 50), width: '100%' }}>
        <StyledDataGrid
          rows={gridRows}
          columns={gridColumns}
          sx={dataGridStylesSummaryView}
          density="standard"
          pagination={false}
          disableVirtualization
          checkboxSelection={false}
          hideFooterRowCount
          hideFooter
          hideFooterSelectedRowCount
          disableRowSelectionOnClick
          disableAggregation
          disableRowGrouping
          disableColumnMenu
          slots={{
            noRowsOverlay: CustomNoRowsOverlay,
            noResultsOverlay: CustomNoResultOverlay,
          }}
        />
      </Box>
    </Box>
  );
};

export default DataTable;

