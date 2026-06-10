'use client';

import React, { useState, useEffect, useMemo, useRef, FC } from 'react';
import NextLink from 'next/link';
import { paths } from 'src/paths';
import { useUI } from 'src/lib/hooks/use-ui';
import Grid from '@mui/material/Unstable_Grid2';
import {
  Avatar,
  Box,
  Button,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  SvgIcon,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAngleDown, faPlus } from '@fortawesome/pro-light-svg-icons';
import { faFlagPennant } from '@fortawesome/pro-solid-svg-icons';
import {
  GridColDef,
  GridDensity,
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  GridRowSelectionModel,
  GridFilterModel,
  GridPaginationModel,
  MuiEvent,
} from '@mui/x-data-grid-premium';
import { locationRows } from 'src/app/dashboard/my-projects/table-data/project-locations';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid, formatCustomCompleteDate } from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { AvatarBackgroundColor } from 'src/custom-components/avatar-background-color/avatarBgColor';
import CustomAssigneeEditComponent from 'src/custom-components/custom-assignee-edit/custom-assignee-edit';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';
import type { AssetDecomRowType, EditedCells, Params, AppliedFilters } from '../../types';
import { tempRowsAssetDecom, locations } from '../../data/mock-data';
import { generateAvatarInitials } from '../../utils';

interface AssetDecomDataGridProps {
  mode: 'location-select' | 'editable-grid';
  loading: boolean;
  density: GridDensity;
  onDensityChange: (density: GridDensity) => void;
  editedCells: EditedCells;
  setEditedCells: React.Dispatch<React.SetStateAction<EditedCells>>;
  avatarBackgroundColors: AvatarBackgroundColor[];
  storedDateFormat: string;
}

