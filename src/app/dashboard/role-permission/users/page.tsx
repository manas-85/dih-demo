'use client';

import 'src/sections/dashboard/users/create-user/dialog.css';
import { useUI } from 'src/lib/hooks/use-ui';
import React, { ElementRef, useMemo, useState, useEffect, useRef, } from 'react';
import { Scrollbar } from 'src/components/scrollbar';
import GroupFilterBar from 'src/sections/dashboard/users/search-filters/group-filter-bar';
import { faAngleDown } from '@fortawesome/pro-thin-svg-icons';
import {
  DataGridPro,
  GridColDef,
  GridToolbarColumnsButton,
  GridToolbarContainer,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarFilterButton,
  GridToolbarQuickFilter,
  gridClasses,
} from '@mui/x-data-grid-pro';
import { alpha } from '@mui/system/colorManipulator';
import CloseIcon from '@mui/icons-material/Close';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import { SeverityPill } from 'src/components/severity-pill';
import {
  Avatar,
  Box,
  Button,
  Card,
  Checkbox,
  Chip,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  InputAdornment,
  Link,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Menu,
  MenuItem,
  OutlinedInput,
  Popover,
  Stack,
  SvgIcon,
  TextField,
  Tooltip,
  Skeleton,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';

import { paths } from 'src/paths';
import { useRouter } from 'src/lib/hooks/use-router';
import RolePermissionUserFilterBar from 'src/sections/dashboard/role-permission/create-role/users/role-permission-user-filter-bar';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faClone,
  faEllipsisStrokeVertical,
  faFileExport,
  faPlus,
  faTableColumns,
  faTriangleExclamation,
  faTrash,
  faBars,
  faUser,
  faUserSlash,
  faUsersSlash,
  faArrowsRotate,
} from '@fortawesome/pro-light-svg-icons';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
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
  id: number;
  Name: string;
  EmployeeID: string;
  Supervisor: string;
  Department: string;
  Designation: string;
};
const Role = [
  {
    id: 0,
    name: 'Field Operations Manager',
  },
  {
    id: 1,
    name: 'Field Operations Engineer',
  },
  {
    id: 2,
    name: 'Implementation Manager',
  },
  {
    id: 3,
    name: 'Logistics Coordinator',
  },
  {
    id: 4,
    name: 'Inventory Control Manager',
  },
  {
    id: 5,
    name: 'Construction Vendor',
  },
  {
    id: 6,
    name: 'Supply Chain Manager',
  },
  {
    id: 7,
    name: 'Location Manager',
  },
  {
    id: 8,
    name: 'System Admin',
  },
  {
    id: 9,
    name: 'CEO',
  },
  {
    id: 10,
    name: 'COO',
  },
  {
    id: 11,
    name: 'Project Manager',
  },
];
const yourAssigneesArray = [
  { id: '1', name: 'Olivia Thomas', role: 'Project Manager' },
  { id: '2', name: 'David Taylor', role: 'Project Manager' },
  { id: '3', name: 'Eva Wilson', role: 'Project Manager' },
  { id: '4', name: 'Simon Moore', role: 'Location Manager' },
  { id: '5', name: 'Zoe Jackson', role: 'Project Manager' },
  { id: '6', name: 'Nick Garcia', role: 'Field Operations Engineer' },
  { id: '7', name: 'Sara Miller', role: 'System Admin' },
  { id: '8', name: 'Jamie Anderson', role: 'Field Operations Manager' },
  { id: '9', name: 'Max Harris', role: 'System Admin' },
  { id: '10', name: 'Amy Clark', role: 'Field Operations Manager' },
  { id: '11', name: 'Isaac Daniel', role: 'Field Operations Manager' },
  { id: '12', name: 'Wallace Hinnant', role: 'Project Manager' },
  { id: '13', name: 'Mark Cooper', role: 'Field Operations Engineer' },
  { id: '14', name: 'Sophia Bailey', role: 'Field Operations Engineer' },
  { id: '15', name: 'Ethan Foster', role: 'Construction Vendor' },
  { id: '16', name: 'Grace Russell', role: 'Project Manager' },
  { id: '17', name: 'James Brooks', role: 'Project Manager' },
  { id: '18', name: 'Chloe Murphy', role: 'Location Manager' },
  { id: '19', name: 'Alice Spencer', role: 'Location Manager' },
  { id: '20', name: 'Calvin Armstrong', role: 'Construction Vendor' },
  { id: '21', name: 'Nora Kennedy', role: 'Project Manager' },
  { id: '22', name: 'Shane Butler', role: 'Supply Chain Manager' },
  { id: '23', name: 'Ross Pearson', role: 'Supply Chain Manager' },
  { id: '24', name: 'Matthew Pattison', role: 'Inventory Control Manager' },
  { id: '25', name: 'Jason Stewart', role: 'Inventory Control Manager' },
  { id: '26', name: 'Laura Phillips', role: 'Field Operations Engineer' },
  { id: '27', name: 'Aaron Johnson', role: 'Supply Chain Manager' },
  { id: '28', name: 'Victoria Reed', role: 'Field Operations Manager' },
  { id: '29', name: 'Derek Adams', role: 'Supply Chain Manager' },
  { id: '30', name: 'Daniel Martinez', role: 'SAQ Vendor' },
  { id: '31', name: 'Natalie Evans', role: 'Field Operations Manager' },
  { id: '32', name: 'Brandon Parker', role: 'SAQ Vendor' },
  { id: '33', name: 'Megan Turner', role: 'Field Operations Engineer' },
  { id: '34', name: 'Eric White', role: 'Field Operations Engineer' },
  { id: '35', name: 'Rachel Lewis', role: 'SAQ Vendor' },
  { id: '36', name: 'Gregory Collins', role: 'CEO' },
  { id: '37', name: 'Diana Hughes', role: 'Project Manager' },
  { id: '38', name: 'Peter Roberts', role: 'System Admin' },
  { id: '39', name: 'Karen Green', role: 'Logistics Coordinator' },
  { id: '40', name: 'Charles King', role: 'SAQ Vendor' },
  { id: '41', name: 'Jessica Wright', role: 'Field Operations Engineer' },
  { id: '42', name: 'Benjamin Scott', role: 'Field Operations Engineer' },
  { id: '43', name: 'Katherine Young', role: 'COO' },
  { id: '44', name: 'Andrew Lee', role: 'Logistics Coordinator' },
  { id: '45', name: 'Kimberly Hall', role: 'Field Operations Engineer' },
  { id: '46', name: 'Justin Baker', role: 'Location Manager' },
  { id: '47', name: 'Elizabeth Perez', role: 'Construction Vendor' },
  { id: '48', name: 'Anthony Rivera', role: 'Construction Vendor' },
  { id: '49', name: 'Stephanie Cox', role: 'Location Manager' },
  { id: '50', name: 'Christopher Walker', role: 'Logistics Coordinator' },
];

