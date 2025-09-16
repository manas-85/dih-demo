import React, { useCallback, useEffect, useState, useMemo, useRef, FC } from 'react';
import {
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
import { faChevronDown } from '@fortawesome/pro-light-svg-icons';
import {
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  MuiEvent,
} from '@mui/x-data-grid-premium';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

type AppliedFilters = {
  locationType: string[];
  city: string[];
  state: string[];
  region: string[];
};

interface TaskAssignmentGridProps {
  rows: any[];
  columns: any[];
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

export const TaskAssignmentGrid: FC<TaskAssignmentGridProps> = ({
  rows,
  columns,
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
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const showPagination = rows.length >= 100; // Determine if pagination should be shown

  const [openAdvanceFilters, setOpenAdvanceFilters] = useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);

  const [locationType, setLocationType] = useState<filterHeaderType[]>([]); // Specify the type here
  const [city, setCity] = useState<filterHeaderType[]>([]);
  const [state, setState] = useState<filterHeaderType[]>([]);
  const [region, setRegion] = useState<filterHeaderType[]>([]);
  const [locationID, setLocationId] = useState<filterHeaderType[]>([]);

  const [initialLocationType, setInitialLocationType] = useState<filterHeaderType[]>([]);
  const [initialCity, setInitialCity] = useState<filterHeaderType[]>([]);
  const [initialState, setInitialState] = useState<filterHeaderType[]>([]);
  const [initialRegion, setInitialRegion] = useState<filterHeaderType[]>([]);
  const [initialLocationId, setInitialLocationId] = useState<filterHeaderType[]>([]);

  const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
    [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
  }>({
    State: [], // Initially empty
    City: [], // Initially empty
  });
  const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
    setSelectedDropdownValue((prevValues) => ({
      ...prevValues,
      [categoryName]: newValue, // Update the selectedValue for the specific category
    }));
  };

  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    'Location Type': {
      name: 'Location Type',
      items: locationType,
      onChange: setLocationType,
      isExpanded: true,
      fieldType: 'text',
    },
    City: {
      name: 'City',
      items: city,
      onChange: setCity,
      selectedDropdownValue: selectedDropdownValue['City'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('City'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    State: {
      name: 'State',
      items: state,
      onChange: setState,
      selectedDropdownValue: selectedDropdownValue['State'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('State'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    Region: {
      name: 'Region',
      items: region,
      onChange: setRegion,
      isExpanded: true,
      fieldType: 'text',
    }, // No isExpanded for date fields
  };

  const [appliedFilters, setAppliedFilters] = useState({
    locationType: [],
    city: [],
    state: [],
    region: [],
  });

  const customFilteredRows = useMemo(() => {
    console.log('appliedFilters', appliedFilters);

    // Now apply the custom filters to the filtered rows
    const filteredRows = rows.filter((row) => {
      let matches = true;

      if (appliedFilters?.locationType?.length > 0) {
        matches =
          matches &&
          appliedFilters.locationType?.some((locationType) =>
            row.locationType.includes(locationType)
          );
      }

      if (appliedFilters?.city?.length > 0) {
        matches = matches && appliedFilters.city.some((city) => row.city === city);
      }

      if (appliedFilters?.state?.length > 0) {
        matches = matches && appliedFilters.state?.some((state) => row.state.includes(state));
      }

      if (appliedFilters?.region?.length > 0) {
        matches = matches && appliedFilters.region?.some((region) => row.region === region);
      }

      return matches;
    });

    return filteredRows;
  }, [appliedFilters]);

  const resetFilters = () => {
    console.log('reset filters');
    setAppliedFilters({
      locationType: [],
      city: [],
      state: [],
      region: [],
    });
    // Reset filters to their initial state
    setLocationType(initialLocationType);
    setCity(initialCity);
    setState(initialState);
    setRegion(initialRegion);
    setLocationId(initialLocationId);

    if (advancedFiltersPanelRef.current) {
      console.log('clear all clicked');
      // Call handleClearAll from AdvancedFiltersPanel
      advancedFiltersPanelRef.current.handleClearAll();
    }
    // preventPanelOpen = true; // Set the flag to prevent panel opening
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
    // Implement your filtering logic here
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
          selectedDropdownValue: category.selectedDropdownValue || [],
          setSelectedDropdownValue: category.setSelectedDropdownValue,
          fieldType: category.fieldType,
        };
      }
      return null; // Skip columns that don't have a matching category
    })
    .filter(Boolean) as FilterCategoryMapping[]; // Filter out null values

  //   ------------------------------------------------------ useEffect ------------------------------------------------

  useEffect(() => {
    const locationTypeCountMap: { [key: string]: number } = {};
    const cityCountMap: { [key: string]: number } = {};
    const stateCountMap: { [key: string]: number } = {};
    const regionCountMap: { [key: string]: number } = {};

    // Iterate over the ticketRows to count occurrences of both projects and statuses
    rows.forEach((row) => {
      const { locationType, city, state, region } = row;

      // Count projects
      if (locationTypeCountMap[locationType]) {
        locationTypeCountMap[locationType]++;
      } else {
        locationTypeCountMap[locationType] = 1;
      }

      if (cityCountMap[city]) {
        cityCountMap[city]++;
      } else {
        cityCountMap[city] = 1;
      }

      if (stateCountMap[state]) {
        stateCountMap[state]++;
      } else {
        stateCountMap[state] = 1;
      }

      if (regionCountMap[region]) {
        regionCountMap[region]++;
      } else {
        regionCountMap[region] = 1;
      }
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

    // Convert maps to arrays and update state
    const locationTypeArray = mapToArray(locationTypeCountMap);
    const cityArray = mapToArray(cityCountMap);
    const stateTypeArray = mapToArray(stateCountMap);
    const regionArray = mapToArray(regionCountMap);

    setLocationType(locationTypeArray);
    setCity(cityArray);
    setState(stateTypeArray);
    setRegion(regionArray);

    // Store initial states
    setInitialLocationType(locationTypeArray);
    setInitialCity(cityArray);
    setInitialState(stateTypeArray);
    setInitialRegion(regionArray);
  }, []);

  return (
    <>
      <StyledDataGrid
        rows={customFilteredRows}
        columns={columns}
        // density={density}
        density="compact"
        // onDensityChange={(newDensity) => setDensity(newDensity)}
        sx={dataGridStylesListView}
        className="editableDrawerTables"
        pagination={showPagination}
        initialState={{
          pagination: {
            paginationModel: {
              pageSize: 100,
            },
          },
          columns: {
            columnVisibilityModel: {
              locationType: false,
            city: false,
            state: false,
            region: false,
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
        getCellClassName={getCellClassName}
        pageSizeOptions={[25, 50, 100]}
        checkboxSelection={true}
        disableRowSelectionOnClick
        disableAggregation
        disableRowGrouping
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
            showFilterButton: false,
            onCustomFilterButtonClick,
            showCustomFilterButton: true,
            appliedFilterCount, // Use memoized filter count here
            resetFilters,
            buttonText: 'Create',
            showCustomIconButtons: true,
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
              buttonText: 'Task Assignment',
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
      {/* Use the AdvancedFiltersPanel component */}
      <AdvancedFiltersPanel
        ref={advancedFiltersPanelRef}
        open={openAdvanceFilters}
        onClose={handleCloseAdvanceFilters}
        onApplyFilters={handleApplyFilters}
        filterCategories={filterCategories}
        onDockChange={handleDockChange}
        appliedFilters={appliedFilters}
      />
    </>
  );
};
