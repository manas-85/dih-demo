import React, { useCallback, useEffect, useState, useMemo, useRef, FC } from 'react';
import {
  Stack,
  ToggleButtonGroup,
  ToggleButton,
  Autocomplete,
  TextField,
} from '@mui/material';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
} from 'src/custom-components/reusable-functions/functions';
import { faChevronDown } from '@fortawesome/pro-light-svg-icons';
import {
  GridDensity,
  GRID_CHECKBOX_SELECTION_COL_DEF,
} from '@mui/x-data-grid-premium';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

type AppliedFilters = {
  'predecessorTask(s)': string[];
  progress: string[];
  status: string[];
  'assignee(s)': string[];
  dueDate: Date[];
};

interface ListViewGridProps {
  rows: any[];
  columns: any[];
  loading: boolean;
  rowSelectionModel: boolean;
  setRowSelectionModel: (selected: boolean) => void;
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
  density: GridDensity;
  setDensity: (value: GridDensity) => void;
  rowsResponses: any[];
  selectedLocation: string;
  setSelectedLocation: (value: string) => void;
}

export const ListViewGrid: FC<ListViewGridProps> = ({
  rows,
  columns,
  loading,
  rowSelectionModel,
  setRowSelectionModel,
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
  density,
  setDensity,
  rowsResponses,
  selectedLocation,
  setSelectedLocation,
}) => {
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const showPagination = rows.length >= 100; // Determine if pagination should be shown

  const [openAdvanceFilters, setOpenAdvanceFilters] = useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);

  const [pTasks, setPTasks] = useState<filterHeaderType[]>([]);
  const [progress, setProgress] = useState<filterHeaderType[]>([]);
  const [status, setStatus] = useState<filterHeaderType[]>([]);
  const [assignee, setAssignee] = useState<filterHeaderType[]>([]);

  const [dateFilters, setDateFilters] = useState<{
    [key: string]: Date | [Date | null, Date | null] | null;
  }>({
    'Due Date': null, // Single date
  });

  const [initialPTasks, setInitialPTasks] = useState<filterHeaderType[]>([]);
  const [initialProgress, setInitialProgress] = useState<filterHeaderType[]>([]);
  const [initialStatus, setInitialStatus] = useState<filterHeaderType[]>([]);
  const [initialAssignee, setInitialAssignee] = useState<filterHeaderType[]>([]);

  const [appliedFilters, setAppliedFilters] = useState<AppliedFilters>({
    'predecessorTask(s)': [],
    progress: [],
    status: [],
    'assignee(s)': [],
    dueDate: [],
  });

  const handleDateChange =
    (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
      setDateFilters((prevFilters: any) => ({
        ...prevFilters,
        [categoryName]: date, // Update the date or date range in the filters
      }));
    };

  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    // 'Predecessor Task(s)': {
    //   name: 'Predecessor Task(s)',
    //   items: pTasks, // Corresponds to the state for pTasks
    //   onChange: setPTasks,
    //   isExpanded: true,
    //   fieldType: 'text', // Text field for Predecessor Task(s)
    // },
    // Progress: {
    //   name: 'Progress',
    //   items: progress, // Corresponds to the state for progress
    //   onChange: setProgress,
    //   isExpanded: true,
    //   fieldType: 'text', // Text field for Progress
    // },
    Status: {
      name: 'Status',
      items: status, // Corresponds to the state for status
      onChange: setStatus,
      isExpanded: true,
      fieldType: 'text', // Text field for Status
    },
    'Assignee(s)': {
      name: 'Assignee(s)',
      items: assignee, // Corresponds to the state for assignee
      onChange: setAssignee,
      isExpanded: true,
      fieldType: 'text', // Text field for Assignee(s)
    },
    'Due Date': {
      name: 'Due Date',
      value: dateFilters['Due Date'], // Use dateFilters for this field
      onChange: handleDateChange('Due Date'),
      fieldType: 'date', // Date field for Due Date
    },
  };

  const customFilteredRows = useMemo(() => {
    console.log('Applied Filters:', appliedFilters);

    return rows.filter((row) => {
      let matches = true;

      // Apply pTasks filter
      if (appliedFilters?.['predecessorTask(s)']?.length > 0) {
        matches =
          matches &&
          appliedFilters?.['predecessorTask(s)']?.some((task: any) => row.pTasks === task);
      }

      // Apply progress filter
      if (appliedFilters?.progress?.length > 0) {
        matches =
          matches && appliedFilters.progress?.some((progress: any) => row.progress === progress);
      }

      // Apply Owner filter
      if (appliedFilters?.['assignee(s)']?.length > 0) {
        matches =
          matches &&
          appliedFilters?.['assignee(s)']?.some((owner: any) => row.assignee.includes(owner));
      }

      // Apply status filter
      if (appliedFilters?.status?.length > 0) {
        matches = matches && appliedFilters.status?.some((status) => row.status === status);
      }
      // Apply dueDate filter
      if (appliedFilters?.dueDate?.length > 0) {
        const rowDate = new Date(row?.dueDate);
        const selectedDueDate = new Date(appliedFilters?.dueDate[0]);
        matches =
          matches &&
          rowDate.getFullYear() === selectedDueDate.getFullYear() &&
          rowDate.getMonth() === selectedDueDate.getMonth() &&
          rowDate.getDate() === selectedDueDate.getDate();
      }

      return matches;
    });
  }, [appliedFilters]);

  const resetFilters = () => {
    console.log('Reset filters');

    // Reset applied filters to their initial empty state
    setAppliedFilters({
      'predecessorTask(s)': [],
      progress: [],
      status: [],
      'assignee(s)': [],
      dueDate: [],
    });

    // Reset individual filter states to their initial state
    setPTasks(initialPTasks);
    setProgress(initialProgress);
    setStatus(initialStatus);
    setAssignee(initialAssignee);

    // Clear advanced filters if applicable
    if (advancedFiltersPanelRef.current) {
      console.log('clear all clicked');
      advancedFiltersPanelRef.current.handleClearAll(); // Call handleClearAll from AdvancedFiltersPanel
    }
  };

  const appliedFilterCount = useMemo(() => {
    let count = 0;

    Object.keys(appliedFilters).forEach((key) => {
      const filterValue = appliedFilters[key as keyof AppliedFilters];

      if (Array.isArray(filterValue) && filterValue.length > 0) {
        count += filterValue.length; // Count each individual filter in the array
      } else if (filterValue && !Array.isArray(filterValue)) {
        count += 1; // Count date or other non-array filters as 1
      }
    });
    return count;
  }, [appliedFilters]);

  const onCustomFilterButtonClick = () => {
    console.log('Custom button clicked');
    setOpenAdvanceFilters(true); // Open the advanced filters panel
  };

  const handleCloseAdvanceFilters = () => {
    setOpenAdvanceFilters(false);
    if (advancedFiltersPanelRef.current) {
      // Call resetTabValue from AdvancedFiltersPanel
      advancedFiltersPanelRef.current.resetTabValue();
    }
  };

  const handleDockChange = (isDockedToLeft: boolean) => {
    setIsDocktToLeft(isDockedToLeft);
    console.log('Dock to left state:', isDockedToLeft); // Or perform other actions
  };

  const handleApplyFilters = (filters: any) => {
    console.log('Applied Filters:', filters);
    setAppliedFilters(filters);
  };
  //   ------------------------------------------------------ filterCategories Function ------------------------------------------------

  // Function to create filterCategories based on columns order
  const filterCategories: FilterCategoryMapping[] = columns
    .map((column) => {
      const category = categoryMapping[column.headerName as keyof typeof categoryMapping];
      if (category) {
        return {
          name: category.name,
          items: category.items || [], // For checkbox-based categories
          value: category.value || null, // For date-based categories
          onChange: category.onChange,
          isExpanded: category.isExpanded,
          fieldType: category.fieldType,
        };
      }
      return null; // Skip columns that don't have a matching category
    })
    .filter(Boolean) as FilterCategoryMapping[]; // Filter out null values

  //   ------------------------------------------------------ useEffect ------------------------------------------------
  useEffect(() => {
    const statusCountMap: { [key: string]: number } = {};
    const progressCountMap: { [key: string]: number } = {};
    const pTasksCountMap: { [key: string]: number } = {};
    const assigneeCountMap: { [key: string]: number } = {};

    // Iterate over project rows to count occurrences for each field
    rows.forEach((row) => {
      const { status, progress, pTasks, assignee } = row;

      // Count status
      statusCountMap[status] = (statusCountMap[status] || 0) + 1;

      // Count progress
      progressCountMap[progress] = (progressCountMap[progress] || 0) + 1;

      // Count pTasks if it's not an empty string
      if (pTasks) {
        pTasksCountMap[pTasks] = (pTasksCountMap[pTasks] || 0) + 1;
      }

      // Count assignee (assuming assignee is an array)
      assignee.forEach((a: string) => {
        assigneeCountMap[a] = (assigneeCountMap[a] || 0) + 1;
      });
    });

    // Helper function to convert count map to array of objects and sort alphabetically
    const mapToArray = (countMap: { [key: string]: number }) =>
      Object.keys(countMap)
        .map((key, index) => ({
          id: index + 1, // Assign a unique id based on the index
          label: key,
          count: countMap[key],
          checked: false, // Default value for checked
        }))
        .sort((a, b) => a.label.localeCompare(b.label)); // Sort alphabetically by label

    // Convert maps to arrays and update states
    setProgress(mapToArray(progressCountMap));
    setStatus(mapToArray(statusCountMap));
    setPTasks(mapToArray(pTasksCountMap));
    setAssignee(mapToArray(assigneeCountMap));

    // Store initial states
    setInitialProgress(mapToArray(progressCountMap));
    setInitialStatus(mapToArray(statusCountMap));
    setInitialPTasks(mapToArray(pTasksCountMap));
    setInitialAssignee(mapToArray(assigneeCountMap));
  }, []);

  return (
    <>
      <StyledDataGrid
        rows={customFilteredRows}
        columns={columns}
        density={density}
        onDensityChange={(newDensity) => setDensity(newDensity)}
        sx={dataGridStylesListView}
        pagination={showPagination}
        initialState={{
          pagination: {
            paginationModel: {
              pageSize: 100,
            },
          },
          sorting: { sortModel: [{ field: 'date', sort: 'desc' }] },
          columns: {
            columnVisibilityModel: {
              // progress: false,
            },
          },
          pinnedColumns: {
            left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'title'],
          },
        }}
        disableVirtualization
        getRowClassName={(params) => `super-app-theme--${params.row.status}`}
        pageSizeOptions={[25, 50, 100]}
        checkboxSelection={false}
        disableRowSelectionOnClick
        disableAggregation
        disableRowGrouping
        hideFooter={true}
        slots={{
          toolbar: CustomToolbar,
          noRowsOverlay: CustomNoRowsOverlay,
          noResultsOverlay: CustomNoResultOverlay,
        }}
        slotProps={{
          toolbar: {
            loadingState: loading,
            showCreateButton: false,
            showFilterButton: false,
            onCustomFilterButtonClick,
            showCustomFilterButton: true,
            appliedFilterCount, // Use memoized filter count here
            resetFilters,
            showTrashButton: false,
            buttonText: 'Create',
            showCustomMenuAutoComplete: false,
            showEllipsisButton: false,
            showEllipsisMenuButton: false,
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
            showCustomMenuButton2: true,
            customMenuButtonProps2: {
              endIcon: faChevronDown,
              buttonColor: 'primary',
              buttonText: 'Bulk Update',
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
            RowSelectionModel: rowSelectionModel,
            showExportButton: false,
            showDensitySelector: false,
            showColumnsButton: false,
            toolbarSwitchView: (
              <Stack
                direction="row"
                alignItems="center"
                gap={1}
                width="100%"
              >
                <Autocomplete
                  id="Locations"
                  options={['All Locations', ...rowsResponses.map((option) => option.locationId)]}
                  value={selectedLocation}
                  onChange={(event, newValue) => {
                    setSelectedLocation(newValue || 'All Locations');
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Location"
                      variant="outlined"
                      size="small"
                      sx={{
                        width: '180px',
                        height: '42px',
                        '& .MuiOutlinedInput-root.MuiInputBase-sizeSmall': {
                          paddingTop: '9px',
                          paddingBottom: '8px',
                        },
                      }}
                    />
                  )}
                />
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
              </Stack>
            ),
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
      {/* Use the AdvancedFiltersPanel component */}
      <AdvancedFiltersPanel
        ref={advancedFiltersPanelRef}
        open={openAdvanceFilters}
        onClose={handleCloseAdvanceFilters}
        onApplyFilters={handleApplyFilters}
        filterCategories={filterCategories}
        onDockChange={handleDockChange}
        handleDateChange={handleDateChange}
        appliedFilters={appliedFilters}
      />
    </>
  );
};