const rows = [
  {
    id: 0,
    Name: 'Olivia Thomas',
    EmployeeID: 'NTC1000',
    Supervisor: 'Max Harris',
    Department: 'Operations',
    Designation: 'Operations Specialist',
    license: 'Enterprise',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    login: 'August 22, 2024 | 10:41 AM',
  },
  {
    id: 1,
    Name: 'David Taylor',
    EmployeeID: 'NTC1001',
    Supervisor: 'Max Harris',
    Department: 'Project Management',
    Designation: 'Project Coordinator',
    license: 'Enterprise',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    login: 'August 24, 2024 | 10:30 AM',
  },
  {
    id: 2,
    Name: 'Eva Wilson',
    EmployeeID: 'NTC1002',
    Supervisor: 'Simon Moore',
    Department: 'Project Management',
    Designation: 'Project Coordinator',
    license: 'Enterprise',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    login: 'August 18, 2024 | 11:41 AM',
  },
  {
    id: 3,
    Name: 'Zoe Jackson',
    EmployeeID: 'NTC1004',
    Supervisor: 'Olivia Thomas',
    Department: 'Operations',
    Designation: 'Operations Specialist',
    license: 'Enterprise',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    login: 'September 18, 2024 | 10:41 AM',
  },
  {
    id: 4,
    Name: 'Wallace Hinnant',
    EmployeeID: 'NTC1011',
    Supervisor: 'Sara Miller',
    Department: 'Operations',
    Designation: 'Operations Specialist',
    license: 'Premium',
    status: 'Disabled',
    statusColor: '#F20303',
    statusBgOpacity: 0.2,
    login: 'October 26, 2023 | 09:50 PM',
  },
  {
    id: 5,
    Name: 'Grace Russell',
    EmployeeID: 'NTC1015',
    Supervisor: 'Olivia Thomas',
    Department: 'Operations',
    Designation: 'Operations Specialist',
    license: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    login: 'August 18, 2024 | 11:41 AM',
  },
  {
    id: 6,
    Name: 'James Brooks',
    EmployeeID: 'NTC1016',
    Supervisor: 'Max Harris',
    Department: 'Project Management',
    Designation: 'Project Coordinator',
    license: 'Enterprise',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    login: 'October 22, 2024 | 09:41 AM',
  },
  {
    id: 7,
    Name: 'Nora Kennedy',
    EmployeeID: 'NTC1020',
    Supervisor: 'Olivia Thomas',
    Department: 'Operations',
    Designation: 'Operations Specialist',
    license: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    login: 'September 15, 2024 | 1:41 PM',
  },
  {
    id: 8,
    Name: 'Diana Hughes',
    EmployeeID: 'NTC1036',
    Supervisor: 'David Taylor',
    Department: 'Project Management',
    Designation: 'Project Coordinator',
    license: 'Premium',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    login: 'September 25, 2024 | 10:41 AM',
  },
];

