'use client';

import React, { useCallback, useEffect, useState, useMemo, useRef, RefObject, FC } from 'react';
import * as Yup from 'yup';
import { useFormik, FormikHelpers } from 'formik';
import { useRouter } from 'src/hooks/use-router';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import Grid from '@mui/material/Unstable_Grid2';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { paths } from 'src/paths';
import NextLink from 'next/link';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/contexts/ui';
import type { File } from 'src/components/file-dropzone';
import { FileDropzone } from 'src/components/file-dropzone';
import { Switch } from '@mui/material';
import { locationRows } from 'src/app/dashboard/my-projects/table-data/project-locations';
import {
  Autocomplete,
  Select,
  Menu,
  MenuItem,
  IconButton,
  Box,
  Breadcrumbs,
  Button,
  ButtonProps,
  Card,
  CardContent,
  Chip,
  Link,
  Stack,
  TextField,
  Typography,
  Stepper,
  Step,
  StepButton,
  Divider,
  SvgIcon,
  Skeleton,
  OutlinedInput,
  InputAdornment,
  useMediaQuery,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import type { Theme } from '@mui/material/styles/createTheme';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMemo,
  faXmark,
  faListCheck,
  faCalendarDays,
  faEllipsisStrokeVertical,
  faAngleDown,
} from '@fortawesome/pro-light-svg-icons';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  formatCustomCompleteDate,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {
  GridColDef,
  GridDensity,
  GridRowSelectionModel,
  GridFilterModel,
  GridPaginationModel,
  GridColumnGroupingModel,
  DataGridPremiumProps,
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridRenderCellParams,
  gridFilteredDescendantCountLookupSelector,
  useGridApiContext,
  useGridSelector,
  GridApi,
  GridRowModel,
  GridRowId,
  GridTreeNode,
  useGridApiRef,
} from '@mui/x-data-grid-premium';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { green, success, info, warning, error } from 'src/theme/colors';
import {
  CustomGridTreeDataGroupingCell,
  RowType,
} from 'src/custom-components/custom-grid-tree/customGridTreeDataGroupingCell';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

interface BulkUpdateDrawerProps {
  onNext?: () => void | any;
  currentStep?: number;
}

type AppliedFilters = {
  locationType: string[];
  city: string[];
  state: string[];
  region: string[];
  // locationID: string[];
};