export const AssetDecomDataGrid: FC<AssetDecomDataGridProps> = ({
  mode,
  loading,
  density,
  onDensityChange,
  editedCells,
  setEditedCells,
  avatarBackgroundColors,
  storedDateFormat,
}) => {
  const theme = useTheme();
  const { showSnackbar } = useUI();

  // ---------------------------------------------------- Location-select mode state ------------------------------------------------
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const [showAllRows, setShowAllRows] = useState<boolean>(true);
  const [selectedRows, setSelectedRows] = useState<GridRowSelectionModel>([]);
  const [locationRowsAssign, setLocationRowsAssign] = useState(locationRows);
  const showPaginationLocationAssign = locationRows.length >= 100;
  const [clearSelectionWarning, setClearSelectionWarning] = useState<boolean>(false);
  const [filterModel, setFilterModel] = useState<GridFilterModel>({ items: [] });
  const [checkboxSelectionVisibleOnly, setCheckboxSelectionVisibleOnly] = useState(true);
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({ page: 0, pageSize: 100 });
  const [selectedLocationRows, setSelectedLocationRows] = useState<string[]>([]);
  const [rowDrawerSelectionModel, setRowDrawerSelectionModel] = useState<boolean>(false);
  const [allRowDrawerSelection, setAllRowDrawerSelection] = useState<boolean>(false);
  const [allRowSelectionButtonText, setAllRowSelectionButtonText] = useState<string>(
    `Select all ${locationRows.length} rows`
  );
  const [allRowSelectionModels, setAllRowSelectionModels] = useState<boolean>(false);
  const [clearAllRowSelection, setClearAllRowSelection] = useState(false);
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = useState(true);
  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  const [openAdvanceFilters, setOpenAdvanceFilters] = useState(true);
  const [onFilterClick, setOnFilterClick] = useState<boolean>(false);

  // Filter state
  const [locationType, setLocationType] = useState<filterHeaderType[]>([]);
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
    [key: string]: filterHeaderType[];
  }>({
    State: [],
    City: [],
  });
  const [appliedFilters, setAppliedFilters] = useState<AppliedFilters>({
    locationType: [],
    city: [],
    state: [],
    region: [],
  });

  // ---------------------------------------------------- Editable-grid mode state ------------------------------------------------
  const [rowsAssetDecom, setRowsAssetDecom] = useState<AssetDecomRowType[]>(tempRowsAssetDecom);
  const [newAssetDecomRowsCount, setNewAssetDecomRowsCount] = useState<number | string>(
    500 - tempRowsAssetDecom.length
  );

  // ---------------------------------------------------- Location-select functions ------------------------------------------------

  const getCellClassName = (params: Params) => {
    const { id, field } = params;
    return editedCells[id] && editedCells[id][field] ? 'edited-cell' : '';
  };

  const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
    setSelectedDropdownValue(prevValues => ({
      ...prevValues,
      [categoryName]: newValue,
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
      selectedDropdownValue: selectedDropdownValue['City'],
      setSelectedDropdownValue: handleDropdownValueChange('City'),
      isExpanded: true,
      fieldType: 'dropdown',
    },
    State: {
      name: 'State',
      items: state,
      onChange: setState,
      selectedDropdownValue: selectedDropdownValue['State'],
      setSelectedDropdownValue: handleDropdownValueChange('State'),
      isExpanded: true,
      fieldType: 'dropdown',
    },
    Region: {
      name: 'Region',
      items: region,
      onChange: setRegion,
      isExpanded: true,
      fieldType: 'text',
    },
  };

  const clearSelectionClose = () => {
    setSelectedRows([]);
    setSelectedLocationRows([]);
    setShowAllRows(true);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setClearSelectionWarning(false);
  };

  const clearAllRowSelectionButton = () => {
    setSelectedRows([]);
    setSelectedLocationRows([]);
    setAllRowSelectionButtonText(`Select all ${locationRows.length} rows`);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setAllRowSelectionModels(false);
    setClearAllRowSelection(false);
  };

  const allRowSelectionButtonClick = () => {
    setSelectedRows(locationRows.map(row => row.id));
    setSelectedLocationRows(locationRows.map(row => row.locationId));
    setAllRowSelectionButtonText('Undo Selection');
    setClearAllRowSelection(true);
  };

  const clearSelectionOpen = () => {
    setClearSelectionWarning(true);
  };

  const handleClose = () => {
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach(row => {
      row.classList.remove('Mui-hovered');
    });
  };

  const handleShowSelected = () => {
    setFilterModel({ items: [] });
    setShowAllRows(false);
    handleClose();
  };

  const handleShowAll = () => {
    setShowAllRows(true);
    handleClose();
  };

  const customFilteredRows = useMemo(() => {
    const hasActiveFilters = Object.values(appliedFilters || {}).some(
      filter => Array.isArray(filter) && filter.length > 0
    );

    if (selectedRows.length === 0 && !hasActiveFilters) {
      return locationRowsAssign;
    }

    const rowsToFilter = showAllRows
      ? locationRowsAssign
      : locationRowsAssign.filter(row => selectedRows.includes(row.id));

    const filteredRows = rowsToFilter.filter(row => {
      let matches = true;

      if (appliedFilters?.locationType?.length > 0) {
        matches = matches && appliedFilters.locationType?.some(lt => row.locationType.includes(lt));
      }

      if (appliedFilters?.city?.length > 0) {
        matches = matches && appliedFilters.city.some(c => row.city === c);
      }

      if (appliedFilters?.state?.length > 0) {
        matches = matches && appliedFilters.state?.some(s => row.state.includes(s));
      }

      if (appliedFilters?.region?.length > 0) {
        matches = matches && appliedFilters.region?.some(r => row.region === r);
      }

      return matches;
    });

    return filteredRows;
  }, [appliedFilters, showAllRows, locationRowsAssign, selectedRows]);

  const resetFilters = () => {
    setAppliedFilters({
      locationType: [],
      city: [],
      state: [],
      region: [],
    });
    setLocationType(initialLocationType);
    setCity(initialCity);
    setState(initialState);
    setRegion(initialRegion);
    setLocationId(initialLocationId);

    if (advancedFiltersPanelRef.current) {
      advancedFiltersPanelRef.current.handleClearAll();
    }
  };

  const appliedFilterCount = useMemo(() => {
    let count = 0;

    Object.keys(appliedFilters).forEach(key => {
      const filterValue = appliedFilters[key as keyof AppliedFilters];

      if (Array.isArray(filterValue) && filterValue.length > 0) {
        count += filterValue.length;
      } else if (filterValue && !Array.isArray(filterValue)) {
        count += 1;
      }
    });

    return count;
  }, [appliedFilters]);

  const onCustomFilterButtonClick = () => {
    setOnFilterClick(true);
    setOpenAdvanceFilters(true);
  };

  const handleCloseAdvanceFilters = () => {
    setOnFilterClick(false);
    setOpenAdvanceFilters(false);
    if (advancedFiltersPanelRef.current) {
      advancedFiltersPanelRef.current.resetTabValue();
    }
  };

  const handleDockChange = (isDockedToLeft: boolean) => {
    setIsDocktToLeft(isDockedToLeft);
  };

  const handleApplyFilters = (filters: AppliedFilters) => {
    setAppliedFilters(filters);
  };

  // ---------------------------------------------------- Location-select columns ------------------------------------------------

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
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Location ID
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={100} />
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
        <>{loading ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value}</>
      ),
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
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
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                City
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>{loading ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value}</>
      ),
    },
    {
      field: 'state',
      headerName: 'State',
      minWidth: 120,
      flex: 0.3,
      display: 'flex',
      renderCell: (params: any) => (
        <>{loading ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value}</>
      ),
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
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
        <>{loading ? <Skeleton animation='wave' variant='rounded' width={100} /> : params.value}</>
      ),
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={100} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Region
              </Typography>
            )}
          </>
        );
      },
    },
  ];

  // ---------------------------------------------------- filterCategories ------------------------------------------------

  const filterCategories: FilterCategoryMapping[] = assignLocationColumns
    .map(column => {
      const category = categoryMapping[column.headerName as keyof typeof categoryMapping];

      if (category) {
        return {
          name: category.name,
          items: category.items || [],
          value: category.value || null,
          onChange: category.onChange,
          isExpanded: category.isExpanded,
          selectedDropdownValue: category.selectedDropdownValue || [],
          setSelectedDropdownValue: category.setSelectedDropdownValue,
          fieldType: category.fieldType,
        };
      }
      return null;
    })
    .filter(Boolean) as FilterCategoryMapping[];

  // ---------------------------------------------------- useEffect ------------------------------------------------

  useEffect(() => {
    const locationTypeCountMap: { [key: string]: number } = {};
    const cityCountMap: { [key: string]: number } = {};
    const stateCountMap: { [key: string]: number } = {};
    const regionCountMap: { [key: string]: number } = {};
    const locationIdCountMap: { [key: string]: number } = {};

    locationRowsAssign.forEach(location => {
      const { locationType, city, state, region, locationId } = location;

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

    const mapToArray = (countMap: { [key: string]: number }) =>
      Object.keys(countMap)
        .map((key, index) => ({
          id: index + 1,
          label: key,
          count: countMap[key],
          checked: false,
        }))
        .sort((a, b) => a.label.localeCompare(b.label));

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

    setInitialLocationType(locationTypeArray);
    setInitialCity(cityArray);
    setInitialState(stateTypeArray);
    setInitialRegion(regionArray);
    setInitialLocationId(locationIdArray);
  }, []);

  // ---------------------------------------------------- Editable-grid functions ------------------------------------------------

  const handleAddAssetDecomRows = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter') {
      const numberOfRows = Number(newAssetDecomRowsCount);

      if (isNaN(numberOfRows) || numberOfRows <= 0) {
        return;
      }

      const newAssetDecomRows = Array.from({ length: numberOfRows }, (_, index) => ({
        id: rowsAssetDecom.length + index,
        location: 'Select Location',
        assignee: '',
        plannedDate: '',
        priority: '',
      }));

      setRowsAssetDecom(prevRows => [...prevRows, ...newAssetDecomRows]);

      setNewAssetDecomRowsCount(500 - (rowsAssetDecom.length + numberOfRows));
    }
  };

  const renderEditInputCellRowsAssetDecom: GridColDef['renderCell'] = params => {
    return (
      <CustomAssigneeEditComponent
        {...params}
        assignedRows={rowsAssetDecom}
        setAssignedRows={setRowsAssetDecom}
        setEditedCells={setEditedCells}
        rowDataset={tempRowsAssetDecom}
        avatarBackgroundColors={avatarBackgroundColors}
        isSingleSelect={true}
      />
    );
  };

  // ---------------------------------------------------- Asset Decom columns ------------------------------------------------

  const assetDecomColumns: GridColDef[] = [
    {
      field: 'id',
      headerName: '',
      maxWidth: 50,
      flex: 0.3,
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={50} />
          ) : (
            <Stack direction='row' alignItems='center' justifyContent='center' sx={{ height: '100%' }}>
              <Typography variant='subtitle2'>{params.value + 1}.</Typography>
            </Stack>
          )}
        </>
      ),
    },
    {
      field: 'location',
      headerName: 'Location',
      minWidth: 400,
      flex: 0.3,
      editable: true,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              {'Location *'}
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Stack direction='row' alignItems='center' sx={{ height: '100%' }}>
              <Typography
                variant={params.value === 'Select Location' ? 'body2' : 'subtitle2'}
                color={params.value === 'Select Location' ? 'text.secondary' : 'text.primary'}
              >
                {params.value}
              </Typography>
            </Stack>
          )}
        </>
      ),
      renderEditCell: params => (
        <Select
          value={params.value || ''}
          onChange={e => {
            const newValue = e.target.value;
            params.api.setEditCellValue({ id: params.id, field: params.field, value: newValue }, e);
          }}
          fullWidth
          sx={{ width: '100%' }}
        >
          {locations.map(location => (
            <MenuItem key={location.id} value={location.name}>
              {location.name}
            </MenuItem>
          ))}
        </Select>
      ),
    },
    {
      field: 'assignee',
      headerName: 'Assignee',
      minWidth: 255,
      flex: 0.5,
      display: 'flex',
      editable: true,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={130} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Assignee
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={130} />
          ) : params.value ? (
            <Box>
              <Stack direction='row' gap={1} alignItems='center'>
                <Avatar
                  sx={{
                    width: 24,
                    height: 24,
                    mr: 1,
                    backgroundColor:
                      avatarBackgroundColors.find(color => color.id === params.row.id)?.color ||
                      'warning.lightest',
                  }}
                >
                  {generateAvatarInitials(params.value)}
                </Avatar>
                {params.value}
              </Stack>
            </Box>
          ) : (
            <Stack direction='row' alignItems='center' sx={{ height: '100%' }}>
              <Typography variant='body2' color='text.secondary'>
                Select Assignee
              </Typography>
            </Stack>
          )}
        </>
      ),
      renderEditCell: renderEditInputCellRowsAssetDecom,
    },
    {
      field: 'plannedDate',
      headerName: 'Planned date',
      minWidth: 200,
      flex: 0.3,
      editable: true,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={120} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Planned date
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={120} />
          ) : params.value ? (
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          ) : (
            <Stack direction='row' alignItems='center' sx={{ height: '100%' }}>
              <Typography variant='body2' color='text.secondary'>
                Select Planned Date
              </Typography>
            </Stack>
          )}
        </>
      ),
      renderEditCell: params => (
        <DatePicker
          value={params.value ? new Date(params.value) : null}
          onChange={(newValue: Date | null) => {
            if (newValue) {
              params.api.setEditCellValue({
                id: params.id,
                field: 'plannedDate',
                value: newValue,
              });
            }
          }}
          slots={{ textField: TextField }}
          slotProps={{
            textField: {
              fullWidth: true,
              autoFocus: true,
            },
          }}
        />
      ),
    },
    {
      field: 'priority',
      headerName: 'Priority',
      minWidth: 200,
      flex: 0.3,
      display: 'flex',
      editable: true,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Priority
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => {
        let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
        switch (params.value) {
          case 'Critical':
            color = 'error';
            break;
          case 'High':
            color = 'warning';
            break;
          case 'Medium':
            color = 'primary';
            break;
          case 'Low':
            color = 'info';
            break;
          default:
            color = 'secondary';
        }

        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={80} />
            ) : params.value ? (
              <Stack alignItems='center' gap={2} direction='row' sx={{ height: '100%' }}>
                <SvgIcon fontSize='small' sx={{ color: theme.palette[color].main, width: '14px' }}>
                  <FontAwesomeIcon icon={faFlagPennant} />
                </SvgIcon>
                <Typography sx={{ color: 'text.primary' }} variant='body2'>
                  {params.value}
                </Typography>
              </Stack>
            ) : (
              <Typography variant='body2' color='text.secondary'>
                Select Priority
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: params => (
        <Select
          value={params.value || ''}
          onChange={e => {
            const newValue = e.target.value;
            params.api.setEditCellValue({ id: params.id, field: params.field, value: newValue }, e);
          }}
          fullWidth
          sx={{ width: '100%' }}
        >
          {['Critical', 'High', 'Medium', 'Low'].map(priority => (
            <MenuItem key={priority} value={priority}>
              {priority}
            </MenuItem>
          ))}
        </Select>
      ),
    },
  ];

  // ---------------------------------------------------- Render ------------------------------------------------

  if (mode === 'location-select') {
    return (
      <Grid container>
        <Grid lg={8.6}>
          {clearSelectionWarning && (
            <Stack
              direction='row'
              gap={2}
              justifyContent='space-between'
              alignItems='center'
              padding={2}
              margin={2}
              mb={0}
              sx={{ backgroundColor: 'error.light', borderRadius: 1.5 }}
            >
              <Stack>
                <Typography variant='body1' color='text.primary'>
                  Are you sure you want to clear the selection?
                </Typography>
              </Stack>
              <Stack direction='row' gap={2}>
                <Button
                  onClick={() => {
                    setClearSelectionWarning(false);
                  }}
                  variant='text'
                  sx={{ color: 'inherit' }}
                  size='small'
                >
                  No
                </Button>
                <Button
                  onClick={() => {
                    if (selectedRows.length > 1) {
                      showSnackbar('error', 'All selection(s) have been cleared');
                    } else {
                      showSnackbar('error', 'Selected location has been cleared');
                    }
                    clearSelectionClose();
                  }}
                  variant='contained'
                  color='error'
                  size='small'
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
              rows={customFilteredRows}
              sx={dataGridStylesListView}
              columns={assignLocationColumns}
              density={density}
              onDensityChange={onDensityChange}
              pagination={showPaginationLocationAssign}
              cellSelection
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
                  setColumnsButtonEl,
                  setFilterActive,
                  loadingState: loading,
                  showCreateButton: false,
                  RowSelectionModel: rowDrawerSelectionModel,
                  onAllRowSelection: allRowDrawerSelection,
                  showFilterButton: false,
                  onCustomFilterButtonClick,
                  showCustomFilterButton: false,
                  appliedFilterCount,
                  resetFilters,
                  allRowSelectionText: (
                    <>
                      All <strong>{selectedRows?.length}</strong> locations on this page are selected.
                    </>
                  ),
                  allRowSelectionButtonText: allRowSelectionButtonText,
                  allRowSelectionButtonVariant: 'text',
                  allRowSelectionButtonClick: () => {
                    clearAllRowSelection ? clearAllRowSelectionButton() : allRowSelectionButtonClick();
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
              onRowSelectionModelChange={(newRowSelectionModel: GridRowSelectionModel) => {
                if (newRowSelectionModel.length === 0) {
                  setCheckboxSelectionVisibleOnly(true);
                }
                {
                  newRowSelectionModel.length > 0
                    ? setRowDrawerSelectionModel(true)
                    : setRowDrawerSelectionModel(false);
                }
                checkboxSelectionVisibleOnly && newRowSelectionModel.length >= paginationModel.pageSize
                  ? setAllRowDrawerSelection(true)
                  : setAllRowDrawerSelection(false);

                setSelectedRows(newRowSelectionModel);
                const selectedLocationsIds = locationRows
                  .filter(row => newRowSelectionModel.includes(row.id))
                  .map(row => row.locationId);

                setSelectedLocationRows(selectedLocationsIds);
              }}
            />
          </div>
        </Grid>
        <Grid lg={3.4} sx={{ display: 'flex', justifyContent: 'center', pt: 1.75 }}>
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
    );
  }

  // ---------------------------------------------------- editable-grid mode ------------------------------------------------

  return (
    <Stack sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ maxHeight: 'calc(100dvh - 142px)', flex: 1, overflow: 'auto' }}>
        <StyledDataGrid
          className='editableDrawerTables'
          rows={rowsAssetDecom}
          columns={assetDecomColumns}
          density={density}
          onDensityChange={onDensityChange}
          disableVirtualization
          sx={dataGridStylesListView}
          pagination={false}
          initialState={{
            pagination: {
              paginationModel: {
                pageSize: 100,
              },
            },
            pinnedColumns: {
              left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'id', 'location'],
            },
          }}
          getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
          pageSizeOptions={[25, 50, 100]}
          checkboxSelection={false}
          disableRowSelectionOnClick
          disableAggregation
          disableRowGrouping
          hideFooterRowCount
          hideFooter
          hideFooterSelectedRowCount
          onCellEditStop={(params: GridCellEditStopParams, event: MuiEvent) => {
            if (params.reason === GridCellEditStopReasons.cellFocusOut) {
              event.defaultMuiPrevented = true;
            }
          }}
          slots={{
            noRowsOverlay: CustomNoRowsOverlay,
            noResultsOverlay: CustomNoResultOverlay,
          }}
          slotProps={{
            columnsPanel: {
              sx: {
                [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
                  display: 'none',
                },
              },
            },
          }}
        />
      </div>

      {/* Add rows control */}
      <Stack direction='row' gap={1} ml={2} alignItems='center' sx={{ mt: 1 }}>
        <Stack direction='row' alignItems='center' gap={0.5}>
          <SvgIcon sx={{ fontSize: '14px', color: 'text.secondary' }}>
            <FontAwesomeIcon icon={faPlus} />
          </SvgIcon>
          <Typography color='text.secondary' variant='subtitle2'>
            Add
          </Typography>
        </Stack>
        <TextField
          value={newAssetDecomRowsCount}
          onChange={e => setNewAssetDecomRowsCount(e.target.value)}
          onKeyPress={handleAddAssetDecomRows}
          sx={{
            flexGrow: 1,
            '&.MuiTextField-root .MuiInputBase-root:hover': {
              borderColor: 'neutral.200',
            },
            '& .MuiFormLabel-asterisk': {
              color: 'error.main',
            },
            '& .MuiInputBase-root': {
              overflow: 'hidden',
            },
            '& .MuiFilledInput-input': {
              paddingTop: '12px !important',
              paddingBottom: '10px !important',
            },
            maxWidth: '56px !important',
          }}
        />
        <Typography color='text.secondary' variant='subtitle2'>
          {rowsAssetDecom.length} / 500 more rows at the bottom.
        </Typography>
      </Stack>
    </Stack>
  );
};
