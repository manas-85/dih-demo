'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  GridCellEditStopParams,
  GridCellEditStopReasons,
  GridColDef,
  GridDensity,
  GridRowModel,
  GridRowSelectionModel,
  GridValidRowModel,
  MuiEvent,
  useGridApiRef,
} from '@mui/x-data-grid-premium';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import type { RowData } from '../table-data/dataset-rows';
import { useAddColumnFeature } from 'src/app/dashboard/common/add-column-feature';
import { HeaderMenu } from './header-menu';
import { faPlus } from '@fortawesome/pro-regular-svg-icons';

// Export renderHeaderWithMenu for use in page.tsx
export const createRenderHeaderWithMenu = (
  hoveredHeader: string | null,
  columnTypeSelections: { [key: string]: string },
  loading: boolean,
  headerMenuAnchor: { [key: string]: HTMLElement | null },
  reasoningEffort: 'min' | 'low' | 'mid' | 'high',
  onHeaderMenuOpen: (field: string, event: React.MouseEvent<HTMLElement>) => void,
  onHeaderMenuClose: (field: string) => void,
  onTypeClick: (field: string, event: React.MouseEvent<HTMLElement>) => void,
  onReasoningChange: (val: 'min' | 'low' | 'mid' | 'high') => void,
  onHover: (field: string | null) => void
) => {
  return (field: string, headerName: string) => {
    const isHovered = hoveredHeader === field;
    const selectedType = columnTypeSelections[field] || 'Text';

    return (
      <HeaderMenu
        field={field}
        headerName={headerName}
        loading={loading}
        isHovered={isHovered}
        menuAnchor={headerMenuAnchor[field]}
        selectedType={selectedType}
        reasoningEffort={reasoningEffort}
        onOpen={onHeaderMenuOpen}
        onClose={onHeaderMenuClose}
        onTypeClick={onTypeClick}
        onReasoningChange={onReasoningChange}
        onHover={onHover}
      />
    );
  };
};

// Export processRowUpdate for use in page.tsx
export const createProcessRowUpdate = (
  setRows: React.Dispatch<React.SetStateAction<RowData[]>>,
  setLastSavedAt: React.Dispatch<React.SetStateAction<Date | null>>
) => {
  return (newRow: GridRowModel): RowData => {
    const updatedRow: RowData = {
      id: newRow.id as number,
      siteName: newRow.siteName as string,
      structureType: newRow.structureType as string,
      towerHeight: newRow.towerHeight as string,
      currentLoad: newRow.currentLoad as string,
      availableCapacity: newRow.availableCapacity as string,
      lastStructuralReportDate: newRow.lastStructuralReportDate as string,
      reinforcementRequired: newRow.reinforcementRequired as string,
    };
    setRows((prevRows) => prevRows.map((row) => (row.id === newRow.id ? updatedRow : row)));
    setLastSavedAt(new Date());
    return updatedRow;
  };
};

interface DatasetDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: () => void;
  rows: RowData[];
  columns: GridColDef<RowData>[];
  density: GridDensity;
  onDensityChange: (newDensity: GridDensity) => void;
  showPagination: boolean;
  filterButtonEl: HTMLButtonElement | null;
  columnsButtonEl: HTMLElement | null;
  isFilterActive: boolean;
  setFilterActive: React.Dispatch<React.SetStateAction<boolean>>;
  setFilterButtonEl: React.Dispatch<React.SetStateAction<HTMLButtonElement | null>>;
  setColumnsButtonEl: React.Dispatch<React.SetStateAction<HTMLElement | null>>;
  loading: boolean;
  rowSelectionModel: boolean;
  setRowSelectionModel: React.Dispatch<React.SetStateAction<boolean>>;
  setMainGridSelectedRows: React.Dispatch<React.SetStateAction<GridRowSelectionModel>>;
  setRows: React.Dispatch<React.SetStateAction<RowData[]>>;
  setLastSavedAt: React.Dispatch<React.SetStateAction<Date | null>>;
  // Header menu related props
  hoveredHeader: string | null;
  columnTypeSelections: { [key: string]: string };
  headerMenuAnchor: { [key: string]: HTMLElement | null };
  reasoningEffort: 'min' | 'low' | 'mid' | 'high';
  onHeaderMenuOpen: (field: string, event: React.MouseEvent<HTMLElement>) => void;
  onHeaderMenuClose: (field: string) => void;
  onTypeClick: (field: string, event: React.MouseEvent<HTMLElement>) => void;
  onReasoningChange: (val: 'min' | 'low' | 'mid' | 'high') => void;
  onHover: (field: string | null) => void;
  lastSavedLabel: string;
}

