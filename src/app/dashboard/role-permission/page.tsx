'use client';

import {
  faEllipsisStrokeVertical,
  faFileExport,
  faPlus,
  faTableColumns,
  faBars,
  faArrowsRotate,
  faTrash,
  faUserSlash,
  faUsersSlash,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import CloseIcon from '@mui/icons-material/Close';
import {
  Button,
  Card,
  DialogActions,
  DialogContent,
  DialogTitle,
  Drawer,
  Menu,
  MenuItem,
  Typography,
  OutlinedInput,
  InputAdornment,
  SvgIcon,
  IconButton,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Checkbox,
  Skeleton,
  Chip,
  Divider,
  Link,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';

import { Box, Stack } from '@mui/system';
import { useRouter } from 'src/lib/hooks/use-router';
import {
  DataGridPro,
  GridColDef,
  GridDensity,
  GridToolbarColumnsButton,
  GridToolbarContainer,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarFilterButton,
  GridToolbarQuickFilter,
  gridClasses,
} from '@mui/x-data-grid-pro';
import React, { ElementRef, useMemo, useState, useEffect, useRef } from 'react';
import { Scrollbar } from 'src/components/scrollbar';
import { UiContextType } from 'src/contexts/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { paths } from 'src/paths';
import NavInfo from 'src/sections/dashboard/role-permission/nav-info';
import { RouterLink } from 'src/components/router-link';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
  StyledDataGrid,
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  formatCustomCompleteDate,
  formatCustomTime,
} from 'src/custom-components/reusable-functions/functions';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

type DataRowModel = {
  Role: string;
  Description: string;
  User: number;
  LastUpdate: string;
};
const yourAssigneesArray = [
  { id: '1', name: 'Alcides Antonio', role: 'Field Agent' },
  { id: '2', name: 'Marcus Finn', role: 'Technician' },
  { id: '3', name: 'Carson Darrin', role: 'Field Manager' },
  { id: '4', name: 'Winston Kale', role: 'Field Agent' },
  { id: '5', name: 'Jim Carry', role: 'Field Agent' },
  { id: '6', name: 'Lampard Alison', role: 'Technician' },
  { id: '7', name: 'Mark Zuckerberg', role: 'Technician' },
  { id: '8', name: 'Elon Musk', role: 'Technician' },
  { id: '9', name: 'Oberon Patterson', role: 'Field Agent' },
  { id: '10', name: 'Tannon Mark', role: 'Field Manager' },
];

const rows = [
  {
    id: 0,
    Role: 'Project Manager',
    status: 'Active',
    license: 'Enterprise',
    Description:
      'Leads project teams, plans and schedules project activities, manages resources, and ensures successful project delivery',
    User: 9,
    LastUpdate: 'August 22, 2024 | 10:41 AM',
  },
  {
    id: 1,
    Role: 'Location Manager',
    status: 'Active',
    license: 'Enterprise',
    Description:
      'Oversees the operational and strategic activities, ensuring compliance with local regulations and efficient service delivery',
    User: 5,
    LastUpdate: 'August 24, 2024 | 10:30 AM',
  },
  {
    id: 2,
    Role: 'Field Operations Manager',
    status: 'Active',
    license: 'Premium',
    Description:
      'Manages on-the-ground technical teams and resources, ensuring optimal network performance and resolving field-related issues',
    User: 5,
    LastUpdate: 'August 18, 2024 | 11:41 AM',
  },
  {
    id: 3,
    Role: 'Field Operations Engineer',
    status: 'Active',
    license: 'Standard',
    Description:
      'Responsible for executing on-site tasks and providing support in project implementation and maintenance',
    User: 9,
    LastUpdate: 'October 22, 2024 | 09:41 AM',
  },
  {
    id: 4,
    Role: 'SAQ Vendor',
    status: 'Active',
    license: 'Standard',
    Description:
      'Responsible for completing Security Assessment Questionnaires (SAQs) on behalf of the vendor, ensuring compliance with security standards',
    User: 4,
    LastUpdate: 'September 18, 2024 | 10:41 AM',
  },
  {
    id: 5,
    Role: 'Implementation Manager',
    status: 'Disabled',
    license: 'Premium',
    Description:
      'Oversees the planning and execution ensuring the successful deployment of network infrastructure and services',
    User: 2,
    LastUpdate: 'July 12, 2024 | 05:45 PM',
  },
  {
    id: 6,
    Role: 'Construction Vendor',
    status: 'Active',
    license: 'Standard',
    Description:
      'Manages construction projects, overseeing subcontractors, coordinating schedules, and ensuring adherence to project specifications and safety standards',
    User: 4,
    LastUpdate: 'October 19, 2023 | 01:48 PM',
  },
  {
    id: 7,
    Role: 'Logistics Coordinator',
    status: 'Active',
    license: 'Premium',
    Description:
      'Organizes and manages the transportation and distribution of equipment and materials to ensure timely and efficient project execution',
    User: 3,
    LastUpdate: 'September 07, 2024 | 10:45 AM',
  },
  {
    id: 8,
    Role: 'Inventory Control Manager',
    status: 'Active',
    license: 'Premium',
    Description:
      'Maintains and monitors stock levels of equipment and parts, ensuring accurate tracking and availability to support ongoing operations and projects',
    User: 2,
    LastUpdate: 'September 11, 2024 | 1:41 PM',
  },
  {
    id: 9,
    Role: 'System Admin',
    status: 'Active',
    license: 'Enterprise',
    Description:
      "Manages and maintains the organization's IT infrastructure, including servers, networks, and security systems, to ensure smooth operation and data integrity",
    User: 3,
    LastUpdate: 'September 12, 2024 | 3:41 PM',
  },
  {
    id: 10,
    Role: 'Supply Chain Manager',
    status: 'Active',
    license: 'Premium',
    Description:
      'Manages the supply chain operations, including procurement, logistics, and inventory management, to optimize efficiency and ensure timely delivery of goods and services',
    User: 4,
    LastUpdate: 'September 21, 2024 | 10:41 AM',
  },
];

type AppliedFilters = {
  user: string[];
  license: string[];
  lastUpdate: Date | null;
};

const Page = () => {
  const isMounted = useMounted();
  const router = useRouter();
  const loading = useLoadingDelay(1000);
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const { setComponent } = useUI<UiContextType>();
  const { showSnackbar } = useUI();
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [isDisableDialogOpen, setDisableDialogOpen] = React.useState(false);
  const [isRestoreDialogOpen, setRestoreDialogOpen] = React.useState(false);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [selectAll, setSelectAll] = useState(false);
  const [totalUsersCount, setTotalUsersCount] = useState<number>(yourAssigneesArray.length);
  const [selectedUsersCount, setSelectedUsersCount] = useState<number>(0);
  const [isSelectedAssignee, setSelectedAssignee] = useState<string[]>([]);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [openUser, setOpenUser] = React.useState(false);
  const [isRowLevelAction, setRowLevelAction] = React.useState(false);

  const [anchorDisabledBtn, setAnchorDisabledBtn] = React.useState<null | HTMLElement>(null);
  const openDisabledBtn = Boolean(anchorDisabledBtn);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const showPagination = rows.length >= 100; // Determine if pagination should be shown

  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  const [users, setUsers] = useState<filterHeaderType[]>([]);
  const [license, setLicense] = useState<filterHeaderType[]>([]);
  const [lastUpdate, setLastUpdate] = useState<filterHeaderType[]>([]);

  const [dateFilters, setDateFilters] = useState<{
    [key: string]: Date | [Date | null, Date | null] | null;
  }>({
    'Last Update': null,
  });

  const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
    [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
  }>({
    User: [], 
  });
  const [initialUsers, setInitialUsers] = useState<filterHeaderType[]>([]);
  const [initialLicense, setInitialLicense] = useState<filterHeaderType[]>([]);
  const [initialLastUpdate, setInitialLastUpdate] = useState<filterHeaderType[]>([]);

  const [appliedFilters, setAppliedFilters] = useState({
    user: [],
    license: [],
    lastUpdate: null,
  });

  // This function updates the specific date filter in the state
  const handleDateChange =
    (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
      setDateFilters((prevFilters) => ({
        ...prevFilters,
        [categoryName]: date, // Update the date or date range in the filters
      }));
    };
    const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
      setSelectedDropdownValue((prevValues) => ({
        ...prevValues,
        [categoryName]: newValue, // Update the selectedValue for the specific category
      }));
    };
  // Mapping column header names to corresponding data and state setters
  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    User: {
      name: 'User',
      items: users,
      onChange: setUsers,
      selectedDropdownValue: selectedDropdownValue['User'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('User'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    License: {
      name: 'license',
      items: license,
      onChange: setLicense,
      isExpanded: true,
      fieldType: 'text',
    },
    'Last Update': {
      name: 'Last Update',
      value: dateFilters['Last Update'], // Use dateFilters for this field
      onChange: handleDateChange('Last Update'), // Use generic date change handler
      fieldType: 'dateTime', // Date field
    },
  };

  // Memoize customFilteredRows to avoid unnecessary recalculations
  const customFilteredRows = useMemo(() => {
    console.log('appliedFilters', appliedFilters);
    return rows.filter((row) => {
      let matches = true;

      if (appliedFilters?.user?.length > 0) {
        matches = matches && appliedFilters?.user?.some((user) => row.User === Number(user));
      }

      if (appliedFilters?.license?.length > 0) {
        matches = matches && appliedFilters.license?.some((license) => row.license === license);
      }

      if (appliedFilters?.lastUpdate) {
        const rowDate = row?.LastUpdate;
        // Split the rowDate into date and time parts
        const [datePart, timePart] = rowDate.split('|').map((part) => part.trim());

        const timeString = String(timePart); // Ensure it's a string

        // If you need the time in 24-hour format
        const time24 = formatCustomTime(timeString, 'HH:mm'); // Assuming formatCustomTime handles the conversion to 24-hour format
        // Convert time24 into hours and minutes
        const [hours, minutes] = time24.split(':').map(Number); // Extract hours and minutes as numbers

        // Create a Date object for the row's date
        const combinedRowDateTime = new Date(datePart); // Use the datePart as base
        combinedRowDateTime.setHours(hours, minutes, 0, 0); // Set hours, minutes, and seconds

        // Parse the selected date and time from filters
        const selectedDateTime = new Date(appliedFilters?.lastUpdate);

        if (!isNaN(selectedDateTime.getTime())) {
          // Compare the date and time parts
          matches =
            matches &&
            combinedRowDateTime.getFullYear() === selectedDateTime.getFullYear() &&
            combinedRowDateTime.getMonth() === selectedDateTime.getMonth() &&
            combinedRowDateTime.getDate() === selectedDateTime.getDate() &&
            combinedRowDateTime.getHours() === selectedDateTime.getHours() &&
            combinedRowDateTime.getMinutes() === selectedDateTime.getMinutes();
        } else {
          console.error('Invalid DateTime:', {
            selectedDateTime: appliedFilters?.lastUpdate,
          });
        }
      }
      return matches;
    });
  }, [appliedFilters]);

  const resetFilters = () => {
    console.log('reset filters');
    setAppliedFilters({
      user: [],
      license: [],
      lastUpdate: null,
    });
    setUsers(initialUsers);
    setLicense(initialLicense);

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
  };
  const handleDialogClose = () => {
    setDialogOpen(false);
    setDisableDialogOpen(false);
    setRestoreDialogOpen(false);
    setTimeout(() => {
      setRowLevelAction(false);
    }, 1000);
  };

  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedAssignee([]);
      setSelectedUsersCount(0);
    } else {
      const allUserNames = yourAssigneesArray.map((user) => user.name);
      setSelectedAssignee(allUserNames);
      setSelectedUsersCount(allUserNames.length);
    }
    setSelectAll(!selectAll);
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

  const handleDisabledBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorDisabledBtn(event.currentTarget);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };

  const handleClose = () => {
    setAnchorProjectBtn(null);
    setAnchorDisabledBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  const EditMode = () => {
    setEditMode(true);
    localStorage.setItem('Edit', String(!editMode));
    // localStorage.setItem('Edit', String(editMode));
    localStorage.setItem('Input', 'false');
  };

  const addRole = () => {
    setEditMode(true);
    localStorage.setItem('Edit', 'false');
  };

  const handleOpenUserDrawer = () => {
    setOpenUser(true);
  };

  const userModalClose = () => {
    setOpenUser(false);
  };

  function handleAssigneeToggle(assignee: string) {
    setSelectedAssignee((prevSelectedAssignee) => {
      let updatedSelectedAssignee = [...prevSelectedAssignee];

      if (prevSelectedAssignee.includes(assignee)) {
        setSelectedUsersCount((prevCount) => prevCount - 1);
        updatedSelectedAssignee = prevSelectedAssignee.filter((selected) => selected !== assignee);
      } else {
        setSelectedUsersCount((prevCount) => prevCount + 1);
        updatedSelectedAssignee.push(assignee);
      }
      const allAssigneesSelected = updatedSelectedAssignee.length === yourAssigneesArray.length;
      setSelectAll(allAssigneesSelected);

      return updatedSelectedAssignee;
    });
  }

  function stringToColor(string: string) {
    let hash = 0;
    let i;

    /* eslint-disable no-bitwise */
    for (i = 0; i < string.length; i += 1) {
      hash = string.charCodeAt(i) + ((hash << 5) - hash);
    }

    let color = '#';

    for (i = 0; i < 2; i += 1) {
      const value = (hash >> (i * 8)) & 0xff;
      const lightValue = Math.round(value * 0.5) + 128;
      color += `00${lightValue.toString(15)}`.slice(-2);
    }
    /* eslint-enable no-bitwise */

    return color;
  }

  function stringAvatar(name: string) {
    return {
      sx: {
        bgcolor: stringToColor(name),
      },
      children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
    };
  }

  const columns: GridColDef[] = [
    {
      field: 'Role',
      headerName: 'Role',
      minWidth: 200,
      flex: 0.4,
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
                ROLE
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
              onClick={() => {
                EditMode();
              }}
            >
              <Link
                component={RouterLink}
                href={paths.dashboard.rolePermission.createRole.permissions}
              >
                {params.value}
              </Link>
              {params.row.status && (
                <Chip
                  sx={{
                    backgroundColor:
                      params.row.status === 'Active' ? 'primary.light' : 'error.light',
                    width: 'auto',
                    ml: 1,
                    height: '24px',
                    color: params.row.status === 'Active' ? 'primary.main' : 'error.main',
                  }}
                  label={params.row.status}
                />
              )}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'User',
      headerName: 'User',
      maxWidth: 100,
      flex: 0.2,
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
                {'USER(S)'}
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
              onClick={() => {
                EditMode();
              }}
            >
              <Link
                component={RouterLink}
                href={paths.dashboard.rolePermission.createRole.users}
              >
                {params.value} Users
              </Link>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'license',
      headerName: 'License',
      minWidth: 120,
      flex: 0.1,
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
                LICENSE
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'LastUpdate',
      headerName: 'Last Update',
      minWidth: 200,
      flex: 0.3,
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
                LAST UPDATE
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'Description',
      headerName: 'Description',
      minWidth: 350,
      flex: 0.7,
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
                DESCRIPTION
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={550} /> : params.value}</>,
    },
    {
      field: 'Action',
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
              width={40}
              height={40}
            />
          ) : (
            <>
              <IconButton
                onClick={() => {
                  handleOpenUserDrawer();
                }}
              >
                <FontAwesomeIcon
                  icon={faPlus}
                  fontSize="18px"
                />
              </IconButton>
              <IconButton
                aria-label="project-menu"
                sx={{ width: '34px' }}
                onClick={(e) => {
                  if (params.row.status === 'Active') {
                    handleProjectBtn(e, params.row.id);
                  } else if (params.row.status === 'Disabled') {
                    handleDisabledBtn(e, params.row.index);
                  }
                }}
              >
                <FontAwesomeIcon
                  icon={faEllipsisStrokeVertical}
                  fontSize="18px"
                />
              </IconButton>
            </>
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

  //   ----------------------------------------------------------------------------------------------------------------

  useEffect(() => {
    const userCountMap: { [key: string]: number } = {};
    const licenseCountMap: { [key: string]: number } = {};

    // Iterate over the ticketRows to count occurrences of both projects and statuses
    rows.forEach((userRows) => {
      const { User, license } = userRows;

      userCountMap[User] = (userCountMap[User] || 0) + 1;

      licenseCountMap[license] = (licenseCountMap[license] || 0) + 1;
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

    setUsers(mapToArray(userCountMap));
    setLicense(mapToArray(licenseCountMap));

    // Store initial states
    setInitialUsers(mapToArray(userCountMap));
    setInitialLicense(mapToArray(licenseCountMap));
  }, []);
  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title="Roles & Permissions"
          showProjectInfo={true}
          subTitle="Manage user roles and define permissions to control access"
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <Box
        sx={(theme) => ({
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          marginTop: '8px',
        })}
      ></Box>
      <Card
        sx={{
          mt: 2,
        }}
      >
        <div style={{ height: 'calc(100vh - 122px)' }}>
          <StyledDataGrid
            rows={customFilteredRows}
            columns={columns}
            density="standard"
            sx={dataGridStylesListView}
            pagination={showPagination}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 100,
                },
              },
            }}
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
                showCreateButton: true,
                showFilterButton: false,
                onCustomFilterButtonClick,
                showCustomFilterButton: true,
                appliedFilterCount, // Use memoized filter count here
                resetFilters,
                buttonText: 'Create',
                singleButtonIcon: faPlus,
                onCreateButtonClick: () => {
                  router.push(paths.dashboard.rolePermission.createRole.permissions);
                  addRole();
                },
                RowSelectionModel: rowSelectionModel,
                showCustomMenuButton: false,
                onTrashButtonClick: () => {
                  setDialogOpen(true);
                },
                showTrashButton: true,
                showEllipsisButton: true,
                menuItems: [
                  {
                    text: 'Disable',
                    onClick: () => {
                      setDisableDialogOpen(true);
                      handleClose();
                    },
                  },
                  {
                    text: 'Restore',
                    onClick: () => {
                      setRestoreDialogOpen(true);
                      handleClose();
                    },
                  },
                  // {
                  //   text: 'Delete',
                  //   onClick: () => {
                  //     setDialogOpen(true);
                  //     handleClose();
                  //   },
                  // },
                ],
                // showEllipsisButton: false,
                // menuItems: [
                //   {
                //     text: 'Change Department',
                //     onClick: () => {
                //       handleClose();
                //     },
                //   },
                //   {
                //     text: 'Change Supervisor',
                //     onClick: () => {
                //       handleClose();
                //     },
                //   },
                // ],
                showEllipsisMenuButton: false,
              },
              columnsPanel: {
                sx: {
                  [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                    {
                      display: 'none',
                    },
                },
              },
            }}
            // slots={{
            //   toolbar: () => (
            //     <CustomToolbar
            //       loadingState={loading}
            //       showCreateButton={true}
            //       buttonText="Add Role"
            //       singleButtonIcon={faPlus}
            //       onCreateButtonClick={() => {
            //         router.push(paths.dashboard.rolePermission.createRole.permissions);
            //         addRole();
            //       }}
            //       RowSelectionModel={rowSelectionModel}
            //       showCustomMenuButton={false}
            //       onTrashButtonClick={() => {
            //         setDialogOpen(true);
            //       }}
            //       showEllipsisButton={false}
            //       menuItems={[
            //         {
            //           text: 'Change Department',
            //           onClick: () => {
            //             handleClose();
            //           },
            //         },
            //         {
            //           text: 'Change Supervisor',
            //           onClick: () => {
            //             handleClose();
            //           },
            //         },
            //       ]}
            //       showEllipsisMenuButton={false}
            //     />
            //   ),
            //   noResultsOverlay: CustomNoResultOverlay,
            //   noRowsOverlay: CustomNoRowsOverlay,
            // }}
            // slotProps={{
            //   columnsPanel: {
            //     sx: {
            //       [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
            //         {
            //           display: 'none',
            //         },
            //     },
            //   },
            // }}

            onRowSelectionModelChange={(newRowSelectionModel) => {
              {
                newRowSelectionModel.length > 0
                  ? setRowSelectionModel(true)
                  : setRowSelectionModel(false);
              }
            }}
            pageSizeOptions={[25, 50, 100]}
            checkboxSelection
            disableRowSelectionOnClick
            disableAggregation
            disableRowGrouping
          />
        </div>
      </Card>
      <Menu
        id="project-menu"
        anchorEl={anchorProjectBtn}
        open={openProjectBtn}
        onClose={() => {
          handleClose();
        }}
        MenuListProps={{
          'aria-labelledby': 'project-menu',
        }}
      >
        <MenuItem
          onClick={() => {
            handleClose();
            router.push(paths.dashboard.rolePermission.createRole.permissions);
          }}
        >
          Edit
        </MenuItem>
        <MenuItem
          onClick={() => {
            setRowLevelAction(true);
            setDisableDialogOpen(true);
            handleClose();
          }}
        >
          Disable
        </MenuItem>
        <MenuItem
          onClick={() => {
            setRowLevelAction(true);
            setDialogOpen(true);
            handleClose();
          }}
        >
          Delete
        </MenuItem>
      </Menu>

      <Menu
        id="project-menu"
        anchorEl={anchorDisabledBtn}
        open={openDisabledBtn}
        onClose={() => {
          handleClose();
        }}
        MenuListProps={{
          'aria-labelledby': 'project-menu',
        }}
      >
        <MenuItem
          onClick={() => {
            setRowLevelAction(true);
            setRestoreDialogOpen(true);
            handleClose();
          }}
        >
          Restore
        </MenuItem>
        <MenuItem
          onClick={() => {
            setRowLevelAction(true);
            setDialogOpen(true);
            handleClose();
          }}
        >
          Delete
        </MenuItem>
      </Menu>

      <CustomDrawer
        isOpen={openUser}
        onClose={userModalClose}
        title={'Roles & Permissions'}
        subTitle={'Add User'}
        drawerWidth={600}
        actionButton={
          <>
            <Button
              onClick={userModalClose}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                userModalClose(), showSnackbar('success', 'Group Successfully Created');
              }}
              variant="contained"
            >
              Save
            </Button>
          </>
        }
        content={
          <>
            <Box
              component="form"
              sx={{ flexGrow: 1, height: 'auto' }}
            >
              <OutlinedInput
                defaultValue=""
                fullWidth
                placeholder="Search Assignee"
                sx={{
                  mb: 2,
                }}
                startAdornment={
                  <InputAdornment position="start">
                    <SvgIcon>
                      <SearchMdIcon />
                    </SvgIcon>
                  </InputAdornment>
                }
              />
              {isSelectedAssignee.length > 0 && (
                <Scrollbar
                  sx={{
                    width: '100%',
                    height: '100%',
                    '& .simplebar-scrollbar:before': {
                      background: (theme) => theme.palette.neutral[400],
                    },
                  }}
                >
                  <Stack
                    alignItems="center"
                    direction="row"
                    spacing={1}
                    minWidth="100%"
                    maxWidth="fit-content"
                    sx={{
                      height: '70px',
                      marginBottom: '10px',
                      borderBottom: '1px solid #EFEFEF',
                    }}
                  >
                    {isSelectedAssignee.map((assignee, index) => (
                      <div
                        key={index}
                        style={{
                          height: 65,
                          width: 55,
                          minWidth: 55,
                          position: 'relative',
                        }}
                      >
                        <IconButton
                          aria-label="close"
                          onClick={() => handleAssigneeToggle(assignee)}
                          sx={{
                            position: 'absolute',
                            right: 0,
                            top: -2,
                            color: 'white',
                            zIndex: 1,
                            backgroundColor: '#6366F1',
                            height: '7px !important',
                            width: '7px !important',
                            border: 'solid 2px white',
                            '&:hover': {
                              backgroundColor: 'white',
                              color: '#6366F1',
                            },
                          }}
                        >
                          <CloseIcon sx={{ height: 13, width: 13 }} />
                        </IconButton>
                        <div
                          style={{
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center',
                            alignItems: 'center',
                          }}
                        >
                          <Avatar {...stringAvatar(assignee as string)} />
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ fontSize: 12, textAlign: 'center' }}
                          >
                            {(assignee as string).split(' ')[0]}
                          </Typography>
                        </div>
                      </div>
                    ))}
                  </Stack>
                </Scrollbar>
              )}
            </Box>
            <Box>
              <Scrollbar
                sx={{
                  maxHeight:
                    isSelectedAssignee.length > 0 ? 'calc(100vh - 260px)' : 'calc(100vh - 180px)',
                  '& .simplebar-content': {
                    height: '100%',
                  },
                  '& .simplebar-scrollbar:before': {
                    background: (theme) => theme.palette.neutral[400],
                  },
                }}
              >
                <List sx={{ pt: 0 }}>
                  <Stack
                    pr={0.5}
                    pl={1.5}
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    flexGrow={1}
                    sx={{ borderRadius: '10px' }}
                  >
                    <Typography variant="subtitle2">
                      {selectAll
                        ? `${totalUsersCount} Users Selected`
                        : selectedUsersCount === 0
                        ? `${totalUsersCount} Users`
                        : `${selectedUsersCount} of ${totalUsersCount} Users Selected`}
                    </Typography>
                    <Checkbox
                      size="small"
                      checked={selectAll}
                      onChange={handleSelectAll}
                    />
                  </Stack>
                  <Divider />
                  {yourAssigneesArray.map((assignee) => (
                    <ListItem
                      key={assignee.id}
                      divider
                      sx={{ py: 0.5, px: 0.5 }}
                    >
                      <ListItemAvatar>
                        <Avatar {...stringAvatar(assignee.name)} />
                      </ListItemAvatar>
                      <ListItemText
                        disableTypography
                        primary={
                          <Link
                            component={RouterLink}
                            href=""
                            sx={{
                              textDecoration: 'none',
                              fontSize: '14px',
                              fontWeight: '500',
                              whiteSpace: 'nowrap',
                              color: 'text.primary',
                            }}
                          >
                            {assignee.name}
                            <Chip
                              sx={{
                                width: 'auto',
                                ml: 2,
                                height: '24px',
                              }}
                              label={assignee.role}
                            />
                          </Link>
                        }
                      />
                      <Checkbox
                        size="small"
                        checked={isSelectedAssignee.includes(assignee.name)}
                        onChange={() => {
                          handleAssigneeToggle(assignee.name);
                        }}
                      />
                    </ListItem>
                  ))}
                </List>
              </Scrollbar>
            </Box>
          </>
        }
      />
      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor="error.main"
        title={isRowLevelAction ? 'Delete Role' : 'Delete Role(s)'}
        content={
          <>
            <Stack
              gap={1}
              alignItems="center"
            >
              <Typography variant="body2">
                {isRowLevelAction
                  ? 'Are you sure you want to delete this role?'
                  : 'Are you sure you want to disable the selected role(s)?'}
              </Typography>
              <Typography variant="body2">
                <strong>Note:</strong>{' '}
                {isRowLevelAction
                  ? 'Deleting a role will delete all the users against that role and have a system-wide impact.'
                  : 'Deleting a role will delete all the users against that role and have a system-wide impact.'}
              </Typography>
            </Stack>
          </>
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
        }}
        Button2={() => {
          showSnackbar(
            'success',
            isRowLevelAction ? 'Role deleted successfully' : 'Role(s) deleted successfully'
          );
          setDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
        }}
      />
      <CustomDialog
        isOpen={isDisableDialogOpen}
        onClose={handleDialogClose}
        icon={isRowLevelAction ? faUserSlash : faUsersSlash}
        iconBackgroundColor="warning.main"
        title={isRowLevelAction ? 'Disable Role' : 'Disable Role(s)'}
        content={
          <>
            <Stack
              gap={1}
              alignItems="center"
            >
              <Typography variant="body2">
                {isRowLevelAction
                  ? 'Are you sure you want to disable this role?'
                  : 'Are you sure you want to disable the selected role(s)?'}
              </Typography>
              <Typography variant="body2">
                <strong>Note:</strong>{' '}
                {isRowLevelAction
                  ? 'Disabling a role will disable all the users against that role and have a system-wide impact.'
                  : 'Only the role(s) in ‘Active’ status can be disabled. Disabling a role will disable all the users against that role and have a system-wide impact.'}
              </Typography>
            </Stack>
          </>
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDisableDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
        }}
        Button2={() => {
          showSnackbar(
            'success',
            isRowLevelAction ? 'Role disabled successfully' : 'Role(s) disabled successfully'
          );
          setDisableDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
        }}
      />
      <CustomDialog
        isOpen={isRestoreDialogOpen}
        onClose={handleDialogClose}
        icon={faArrowsRotate}
        iconBackgroundColor="info.main"
        title={isRowLevelAction ? 'Restore Role' : 'Restore Role(s)'}
        content={
          <>
            <Stack
              gap={1}
              alignItems="center"
            >
              <Typography variant="body2">
                {isRowLevelAction
                  ? 'Are you sure you want to restore this role?'
                  : 'Are you sure you want to restore the selected role(s)?'}
              </Typography>
              {!isRowLevelAction && (
                <Typography variant="body2">
                  <strong>Note:</strong>
                  {' Only the disabled role(s) can be restored.'}
                </Typography>
              )}
            </Stack>
          </>
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setRestoreDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
        }}
        Button2={() => {
          showSnackbar(
            'success',
            isRowLevelAction ? 'Role restored successfully' : 'Role(s) restored successfully'
          );
          setRestoreDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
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

export default Page;
