import React, { useCallback, useEffect, useState, useMemo, useRef, FC } from 'react';
import {
  Box,
  Stack,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
  FormGroup,
  FormControlLabel,
  Switch,
} from '@mui/material';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
} from 'src/custom-components/reusable-functions/functions';
import {
  faChevronDown,
} from '@fortawesome/pro-light-svg-icons';
import {
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  MuiEvent,
} from '@mui/x-data-grid-premium';
import { gridClasses } from '@mui/x-data-grid-premium';

interface DateViewGridProps {
  rows: any[];
  columns: any[];
  columnGroupingModel: any;
  loading: boolean;
  rowSelectionModel: boolean;
  setRowSelectionModel: (selected: boolean) => void;
  handleSetDefaultView: () => void;
  dataGridStylesListView: object;
  setTaskAssignment: (value: boolean) => void;
  setMilestoneView: (value: boolean) => void;
  setDateView: (value: boolean) => void;
  setResponsesView: (value: boolean) => void;
  setListView: (value: boolean) => void;
  setBoardView: (value: boolean) => void;
  setToggleButtonOption: (value: string | null) => void;
  DrawerOpen: () => void;
  setActiveStep: (step: number) => void;
  handleClose: () => void;
  toggleButtonOption: string | null;
  handleChange: (event: React.MouseEvent<HTMLElement>, newOption: string) => void; // Add handleChange
  getCellClassName: (params: any) => string;
  filterButtonEl: HTMLButtonElement | null;
  setFilterButtonEl: (element: HTMLButtonElement | null) => void;
  setFilterActive: (active: boolean) => void;
}

