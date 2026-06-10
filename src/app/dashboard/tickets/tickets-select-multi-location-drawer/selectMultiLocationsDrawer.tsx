'use client';

import React, { useCallback, useEffect, useState, useMemo, useRef, RefObject, FC } from 'react';
import dayjs, { Dayjs } from 'dayjs';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { useRouter } from 'src/lib/hooks/use-router';
import { Scrollbar } from 'src/components/scrollbar';
import { ticketRows, defaultTicketRows } from 'src/app/dashboard/tickets/table-data/ticket-table';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { FileDropzone } from 'src/components/file-dropzone';
import type { File } from 'src/components/file-dropzone';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { paths } from 'src/paths';
import NextLink from 'next/link';
import {
  Button,
  Stack,
  Table,
  TableBody,
  TableRow,
  TableCell,
  Autocomplete,
  TextField,
  Link,
  AvatarGroup,
  Tooltip,
  Avatar,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
  DialogTitle,
  IconButton,
  DialogContent,
  MenuItem,
  DialogActions,
  styled,
  Dialog,
  Skeleton,
  Box,
} from '@mui/material';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { faAngleDown, faTimes } from '@fortawesome/pro-light-svg-icons';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  convertHexToRGBA,
  formatCustomCompleteDate,
  formatCustomTime,
  stringAvatar,
} from 'src/custom-components/reusable-functions/functions';
import {
  GridColDef,
  useGridApiRef,
  GridRowSelectionModel,
  GridDensity,
  GridFilterModel,
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridRenderEditCellParams,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  MuiEvent,
  useGridApiContext,
  GridPaginationModel,
} from '@mui/x-data-grid-pro';
import { locationRows } from 'src/app/dashboard/tickets/table-data/ticket-locations';
import { dataGridStylesListView, dataGridStylesDrawerListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';

import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import Grid from '@mui/material/Unstable_Grid2';

interface SelectMultipleLocationDrawer {
  title: string;
  subTiile?: string;
  openDrawer: boolean;
  closeDrawer: () => void;
  drawerWidth?: number;
  fullWidthDrawer?: boolean;
  selectedLocationRows: string[]
  setSelectedLocationRows: React.Dispatch<React.SetStateAction<string[]>>;
  selectedLocations: boolean;
  setSelectedLocations: React.Dispatch<React.SetStateAction<boolean>>;
  singleLocationSelected: boolean;
  setSingleLocationSelected: React.Dispatch<React.SetStateAction<boolean>>;
  locationInputValue: string;
  setLocationInputValue: React.Dispatch<React.SetStateAction<string>>;
  selectedRows: GridRowSelectionModel;
  setSelectedRows: React.Dispatch<React.SetStateAction<GridRowSelectionModel>>;
  //  checkLocationData: () => void;  // Add this new prop
}

interface EditedCells {
  [key: string]: {
    [field: string]: boolean;
  };
}
interface Params {
  id: string | number;
  field: string;
}

type AppliedFilters = {
  locationType: string[];
  //city: string[];
  state: string[];
  region: string[];
  // locationID: string[];
};

const locations = [
  { label: 'FL04A' },
  { label: 'CAN182' },
  { label: 'APP183' },
  { label: 'EDM188' },
  { label: 'GUR199' },
  { label: 'ARD189' },
  { label: 'ISS143' },
  { label: 'PHO150' },
  { label: 'BEA168' },
];

interface User {
  id: number;
  name: string;
}

const defaultAssignees: User[] = [
  { id: 1, name: 'David Taylor' },
  { id: 2, name: 'Mark Cooper' },
];

const users: User[] = [
  { id: 1, name: 'David Taylor' },
  { id: 2, name: 'Mark Cooper' },
  { id: 3, name: 'Simon Moore' },
  { id: 4, name: 'Eva Wilson' },
  { id: 5, name: 'Zoe Jackson' },
  { id: 6, name: 'Grace Russell' },
  { id: 7, name: 'Jamie Anderson' },
  { id: 8, name: 'Max Harris' },
  { id: 9, name: 'Sophia Bailey' },
  { id: 10, name: 'Olivia Thomas' },
  { id: 11, name: 'James Brooks' },
];

export const SelectMultipleLocationDrawer: FC<SelectMultipleLocationDrawer> = ({
  title = '',
  subTiile = '',
  openDrawer = false,
  closeDrawer,
  drawerWidth = 1000,
  fullWidthDrawer = false,
  selectedLocationRows,
  setSelectedLocationRows,
  selectedLocations,
  setSelectedLocations,
  singleLocationSelected,
  setSingleLocationSelected,
  locationInputValue,
  setLocationInputValue,
  selectedRows,
  setSelectedRows,
}) => {
  const { showSnackbar } = useUI();
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const loading = useLoadingDelay(1000);
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  //   -------------------------------------------------- State Management ---------------------------------------------

  const [showAllRows, setShowAllRows] = React.useState(true);
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase();
  const [density, setDensity] = useState<GridDensity>(storedGridDensity as GridDensity);
  // const [selectedRows, setSelectedRows] = React.useState<GridRowSelectionModel>([]);
  const [locationRowsAssign, setLocationRowsAssign] = React.useState(locationRows);
  const showPaginationLocationAssign = locationRows.length >= 100;
  const [clearSelectionWarning, setClearSelectionWarning] = React.useState<boolean>(false);
  const [filterModel, setFilterModel] = React.useState<GridFilterModel>({
    items: [],
  });
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);
  const [checkboxSelectionVisibleOnly, setCheckboxSelectionVisibleOnly] = React.useState(true);
  const [paginationModel, setPaginationModel] = React.useState<GridPaginationModel>({
    page: 0,
    pageSize: 100,
  });
 // const [selectedLocationRows, setSelectedLocationRows] = React.useState<any>([]);
  const [rowDrawerSelectionModel, setRowDrawerSelectionModel] = React.useState<boolean>(false);
  const [allRowDrawerSelection, setAllRowDrawerSelection] = React.useState<boolean>(false);
  // const [selectedLocations, setSelectedLocations] = useState(false);
  // const [singleLocationSelected, setSingleLocationSelected] = useState(false);
  // const [locationInputValue, setLocationInputValue] = useState('');
  const [editedCells, setEditedCells] = React.useState<EditedCells>({});
  const [allRowSelectionButtonText, setAllRowSelectionButtonText] = React.useState<string>(
    `Select all ${locationRows.length} rows`
  );
  const [allRowSelectionModels, setAllRowSelectionModels] = React.useState<boolean>(false);
  const [clearAllRowSelection, setClearAllRowSelection] = React.useState(false);
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = useState(true);
  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  const [anchorProjectBtn, setAnchorProjectBtn] = useState<null | HTMLElement>(null);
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
    // locationID: [],
    locationType: [],
    city: [],
    state: [],
    region: [],
  });

  //   ------------------------------------------------------ Functions ------------------------------------------------

  const customFilteredRows = useMemo(() => {
    console.log('appliedFilters', appliedFilters);

    // Check if any filters are applied
    const hasActiveFilters = Object.values(appliedFilters || {}).some(
      (filter) => Array.isArray(filter) && filter.length > 0
    );

    // If no rows are selected and no filters are applied, show all rows
    if (selectedRows?.length === 0 && !hasActiveFilters) {
      return locationRowsAssign;
    }
    // Filter the selected rows if showAllRows is false
    const rowsToFilter = showAllRows
      ? locationRowsAssign
      : locationRowsAssign.filter((row) => selectedRows?.includes(row.id));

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
  const getCellClassName = (params: Params) => {
    const { id, field } = params;
    return editedCells[id] && editedCells[id][field] ? 'edited-cell' : '';
  };

  const checkLocationData = () => {
    if (selectedRows?.length < 1) {
      setSelectedLocations(false);
    } else {
      setSelectedLocations(true);
      setSingleLocationSelected(false);
      setLocationInputValue('');
      console.log('Show Loc ' + selectedLocationRows);
    }
  };

  const clearSelectionClose = () => {
    setSelectedRows([]);
    if(setSelectedLocationRows){
      setSelectedLocationRows([]);
    }

    setShowAllRows(true);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setClearSelectionWarning(false);
  };

  const clearAllRowSelectionButton = () => {
    setSelectedRows([]);
    if(setSelectedLocationRows){
      setSelectedLocationRows([]);
    }
    setAllRowSelectionButtonText(`Select all ${locationRows.length} rows`);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setAllRowSelectionModels(false);
    setClearAllRowSelection(false);
  };

  const allRowSelectionButtonClick = () => {
    setSelectedRows(locationRows.map((row) => row.id));
    if(setSelectedLocationRows){
      setSelectedLocationRows(locationRows.map((row) => row.locationId));
    }
  
    setAllRowSelectionButtonText('Undo Selection');
    setClearAllRowSelection(true);
  };

  const clearSelectionOpen = () => {
    setClearSelectionWarning(true);
  };

  const handleClose = () => {
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  const handleShowSelected = () => {
    // Logic to show only selected rows
    setFilterModel({ items: [] });
    resetFilters();
    setShowAllRows(false);
    handleClose(); // Assuming this is to close the menu
  };

  const handleShowAll = () => {
    // Logic to show all rows
    setShowAllRows(true);
    handleClose(); // Assuming this is to close the menu
  };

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

  //   --------------------------------------------------- Datagrid Columns --------------------------------------------

  const assignLocationColumns: GridColDef[] = [
    {
      field: 'locationId',
      headerName: 'Location ID',
      minWidth: 120,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Location ID
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            <Box
              sx={{
                '& a': {
                  color: 'text.primary',
                  textDecoration: 'none',
                  fontWeight: '500',
                  '&:hover': {
                    textDecoration: 'underline',
                  },
                },
              }}
            >
              <NextLink href={paths.dashboard.locations.summary.index}>{params.value}</NextLink>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'locationType',
      headerName: 'Location Type',
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            params.value
          )}
        </>
      ),
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Location Type
              </Typography>
            )}
          </>
        );
      },
    },
    {
      field: 'city',
      headerName: 'City',
      minWidth: 120,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                City
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            params.value
          )}
        </>
      ),
    },
    {
      field: 'state',
      headerName: 'State',
      minWidth: 120,
      flex: 0.3,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            params.value
          )}
        </>
      ),
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                State
              </Typography>
            )}
          </>
        );
      },
    },
    {
      field: 'region',
      headerName: 'Region',
      minWidth: 120,
      flex: 0.3,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={100}
            />
          ) : (
            params.value
          )}
        </>
      ),
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={100}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Region
              </Typography>
            )}
          </>
        );
      },
    },
  ];

  //   ------------------------------------------------------ filterCategories Function ------------------------------------------------

  // Function to create filterCategories based on columns order
  const filterCategories: FilterCategoryMapping[] = assignLocationColumns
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
    locationRowsAssign.forEach((location) => {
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

  useEffect(() => {
    const initialColors = defaultTicketRows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
  }, []);

  return (
    <>
      <CustomDrawer
        isOpen={openDrawer}
        onClose={closeDrawer}
        title={title}
        subTitle={subTiile}
        contentPadding={0}
        fullWidthDrawer={fullWidthDrawer}
        // drawerWidth={drawerWidth}
        // drawerWidth={openAdvanceFilters && !fullWidthDrawer ? drawerWidth + 400 : drawerWidth}
        drawerWidth={drawerWidth}
        actionButton={
          <>
            <Button
              onClick={() => {
                closeDrawer();
              }}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                closeDrawer();
                checkLocationData();
              }}
              variant="contained"
            >
              Continue
            </Button>
          </>
        }
        content={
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
                    margin={2}
                    mb={0}
                    sx={{ backgroundColor: 'error.light', borderRadius: 1.5 }}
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
                          if (selectedRows?.length > 1) {
                            showSnackbar('error', 'All selection(s) have been cleared');
                          } else {
                            showSnackbar('error', 'Selected location has been cleared');
                          }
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
                    height: clearSelectionWarning ? 'calc(100dvh - 181px)' : 'calc(100dvh - 96px)',
                  }}
                >
                  <StyledDataGrid
                    filterModel={filterModel}
                    onFilterModelChange={(model: any) => setFilterModel(model)}
                    rows={customFilteredRows}
                    // rows={
                    //   showAllRows
                    //     ? locationRowsAssign
                    //     : locationRowsAssign.filter((row) => selectedRows.includes(row.id))
                    // }
                    sx={dataGridStylesListView}
                    columns={assignLocationColumns}
                    density={density}
                    onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                    pagination={showPaginationLocationAssign}
                    cellSelection
                    // className="editableDrawerTables"
                    getCellClassName={getCellClassName}
                    onCellEditStop={(params: GridCellEditStopParams, event: MuiEvent) => {
                      if (params.reason === GridCellEditStopReasons.cellFocusOut) {
                        event.defaultMuiPrevented = true;
                      }
                    }}
                    initialState={{
                      pagination: {
                        paginationModel: {
                          pageSize: 100,
                        },
                      },
                      pinnedColumns: {
                        // left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'locationId'],
                      },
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
                        setFilterButtonEl,
                        setColumnsButtonEl,
                        setFilterActive,
                        loadingState: loading,
                        showFilterButton: false,
                        showCreateButton: false,
                        RowSelectionModel: rowDrawerSelectionModel,
                        onAllRowSelection: allRowDrawerSelection,
                        onCustomFilterButtonClick,
                        showCustomFilterButton: false,
                        appliedFilterCount, // Use memoized filter count here
                        resetFilters,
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
                        showExportButton: false,
                        showColumnsButton: false,
                        showDensitySelector: false,
                        showCustomMenuButtonOnClick: true,
                        drawerViewToolbarPadding: false,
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
                      } as CustomToolbarProps,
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
                      // Map the selected row IDs to their corresponding locationId
                      const selectedLocationsIds = locationRows
                        .filter((row) => newRowSelectionModel.includes(row.id))
                        .map((row) => row.locationId);

                      // Update the selected location IDs
                      setSelectedLocationRows(selectedLocationsIds);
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
        }
      />
    </>
  );
};