export const BulkUpdateDrawer: FC<BulkUpdateDrawerProps> = ({ onNext, currentStep = 0 }) => {
  const loading = useLoadingDelay(1000);
  const isMounted = useMounted();
  const macUp = useMediaQuery((theme: Theme) => theme.breakpoints.down(1367));
  const queryRef = useRef<HTMLInputElement | null>(null);
  const { setComponent } = useUI<UiContextType>();
  const { showSnackbar } = useUI();
  const router = useRouter();
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);

  const [hover1, setHover1] = useState(false);
  const [hover2, setHover2] = useState(false);
  const [hover3, setHover3] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const [searchQuery, setSearchQuery] = useState('');
  const [accordianExpanded, setAccordianExpanded] = useState(false);
  const [locationExpand, setLocationExpand] = useState(false);
  const [projectExpand, setProjectExpand] = useState(false);
  const [rowSelectionModel, setRowSelectionModel] = useState<boolean>(false);
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase();
  const [density, setDensity] = useState<GridDensity>(storedGridDensity as GridDensity);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const [selectedRows, setSelectedRows] = React.useState<GridRowSelectionModel>([]);
  const [showAllRows, setShowAllRows] = React.useState(true);
  const [checkboxSelectionVisibleOnly, setCheckboxSelectionVisibleOnly] = React.useState(true);
  const [paginationModel, setPaginationModel] = React.useState<GridPaginationModel>({
    page: 0,
    pageSize: 100,
  });
  const [clearSelectionWarning, setClearSelectionWarning] = React.useState<boolean>(false);
  const [allRowSelectionModels, setAllRowSelectionModels] = React.useState<boolean>(false);
  const [rowDrawerSelectionModel, setRowDrawerSelectionModel] = React.useState<boolean>(false);
  const [allRowDrawerSelection, setAllRowDrawerSelection] = React.useState<boolean>(false);
  const [allRowSelectionButtonText, setAllRowSelectionButtonText] = React.useState<string>(
    `Select all ${locationRows.length} rows`
  );
  const [clearAllRowSelection, setClearAllRowSelection] = React.useState(false);
  const [filterModel, setFilterModel] = React.useState<GridFilterModel>({
    items: [],
  });

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const showPagination = locationRows.length >= 100; // Determine if pagination should be shown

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

  const customFilteredRows = useMemo(() => {
    console.log('appliedFilters', appliedFilters);

    // Check if any filters are applied
    const hasActiveFilters = Object.values(appliedFilters || {}).some(
      (filter) => Array.isArray(filter) && filter.length > 0
    );

    // If no rows are selected and no filters are applied, show all rows
    if (selectedRows?.length === 0 && !hasActiveFilters) {
      return locationRows;
    }
    // Filter the selected rows if showAllRows is false
    const rowsToFilter = showAllRows
      ? locationRows
      : locationRows.filter((row) => selectedRows?.includes(row.id));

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

  const clearSelectionOpen = () => {
    setClearSelectionWarning(true);
  };

  const clearSelectionClose = () => {
    setSelectedRows([]);
    setShowAllRows(true);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setClearSelectionWarning(false);
  };

  const allRowSelectionButtonClick = () => {
    setSelectedRows(locationRows.map((row) => row.id));
    setAllRowSelectionButtonText('Undo Selection');
    setClearAllRowSelection(true);
  };

  const clearAllRowSelectionButton = () => {
    setSelectedRows([]);
    setAllRowSelectionButtonText(`Select all ${locationRows.length} rows`);
    setAllRowSelectionModels(false);
    setClearAllRowSelection(false);
  };

  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorProjectBtn(event.currentTarget);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };

  const handleShowAll = () => {
    // Logic to show all rows
    setShowAllRows(true);
    handleClose(); // Assuming this is to close the menu
  };

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  const handleShowSelected = () => {
    // Logic to show only selected rows
    setFilterModel({ items: [] });
    setShowAllRows(false);
    handleClose(); // Assuming this is to close the menu
  };

  const rowsTree: RowType[] = [
    { hierarchy: ['Site & Structural'], id: 0, name: 'Site & Structural' },
    {
      hierarchy: ['Site & Structural', 'RAD Center Information'],
      id: 1,
      name: 'RAD Center Information',
    },
    {
      hierarchy: ['Site & Structural', 'RAD Center Information', 'Verified RAD Center'],
      id: 2,
      name: 'Verified RAD Center',
    },
    {
      hierarchy: ['Site & Structural', 'Structural Analysis'],
      id: 3,
      name: 'Structural Analysis',
    },
    {
      hierarchy: ['Site & Structural', 'Structural Analysis', 'Structural Analysis Received'],
      id: 4,
      name: 'Structural Analysis Received',
    },
    { hierarchy: ['Power'], id: 5, name: 'Power' },
    {
      hierarchy: ['Power', 'Power Design'],
      id: 6,
      name: 'Power Design',
    },
    {
      hierarchy: ['Power', 'Power Design', 'Utility App Submitted'],
      id: 7,
      name: 'Utility App Submitted',
    },
    {
      hierarchy: ['Power', 'Power Walk'],
      id: 8,
      name: 'Power Walk',
    },
    {
      hierarchy: ['Power', 'Power Walk', 'Power Walk Required'],
      id: 9,
      name: 'Power Walk Required',
    },
    {
      hierarchy: ['Lease'],
      id: 10,
      name: 'Lease',
    },
    {
      hierarchy: ['Lease', 'Legal Review'],
      id: 11,
      name: 'Legal Review',
    },
    {
      hierarchy: ['Lease', 'Legal Review', 'Lease Reviewed'],
      id: 12,
      name: 'Lease Reviewed',
    },
    {
      hierarchy: ['Lease', 'Lease Execution'],
      id: 13,
      name: 'Lease Execution',
    },
    {
      hierarchy: ['Lease', 'Lease Execution', 'Routed for Execution'],
      id: 14,
      name: 'Routed for Execution',
    },
    {
      hierarchy: ['Zoning & Permits'],
      id: 15,
      name: 'Zoning & Permits',
    },
    {
      hierarchy: ['Zoning & Permits', 'Zoning Jurisdiction Requirements'],
      id: 16,
      name: 'Zoning Jurisdiction Requirements',
    },
    {
      hierarchy: ['Zoning & Permits', 'Zoning Jurisdiction Requirements', 'Type of Zoning'],
      id: 17,
      name: 'Type of Zoning',
    },
    {
      hierarchy: ['Zoning & Permits', 'Zoning Jurisdiction Requirements', 'Zoning Duration'],
      id: 18,
      name: 'Zoning Duration',
    },
    {
      hierarchy: ['Construction'],
      id: 19,
      name: 'Construction',
    },
    {
      hierarchy: ['Construction', 'Pre-Construction'],
      id: 20,
      name: 'Pre-Construction',
    },
    {
      hierarchy: ['Construction', 'Pre-Construction', 'GC Bid Date'],
      id: 21,
      name: 'GC Bid Date',
    },
    {
      hierarchy: ['Construction', 'Pre-Construction', 'GC WO Issued'],
      id: 22,
      name: 'GC WO Issued',
    },
    {
      hierarchy: ['Cost Tracking'],
      id: 23,
      name: 'Cost Tracking',
    },
    {
      hierarchy: ['Cost Tracking', 'Cost Tracking'],
      id: 24,
      name: 'Cost Tracking',
    },
    {
      hierarchy: ['Cost Tracking', 'Cost Tracking', 'Labour Cost ($)'],
      id: 25,
      name: 'Labour Cost ($)',
    },
  ];

  const treeColumns: GridColDef[] = [];

  const groupingColDef: DataGridPremiumProps['groupingColDef'] = {
    headerName: 'Select All',
    minWidth: 1000,
    renderCell: (params) => (
      <CustomGridTreeDataGroupingCell
        {...params}
        isTreeSelection={true}
        // isToggleSelectAll={isToggleSelectAll}
        // isExpandAll={isExpandAll}
        // collapseAll={collapseAll}
        // setIsExpandAll={setIsExpandAll}
        // setCollapseAll={setCollapseAll}
        // collapsedNodes={collapsedNodes}
        // setCollapsedNodes={setCollapsedNodes}
      />
    ),
  };

  const getTreeDataPath: DataGridPremiumProps['getTreeDataPath'] = (row) => row.hierarchy;

  const columns: GridColDef[] = [
    {
      field: 'locationId',
      headerName: 'Location ID',
      minWidth: 160,
      flex: 0.5,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                LOCATION ID
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={130} />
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
              <NextLink href="">{params.value}</NextLink>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'locationType',
      headerName: 'Location Type',
      minWidth: 160,
      flex: 0.5,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                LOCATION TYPE
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'city',
      headerName: 'City',
      minWidth: 160,
      flex: 0.5,
      editable: true,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                CITY
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: (params) => (
        <Select
          value={params.value}
          onChange={(e) =>
            params.api.setEditCellValue({
              id: params.id,
              field: params.field,
              value: e.target.value,
            })
          }
          fullWidth
        >
          <MenuItem value="Washington">Washington</MenuItem>
          <MenuItem value="San Francisco">San Francisco</MenuItem>
          <MenuItem value="Wolverhampton">Wolverhampton</MenuItem>
        </Select>
      ),
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'state',
      headerName: 'State',
      minWidth: 160,
      flex: 0.5,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                STATE
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'region',
      headerName: 'Region',
      minWidth: 160,
      flex: 0.5,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                REGION
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'Actions',
      filterable: false,
      hideable: false,
      headerName: '',
      type: 'string',
      editable: false,
      disableColumnMenu: true,
      sortable: false,
      minWidth: 60,
      flex: 0.1,
      align: 'center',
      cellClassName: 'option-cell',
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              width={30}
              height={30}
            />
          ) : (
            <IconButton
              aria-label="project-menu"
              sx={{ width: '34px' }}
              onClick={(e) => {
                handleProjectBtn(e, params.row.id);
              }}
            >
              <FontAwesomeIcon
                icon={faEllipsisStrokeVertical}
                fontSize="18px"
              />
            </IconButton>
          )}
        </>
      ),
    },
  ];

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
    locationRows.forEach((location) => {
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
    console.log('selectedRows', selectedRows?.length);
    if (checkboxSelectionVisibleOnly && selectedRows?.length >= paginationModel.pageSize) {
      setAllRowSelectionModels(true);
    } else {
      setAllRowSelectionModels(false);
    }
  }, [selectedRows, checkboxSelectionVisibleOnly, paginationModel.pageSize]);

  return (
    <>
      <Grid container>
        <Grid
          xl={12}
          lg={12}
          sx={{ margin: '0 auto' }}
        >
          <Stack
            alignItems="center"
            sx={{ width: '100%', height: '100%' }}
          >
            {currentStep === 0 && (
              <>
                <Box
                  sx={{
                    width: '100%',
                    height: 'calc(100vh - 200px)',
                    marginBottom: '8px !important',
                  }}
                >
                  <Stack
                    my={macUp ? 8 : 24}
                    alignItems="center"
                    sx={{ width: '100%' }}
                  >
                    <Grid
                      xl={8}
                      lg={12}
                      sx={{ margin: 'auto' }}
                    >
                      <Stack
                        display="flex"
                        justifyContent="space-evenly"
                        direction="row"
                        alignItems="center"
                        sx={{ width: '100%' }}
                      >
                        <Box
                          sx={{
                            height: '330px',
                            width: '300px',
                            position: 'relative',
                            cursor: 'pointer',
                          }}
                          onMouseEnter={() => setHover1(true)}
                          onMouseLeave={() => setHover1(false)}
                        >
                          <Box
                            sx={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              border: hover1 ? '2px solid #6366F1' : 'none',
                              borderRadius: '20px',
                              pointerEvents: 'none',
                            }}
                          />
                          <Card sx={{ height: '100%', width: '100%' }}>
                            <CardContent sx={{ padding: '24px', paddingBottom: '24px !important' }}>
                              <Stack
                                sx={{
                                  height: '80px',
                                  width: '80px',
                                  backgroundColor: '#15B79E',
                                  borderRadius: '20px',
                                }}
                              >
                                <SvgIcon sx={{ margin: 'auto', fontSize: '45px', color: 'white' }}>
                                  <FontAwesomeIcon icon={faMemo} />
                                </SvgIcon>
                              </Stack>
                              <Stack
                                my={3}
                                gap={1}
                                sx={{ width: '100%', height: '98px' }}
                              >
                                <Typography variant="h6">Capture Responses</Typography>
                                <Typography variant="body2">
                                  Capture and update responses in bulk for multiple fields across
                                  various locations
                                </Typography>
                              </Stack>
                              {hover1 && (
                                <Button
                                  variant="contained"
                                  sx={{ transition: 'opacity 0.3s', opacity: hover1 ? 1 : 0 }}
                                  onClick={onNext}
                                >
                                  Continue
                                </Button>
                              )}
                            </CardContent>
                          </Card>
                        </Box>

                        <Box
                          sx={{ height: '330px', width: '300px', position: 'relative' }}
                          // onMouseEnter={() => setHover2(true)}
                          // onMouseLeave={() => setHover2(false)}
                        >
                          <Box
                            sx={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              border: hover2 ? '2px solid #6366F1' : 'none',
                              borderRadius: '20px',
                              pointerEvents: 'none',
                            }}
                          />
                          <Card sx={{ height: '100%', width: '100%' }}>
                            <CardContent sx={{ padding: '24px', paddingBottom: '24px !important' }}>
                              <Stack
                                sx={{
                                  height: '80px',
                                  width: '80px',
                                  backgroundColor: '#6366F1',
                                  borderRadius: '20px',
                                }}
                              >
                                <SvgIcon sx={{ margin: 'auto', fontSize: '45px', color: 'white' }}>
                                  <FontAwesomeIcon icon={faListCheck} />
                                </SvgIcon>
                              </Stack>
                              <Stack
                                my={3}
                                gap={1}
                                sx={{ width: '100%', height: '98px' }}
                              >
                                <Typography variant="h6">Assign Tasks</Typography>
                                <Typography variant="body2">
                                  Assign users in bulk for multiple tasks across various locations
                                </Typography>
                              </Stack>
                              {hover2 && (
                                <Button
                                  variant="contained"
                                  sx={{ transition: 'opacity 0.3s', opacity: hover2 ? 1 : 0 }}
                                  onClick={onNext}
                                >
                                  Continue
                                </Button>
                              )}
                            </CardContent>
                          </Card>
                        </Box>
                        <Box
                          sx={{ height: '330px', width: '300px', position: 'relative' }}
                          // onMouseEnter={() => setHover3(true)}
                          // onMouseLeave={() => setHover3(false)}
                        >
                          <Box
                            sx={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              border: hover3 ? '2px solid #6366F1' : 'none',
                              borderRadius: '20px',
                              pointerEvents: 'none',
                            }}
                          />
                          <Card sx={{ height: '100%', width: '100%' }}>
                            <CardContent sx={{ padding: '24px', paddingBottom: '24px !important' }}>
                              <Stack
                                sx={{
                                  height: '80px',
                                  width: '80px',
                                  backgroundColor: '#9E77ED',
                                  borderRadius: '20px',
                                }}
                              >
                                <SvgIcon sx={{ margin: 'auto', fontSize: '45px', color: 'white' }}>
                                  <FontAwesomeIcon icon={faCalendarDays} />
                                </SvgIcon>
                              </Stack>
                              <Stack
                                my={3}
                                gap={1}
                                sx={{ width: '100%', height: '98px' }}
                              >
                                <Typography variant="h6">Record Dates</Typography>
                                <Typography variant="body2">
                                  Capture forecast and actual dates in bulk for multiple tasks
                                  across various locations
                                </Typography>
                              </Stack>
                              {hover3 && (
                                <Button
                                  variant="contained"
                                  sx={{ transition: 'opacity 0.3s', opacity: hover3 ? 1 : 0 }}
                                  onClick={onNext}
                                >
                                  Continue
                                </Button>
                              )}
                            </CardContent>
                          </Card>
                        </Box>
                      </Stack>
                    </Grid>
                  </Stack>
                </Box>
              </>
            )}
            {currentStep === 1 && (
              <>
                <Box
                  sx={{
                    width: '100%',
                    height: 'calc(100vh - 200px)',
                    marginBottom: '8px !important',
                  }}
                >
                  <Card>
                    <CardContent
                      sx={{
                        height: '100%',
                        width: '100%',
                        padding: 0,
                        paddingBottom: '0px !important',
                      }}
                    >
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
                                sx={{ backgroundColor: error.light }}
                              >
                                <Stack>
                                  <Typography
                                    variant="body1"
                                    color="text.primary"
                                  >
                                    Are you sure you want to clear the selection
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
                                      showSnackbar('error', 'All selection has been cleared');
                                      clearSelectionClose();
                                      setRowSelectionModel(false);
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
                                height: clearSelectionWarning
                                  ? 'calc(100vh - 160px)'
                                  : 'calc(100vh - 90px)',
                              }}
                            >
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
                                }}
                                disableVirtualization
                                getRowClassName={(params) =>
                                  `super-app-theme--${params.row.status}`
                                }
                                pageSizeOptions={[25, 50, 100]}
                                checkboxSelection={true}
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
                                    showTrashButton: false,
                                    showEllipsisButton: false,
                                    showEllipsisMenuButton: false,
                                    showFilterButton: false,
                                    onCustomFilterButtonClick,
                                    showCustomFilterButton: false,
                                    appliedFilterCount, // Use memoized filter count here
                                    resetFilters,
                                    allRowSelectionText: (
                                      <>
                                        All <strong>{selectedRows?.length} </strong> locations on
                                        this page are selected.
                                      </>
                                    ),
                                    allRowSelectionButtonText: allRowSelectionButtonText,
                                    allRowSelectionButtonVarint: 'text',
                                    allRowSelectionButtonClick: () => {
                                      clearAllRowSelection
                                        ? clearAllRowSelectionButton()
                                        : allRowSelectionButtonClick();
                                    },
                                    showCustomMenuButtonOnClick: true,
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
                                    onSelectSingleButtonClick: () => {
                                      clearSelectionOpen();
                                    },
                                    onSelectSingleButtonVariant: 'text',
                                    onSelectSingleButtonColor: 'primary',
                                  },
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
                                      ? setRowSelectionModel(true)
                                      : setRowSelectionModel(false);
                                  }
                                  if (
                                    checkboxSelectionVisibleOnly &&
                                    newRowSelectionModel.length >= paginationModel.pageSize
                                  ) {
                                    setAllRowSelectionModels(true);
                                  }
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
                    </CardContent>
                  </Card>
                </Box>
              </>
            )}
            {currentStep === 2 && (
              <>
                <Box
                  sx={{
                    width: '100%',
                    height: 'calc(100vh - 200px)',
                    marginBottom: '8px !important',
                  }}
                >
                  <Card>
                    <CardContent
                      sx={{
                        height: '100%',
                        width: '100%',
                        padding: 0,
                        paddingBottom: '0px !important',
                      }}
                    >
                      <div
                        style={{
                          height: 'calc(100vh - 90px)',
                        }}
                      >
                        <StyledDataGrid
                          treeData
                          getTreeDataPath={getTreeDataPath}
                          rows={rowsTree}
                          columns={treeColumns}
                          groupingColDef={groupingColDef}
                          density={density}
                          onDensityChange={(newDensity) => setDensity(newDensity)}
                          sx={dataGridStylesListView}
                          pagination={rowsTree.length > 20}
                          initialState={{
                            pagination: {
                              paginationModel: {
                                pageSize: 100,
                              },
                            },
                          }}
                          rowGroupingColumnMode="multiple"
                          hideFooter={true}
                          disableVirtualization
                          getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                          pageSizeOptions={[25, 50, 100]}
                          // checkboxSelection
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
                              anchorEl: filterButtonEl,
                            },
                            toolbar: {
                              setFilterButtonEl,
                              setFilterActive,
                              loadingState: loading,
                              RowSelectionModel: false,
                              showColumnsButton: false,
                              showExportButton: false,
                              showDensitySelector: false,
                            },
                          }}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </Box>
              </>
            )}
          </Stack>
        </Grid>
      </Grid>
    </>
  );
};