export const DateViewGrid: FC<DateViewGridProps> = ({
  rows,
  columns,
  columnGroupingModel,
  loading,
  rowSelectionModel,
  setRowSelectionModel,
  handleSetDefaultView,
  dataGridStylesListView,
  setTaskAssignment,
  setMilestoneView,
  setDateView,
  setResponsesView,
  setListView,
  setBoardView,
  setToggleButtonOption,
  DrawerOpen,
  setActiveStep,
  handleClose,
  toggleButtonOption,
  handleChange,
  getCellClassName,
  filterButtonEl,
  setFilterButtonEl,
  setFilterActive,
}) => {
  const showPaginatione = rows.length >= 100; // Determine if pagination should be shown
  return (
    <>
      <Box
        sx={{
          height: 'calc(100vh - 127px)',
          width: '100%',
          [`.${gridClasses.cell}.red`]: {
            backgroundColor: '#FFE7E5',
            color: '#FF2D1E',
            ['&.Mui-selected']: {
              backgroundColor: '#ffd5d1',
              ['&:hover']: {
                backgroundColor: '#ffc3bd',
              },
            },
          },
          [`.${gridClasses.cell}.green`]: {
            backgroundColor: '#CAFFE4',
            color: '#139B57',
            ['&.Mui-selected']: {
              backgroundColor: '#b8ffd9',
              ['&:hover']: {
                backgroundColor: '#a3ffce',
              },
            },
          },
          [`.${gridClasses.cell}.yellow`]: {
            // Add styling for yellow background
            backgroundColor: '#FFFA94',
            color: '#000', // Adjust text color if needed
            ['&.Mui-selected']: {
              backgroundColor: '#fef9d9',
              ['&:hover']: {
                backgroundColor: '#fcf2c6',
              },
            },
          },
        }}
      >
        <StyledDataGrid
          className="editableDrawerTables multiple-headers"
          rows={rows}
          columns={columns}
          columnGroupingModel={columnGroupingModel}
          // density={density}
          // onDensityChange={(newDensity) => setDensity(newDensity)}
          density="compact"
          sx={dataGridStylesListView}
          pagination={showPaginatione}
          initialState={{
            pagination: {
              paginationModel: {
                pageSize: 100,
              },
            },
            sorting: { sortModel: [{ field: 'date', sort: 'desc' }] },
            pinnedColumns: {
              left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'locationId'],
            },
          }}
          disableVirtualization
          cellSelection
          getRowClassName={(params) => `super-app-theme--${params.row.status}`}
          pageSizeOptions={[25, 50, 100]}
          checkboxSelection={true}
          disableRowSelectionOnClick
          disableAggregation
          disableRowGrouping
          getCellClassName={getCellClassName} // Using the external function here
          // getCellClassName={(params) => {
          //   if (params.field === 'RAD_Start_A') {
          //     return params.row.RAD_Start_F < params.row.RAD_Start_A
          //       ? 'red'
          //       : params.row.RAD_Start_A === null
          //       ? 'red'
          //       : 'green';
          //   }

          //   if (params.field === 'RAD_Complete_A') {
          //     return params.row.RAD_Complete_F < params.row.RAD_Complete_A
          //       ? 'red'
          //       : params.row.RAD_Complete_A === null
          //       ? 'red'
          //       : 'green';
          //   }
          //   return '';
          // }}
          onCellEditStop={(params: GridCellEditStopParams, event: MuiEvent) => {
            if (params.reason === GridCellEditStopReasons.cellFocusOut) {
              event.defaultMuiPrevented = true;
            }
          }}
          slots={{
            toolbar: CustomToolbar,
            noRowsOverlay: CustomNoRowsOverlay,
            noResultsOverlay: CustomNoResultOverlay,
          }}
          slotProps={{
            panel: {
              anchorEl: filterButtonEl,
            },
            toolbar: {
              setFilterButtonEl,
              setFilterActive,
              loadingState: loading,
              showCreateButton: false,
              showTrashButton: false,
              buttonText: 'Create',
              showCustomIconButtons: true,
              showFilterButton: false,
              customIconButtons: [
                <Stack
                  alignItems="center"
                  direction="row"
                  flexWrap="wrap"
                  spacing={2}
                  key={1}
                >
                  <Typography
                    variant="caption"
                    sx={{ ml: '0 !important' }}
                  >
                    5 min ago
                  </Typography>
                  <FormGroup>
                    <FormControlLabel
                      sx={{
                        mr: 0,
                        '& .MuiTypography-root': { fontSize: '14px', fontWeight: 500 },
                      }}
                      control={<Switch defaultChecked />}
                      label="Autosave"
                    />
                  </FormGroup>
                </Stack>,
              ],
              showCustomMenuAutoComplete: false,
              showEllipsisMenuButton: false,
              showEllipsisButton: false,
              menuItems: [
                {
                  text: 'Change Status',
                  onClick: handleClose,
                },
                {
                  text: 'Change Due Date',
                  onClick: handleClose,
                },
              ],
              showEllipsisButtonNoCheck: true,
              menuItemsNoCheck: [
                {
                  text: 'Set as default view',
                  onClick: handleSetDefaultView,
                },
              ],
              showCustomMenuButton2: true,
              customMenuButtonProps2: {
                endIcon: faChevronDown,
                buttonColor: 'primary',
                buttonText: 'Dates',
                buttonVariant: 'outlined',
                menuItems: [
                  {
                    title: 'Task Assignment',
                    onClick: () => {
                      handleClose();
                      setTaskAssignment(true);
                      setMilestoneView(false);
                      setDateView(false);
                      setResponsesView(false);
                      setListView(false);
                      setBoardView(false);
                      setToggleButtonOption(null);
                    },
                  },
                  {
                    title: 'Responses',
                    onClick: () => {
                      handleClose();
                      setResponsesView(true);
                      setTaskAssignment(false);
                      setMilestoneView(false);
                      setDateView(false);
                      setListView(false);
                      setBoardView(false);
                      setToggleButtonOption(null);
                    },
                  },
                  {
                    title: 'Dates',
                    onClick: () => {
                      handleClose();
                      setDateView(true);
                      setTaskAssignment(false);
                      setMilestoneView(false);
                      setResponsesView(false);
                      setListView(false);
                      setBoardView(false);
                      setToggleButtonOption(null);
                    },
                  },
                  {
                    title: 'divider',
                    onClick: () => {
                      console.log('Divider');
                    },
                  },
                  {
                    title: 'Custom',
                    onClick: () => {
                      DrawerOpen();
                      setActiveStep(0);
                      handleClose();
                      setToggleButtonOption(null);
                    },
                  },
                ],
              },
              showExportButton: false,
              showDensitySelector: false,
              showColumnsButton: false,
              toolbarSwitchView: (
                <ToggleButtonGroup
                  color="primary"
                  value={toggleButtonOption}
                  exclusive
                  onChange={handleChange}
                  aria-label="Platform"
                  sx={{ height: '42px' }}
                >
                  <ToggleButton
                    sx={{ textTransform: 'none' }}
                    value="Milestone"
                    onClick={() => {
                      setBoardView(false);
                      setDateView(false);
                      setTaskAssignment(false);
                      setMilestoneView(true);
                      setResponsesView(false);
                      setListView(false);
                    }}
                  >
                    Milestone
                  </ToggleButton>
                  <ToggleButton
                    sx={{ textTransform: 'none' }}
                    value="List"
                    onClick={() => {
                      setBoardView(false);
                      setDateView(false);
                      setTaskAssignment(false);
                      setMilestoneView(false);
                      setResponsesView(false);
                      setListView(true);
                    }}
                  >
                    List
                  </ToggleButton>
                  <ToggleButton
                    sx={{ textTransform: 'none' }}
                    value="Board"
                    onClick={() => {
                      setBoardView(true);
                      setDateView(false);
                      setTaskAssignment(false);
                      setMilestoneView(false);
                      setResponsesView(false);
                      setListView(false);
                    }}
                  >
                    Board
                  </ToggleButton>
                </ToggleButtonGroup>
              ),
              RowSelectionModel: rowSelectionModel,
            },
            columnsPanel: {
              sx: {
                [`& .MuiDataGrid-columnsManagement > label:first-child`]: {
                  display: 'none',
                },
              },
            },
          }}
          onRowSelectionModelChange={(newRowSelectionModel) => {
            {
              newRowSelectionModel.length > 0
                ? setRowSelectionModel(true)
                : setRowSelectionModel(false);
            }
          }}
        />
      </Box>
    </>
  );
};
