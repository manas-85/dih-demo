import React, { useCallback, useEffect, useState, useMemo, useRef, FC } from 'react';
import { Stack, ToggleButtonGroup, ToggleButton, Autocomplete, TextField } from '@mui/material';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
} from 'src/custom-components/reusable-functions/functions';
import { GridDensity } from '@mui/x-data-grid-premium';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import Grid from '@mui/material/Unstable_Grid2';

type AppliedFilters = {
  type: string[];
  locations: string[];
  owner: string[];
};

interface CloneLocationGridProps {
  rows: any[];
  columns: any[];
  filterButtonEl: HTMLElement | null;
  columnsButtonEl: HTMLElement | null;
  isFilterActive: boolean;
  setFilterActive: (active: boolean) => void;
  setFilterButtonEl: React.Dispatch<React.SetStateAction<HTMLButtonElement | null>>;
  setColumnsButtonEl: (el: HTMLElement | null) => void;
  loading: boolean;
  dataGridStylesDrawerListView: any;
  density: GridDensity;
  setDensity: (value: GridDensity) => void;
  showExportButton?: boolean;
}

export const CloneLocationGrid: React.FC<CloneLocationGridProps> = ({
  rows,
  columns,
  filterButtonEl,
  columnsButtonEl,
  isFilterActive,
  setFilterActive,
  setFilterButtonEl,
  setColumnsButtonEl,
  loading,
  density,
  setDensity,
  dataGridStylesDrawerListView,
  showExportButton = false,
}) => {
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const showPaginationProject = rows.length >= 100;

  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(true);

  const [type, setType] = useState<filterHeaderType[]>([]); // Specify the type here
  const [location, setLocation] = useState<filterHeaderType[]>([]);
  const [owners, setOwners] = useState<filterHeaderType[]>([]);

  const [initialType, setInitialType] = useState<filterHeaderType[]>([]);
  const [initialLocation, setInitialLocation] = useState<filterHeaderType[]>([]);
  const [initialOwners, setInitialOwners] = useState<filterHeaderType[]>([]);

  const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
    [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
  }>({
    Type: [], // Initially empty
    Locations: [], // Initially empty
    Owner: [],
  });
  const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
    setSelectedDropdownValue((prevValues) => ({
      ...prevValues,
      [categoryName]: newValue, // Update the selectedValue for the specific category
    }));
  };
  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    Type: {
      name: 'Type',
      items: type,
      onChange: setType,
      selectedDropdownValue: selectedDropdownValue['Type'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Type'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    Locations: {
      name: 'Locations',
      items: location,
      onChange: setLocation,
      selectedDropdownValue: selectedDropdownValue['Locations'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Locations'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    Owner: {
      name: 'Owner',
      items: owners,
      onChange: setOwners,
      selectedDropdownValue: selectedDropdownValue['Owner'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Owner'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    }, // No isExpanded for date fields
  };

  const [appliedFilters, setAppliedFilters] = useState({
    type: [],
    locations: [],
    owner: [],
  });

  const customFilteredRows = useMemo(() => {
    console.log('appliedFilters', appliedFilters);
    return rows.filter((row) => {
      let matches = true;

      if (appliedFilters?.type?.length > 0) {
        matches = matches && appliedFilters.type.some((type) => row.type === type);
      }

      if (appliedFilters?.locations?.length > 0) {
        matches =
          matches &&
          appliedFilters.locations.some((locations) => row.location === Number(locations));
      }

      if (appliedFilters?.owner?.length > 0) {
        matches = matches && appliedFilters.owner.some((owner) => row.owner.includes(owner));
      }

      return matches;
    });
  }, [appliedFilters]);

  const resetFilters = () => {
    console.log('reset filters');
    setAppliedFilters({
      type: [],
      locations: [],
      owner: [],
    });
    // Reset filters to their initial state
    setType(initialType);
    setLocation(initialLocation);
    setOwners(initialOwners);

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
      console.log('category', category);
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
    const typeCountMap: { [key: string]: number } = {};
    const locationCountMap: { [key: string]: number } = {};
    const ownersCountMap: { [key: string]: number } = {};

    // Iterate over the ticketRows to count occurrences of both projects and statuses
    rows.forEach((row) => {
      const { type, owner, location } = row;

      typeCountMap[type] = (typeCountMap[type] || 0) + 1;
      locationCountMap[location] = (locationCountMap[location] || 0) + 1;

      owner.forEach((a: string) => {
        ownersCountMap[a] = (ownersCountMap[a] || 0) + 1;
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

    // Convert maps to arrays and update state
    setType(mapToArray(typeCountMap));
    setLocation(mapToArray(locationCountMap));
    setOwners(mapToArray(ownersCountMap));

    // Store initial states
    setInitialType(mapToArray(typeCountMap));
    setInitialLocation(mapToArray(locationCountMap));
    setInitialOwners(mapToArray(ownersCountMap));
  }, []);

  return (
    <>
      <Grid
        container
        // gap="2px"
      >
        <Grid lg={8.6}>
          <div style={{ height: 'calc(100dvh - 115px)' }}>
            <StyledDataGrid
              rows={customFilteredRows}
              columns={columns}
              density={density}
              onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
              sx={dataGridStylesDrawerListView}
              pagination={showPaginationProject}
              getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
              pageSizeOptions={[25, 50, 100]}
              checkboxSelection
              disableMultipleRowSelection
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 100,
                  },
                },
                sorting: { sortModel: [{ field: 'locationId', sort: 'asc' }] },
              }}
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
                  setFilterButtonEl,
                  setColumnsButtonEl,
                  setFilterActive,
                  loadingState: loading,
                  showFilterButton: false,
                  onCustomFilterButtonClick,
                  showCustomFilterButton: false,
                  appliedFilterCount, // Use memoized filter count here
                  resetFilters,
                  showExportButton: showExportButton,
                  drawerViewToolbarPadding: false,
                } as any,
                columnsPanel: {
                  sx: {
                    [`& .MuiDataGrid-columnsManagement > label:first-child`]: {
                      display: 'none',
                    },
                  },
                },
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