type AppliedFilters = {
  supervisor: string[];
  license: string[];
  status: string[];
  lastLogin: Date | null;
};

const Page = () => {
  const router = useRouter();
  const loading = useLoadingDelay(1000);
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const anchorOptions = React.useRef<ElementRef<'button'>>(null);
  const { showSnackbar } = useUI();
  const [isRowLevelAction, setRowLevelAction] = React.useState<boolean>(false);
  const [isDeleteDialogOpen, setDeleteDialogOpen] = React.useState(false);
  const [isRestoreDialogOpen, setRestoreDialogOpen] = React.useState(false);
  const [isDisableDialogOpen, setDisableDialogOpen] = React.useState(false);
  const [openUser, setOpenUser] = React.useState(false);
  const [selectedRows, setSelectedRows] = React.useState<DataRowModel[]>([]);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [openCloneDrawer, setOpenCloneDrawer] = React.useState(false);
  const [editMode, setEditMode] = useState<boolean>(false);
  const [isSelectedAssignee, setSelectedAssignee] = useState<string[]>([]);
  const [selectAll, setSelectAll] = useState(false);
  const [totalUsersCount, setTotalUsersCount] = useState<number>(yourAssigneesArray.length);
  const [selectedUsersCount, setSelectedUsersCount] = useState<number>(0);
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [openOptions, setOpenOptions] = React.useState(false);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [isCancelDialogOpen, setCancelDialogOpen] = React.useState<boolean>(false);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const showPagination = rows.length >= 100; // Determine if pagination should be shown

  const [anchorActiveBtn, setAnchorActiveBtn] = React.useState<null | HTMLElement>(null);
  const openActiveBtn = Boolean(anchorActiveBtn);

  const [anchorDisabledBtn, setAnchorDisabledBtn] = React.useState<null | HTMLElement>(null);
  const openDisabledBtn = Boolean(anchorDisabledBtn);

  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  const [supervisor, setSupervisor] = useState<filterHeaderType[]>([]);
  const [license, setLicense] = useState<filterHeaderType[]>([]);
  const [status, setStatus] = useState<filterHeaderType[]>([]);

  const [dateFilters, setDateFilters] = useState<{
    [key: string]: Date | [Date | null, Date | null] | null;
  }>({
    'Last Login': null,
  });

  const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
    [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
  }>({
    Supervisor: [], 
  });

  const [initialSupervisor, setInitialSupervisor] = useState<filterHeaderType[]>([]);
  const [initialLicense, setInitialLicense] = useState<filterHeaderType[]>([]);
  const [initialStatus, setInitialStatus] = useState<filterHeaderType[]>([]);

  const [appliedFilters, setAppliedFilters] = useState({
    supervisor: [],
    license: [],
    status: [],
    lastLogin: null,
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
    Supervisor: {
      name: 'Supervisor',
      items: supervisor,
      onChange: setSupervisor,
      selectedDropdownValue: selectedDropdownValue['Supervisor'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Supervisor'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown', // Add field type
    },
    License: {
      name: 'license',
      items: license,
      onChange: setLicense,
      isExpanded: true,
      fieldType: 'text',
    },
    Status: {
      name: 'Status',
      items: status,
      onChange: setStatus,
      isExpanded: true,
      fieldType: 'text',
    },
    'Last Login': {
      name: 'Last Login',
      value: dateFilters['Last Login'], // Use dateFilters for this field
      onChange: handleDateChange('Last Login'), // Use generic date change handler
      fieldType: 'dateTime', // Date field
    },
  };

  // Memoize customFilteredRows to avoid unnecessary recalculations
  const customFilteredRows = useMemo(() => {
    console.log('appliedFilters', appliedFilters);
    return rows.filter((row) => {
      let matches = true;

      if (appliedFilters?.supervisor?.length > 0) {
        matches =
          matches && appliedFilters.supervisor?.some((supervisor) => row.Supervisor === supervisor);
      }

      if (appliedFilters?.license?.length > 0) {
        matches = matches && appliedFilters.license?.some((license) => row.license === license);
      }

      if (appliedFilters?.status?.length > 0) {
        matches = matches && appliedFilters.status?.some((status) => row.status === status);
      }

      if (appliedFilters?.lastLogin) {
        const rowDate = row?.login;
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
        const selectedDateTime = new Date(appliedFilters?.lastLogin);

        // if (!isNaN(combinedRowDateTime.getTime()) && !isNaN(selectedDateTime.getTime())) {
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
            selectedDateTime: appliedFilters?.lastLogin,
          });
        }
      }
      return matches;
    });
  }, [appliedFilters]);

  const resetFilters = () => {
    console.log('reset filters');
    setAppliedFilters({
      supervisor: [],
      license: [],
      status: [],
      lastLogin: null,
    });
    setSupervisor(initialSupervisor);
    setLicense(initialLicense);
    setStatus(initialStatus);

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
  const handleActiveBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorActiveBtn(event.currentTarget);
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

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setMenuAnchorEl(event.currentTarget);
  };

  const handleDialogClose = () => {
    setDeleteDialogOpen(false);
    setRestoreDialogOpen(false);
    setDisableDialogOpen(false);
    setCancelDialogOpen(false);
    setTimeout(() => {
      setRowLevelAction(false);
    }, 1000);
  };

  const handleClose = () => {
    setAnchorActiveBtn(null);
    setAnchorDisabledBtn(null);
    setMenuAnchorEl(null);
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

  const handleOpenCloneDrawer = () => {
    setOpenCloneDrawer(true);
    handleClose();
  };

  const handleCloseCloneDrawer = () => {
    setOpenCloneDrawer(false);
  };

  const handleOpenUserDrawer = () => {
    setOpenUser(true);
    handleClose();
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
      field: 'Name',
      headerName: 'Name',
      minWidth: 130,
      // maxWidth: 150,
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
                NAME
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'EmployeeID',
      headerName: 'Employee ID',
      minWidth: 160,
      // maxWidth:150,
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
                EMPLOYEE ID
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'Supervisor',
      headerName: 'Supervisor',
      minWidth: 160,
      // maxWidth:150,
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
                SUPERVISOR
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    // {
    //   field: 'Department',
    //   headerName: 'Department',
    //   minWidth: 130,
    //   // maxWidth: 150,
    //   flex: 0.2,
    //   display: 'flex',
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={150}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             DEPARTMENT
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },
    //   renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    // },
    {
      field: 'license',
      headerName: 'License',
      type: 'string',
      editable: false,
      minWidth: 160,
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
                LICENSE
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    },
    {
      field: 'status',
      headerName: 'Status',
      type: 'string',
      editable: false,
      minWidth: 160,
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
                STATUS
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
            <SeverityPill
              sx={(theme) => ({
                color: params.row.statusColor,
                backgroundColor:
                  theme.palette.mode === 'dark'
                    ? 'transparent'
                    : alpha(params.row.statusColor, params.row.statusBgOpacity),
                borderColor: params.row.statusColor,
                borderStyle: 'solid',
                borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
              })}
            >
              {params.value}
            </SeverityPill>
          )}
        </>
      ),
    },

    // {
    //   field: 'Designation',
    //   headerName: 'Designation',
    //   minWidth: 130,
    //   // maxWidth: 170,
    //   flex: 0.2,
    //   display: 'flex',
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={150}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             DESIGNATION
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },
    //   renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
    // },
    {
      field: 'login',
      headerName: 'Last Login',
      type: 'string',
      editable: false,
      minWidth: 160,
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
                LAST LOGIN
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
            <Tooltip title={params.value}>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{params.value}</span>
            </Tooltip>
          )}
        </>
      ),
    },
    {
      field: 'Actions',
      filterable: false,
      headerName: '',
      hideable: false,
      type: 'string',
      editable: false,
      disableColumnMenu: true,
      sortable: false,
      maxWidth: 60,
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
              animation="wave"
              variant="rounded"
            />
          ) : (
            <>
              <IconButton
                aria-label="project-menu"
                sx={{ width: '34px' }}
                onClick={(e) => {
                  if (params.row.status === 'Active') {
                    handleActiveBtn(e, params.row.index);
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
    const supervisorCountMap: { [key: string]: number } = {};
    const licenseCountMap: { [key: string]: number } = {};
    const statusCountMap: { [key: string]: number } = {};

    // Iterate over the ticketRows to count occurrences of both projects and statuses
    rows.forEach((userRows) => {
      const { Supervisor, license, status } = userRows;

      // Count projects
      if (supervisor) {
        supervisorCountMap[Supervisor] = (supervisorCountMap[Supervisor] || 0) + 1;
      }

      licenseCountMap[license] = (licenseCountMap[license] || 0) + 1;
      statusCountMap[status] = (statusCountMap[status] || 0) + 1;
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

    setSupervisor(mapToArray(supervisorCountMap));
    setLicense(mapToArray(licenseCountMap));
    setStatus(mapToArray(statusCountMap));

    // Store initial states
    setInitialSupervisor(mapToArray(supervisorCountMap));
    setInitialLicense(mapToArray(licenseCountMap));
    setInitialStatus(mapToArray(statusCountMap));
  }, []);
  useEffect(() => {
    const storedEditMode = localStorage.getItem('Edit') === 'true';
    setEditMode(storedEditMode);
  }, []);

  return (
    <>
      <Box sx={{ flexGrow: 1 }}>
        <Stack
          direction="row"
          justifyContent="space-between"
        >
          <Stack>
            <Typography
              variant="h6"
              color="text.primary"
            >
              {loading ? (
                <Skeleton
                  width={180}
                  height={20}
                  animation="wave"
                  variant="rounded"
                />
              ) : (
                'User Assignment'
              )}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ mt: 1 }}
            >
              {loading ? (
                <Skeleton
                  width={350}
                  height={10}
                  animation="wave"
                  variant="rounded"
                />
              ) : (
                'Assign users to the role with the defined permissions'
              )}
            </Typography>
          </Stack>
        </Stack>
        <Card
          sx={{
            mt: 2,
            minHeight: !editMode ? 'calc(100vh - 266px)' : 'calc(100vh - 208px)',
            position: 'relative',
          }}
        >
          {/* <Box
            sx={{
              p: 2,
              margin: 'auto',
            }}
          >
            <RolePermissionUserFilterBar
              placeHolderText="Search by Project Name"
              openUserDrawer={handleOpenUserDrawer}
            />
          </Box> */}
          <div style={{ height: !editMode ? 'calc(100vh - 250px)' : 'calc(100vh - 192px)' }}>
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
              getRowClassName={(params) => `super-app-theme--${params.row.status}`}
              slots={{
                toolbar: CustomToolbar,
                // noRowsOverlay: CustomNoRowsOverlay,
                // noResultsOverlay: CustomNoResultOverlay,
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
                  showFilterButton: false,
                  onCustomFilterButtonClick,
                  showCustomFilterButton: true,
                  appliedFilterCount, // Use memoized filter count here
                  resetFilters,
                  showCustomMenuButton: true,
                  customMenuButtonProps: {
                    buttonText: 'Add User',
                    startIcon: faPlus,
                    buttonVariant: 'contained',
                    menuItems: [
                      {
                        icon: faUser,
                        title: 'Bulk',
                        text: 'Add multiple users at once',
                        onClick: handleOpenUserDrawer,
                      },
                      {
                        icon: faClone,
                        title: 'Clone',
                        text: 'Copy users from other roles',
                        onClick: handleOpenCloneDrawer,
                      },
                    ],
                  },
                  RowSelectionModel: rowSelectionModel,
                  showTrashButton: true,
                  onTrashButtonClick: () => {
                    setDeleteDialogOpen(true);
                  },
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
                    //     handleClose();
                    //     setDialogOpen(true);
                    //   },
                    // },
                  ],
                  showEllipsisMenuButton: false,
                },
                columnsPanel: {
                  sx: {
                    [`& .MuiDataGrid-columnsManagement > label:first-child`]: {
                      display: 'none',
                    },
                  },
                },
              }}
              // slots={{
              //   toolbar: () => (
              //     <CustomToolbar
              //       loadingState={loading}
              //       showCustomMenuButton={true}
              //       customMenuButtonProps={{
              //         buttonText: 'Add User',
              //         startIcon: faPlus,
              //         buttonVariant: 'contained',
              //         menuItems: [
              //           {
              //             icon: faUser,
              //             title: 'Bulk',
              //             text: 'Add user in bulk from listing',
              //             onClick: handleOpenUserDrawer,
              //           },
              //           {
              //             icon: faClone,
              //             title: 'Clone',
              //             text: 'Clone users from different roles',
              //             onClick: handleOpenCloneDrawer,
              //           },
              //         ],
              //       }}
              //       RowSelectionModel={rowSelectionModel}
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
              // }}
              // slotProps={{
              //   columnsPanel: {
              //     sx: {
              //       [`& .MuiDataGrid-columnsManagement > label:first-child`]: {
              //         display: 'none',
              //       },
              //     },
              //   },
              // }}
              pageSizeOptions={[25, 50, 100]}
              checkboxSelection
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
              disableVirtualization
              onRowSelectionModelChange={(newRowSelectionModel) => {
                {
                  newRowSelectionModel.length > 0
                    ? setRowSelectionModel(true)
                    : setRowSelectionModel(false);
                }
              }}
            />
          </div>
        </Card>

        {!editMode && (
          <Grid
            container
            spacing={0}
            sx={{ mt: 2 }}
          >
            <Grid
              xs={12}
              xl={12}
              lg={12}
              sx={{ margin: '0 auto' }}
            >
              <Stack
                direction="row"
                justifyContent="flex-end"
                gap={2}
              >
                <Button
                  variant="text"
                  sx={{ color: 'inherit' }}
                  onClick={() => {
                    // router.push(paths.dashboard.rolePermission.index);
                    setCancelDialogOpen(true);
                    localStorage.removeItem('Edit');
                    localStorage.removeItem('Input');
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  size="small"
                  onClick={() => {
                    router.push(paths.dashboard.rolePermission.index);
                    showSnackbar('success', 'User(s) assigned successfully');
                    localStorage.removeItem('Edit');
                    localStorage.removeItem('Input');
                  }}
                >
                  Save
                </Button>
              </Stack>
            </Grid>
          </Grid>
        )}
      </Box>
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
                userModalClose(), showSnackbar('success', 'User(s) added successfully');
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
                placeholder="Search User"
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
                            color="text.primary"
                            noWrap
                            underline="none"
                            variant="subtitle2"
                          >
                            {assignee.name}
                            <Chip
                              sx={(theme) => ({
                                width: 'auto',
                                ml: 2,
                                height: '24px',
                                border: `1px solid ${alpha(theme.palette.neutral[100], 0.12)}`,
                                '&:hover': {
                                  backgroundColor:
                                    theme.palette.mode === 'dark'
                                      ? 'transparent'
                                      : 'rgba(0, 0, 0, 0.1)',
                                },
                              })}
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

      <CustomDrawer
        isOpen={openCloneDrawer}
        onClose={handleCloseCloneDrawer}
        title={'Roles & Permissions'}
        subTitle={'Clone Users'}
        drawerWidth={600}
        actionButton={
          <>
            <Button
              onClick={handleCloseCloneDrawer}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                handleCloseCloneDrawer(), showSnackbar('success', 'User cloned successfully');
              }}
              variant="contained"
            >
              Save
            </Button>
          </>
        }
        content={
          <Box
            component="form"
            sx={{ flexGrow: 1, height: 'auto' }}
          >
            <Stack
              gap={1}
              mb={2}
            >
              <Typography variant="h6">Clone Users From</Typography>
              <Typography
                variant="caption"
                fontWeight={300}
              >
                Choose a role to copy its users into the new role
              </Typography>
            </Stack>
            <TextField
              sx={{ width: '100%', fontWeight: 500, fontSize: 20 }}
              select
              label="Role"
              variant="filled"
            >
              {Role.map((option) => (
                <MenuItem
                  key={option.id}
                  value={option.id}
                >
                  {option.name}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        }
      />

      <Menu
        id="project-menu"
        anchorEl={anchorActiveBtn}
        open={openActiveBtn}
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
            router.push(paths.dashboard.users.userDetails.index);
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
            setDeleteDialogOpen(true);
            handleClose();
          }}
        >
          Delete
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleClose();
            showSnackbar('success', 'Password reset email sent successfully');
          }}
        >
          Send Reset Password Email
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
            setDeleteDialogOpen(true);
            handleClose();
          }}
        >
          Delete
        </MenuItem>
      </Menu>

      <CustomDialog
        isOpen={isDeleteDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor="error.main"
        title={isRowLevelAction ? 'Delete User' : 'Delete User(s)'}
        content={
          isRowLevelAction
            ? 'Are you sure you want to delete this user?'
            : 'Are you sure you want to delete the selected user(s)?'
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDeleteDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
        }}
        Button2={() => {
          showSnackbar(
            'success',
            isRowLevelAction ? 'User deleted successfully	' : 'User(s) deleted successfully	'
          );
          setDeleteDialogOpen(false);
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
        title={isRowLevelAction ? 'Disable User' : 'Disable User(s)'}
        content={
          <>
            <Stack
              gap={1}
              alignItems="center"
            >
              <Typography variant="body2">
                {isRowLevelAction
                  ? 'Are you sure you want to disable this user?'
                  : 'Are you sure you want to disable the selected user(s)?'}
              </Typography>
              {!isRowLevelAction && (
                <Typography variant="body2">
                  <strong>Note:</strong> {'Only active user(s) will be disabled.'}
                </Typography>
              )}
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
            isRowLevelAction ? 'User disabled successfully' : 'User(s) disabled successfully'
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
        title={isRowLevelAction ? 'Restore User' : 'Restore User(s)'}
        content={
          <>
            <Stack
              gap={1}
              alignItems="center"
            >
              <Typography variant="body2">
                {isRowLevelAction
                  ? 'Are you sure you want to restore this user?'
                  : 'Are you sure you want to restore the selected user(s)?'}
              </Typography>
              {!isRowLevelAction && (
                <Typography variant="body2">
                  <strong>Note:</strong> {'Only disabled user(s) will be restored.'}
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
            isRowLevelAction ? 'User restored successfully' : 'User(s) restored successfully'
          );
          setRestoreDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
        }}
      />

      <CustomDialog
        isOpen={isCancelDialogOpen}
        onClose={handleDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor="#F79009"
        title={'Unsaved Data'}
        content={'Do you really want to cancel? All unsaved data will be lost.'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setCancelDialogOpen(false);
        }}
        Button2={() => {
          if (!editMode) {
            showSnackbar('warning', 'No new Role Added!');
          }
          router.push(paths.dashboard.rolePermission.index);
          localStorage.removeItem('Edit');
          localStorage.removeItem('Input');
          setCancelDialogOpen(false);
        }}
      />

      <CustomDialog
        isOpen={isCancelDialogOpen}
        onClose={handleDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor="#F79009"
        title={'Unsaved Data'}
        content={'Do you really want to cancel? All unsaved data will be lost.'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setCancelDialogOpen(false);
        }}
        Button2={() => {
          if (!editMode) {
            showSnackbar('warning', 'No new Role Added!');
          }
          router.push(paths.dashboard.rolePermission.index);
          localStorage.removeItem('Edit');
          localStorage.removeItem('Input');
          setCancelDialogOpen(false);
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
