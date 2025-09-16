'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useMounted } from 'src/hooks/use-mounted';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { useUI } from 'src/hooks/use-ui';
import { UiContextType } from 'src/contexts/ui';
import TaskCalendarView from 'src/sections/dashboard/locations/calendar/calendar-view';
import Grid from '@mui/material/Unstable_Grid2';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { FileDropzone } from 'src/components/file-dropzone';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import {
  useTheme,
  Autocomplete,
  styled,
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Button,
  ButtonBase,
  DialogActions,
  Card,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  OutlinedInput,
  Stack,
  SvgIcon,
  Table,
  TableBody,
  TableCell,
  Link,
  Chip,
  TableRow,
  TextField,
  AvatarGroup,
  Tooltip,
  Avatar,
  ToggleButtonGroup,
  ToggleButton,
  Typography,
  Skeleton,
} from '@mui/material';
import {
  faMagnifyingGlass,
  faPlus,
  faArrowUpArrowDown,
  faXmark,
  faTimes,
  faBallotCheck,
  faRectangleVerticalHistory,
  faAngleDown,
  faBarsFilter,
} from '@fortawesome/pro-light-svg-icons';
import { rows } from 'src/app/dashboard/locations/table-data/tasks';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import { Scrollbar } from 'src/components/scrollbar';
import NextLink from 'next/link';
import { paths } from 'src/paths';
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
} from '@mui/x-data-grid-premium';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import type { File } from 'src/components/file-dropzone';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  convertHexToRGBA,
  formatCustomCompleteDate,
  formatCustomTime,
  stringAvatar,
} from 'src/custom-components/reusable-functions/functions';
import { SeverityPill } from 'src/components/severity-pill';
import { locationRows } from 'src/app/dashboard/tickets/table-data/ticket-locations';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { ticketRows, defaultTicketRows } from 'src/app/dashboard/tickets/table-data/ticket-table';
import CustomChecklistButton, {
  CustomChecklistButtonProps,
} from 'src/custom-components/custom-checklist-button/custom-checklist-button';

const TicketType = [
  {
    id: 0,
    name: 'Maintenance',
  },
  {
    id: 1,
    name: 'Deployment',
  },
  {
    id: 2,
    name: 'Operations',
  },
  {
    id: 3,
    name: 'Inspection',
  },
  {
    id: 4,
    name: 'Assets',
  },
];

const TicketForm = [
  {
    id: 0,
    name: 'Preventive Maintenance',
  },
  {
    id: 1,
    name: 'Corrective Maintenance',
  },
  {
    id: 2,
    name: 'Site Assessment',
  },
  {
    id: 3,
    name: 'Site Acquisition Report (SAR)',
  },
  {
    id: 4,
    name: 'C&I Acceptance',
  },
  {
    id: 5,
    name: 'PAC',
  },
  {
    id: 6,
    name: 'Backhaul Troubleshooting',
  },
  {
    id: 7,
    name: 'Site Access Management',
  },
  {
    id: 8,
    name: 'Performance Testing',
  },
  {
    id: 9,
    name: 'Performance Check',
  },
  {
    id: 10,
    name: 'Asset Audit',
  },
];

const projectsList = [
  { label: '5G RAN Deployment' },
  { label: 'Capacity Enhancement' },
  { label: 'Asset Audit' },
  { label: 'Fiber Deployment' },
  { label: 'EV Charger Deployment' },
  { label: 'Power System Upgrade' },
  { label: 'Antenna Installation' },
];

interface EditedCells {
  [key: string]: {
    [field: string]: boolean;
  };
}

interface Params {
  id: string | number;
  field: string;
}

