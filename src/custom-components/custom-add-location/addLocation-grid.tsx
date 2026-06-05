import React, { useCallback, useEffect, useState, useMemo, useRef, FC } from 'react';
import { Stack, ToggleButtonGroup, ToggleButton, Autocomplete, TextField, Typography, Button } from '@mui/material';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
} from 'src/custom-components/reusable-functions/functions';
import { faChevronDown, faAngleDown } from '@fortawesome/pro-light-svg-icons';
import { useUI } from 'src/lib/hooks/use-ui';
import {
  GridDensity,
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridFilterModel,
  GridRowSelectionModel,
} from '@mui/x-data-grid-premium';
import { warning, error } from 'src/theme/colors';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import Grid from '@mui/material/Unstable_Grid2';

type AppliedFilters = {
  locationType: string[];
  city: string[];
  state: string[];
  region: string[];
  //locationID: string[];
};

interface AddLocationGridProps {
  rows: any[];
  columns: any[];
  selectedRows: GridRowSelectionModel; // Change to array of GridRowSelectionModel
  setSelectedRows: React.Dispatch<React.SetStateAction<GridRowSelectionModel>>; // Update setSelectedRows to handle an array
  rowDrawerSelectionModel: boolean;
  setRowDrawerSelectionModel: (value: boolean) => void;
  allRowDrawerSelection: boolean;
  setAllRowDrawerSelection: (value: boolean) => void;
  clearAllRowSelectionButton: () => void;
  allRowSelectionButtonClick: () => void;
  filterButtonEl: HTMLElement | null;
  columnsButtonEl: HTMLElement | null;
  isFilterActive: boolean;
  setFilterActive: (active: boolean) => void;
  setFilterButtonEl: React.Dispatch<React.SetStateAction<HTMLButtonElement | null>>;
  setColumnsButtonEl: (el: HTMLElement | null) => void;
  paginationModel: any;
  setPaginationModel: (model: any) => void;
  handleShowSelected: () => void;
  handleShowAll: () => void;
  clearSelectionOpen: () => void;
  loading: boolean;
  showAllRows: boolean;
  dataGridStylesDrawerListView: any;
  density: GridDensity;
  setDensity: (value: GridDensity) => void;
  filterModel: GridFilterModel;
  setFilterModel: (model: GridFilterModel) => void;
  checkboxSelectionVisibleOnly: boolean;
  setCheckboxSelectionVisibleOnly: (visible: boolean) => void;
  allRowSelectionButtonText: string;
  clearAllRowSelection: boolean;
  showExportButton?: boolean;
  clearSelectionWarning: boolean;
  setClearSelectionWarning: React.Dispatch<React.SetStateAction<boolean>>;
  clearSelectionClose: () => void;
}