export const DatasetDrawer: React.FC<DatasetDrawerProps> = ({
  isOpen,
  onClose,
  onSave,
  rows,
  columns,
  density,
  onDensityChange,
  showPagination,
  filterButtonEl,
  columnsButtonEl,
  isFilterActive,
  setFilterActive,
  setFilterButtonEl,
  setColumnsButtonEl,
  loading,
  rowSelectionModel,
  setRowSelectionModel,
  setMainGridSelectedRows,
  setRows,
  setLastSavedAt,
  hoveredHeader,
  columnTypeSelections,
  headerMenuAnchor,
  reasoningEffort,
  onHeaderMenuOpen,
  onHeaderMenuClose,
  onTypeClick,
  onReasoningChange,
  onHover,
  lastSavedLabel,
}) => {
  const renderHeaderWithMenu = createRenderHeaderWithMenu(
    hoveredHeader,
    columnTypeSelections,
    loading,
    headerMenuAnchor,
    reasoningEffort,
    onHeaderMenuOpen,
    onHeaderMenuClose,
    onTypeClick,
    onReasoningChange,
    onHover
  );

  const processRowUpdate = createProcessRowUpdate(setRows, setLastSavedAt);
  const {
    allColumns,
    rowsWithCustomFields,
    addColumnMenu,
    openAddColumnMenu,
    lastAddedColumnField,
  } = useAddColumnFeature<RowData>(columns, rows);

  // API ref for DataGrid to enable scrolling
  const apiRef = useGridApiRef();
  const columnsForGrid = useMemo(
    () => allColumns as unknown as GridColDef<GridValidRowModel>[],
    [allColumns]
  );

  // Scroll to newly added column
  useEffect(() => {
    if (lastAddedColumnField && apiRef.current) {
      // Use setTimeout to ensure the column is rendered before scrolling
      setTimeout(() => {
        try {
          // Find the column header element by data-field attribute
          // Try both the header and cell to find the element
          const columnHeader = document.querySelector(
            `.MuiDataGrid-columnHeader[data-field="${lastAddedColumnField}"]`
          ) as HTMLElement;

          if (!columnHeader) {
            // Fallback: try finding a cell with this field
            const columnCell = document.querySelector(
              `.MuiDataGrid-cell[data-field="${lastAddedColumnField}"]`
            ) as HTMLElement;

            if (columnCell) {
              // Find the scrollable container
              const scrollContainer =
                (columnCell.closest('.MuiDataGrid-virtualScroller') as HTMLElement) ||
                (columnCell.closest('.MuiDataGrid-main') as HTMLElement);

              if (scrollContainer) {
                const containerRect = scrollContainer.getBoundingClientRect();
                const elementRect = columnCell.getBoundingClientRect();

                // Calculate scroll position to bring column into view
                const scrollLeft =
                  scrollContainer.scrollLeft + elementRect.left - containerRect.left - 100; // Offset by 100px from left

                scrollContainer.scrollTo({
                  left: Math.max(0, scrollLeft),
                  behavior: 'smooth',
                });
              }
            }
            return;
          }

          // Find the scrollable container (try virtualScroller first, then main)
          const scrollContainer =
            (columnHeader.closest('.MuiDataGrid-virtualScroller') as HTMLElement) ||
            (columnHeader.closest('.MuiDataGrid-main') as HTMLElement);

          if (scrollContainer) {
            const containerRect = scrollContainer.getBoundingClientRect();
            const elementRect = columnHeader.getBoundingClientRect();

            // Calculate scroll position to bring column into view (offset by 100px from left edge)
            const scrollLeft =
              scrollContainer.scrollLeft + elementRect.left - containerRect.left - 100;

            scrollContainer.scrollTo({
              left: Math.max(0, scrollLeft),
              behavior: 'smooth',
            });
          }
        } catch (error) {
          console.error('Error scrolling to column:', error);
        }
      }, 150); // Increased timeout to ensure DOM is fully updated
    }
  }, [lastAddedColumnField, apiRef]);

  return (
    <>
      <CustomDrawer
        isOpen={isOpen}
        onClose={onClose}
        title="Dataset"
        subTitle="Create Dataset"
        contentPadding={0}
        drawerWidth="98vw"
        actionButton={
          <Stack
            direction="row"
            gap={2}
          >
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
            >
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 500,
                  color: 'text.secondary',
                  fontSize: '16px',
                }}
              >
                Auto save
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: 'text.secondary',
                  fontSize: '14px',
                }}
              >
                {lastSavedLabel}
              </Typography>
            </Stack>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1}
            >
              <Button
                onClick={() => {
                  if (onSave) {
                    onSave();
                  }
                  onClose();
                }}
                variant="contained"
                size="small"
              >
                Save
              </Button>
              <Button
                onClick={onClose}
                variant="outlined"
                size="small"
                sx={{
                  borderColor: 'divider',
                  color: 'text.primary',
                }}
              >
                Close
              </Button>
            </Stack>
          </Stack>
        }
        content={
          <div style={{ height: 'calc(100dvh - 84px)' }}>
            <StyledDataGrid
              apiRef={apiRef}
              {...({
                rows: rowsWithCustomFields as RowData[],
                columns: columnsForGrid as readonly GridColDef<GridValidRowModel>[],
                className: 'editableDrawerTables',
                density,
                onDensityChange,
                disableVirtualization: true,
                cellSelection: true,
                sx: {
                  ...dataGridStylesListView,
                  '& .MuiDataGrid-columnHeaderTitleContainerContent': {
                    width: '100%',
                  },
                  // Keep header menu hover effect
                  '& .MuiDataGrid-columnHeader': {
                    '&:hover .header-menu-button': {
                      opacity: '1 !important',
                    },
                  },
                  // Ensure pinned column headers stay pinned (sticky) and above scrollable headers
                  '& .MuiDataGrid-pinnedColumnHeaders .MuiDataGrid-columnHeader': {
                    position: 'sticky',
                    zIndex: 3,
                  },
                },
                pagination: showPagination,
                initialState: {
                  pagination: {
                    paginationModel: {
                      pageSize: 100,
                    },
                  },
                  pinnedColumns: {
                    left: ['id'],
                  },
                },
                slots: {
                  toolbar: CustomToolbar,
                  noRowsOverlay: CustomNoRowsOverlay,
                  noResultsOverlay: CustomNoResultOverlay,
                },
                slotProps: {
                  panel: {
                    anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                    ...(isFilterActive === false && {
                      placement: 'bottom-end',
                    }),
                  },
                  toolbar: {
                    setFilterButtonEl,
                    setColumnsButtonEl,
                    setFilterActive,
                    loadingState: loading,
                    RowSelectionModel: rowSelectionModel,
                    showCustomMenuButton: false,
                    showEllipsisButton: false,
                    showEllipsisMenuButton: false,
                    showTrashButton: false,
                    showCreateButton: true,
                    buttonText: 'Add Column',
                    singleButtonIcon: faPlus,
                    onCreateButtonClick: (event: React.MouseEvent<HTMLButtonElement>) => {
                      if (event.currentTarget) {
                        openAddColumnMenu(event.currentTarget);
                      }
                    },
                  },
                  // columnsPanel: {
                  //   sx: {
                  //     [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                  //       {
                  //         display: 'none',
                  //       },
                  //   },
                  // },
                },
                pageSizeOptions: [25, 50, 100],
                disableAggregation: true,
                disableRowGrouping: true,
                onCellEditStop: (params: GridCellEditStopParams, event: MuiEvent) => {
                  if (params.reason === GridCellEditStopReasons.cellFocusOut) {
                    event.defaultMuiPrevented = true;
                  }
                },
                processRowUpdate,
                onRowSelectionModelChange: (newRowSelectionModel: GridRowSelectionModel) => {
                  if (newRowSelectionModel.length > 0) {
                    setRowSelectionModel(true);
                  } else {
                    setRowSelectionModel(false);
                  }
                  setMainGridSelectedRows(newRowSelectionModel);
                },
              } as any)}
            />
          </div>
        }
      />
      {addColumnMenu}
    </>
  );
};