const Page = () => {
  const theme = useTheme();
  const loading = useLoadingDelay(1000);
  const { showSnackbar } = useUI();
  const [searchTerm, setSearchTerm] = useState('');
  const [openSort, setOpenSort] = React.useState(false);
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

  const handleSearchChange = (event: any) => {
    setSearchTerm(event.target.value);
  };

  // filter rows based on searchTerm
  const filteredItems = rows.filter(
    (item) =>
      item.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const [anchorSortBtn, setAnchorSortBtn] = React.useState<null | HTMLElement>(null);
  const openSortBtn = Boolean(anchorSortBtn);

  const handleSortBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorSortBtn(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorSortBtn(null);
  };

  const renderOptionForAutoComplete = ({ key, ...props }: any, id: any) => {
    const colorNum: string = props.id;
    const lastChar: any = colorNum.substring(colorNum.length - 1);
    const intoNum: any = Number(lastChar);

    return (
      <li
        key={key}
        {...props}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
        >
          <Avatar
            sx={{
              width: 24,
              height: 24,
              backgroundColor:
                avatarBackgroundColors.find((color) => color.id === intoNum)?.color || '#FFFFFF',
            }}
          >
            {generateAvatarInitials(key)}
          </Avatar>
          <Typography variant="body2">{key}</Typography>
        </Stack>
      </li>
    );
  };

  function CustomEditComponent(props: GridRenderEditCellParams) {
    const { id, value, field, row } = props;
    const apiRef = useGridApiContext();

    const [selectedValues, setSelectedValues] = React.useState<any>(row);

    const handleValueChange = (event: any, newValue: any) => {
      const updatedValue = newValue.map((item: any) => item);
      console.log('updatedValue', updatedValue);

      row[field] = updatedValue;
      console.log('row', row);
      const updatedRowAssign = locationRowsAssign.map((item) => {
        if (item.id === id) {
          return row; // Replace the object with the updated row where id matches
        } else {
          return item; // Keep the other objects unchanged
        }
      });

      setLocationRowsAssign(updatedRowAssign);
      setSelectedValues(row);
      apiRef.current.setEditCellValue({
        id,
        field,
        value: newValue ? newValue.map((item: any) => item) : '',
      });

      setEditedCells((prev) => ({
        ...prev,
        [id as string]: {
          ...prev[id as string],
          [field]: true,
        },
      }));
    };

    const uniqueOptions = new Set();

    const flattenedOptions = locationRows.flatMap((row: any) =>
      row[field].filter((option: string) => {
        if (!uniqueOptions.has(option)) {
          uniqueOptions.add(option);
          return true;
        }
        return false;
      })
    );

    return (
      <>
        <Autocomplete
          className="editableDrawerAutocomplete"
          multiple
          value={Array.isArray(value) ? value.map((item: any) => item) : []}
          onChange={handleValueChange}
          sx={{ width: '100%' }}
          options={flattenedOptions}
          getOptionLabel={(option) => option}
          isOptionEqualToValue={(option, value) => option === value}
          renderOption={(option) => renderOptionForAutoComplete(option, id)}
          renderInput={(params) => (
            <TextField
              {...params}
              variant="standard"
            />
          )}
          renderTags={(value, getTagProps) => (
            <div
              style={{ display: 'flex', alignItems: 'center' }}
              className="avatarContainer"
            >
              {selectedValues[field].length > 1 ? (
                <Stack
                  direction="row"
                  gap={0.5}
                  alignItems="center"
                  sx={{
                    '& .MuiAvatar-circular.MuiAvatar-colorDefault': {
                      width: 24,
                      height: 24,
                      marginLeft: 0,
                    },
                  }}
                >
                  <AvatarGroup max={3}>
                    {selectedValues[field].map((item: any, index: number) => (
                      <Avatar
                        key={index}
                        sx={{
                          width: '25px',
                          height: '25px',
                          fontSize: '12px',
                          backgroundColor:
                            avatarBackgroundColors.find((color) => color.id === index)?.color ||
                            '#F9EBB2',
                        }}
                      >
                        {generateAvatarInitials(item)}
                      </Avatar>
                    ))}
                  </AvatarGroup>
                </Stack>
              ) : (
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={1}
                >
                  {selectedValues[field].map((item: any, index: number) => (
                    <>
                      <Avatar
                        key={index}
                        sx={{
                          width: '25px',
                          height: '25px',
                          fontSize: '12px',
                          backgroundColor:
                            avatarBackgroundColors.find((color) => color.id === index)?.color ||
                            '#F9EBB2',
                        }}
                      >
                        {generateAvatarInitials(item)}
                      </Avatar>
                      {item}
                    </>
                  ))}
                </Stack>
              )}
            </div>
          )}
        />
      </>
    );
  }

  const renderEditInputCell: GridColDef['renderCell'] = (params) => {
    return <CustomEditComponent {...params} />;
  };

  const validateDateFormat = (value: string) => {
    const regexMMDDYYYY = /^(0[1-9]|1[0-2])\/(0[1-9]|[12][0-9]|3[01])\/\d{4}$/;
    const regexDDMMYYYY = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/\d{4}$/;
    return regexMMDDYYYY.test(value) || regexDDMMYYYY.test(value);
  };

  const [createDrawer, setCreateDrawer] = React.useState(false);

  const [clearAllRowSelection, setClearAllRowSelection] = React.useState(false);
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';
  const [weekToggled, setWeekToggled] = useState('10');
  const [showDays, setShowDays] = useState(false);
  const [locationRowsAssign, setLocationRowsAssign] = React.useState(locationRows);
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase();
  const [density, setDensity] = useState<GridDensity>(storedGridDensity as GridDensity);
  const showPaginationLocationAssign = locationRowsAssign.length >= 100;
  const [checkboxSelectionVisibleOnly, setCheckboxSelectionVisibleOnly] = React.useState(true);
  const [editedCells, setEditedCells] = React.useState<EditedCells>({});
  const [paginationModel, setPaginationModel] = React.useState<GridPaginationModel>({
    page: 0,
    pageSize: 100,
  });

  const [allRowSelectionButtonText, setAllRowSelectionButtonText] = React.useState<string>(
    `Select all ${locationRows.length} rows`
  );
  const [allRowSelectionModels, setAllRowSelectionModels] = React.useState<boolean>(false);
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  const [isFilterActive, setFilterActive] = useState(true);
  const [files, setFiles] = useState<File[]>([]);
  const [selectedTicketType, setSelectedTicketType] = useState<string[]>([]);
  const [selectedTicketForm, setSelectedTicketForm] = useState<string[]>([]);
  const [singleLocationSelected, setSingleLocationSelected] = useState(false);
  const [locationInputValue, setLocationInputValue] = useState('');
  const [assigneeCount, setAssigneeCount] = useState<any | null>([]);
  const [priority, setPriority] = useState('');
  const [recurrenceInputValue, setRecurrenceInputValue] = useState('');
  const [selectedRows, setSelectedRows] = React.useState<GridRowSelectionModel>([]);
  const [selectedLocationRows, setSelectedLocationRows] = React.useState<any>([]);
  const [showAllRows, setShowAllRows] = React.useState(true);
  const [rowDrawerSelectionModel, setRowDrawerSelectionModel] = React.useState<boolean>(false);
  const [allRowDrawerSelection, setAllRowDrawerSelection] = React.useState<boolean>(false);
  const [clearSelectionWarning, setClearSelectionWarning] = React.useState<boolean>(false);
  const [selectedLocations, setSelectedLocations] = useState(false);
  const [openBootstrapDialog, setOpenBootstrapDialog] = useState(false);
  const [filterModel, setFilterModel] = React.useState<GridFilterModel>({
    items: [],
  });

  const getCellClassName = (params: Params) => {
    const { id, field } = params;
    return editedCells[id] && editedCells[id][field] ? 'edited-cell' : '';
  };

  const handleShowAll = () => {
    // Logic to show all rows
    setShowAllRows(true);
    handleClose(); // Assuming this is to close the menu
  };

  const clearSelectionOpen = () => {
    setClearSelectionWarning(true);
  };

  const handleWeekChange = (event: SelectChangeEvent) => {
    setWeekToggled(event.target.value as string);
    if (event.target.value == '20') {
      setShowDays(true);
    } else {
      setShowDays(false);
    }
  };

  const handleFilesDrop = useCallback((newFiles: File[]): void => {
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
  }, []);

  const handleFileRemove = useCallback((file: File): void => {
    setFiles((prevFiles) => prevFiles.filter((_file) => _file.path !== file.path));
  }, []);

  const handleFilesRemoveAll = useCallback((): void => {
    setFiles([]);
  }, []);

  const handlePriority = (event: React.MouseEvent<HTMLElement>, newPriority: string) => {
    setPriority(newPriority);
  };
  const checkRecurrenceData = () => {
    setRecurrenceInputValue('Daily from 16/09/2024 to 10/10/2024, 2 occurrences');
  };

  const [openDrawer, setOpenDrawer] = React.useState(false);

  const locationDrawerOpen = () => {
    setOpenDrawer(true);
  };

  const locationDrawerClose = () => {
    setOpenDrawer(false);
  };

  const allRowSelectionButtonClick = () => {
    setSelectedRows(locationRows.map((row) => row.id));
    setSelectedLocationRows(locationRows.map((row) => row.locationId));
    setAllRowSelectionButtonText('Undo Selection');
    setClearAllRowSelection(true);
  };

  const clearSelectionClose = () => {
    setSelectedRows([]);
    setSelectedLocationRows([]);
    setShowAllRows(true);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setClearSelectionWarning(false);
  };

  const resetTheForm = () => {
    setSelectedTicketType(['']);
    setSelectedTicketForm(['']);
    setSingleLocationSelected(false);
    setLocationInputValue('');
    setAssigneeCount([]);
    setPriority('');
    setRecurrenceInputValue('');
    setSelectedLocations(false);
    setLocationInputValue('');
    setSelectedLocationRows([]);
    clearSelectionClose();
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

  const bootstrapDialogOpen = () => {
    setOpenBootstrapDialog(true);
  };
  const bootstrapDialogClose = () => {
    setOpenBootstrapDialog(false);
  };

  const handleShowSelected = () => {
    // Logic to show only selected rows
    setFilterModel({ items: [] });
    setShowAllRows(false);
    handleClose(); // Assuming this is to close the menu
  };

  const createDrawerOpen = () => {
    setCreateDrawer(true);
  };

  const createDrawerClose = () => {
    setCreateDrawer(false);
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

  const BootstrapDialog = styled(Dialog)(({ theme }) => ({
    '& .MuiDialogContent-root': {
      padding: theme.spacing(2),
    },
    '& .MuiDialogActions-root': {
      padding: theme.spacing(1),
    },
  }));

  const [locationList, setLocationList] = useState([
    'CAN182',
    'APP183',
    'EDM188',
    'GUR199',
    'ARD189',
    'ISS143',
    'PHO150',
    'BEA168',
  ]);

  const users = [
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

  const [recurrenceList, setRecurrenceList] = useState([
    'None',
    'Daily',
    'Weekly',
    'Monthly',
    'Custom',
  ]);

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);

  const generateAvatarInitials = (name: any): string => {
    if (Array.isArray(name)) {
      // Handle array of names
      return name
        .map((item: any) => {
          if (Array.isArray(item)) {
            // Handle nested arrays
            return generateAvatarInitials(item); // Recursively call generateAvatarInitials
          } else if (typeof item === 'string') {
            const nameParts = item.split(' ');
            return nameParts
              .map((part: any) => (part.trim() ? part[0].toUpperCase() : ''))
              .join('');
          }
          return '';
        })
        .join('');
    } else if (typeof name === 'string') {
      // Handle single string name
      const nameParts = name.split(' ');
      return nameParts.map((part: any) => (part.trim() ? part[0].toUpperCase() : '')).join('');
    } else {
      return '';
    }
  };

  const renderOption = ({ key, ...props }: any, option: any) => (
    <li
      key={key}
      {...props}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
      >
        <Avatar
          sx={{
            width: 24,
            height: 24,
            backgroundColor:
              avatarBackgroundColors.find((color) => color.id === option.id)?.color || '#FFFFFF',
          }}
        >
          {generateAvatarInitials(option.name)}
        </Avatar>
        <Typography variant="body2">{option.name}</Typography>
      </Stack>
    </li>
  );

  const assignLocationColumns: GridColDef[] = [
    {
      field: 'locationId',
      headerName: 'Location ID',
      minWidth: 120,
      maxWidth: 160,
      flex: 0.2,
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
      minWidth: 200,
      flex: 0.1,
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
      minWidth: 100,
      flex: 0.1,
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
      minWidth: 100,
      flex: 0.1,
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
      flex: 0.1,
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
    {
      field: 'assignee',
      headerName: 'Assignee(s)',
      minWidth: 230,
      flex: 0.1,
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
                Assignee(s)
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          <Box>
            <Stack
              direction="row"
              gap={0.5}
              alignItems="center"
              sx={{
                '& .MuiAvatar-circular.MuiAvatar-colorDefault': {
                  width: 24,
                  height: 24,
                  marginLeft: 0,
                },
              }}
            >
              {params.value.length > 1 ? (
                <AvatarGroup max={3}>
                  {params.value.map((item: any, index: number) => (
                    <div
                      key={index}
                      style={{ display: 'flex', alignItems: 'center' }}
                    >
                      <Avatar
                        sx={{
                          width: 24,
                          height: 24,
                          marginRight: '0 !important',
                          backgroundColor:
                            avatarBackgroundColors.find((color) => color.id === index)?.color ||
                            '#FFFFFF',
                        }}
                      >
                        {generateAvatarInitials(item)}
                      </Avatar>
                    </div>
                  ))}
                </AvatarGroup>
              ) : params.value && params.value.length === 1 ? ( // Check if params.value is truthy and non-empty
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <Avatar
                    sx={{
                      width: 24,
                      height: 24,
                      mr: 1,
                      backgroundColor:
                        avatarBackgroundColors.find((color) => color.id === params.row.id)?.color ||
                        '#F9EBB2',
                    }}
                  >
                    {generateAvatarInitials(params.value)}
                  </Avatar>
                  {params.value}
                </div>
              ) : (
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Please Select
                </Typography>
              )}
            </Stack>
          </Box>
        </>
      ),
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        console.log(value);
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, assignee: newValue };
      },
    },
    {
      field: 'plannedDate',
      headerName: 'Planned Date',
      minWidth: 120,
      flex: 0.1,
      display: 'flex',
      editable: true,
      type: 'date',
      pastedValueParser: (value, params) => {
        return validateDateFormat(value) ? new Date(value) : params.value;
      },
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
                Planned Date
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        const isEdited = editedCells[params.id]?.plannedDate;
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={150}
              />
            ) : (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  width: '100%',
                  height: '100%',
                  backgroundColor: isEdited ? '#EDFCF2' : 'inherit', // Light green if edited
                }}
              >
                {formatCustomCompleteDate(params.value, storedDateFormat)}
              </Box>
            )}
          </>
        );
      },
      renderEditCell: (params) => (
        <TextField
          type="date"
          sx={{ '& .MuiInputBase-input': { paddingTop: '16px', paddingBottom: '16px' } }}
          value={params.value ? formatCustomCompleteDate(params.value, storedDateFormat) : ''}
          onChange={(e) => {
            const newValue = e.target.value ? new Date(e.target.value) : null;
            params.row[params.field] = newValue;

            const updatedRowAssign = locationRowsAssign.map((item) => {
              if (item.id === params.id) {
                return params.row; // Replace the object with the updated row where id matches
              } else {
                return item; // Keep the other objects unchanged
              }
            });

            setLocationRowsAssign(updatedRowAssign);

            params.api.setEditCellValue(
              {
                id: params.id,
                field: params.field,
                value: newValue,
              },
              e
            );

            // Track the edited state
            setEditedCells((prev) => ({
              ...prev,
              [params.id as string]: {
                ...prev[params.id as string],
                [params.field]: true,
              },
            }));

            params.api.stopCellEditMode({ id: params.id, field: params.field }); // Close the editor after selecting
          }}
          fullWidth
        />
      ),
    },
    {
      field: 'priority',
      headerName: 'Priority',
      minWidth: 120,
      flex: 0.1,
      editable: true,
      renderCell: (params: any) => {
        let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
        switch (params.value) {
          case 'High':
            color = 'warning';
            break;
          case 'Medium':
            color = 'primary';
            break;
          case 'Low':
            color = 'info';
            break;
          case 'Critical':
            color = 'error';
            break;
          default:
            color = 'secondary';
        }

        return (
          <Box
            sx={{
              padding: '4px',
              borderRadius: '4px',
              lineHeight: '44px',
            }}
          >
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={80}
              />
            ) : (
              <SeverityPill
                sx={(theme) => ({
                  color: theme.palette[color].main,
                  backgroundColor:
                    theme.palette.mode === 'dark'
                      ? 'transparent'
                      : convertHexToRGBA(theme.palette[color].main, 0.2),
                  borderColor: theme.palette[color].main,
                  borderStyle: 'solid',
                  borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                })}
              >
                {params.value}
              </SeverityPill>
            )}
          </Box>
        );
      },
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
                Priority
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: (params) => (
        <Select
          value={params.value}
          sx={{ '& .MuiTypography-root': { fontSize: '14px' } }}
          onChange={(e) => {
            const newValue = e.target.value;
            params.row[params.field] = newValue;

            const updatedRowAssign = locationRowsAssign.map((item) => {
              if (item.id === params.id) {
                return params.row; // Replace the object with the updated row where id matches
              } else {
                return item; // Keep the other objects unchanged
              }
            });

            setLocationRowsAssign(updatedRowAssign);

            params.api.setEditCellValue(
              {
                id: params.id,
                field: params.field,
                value: newValue,
              },
              e
            );

            // Track the edited state
            setEditedCells((prev) => ({
              ...prev,
              [params.id as string]: {
                ...prev[params.id as string],
                [params.field]: true,
              },
            }));

            params.api.stopCellEditMode({ id: params.id, field: params.field }); // Close the editor after selecting
            // Apply a temporary style to indicate that the cell was edited
            const cell = params.api.getCellElement(params.id, params.field);
            if (cell) {
              cell.style.backgroundColor = '#EDFCF2'; // Light green to indicate edit
            }
          }}
          renderValue={(selected) => <Typography>{selected}</Typography>}
          fullWidth
        >
          {['Critical', 'High', 'Medium', 'Low'].map((priority) => (
            <MenuItem
              key={priority}
              value={priority}
            >
              <Typography sx={{ fontSize: '14px' }}>{priority}</Typography>
            </MenuItem>
          ))}
        </Select>
      ),
    },
  ];

  useEffect(() => {
    const initialColors = defaultTicketRows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
    if (locationInputValue != '') {
      setSingleLocationSelected(true);
    } else {
      setSingleLocationSelected(false);
    }
    if (isMounted()) {
      setComponent(
        <NavInfo
          title="Tickets"
          showProjectInfo={false}
          subTitle="Efficiently manage and monitor all ticket data within a centralized system"
        />
      );
    }
  }, [isMounted, setComponent, locationInputValue]);

  return (
    <>
      <Box>
        <Card>
          <div style={{ height: 'calc(100vh - 120px)' }}>
            <Grid
              container
              spacing={2}
              mb={2}
              sx={{
                padding: 3,
                paddingBottom: '16px !important',
                borderBottom: `1px solid ${theme.palette.divider}`,
              }}
            >
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ width: '100%' }}
              >
                <Stack
                  alignItems={{ xs: 'flex-start', lg: 'center' }}
                  direction={{ xs: 'column', lg: 'row' }}
                  flexWrap="wrap"
                  spacing={2}
                >
                  <CustomMenuButton
                    buttonText={'Create'}
                    startIcon={faPlus}
                    buttonVariant="contained"
                    menuItems={[
                      {
                        icon: faBallotCheck,
                        title: 'Create Ticket',
                        text: 'Add a ticket',
                        onClick: () => {
                          createDrawerOpen();
                          handleClose();
                        },
                      },
                      {
                        icon: faRectangleVerticalHistory,
                        title: 'Create Bulk Ticket',
                        text: 'Add bulk tickets',
                        onClick: () => {
                          // uploadDrawerOpen();
                          handleClose();
                        },
                      },
                    ]}
                  />
                  <Box
                    component="form"
                    sx={{
                      borderRadius: '8px',
                    }}
                  >
                    <OutlinedInput
                      sx={{
                        width: '100%',
                        maxWidth: '300px',
                        minWidth: '285px',
                      }}
                      defaultValue=""
                      fullWidth
                      inputProps={{ sx: { py: 1.375, ml: '4px' } }}
                      placeholder="Search"
                      startAdornment={
                        <InputAdornment position="start">
                          <FontAwesomeIcon
                            icon={faMagnifyingGlass}
                            color="palette.neutral[500]"
                          />
                        </InputAdornment>
                      }
                      endAdornment={
                        <InputAdornment position="end">
                          {searchTerm && (
                            <FontAwesomeIcon
                              icon={faXmark}
                              style={{ cursor: 'pointer' }}
                              onClick={() => setSearchTerm('')}
                            />
                          )}
                        </InputAdornment>
                      }
                      onChange={handleSearchChange}
                      value={searchTerm}
                    />
                  </Box>
                  {/* <Button
                    variant="text"
                    color="inherit"
                    startIcon={
                      <SvgIcon
                        fontSize="small"
                        sx={{ width: '18px', height: '18px' }}
                      >
                        <FontAwesomeIcon icon={faBarsFilter} />
                      </SvgIcon>
                    }
                  >
                    Filter
                  </Button> */}
                  <CustomChecklistButton
                    buttonText="All tickets type"
                    endIcon={faAngleDown}
                    buttonColor={'inherit'}
                    buttonVariant={'text'}
                    menuItems={[
                      {
                        title: 'Maintenance',
                        // onClick: () => handleFilterChange('Maintenance'),
                        onClick: () => console.log('All tickets type'),
                      },
                      {
                        title: 'Operations',
                        // onClick: () => handleFilterChange('Operations'),
                        onClick: () => console.log('All tickets type'),
                      },
                      {
                        title: 'Assets',
                        // onClick: () => handleFilterChange('Assets'),
                        onClick: () => console.log('All tickets type'),
                      },
                      {
                        title: 'Deployment',
                        // onClick: () => handleFilterChange('Deployment'),
                        onClick: () => console.log('All tickets type'),
                      },
                      {
                        title: 'Inspection',
                        // onClick: () => handleFilterChange('Inspection'),
                        onClick: () => console.log('All tickets type'),
                      },
                    ]}
                  />
                </Stack>
                <Stack>
                  <IconButton
                    aria-controls={openSortBtn ? 'sort-menu' : undefined}
                    aria-haspopup="true"
                    aria-expanded={openSortBtn ? 'true' : undefined}
                    onClick={handleSortBtn}
                    sx={{
                      color: (theme) =>
                        theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                    }}
                  >
                    <SvgIcon sx={{ fontSize: '18px' }}>
                      <FontAwesomeIcon icon={faArrowUpArrowDown} />
                    </SvgIcon>
                  </IconButton>
                  <Menu
                    id="sort-menu"
                    anchorEl={anchorSortBtn}
                    open={openSortBtn}
                    onClose={handleClose}
                    MenuListProps={{
                      'aria-labelledby': 'sort-menu',
                    }}
                  >
                    <MenuItem onClick={handleClose}>None</MenuItem>
                    <MenuItem onClick={handleClose}>Created on</MenuItem>
                    <MenuItem onClick={handleClose}>Last Modified on</MenuItem>
                    <MenuItem onClick={handleClose}>Alphabetical</MenuItem>
                  </Menu>
                </Stack>
              </Stack>
            </Grid>

            <TaskCalendarView />
          </div>
        </Card>
        <CustomDrawer
          isOpen={createDrawer}
          onClose={createDrawerClose}
          title={'Tickets'}
          subTitle={'Create Ticket'}
          drawerWidth={1000}
          actionButton={
            <>
              <Button
                onClick={createDrawerClose}
                variant="text"
                sx={{ color: 'inherit' }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  //showSnackbar('success', 'The ticket has been successfully created.');
                  resetTheForm();
                }}
                variant="outlined"
                disabled={
                  (locationInputValue != '' && assigneeCount.length > 0 && priority != '') ||
                  selectedLocations
                    ? false
                    : true
                }
              >
                Save and Create another
              </Button>
              <Button
                onClick={() => {
                  createDrawerClose();
                  showSnackbar('success', 'The ticket has been successfully created.');
                }}
                disabled={
                  (locationInputValue != '' && assigneeCount.length > 0 && priority != '') ||
                  selectedLocations
                    ? false
                    : true
                }
                color="success"
                variant="contained"
              >
                Save
              </Button>
            </>
          }
          content={
            <Scrollbar sx={{ maxHeight: 'calc(100vh - 116px)' }}>
              <Stack>
                <Table
                  className="editable-tasks-drawer noRowBorders standardPadding"
                  sx={{
                    minWidth: 700,
                    '& .MuiTableCell-body:first-child': {
                      width: '226px',
                      color: 'text.secondary',
                    },
                  }}
                >
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        Type <sup className="required-asterisk">*</sup>
                      </TableCell>
                      <TableCell>
                        <Autocomplete
                          id="TicketType"
                          className="no-label-autocomplete-field"
                          fullWidth
                          options={TicketType.map((type) => type.name).concat(selectedTicketType)}
                          onChange={(_, newValue) => {
                            setSelectedTicketType([(newValue ?? '') as string]);
                          }}
                          // value={selectedTicketType[0]}
                          value={
                            selectedTicketType.length > 0 && selectedTicketType[0] !== ''
                              ? selectedTicketType[0]
                              : null
                          }
                          filterSelectedOptions
                          sx={{
                            '& .MuiFilledInput-root': {
                              pt: 1,
                              pb: 0,
                            },
                            '& .MuiInputBase-input': { marginTop: '8px' },
                          }}
                          ChipProps={{
                            size: 'small',
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              placeholder="Select Type"
                              required
                            />
                          )}
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>
                        Workflow <sup className="required-asterisk">*</sup>
                      </TableCell>
                      <TableCell>
                        <Autocomplete
                          id="ticketform"
                          className="no-label-autocomplete-field"
                          fullWidth
                          disabled={selectedTicketType.length <= 0 || selectedTicketType[0] == ''}
                          options={TicketForm.map((type) => type.name).concat(selectedTicketForm)}
                          onChange={(_, newValue) => {
                            setSelectedTicketForm([(newValue ?? '') as string]);
                          }}
                          // value={selectedTicketForm[0]}
                          value={
                            selectedTicketForm.length > 0 && selectedTicketForm[0] !== ''
                              ? selectedTicketForm[0]
                              : null
                          }
                          filterSelectedOptions
                          sx={{
                            '& .MuiFilledInput-root': {
                              pt: 1,
                              pb: 0,
                            },
                            '& .MuiInputBase-input': { marginTop: '8px' },
                          }}
                          ChipProps={{
                            size: 'small',
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              placeholder="Select Workflow"
                              required
                            />
                          )}
                        />
                      </TableCell>
                    </TableRow>
                    {selectedTicketForm[0] != '' &&
                      selectedTicketForm.length != 0 &&
                      selectedTicketType[0] != '' && (
                        <>
                          <TableRow>
                            <TableCell>Summary</TableCell>
                            <TableCell>
                              <TextField
                                fullWidth
                                placeholder="Add Summary"
                                className="no-label-input-field"
                                defaultValue=""
                                sx={{
                                  flexGrow: 1,
                                  '&.MuiTextField-root .MuiInputBase-root:hover': {
                                    borderColor: 'neutral.200',
                                  },
                                  '& .MuiInputBase-root': {
                                    overflow: 'hidden', // Prevent scrollbar from appearing
                                  },
                                }}
                              />
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell>Project</TableCell>
                            <TableCell>
                              <Autocomplete
                                options={projectsList}
                                className="no-label-autocomplete-field"
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    placeholder="Select Project"
                                  />
                                )}
                              />
                            </TableCell>
                          </TableRow>
                          {!selectedLocations ? (
                            <TableRow>
                              <TableCell>
                                Location(s) <sup className="required-asterisk">*</sup>
                              </TableCell>
                              <TableCell>
                                <Stack
                                  flexDirection="row"
                                  gap={2}
                                  alignItems="center"
                                  justifyContent="space-between"
                                >
                                  <Stack
                                    sx={{
                                      width: '100%',
                                    }}
                                  >
                                    <Autocomplete
                                      className="no-label-autocomplete-field"
                                      value={locationInputValue}
                                      options={locationList}
                                      onInputChange={(event, newInputValue) => {
                                        setLocationInputValue(newInputValue);
                                      }}
                                      renderInput={(params) => (
                                        <TextField
                                          {...params}
                                          placeholder="Select Single Location"
                                          required
                                        />
                                      )}
                                    />
                                  </Stack>
                                  <Stack
                                    sx={{
                                      width: '300px',
                                    }}
                                  >
                                    <Link
                                      color="primary"
                                      sx={{ cursor: 'pointer' }}
                                      onClick={locationDrawerOpen}
                                    >
                                      Select Multiple Locations
                                    </Link>
                                  </Stack>
                                </Stack>
                              </TableCell>
                            </TableRow>
                          ) : (
                            <TableRow>
                              <TableCell>
                                Location(s) <sup className="required-asterisk">*</sup>
                              </TableCell>
                              <TableCell>
                                <Stack
                                  flexDirection="row"
                                  gap={2}
                                  justifyContent="space-between"
                                  alignItems="center"
                                >
                                  <Stack
                                    flexDirection="row"
                                    gap={1}
                                  >
                                    {selectedLocationRows.length > 0 &&
                                      selectedLocationRows
                                        .slice(0, 6)
                                        .map((locationId: string, index: number) => (
                                          <Chip
                                            sx={{
                                              backgroundColor: 'primary.light',
                                              color: 'primary.main',
                                              height: '28px',
                                            }}
                                            onClick={() => {
                                              locationDrawerOpen();
                                              handleShowSelected();
                                            }}
                                            key={index}
                                            label={locationId}
                                          />
                                        ))}
                                    {selectedLocationRows.length > 6 && (
                                      <Chip
                                        color="primary"
                                        sx={{
                                          height: '28px',
                                        }}
                                        onClick={() => {
                                          locationDrawerOpen();
                                          handleShowSelected();
                                        }}
                                        label={'+ ' + (selectedLocationRows.length - 6) + ' more'}
                                      />
                                    )}
                                  </Stack>
                                  <Stack>
                                    <Button
                                      variant="text"
                                      color="primary"
                                      onClick={() => {
                                        clearSelectionClose();
                                        setSelectedLocations(false);
                                        setSingleLocationSelected(false);
                                        setLocationInputValue('');
                                      }}
                                    >
                                      Clear All
                                    </Button>
                                  </Stack>
                                </Stack>
                              </TableCell>
                            </TableRow>
                          )}
                          {singleLocationSelected && (
                            <>
                              <TableRow>
                                <TableCell>
                                  Assignee(s) <sup className="required-asterisk">*</sup>
                                </TableCell>
                                <TableCell>
                                  <Stack
                                    direction="row"
                                    gap={2}
                                    className="autocompleteStack"
                                  >
                                    <Stack
                                      direction="row"
                                      alignItems="center"
                                      gap={1}
                                    >
                                      <Autocomplete
                                        className="selectAssigneeAutocomplete"
                                        multiple
                                        options={users}
                                        sx={{ width: '100%' }}
                                        getOptionLabel={(user) => user.name}
                                        value={assigneeCount}
                                        onChange={(event: any, newValue: any | null) => {
                                          setAssigneeCount(newValue);
                                        }}
                                        //defaultValue={[users[1], users[2]]}
                                        isOptionEqualToValue={(option, value) =>
                                          option.id === value.id
                                        }
                                        renderOption={renderOption}
                                        renderInput={(params) => (
                                          <TextField
                                            {...params}
                                            placeholder={
                                              assigneeCount.length == 0 ? 'Select Assignee' : ''
                                            }
                                          />
                                        )}
                                        renderTags={(value, getTagProps) => (
                                          <div
                                            style={{ display: 'flex', alignItems: 'center' }}
                                            className="avatarContainer"
                                          >
                                            {assigneeCount.length > 3 ? (
                                              <AvatarGroup max={6}>
                                                {value.map((user, index) => (
                                                  <Tooltip
                                                    title={user.name}
                                                    key={index}
                                                  >
                                                    <Avatar
                                                      key={index}
                                                      sx={{
                                                        width: 24,
                                                        height: 24,
                                                        marginRight: '0 !important',
                                                        backgroundColor:
                                                          avatarBackgroundColors.find(
                                                            (color) => color.id === user.id
                                                          )?.color || '#FFFFFF',
                                                      }}
                                                    >
                                                      {generateAvatarInitials(user.name)}
                                                    </Avatar>
                                                  </Tooltip>
                                                ))}
                                              </AvatarGroup>
                                            ) : (
                                              value.map((user, index) => (
                                                <>
                                                  <Stack
                                                    mr={2}
                                                    flexDirection={'row'}
                                                    alignItems={'center'}
                                                  >
                                                    <Avatar
                                                      key={index}
                                                      sx={{
                                                        width: 24,
                                                        height: 24,
                                                        marginRight: '6px !important',
                                                        backgroundColor:
                                                          avatarBackgroundColors.find(
                                                            (color) => color.id === user.id
                                                          )?.color || '#FFFFFF',
                                                      }}
                                                    >
                                                      {generateAvatarInitials(user.name)}
                                                    </Avatar>
                                                    {user.name}
                                                  </Stack>
                                                </>
                                              ))
                                            )}
                                          </div>
                                        )}
                                      />
                                    </Stack>
                                  </Stack>
                                </TableCell>
                              </TableRow>
                              <TableRow>
                                <TableCell>Planned Date</TableCell>
                                <TableCell>
                                  <LocalizationProvider dateAdapter={AdapterDayjs}>
                                    <DatePicker
                                      className="no-label-date-field"
                                      sx={{ width: '100%' }}
                                      slotProps={{ textField: { placeholder: 'Set Planned Date' } }}
                                    />
                                  </LocalizationProvider>
                                </TableCell>
                              </TableRow>
                              <TableRow>
                                <TableCell>
                                  Priority <sup className="required-asterisk">*</sup>
                                </TableCell>
                                <TableCell>
                                  <ToggleButtonGroup
                                    value={priority}
                                    exclusive
                                    onChange={handlePriority}
                                    aria-label="Platform"
                                    sx={{ height: '42px' }}
                                  >
                                    <ToggleButton
                                      color="error"
                                      sx={{ textTransform: 'none' }}
                                      value="Critical"
                                    >
                                      Critical
                                    </ToggleButton>
                                    <ToggleButton
                                      color="warning"
                                      sx={{ textTransform: 'none' }}
                                      value="High"
                                    >
                                      High
                                    </ToggleButton>
                                    <ToggleButton
                                      color="primary"
                                      sx={{ textTransform: 'none' }}
                                      value="Medium"
                                    >
                                      Medium
                                    </ToggleButton>
                                    <ToggleButton
                                      color="info"
                                      sx={{ textTransform: 'none' }}
                                      value="Low"
                                    >
                                      Low
                                    </ToggleButton>
                                  </ToggleButtonGroup>
                                </TableCell>
                              </TableRow>
                              <TableRow>
                                <TableCell>Attachments</TableCell>
                                <TableCell>
                                  <FileDropzone
                                    accept={{ 'image/*': [] }}
                                    caption="(SVG, JPG, PNG, or gif maximum 900x400)"
                                    files={files}
                                    onDrop={handleFilesDrop}
                                    onRemove={handleFileRemove}
                                    onRemoveAll={handleFilesRemoveAll}
                                  />
                                </TableCell>
                              </TableRow>
                              <TableRow>
                                <TableCell>Description</TableCell>
                                <TableCell>
                                  <TextField
                                    fullWidth
                                    placeholder="Ticket Note or Description"
                                    className="no-label-textarea-field"
                                    multiline={true}
                                    rows={3}
                                    sx={{
                                      flexGrow: 1,
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                      '& .MuiFormLabel-asterisk': {
                                        color: 'error.main',
                                      },
                                      '& .MuiInputBase-root': {
                                        overflow: 'hidden', // Prevent scrollbar from appearing
                                      },
                                    }}
                                  />
                                </TableCell>
                              </TableRow>
                              <TableRow>
                                <TableCell>Recurrence</TableCell>
                                <TableCell>
                                  <Autocomplete
                                    className="no-label-autocomplete-field"
                                    value={recurrenceInputValue}
                                    options={recurrenceList}
                                    onInputChange={(event, newInputValue) => {
                                      setRecurrenceInputValue(newInputValue);
                                      if (newInputValue === 'Custom') {
                                        bootstrapDialogOpen();
                                      }
                                    }}
                                    renderInput={(params) => (
                                      <TextField
                                        {...params}
                                        placeholder="Set Recurrence"
                                        //helperText="Recurrence applies only to single ticket creation"
                                      />
                                    )}
                                  />
                                </TableCell>
                              </TableRow>
                            </>
                          )}
                          {selectedLocations && (
                            <>
                              <TableRow>
                                <TableCell>Attachments</TableCell>
                                <TableCell>
                                  <FileDropzone
                                    accept={{ 'image/*': [] }}
                                    caption="(SVG, JPG, PNG, or gif maximum 900x400)"
                                    files={files}
                                    onDrop={handleFilesDrop}
                                    onRemove={handleFileRemove}
                                    onRemoveAll={handleFilesRemoveAll}
                                  />
                                </TableCell>
                              </TableRow>
                              <TableRow>
                                <TableCell>Description</TableCell>
                                <TableCell>
                                  <TextField
                                    fullWidth
                                    label="Ticket Note or Description"
                                    multiline={true}
                                    rows={3}
                                    sx={{
                                      flexGrow: 1,
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                      '& .MuiFormLabel-asterisk': {
                                        color: 'error.main',
                                      },
                                      '& .MuiInputBase-root': {
                                        overflow: 'hidden', // Prevent scrollbar from appearing
                                      },
                                    }}
                                  />
                                </TableCell>
                              </TableRow>
                            </>
                          )}
                        </>
                      )}
                  </TableBody>
                </Table>
              </Stack>
            </Scrollbar>
          }
        />
        <CustomDrawer
          isOpen={openDrawer}
          onClose={locationDrawerClose}
          title={'Create Ticket'}
          subTitle={'Configure Details'}
          contentPadding={0}
          drawerWidth={1000}
          actionButton={
            <>
              <Button
                onClick={() => {
                  locationDrawerClose();
                }}
                variant="text"
                sx={{ color: 'inherit' }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  locationDrawerClose(), showSnackbar('success', 'Details configured successfully');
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
                        if (selectedRows.length > 1) {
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
                  height: clearSelectionWarning ? 'calc(100vh - 181px)' : 'calc(100vh - 96px)',
                }}
              >
                <StyledDataGrid
                  filterModel={filterModel}
                  onFilterModelChange={(model: any) => setFilterModel(model)}
                  rows={
                    showAllRows
                      ? locationRowsAssign
                      : locationRowsAssign.filter((row) => selectedRows.includes(row.id))
                  }
                  sx={dataGridStylesListView}
                  columns={assignLocationColumns}
                  density={density}
                  onDensityChange={(newDensity) => setDensity(newDensity)}
                  pagination={showPaginationLocationAssign}
                  cellSelection
                  className="editableDrawerTables"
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
                    columns: {
                      columnVisibilityModel: {
                        city: false,
                        state: false,
                        region: false,
                        locationType: false,
                      },
                    },
                    sorting: { sortModel: [{ field: 'locationId', sort: 'asc' }] },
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
                      showCreateButton: false,
                      showFilterButton: false,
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
                      showExportButton: false,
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
            </>
          }
        />
        <BootstrapDialog
          onClose={bootstrapDialogClose}
          aria-labelledby="customized-dialog-title"
          open={openBootstrapDialog}
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: '20px',
            },
          }}
        >
          <DialogTitle
            sx={{ m: 0, p: 2 }}
            id="customized-dialog-title"
          >
            Set Recurrence
          </DialogTitle>
          <IconButton
            aria-label="close"
            onClick={bootstrapDialogClose}
            sx={{
              position: 'absolute',
              right: 9,
              top: 9,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <FontAwesomeIcon
              icon={faTimes}
              fontSize={'18px'}
            />
          </IconButton>
          <DialogContent dividers>
            <Stack spacing={2}>
              <Stack spacing={1}>
                <Typography variant="body2">
                  Start Date
                  <Stack
                    color={'error.main'}
                    display={'inline-flex'}
                  >
                    *
                  </Stack>
                </Typography>
                <DatePicker
                  format="dd/MM/yyyy"
                  sx={{
                    '& .MuiInputBase-input': {
                      paddingTop: '17px',
                      paddingBottom: '18px',
                    },
                  }}
                />
              </Stack>
              <Stack spacing={1}>
                <Typography variant="body2">Repeat Every</Typography>
                <Stack
                  gap={2}
                  flexDirection={'row'}
                >
                  <TextField
                    hiddenLabel
                    value={'1'}
                    sx={{ width: '20%' }}
                  />
                  <Select
                    sx={{ width: '80%' }}
                    value={weekToggled}
                    onChange={handleWeekChange}
                  >
                    <MenuItem value={10}>Day</MenuItem>
                    <MenuItem value={20}>Week</MenuItem>
                  </Select>
                </Stack>
                {showDays && (
                  <Stack
                    className="weekDays-selector"
                    gap={2}
                    flexDirection={'row'}
                  >
                    <input
                      type="checkbox"
                      id="weekday-mon"
                      className="weekday"
                    />
                    <label htmlFor="weekday-mon">M</label>
                    <input
                      type="checkbox"
                      id="weekday-tue"
                      className="weekday"
                    />
                    <label htmlFor="weekday-tue">T</label>
                    <input
                      type="checkbox"
                      id="weekday-wed"
                      className="weekday"
                    />
                    <label htmlFor="weekday-wed">W</label>
                    <input
                      type="checkbox"
                      id="weekday-thu"
                      className="weekday"
                    />
                    <label htmlFor="weekday-thu">T</label>
                    <input
                      type="checkbox"
                      id="weekday-fri"
                      className="weekday"
                    />
                    <label htmlFor="weekday-fri">F</label>
                    <input
                      type="checkbox"
                      id="weekday-sat"
                      className="weekday"
                    />
                    <label htmlFor="weekday-sat">S</label>
                    <input
                      type="checkbox"
                      id="weekday-sun"
                      className="weekday"
                    />
                    <label htmlFor="weekday-sun">S</label>
                  </Stack>
                )}
              </Stack>
              <Stack spacing={1}>
                <Typography variant="body2">
                  End Date
                  <Stack
                    color={'error.main'}
                    display={'inline-flex'}
                  >
                    *
                  </Stack>
                </Typography>
                <DatePicker
                  format="dd/MM/yyyy"
                  sx={{
                    '& .MuiInputBase-input': {
                      paddingTop: '17px',
                      paddingBottom: '18px',
                    },
                  }}
                />
              </Stack>
              <Stack>
                <Typography variant="body2">Occurs every day starting 30/07/2024</Typography>
              </Stack>
            </Stack>
          </DialogContent>
          <DialogActions>
            <>
              <Button
                onClick={bootstrapDialogClose}
                variant="text"
                sx={{ color: 'inherit' }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  bootstrapDialogClose();
                  checkRecurrenceData();
                }}
                variant="contained"
              >
                Save
              </Button>
            </>
          </DialogActions>
        </BootstrapDialog>
      </Box>
    </>
  );
};

export default Page;