export const AddLocationGrid: React.FC<AddLocationGridProps> = ({
  rows,
  columns,
  selectedRows,
  setSelectedRows,
  rowDrawerSelectionModel,
  setRowDrawerSelectionModel,
  allRowDrawerSelection,
  setAllRowDrawerSelection,
  clearAllRowSelectionButton,
  allRowSelectionButtonClick,
  filterButtonEl,
  columnsButtonEl,
  isFilterActive,
  setFilterActive,
  setFilterButtonEl,
  setColumnsButtonEl,
  paginationModel,
  setPaginationModel,
  handleShowSelected,
  handleShowAll,
  clearSelectionOpen,
  loading,
  showAllRows,
  dataGridStylesDrawerListView,
  density,
  setDensity,
  filterModel,
  setFilterModel,
  checkboxSelectionVisibleOnly,
  setCheckboxSelectionVisibleOnly,
  allRowSelectionButtonText,
  clearAllRowSelection,
  showExportButton = false,
  clearSelectionWarning,
  setClearSelectionWarning,
  clearSelectionClose,
}) => {
  const { showSnackbar } = useUI();
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const showPagination = rows.length >= 100;

  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(true);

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
    // 'Location ID': {
    //   name: 'Location ID',
    //   items: locationID,
    //   onChange: setLocationId,
    //   isExpanded: true,
    // },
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

    // Check if any filters are applied
    const hasActiveFilters = Object.values(appliedFilters || {}).some(
      (filter) => Array.isArray(filter) && filter.length > 0
    );

    // If no rows are selected and no filters are applied, show all rows
    if (selectedRows?.length === 0 && !hasActiveFilters) {
      return rows;
    }
    // Filter the selected rows if showAllRows is false
    const rowsToFilter = showAllRows ? rows : rows.filter((row) => selectedRows?.includes(row.id));

    // Now apply the custom filters to the filtered rows
    const filteredRows = rowsToFilter.filter((row) => {
      let matches = true;

      // if (appliedFilters?.locationID?.length > 0) {
      //   matches =
      //     matches && appliedFilters.locationID.some((locationID) => row.locationId === locationID);
      // }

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
  }, [appliedFilters, showAllRows]);

  const resetFilters = () => {
    console.log('reset filters');
    setAppliedFilters({
      //locationID: [],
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
    const locationIdCountMap: { [key: string]: number } = {};

    // Iterate over the ticketRows to count occurrences of both projects and statuses
    rows.forEach((location) => {
      const { locationType, city, state, region, locationId } = location;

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

      if (locationIdCountMap[locationId]) {
        locationIdCountMap[locationId]++;
      } else {
        locationIdCountMap[locationId] = 1;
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
    const locationIdArray = mapToArray(locationIdCountMap);

    setLocationType(locationTypeArray);
    setCity(cityArray);
    setState(stateTypeArray);
    setRegion(regionArray);
    setLocationId(locationIdArray);

    // Store initial states
    setInitialLocationType(locationTypeArray);
    setInitialCity(cityArray);
    setInitialState(stateTypeArray);
    setInitialRegion(regionArray);
    setInitialLocationId(locationIdArray);
  }, []);

  return (
    <>
      <Grid
        container
        // gap="2px"
      >
        <Grid lg={8.6}>
          {clearSelectionWarning && (
            <Stack
              direction="row"
              gap={2}
              justifyContent="space-between"
              alignItems="center"
              padding={2}
              mb={2}
              sx={{ backgroundColor: error.light, borderRadius: 1.5 }}
            >
              <Stack>
                <Typography
                  variant="body1"
                  color="text.primary"
                >
                  Are you sure you want to clear the selection?
                </Typography>
              </Stack>
              <Stack
                direction="row"
                gap={2}
              >
                <Button
                  onClick={() => {
                    setClearSelectionWarning(false);
                  }}
                  variant="text"
                  sx={{ color: 'inherit' }}
                  size="small"
                >
                  No
                </Button>
                <Button
                  onClick={() => {
                    showSnackbar('error', 'All selection(s) have been cleared');
                    clearSelectionClose();
                  }}
                  variant="contained"
                  color="error"
                  size="small"
                >
                  Clear
                </Button>
              </Stack>
            </Stack>
          )}
          <div
            style={{
              // height: clearSelectionWarning ? 'calc(100dvh - 207px)' : 'calc(100dvh - 122px)',
              height: clearSelectionWarning ? 'calc(100dvh - 181px)' : 'calc(100dvh - 96px)',
            }}
          >
            <StyledDataGrid
              filterModel={filterModel}
              onFilterModelChange={(model: any) => setFilterModel(model)}
              // rows={showAllRows ? rows : rows.filter((row) => selectedRows.includes(row.id))}
              rows={customFilteredRows}
              columns={columns}
              density={density}
              onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
              sx={dataGridStylesDrawerListView}
              pagination={showPagination}
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 100,
                  },
                },
                //sorting: { sortModel: [{ field: 'locationId', sort: 'asc' }] },
              }}
              getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
              checkboxSelection
              checkboxSelectionVisibleOnly={checkboxSelectionVisibleOnly}
              paginationModel={paginationModel}
              onPaginationModelChange={setPaginationModel}
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
              slots={{
                toolbar: CustomToolbar,
                noRowsOverlay: CustomNoRowsOverlay,
                noResultsOverlay: CustomNoResultOverlay,
              }}
              slotProps={{
                panel: {
                  anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                  placement: 'bottom',
                  ...(isFilterActive === false && {
                    placement: 'bottom-end',
                  }),
                },
                toolbar: {
                 // setFilterButtonEl,
                  setColumnsButtonEl,
                  setFilterActive,
                  loadingState: loading,
                  showCreateButton: false,
                  showFilterButton: false,
                  onCustomFilterButtonClick,
                  showCustomFilterButton: false,
                  appliedFilterCount, // Use memoized filter count here
                  resetFilters,
                  RowSelectionModel: rowDrawerSelectionModel,
                  onAllRowSelection: allRowDrawerSelection,
                  allRowSelectionText: (
                    <>
                      All <strong>{selectedRows?.length}</strong> locations on this page are
                      selected.
                    </>
                  ),
                  allRowSelectionButtonText: allRowSelectionButtonText,
                  allRowSelectionButtonVariant: 'text',
                  allRowSelectionButtonClick: () => {
                    clearAllRowSelection
                      ? clearAllRowSelectionButton()
                      : allRowSelectionButtonClick();
                  },
                  showTrashButton: false,
                  showEllipsisMenuButton: false,
                  showEllipsisButton: false,
                  showExportButton: showExportButton,
                  showCustomMenuButtonOnClick: true,
                  drawerViewToolbarPadding: true,
                  onClickCustomMenuButtonProps: {
                    buttonText: `${selectedRows?.length} Selected`,
                    endIcon: faAngleDown,
                    buttonColor: 'inherit',
                    buttonVariant: 'text',
                    menuItems: [
                      {
                        title: 'Show Selected',
                        onClick: handleShowSelected,
                      },
                      {
                        title: 'Show All',
                        onClick: handleShowAll,
                      },
                    ],
                  },
                  onSelectSingleButtonText: 'Clear Selection',
                  onSelectSingleButtonClick: clearSelectionOpen,
                  onSelectSingleButtonVariant: 'text',
                  onSelectSingleButtonColor: 'primary',
                } as any,
                columnsPanel: {
                  sx: {
                    [`& .MuiDataGrid-columnsManagement > label:first-child`]: {
                      display: 'none',
                    },
                  },
                },
              }}
              rowSelectionModel={selectedRows}
              onRowSelectionModelChange={(newRowSelectionModel: any) => {
                if (newRowSelectionModel.length === 0) {
                  setCheckboxSelectionVisibleOnly(true);
                }
                {
                  newRowSelectionModel.length > 0
                    ? setRowDrawerSelectionModel(true)
                    : setRowDrawerSelectionModel(false);
                }
                checkboxSelectionVisibleOnly &&
                newRowSelectionModel.length >= paginationModel.pageSize
                  ? setAllRowDrawerSelection(true)
                  : setAllRowDrawerSelection(false);

                setSelectedRows(newRowSelectionModel);
              }}
            />
          </div>
        </Grid>
        <Grid
          lg={3.4}
          sx={{ display: 'flex', justifyContent: 'center', pt: 1.75 }}
        >
          <AdvancedFiltersPanel
            ref={advancedFiltersPanelRef}
            open={openAdvanceFilters}
            onClose={handleCloseAdvanceFilters}
            onApplyFilters={handleApplyFilters}
            filterCategories={filterCategories}
            onDockChange={handleDockChange}
            appliedFilters={appliedFilters}
            isDrawer={true}
          />
        </Grid>
      </Grid>
    </>
  );
};
