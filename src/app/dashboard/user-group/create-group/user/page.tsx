'use client';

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
  Drawer,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  ListItemAvatar,
  Link,
  ListItemText,
  Menu,
  MenuItem,
  OutlinedInput,
  Stack,
  SvgIcon,
  TextField,
  Tooltip,
  Skeleton,
  styled,
  Divider,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import React, { ElementRef,  useMemo, useState, useEffect, useRef  } from 'react';
import { Scrollbar } from 'src/components/scrollbar';
import {
  DataGridPro,
  GridColDef,
  gridClasses,
  GridToolbarContainer,
  GridToolbarColumnsButton,
  GridToolbarFilterButton,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarQuickFilter,
  GridDensity,
} from '@mui/x-data-grid-pro';
import { SeverityPill } from 'src/components/severity-pill';
import { paths } from 'src/paths';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEllipsisStrokeVertical,
  faFileExport,
  faTableColumns,
  faAngleDown,
  faTrash,
} from '@fortawesome/pro-light-svg-icons';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { faUser, faPlus } from '@fortawesome/pro-light-svg-icons';
import Typography from '@mui/material/Typography';
import { useRouter } from 'src/lib/hooks/use-router';
import { useUI } from 'src/lib/hooks/use-ui';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import CloseIcon from '@mui/icons-material/Close';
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
  name: string;
  id: string | number;
  supervisor: string;
  role: string;
  license: string;
  status: string;
  login: string;
  options: string;
};

const convertHexToRGBA = (hexCode: string, opacity = 1) => {
  let hex = hexCode.replace('#', '');

  if (hex.length === 3) {
    hex = `${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}`;
  }

  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  /* Backward compatibility for whole number based opacity values. */
  if (opacity > 1 && opacity <= 100) {
    opacity = opacity / 100;
  }

  return `rgba(${r},${g},${b},${opacity})`;
};

const rows = [
  {
    index: 0,
    name: 'Olivia Thomas',
    id: 'NTC1000',
    supervisor: 'Max Harris',
    role: 'Enterprise',
    license: 'Enterprise',
    organization: 'Unknown',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    login: 'August 22, 2024 | 10:41 AM',
  },
  {
    index: 1,
    name: 'David Taylor',
    id: 'NTC1001',
    supervisor: 'Max Harris',
    role: 'Enterprise',
    license: 'Enterprise',
    organization: 'Unknown',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    login: 'August 24, 2024 | 10:30 AM',
  },
  {
    index: 2,
    name: 'Eva Wilson',
    id: 'NTC1002',
    supervisor: 'Simon Moore',
    role: 'Enterprise',
    license: 'Enterprise',
    organization: 'Unknown',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    login: 'August 18, 2024 | 11:41 AM',
  },
  {
    index: 3,
    name: 'Zoe Jackson',
    id: 'NTC1004',
    supervisor: 'Olivia Thomas',
    role: 'Enterprise',
    license: 'Enterprise',
    organization: 'Unknown',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    login: 'September 18, 2024 | 10:41 AM',
  },
  {
    index: 4,
    name: 'Wallace Hinnant',
    id: 'NTC1011',
    supervisor: 'Sara Miller',
    role: 'Premium',
    license: 'Premium',
    organization: 'Unknown',
    status: 'Disabled',
    statusColor: '#F20303',
    statusBgOpacity: 0.2,
    login: 'October 26, 2023 | 09:50 PM',
  },
  {
    index: 5,
    name: 'Grace Russell',
    id: 'NTC1015',
    supervisor: 'Olivia Thomas',
    role: 'Premium',
    license: 'Premium',
    organization: 'Unknown',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    login: 'August 18, 2024 | 11:41 AM',
  },
  {
    index: 6,
    name: 'James Brooks',
    id: 'NTC1016',
    supervisor: 'Max Harris',
    role: 'Enterprise',
    license: 'Enterprise',
    organization: 'Unknown',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    login: 'October 22, 2024 | 09:41 AM',
  },
  {
    index: 7,
    name: 'Nora Kennedy',
    id: 'NTC1020',
    supervisor: 'Olivia Thomas',
    role: 'Premium',
    license: 'Premium',
    organization: 'Unknown',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    login: 'September 15, 2024 | 1:41 PM',
  },
  {
    index: 8,
    name: 'Diana Hughes',
    id: 'NTC1036',
    supervisor: 'David Taylor',
    role: 'Premium',
    license: 'Premium',
    organization: 'Unknown',
    status: 'Active',
    statusColor: '#15B79E',
    statusBgOpacity: 0.2,
    login: 'September 25, 2024 | 10:41 AM',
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
  const { showSnackbar } = useUI();
  const [isSelectedAssignee, setSelectedAssignee] = React.useState<string[]>([]);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const openProjectBtn = Boolean(anchorProjectBtn);

  const [actionMenu, setactionMenu] = React.useState<null | HTMLElement>(null);
  const openactionMenu = Boolean(actionMenu);

  const storedGridDensity = (localStorage.getItem('gridDensity') || 'Standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const showPagination = rows.length >= 100; // Determine if pagination should be shown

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
         matches && appliedFilters.supervisor?.some((supervisor) => row.supervisor === supervisor);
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
         matches =  matches &&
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

  const handleDialogClose = () => {
    setDialogOpen(false);
  };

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

  const [selectAll, setSelectAll] = React.useState(false);
  const [totalUsersCount, setTotalUsersCount] = React.useState<number>(yourAssigneesArray.length);
  const [selectedUsersCount, setSelectedUsersCount] = React.useState<number>(0);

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

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);

  const [openUser, setOpenUser] = React.useState(false);

  const userModalOpen = () => {
    setOpenUser(true);
  };

  const userModalClose = () => {
    setOpenUser(false);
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

  const handleClose = () => {
    setAnchorProjectBtn(null);
    setactionMenu(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  const columns: GridColDef[] = [
    {
      field: 'name',
      headerName: 'Name',
      minWidth: 150,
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
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={120}
            />
          ) : (
            <Tooltip title={params.value}>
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
                <Link href={paths.dashboard.users.userDetails.index}>{params.value}</Link>
              </Box>
            </Tooltip>
          )}
        </>
      ),
    },
    {
      field: 'id',
      headerName: 'Employee ID',
      editable: false,
      minWidth: 100,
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
                EMPLOYEE ID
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
              width={120}
            />
          ) : (
            <Tooltip title={params.value}>
              <span className="table-cell-trucate">{params.value}</span>
            </Tooltip>
          )}
        </>
      ),
    },
    {
      field: 'supervisor',
      headerName: 'Supervisor',
      type: 'string',
      editable: false,
      minWidth: 140,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={140}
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
      renderCell: (params: any) => <>{loading ? <Skeleton width={120} /> : params.value}</>,
    },
    // {
    //   field: 'role',
    //   headerName: 'Role',
    //   sortable: false,
    //   minWidth: 90,
    //   flex: 0.3,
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
    //             ROLE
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
      minWidth: 100,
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
                LICENSE
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={80} /> : params.value}</>,
    },
    // {
    //   field: 'organization',
    //   headerName: 'Organization',
    //   type: 'string',
    //   editable: false,
    //   minWidth: 140,
    //   flex: 0.3,
    //   display: 'flex',
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={140}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             ORGANIZATION
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },
    //   renderCell: (params: any) => <>{loading ? <Skeleton width={120} /> : params.value}</>,
    // },
    {
      field: 'status',
      headerName: 'Status',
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
                STATUS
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
              width={120}
            />
          ) : (
            <SeverityPill
              sx={(theme) => ({
                color: params.row.statusColor,
                backgroundColor:
                  theme.palette.mode === 'dark'
                    ? 'transparent'
                    : convertHexToRGBA(params.row.statusColor, params.row.statusBgOpacity),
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
    {
      field: 'login',
      headerName: 'Last Login',
      type: 'string',
      editable: false,
      minWidth: 160,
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
                LAST LOGIN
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
              width={130}
            />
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
      minWidth: 60,
      flex: 0.1,
      align: 'center',
      cellClassName: 'option-cell',
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={30}
              height={30}
            />
          ) : (
            <IconButton
              aria-label="project-menu"
              sx={{ width: '34px' }}
              onClick={(e) => {
                handleProjectBtn(e, params.row.index);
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

  //   ----------------------------------------------------------------------------------------------------------------

  useEffect(() => {
    const supervisorCountMap: { [key: string]: number } = {};
    const licenseCountMap: { [key: string]: number } = {};
    const statusCountMap: { [key: string]: number } = {};

    // Iterate over the ticketRows to count occurrences of both projects and statuses
    rows.forEach((userRows) => {
      const { supervisor, license,  status } = userRows;

      // Count projects
      if (supervisor) {
        supervisorCountMap[supervisor] = (supervisorCountMap[supervisor] || 0) + 1;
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
  return (
    <>
      <Stack
        direction="row"
        spacing={2}
        pb={2}
        justifyContent="space-between"
      >
        <Stack>
          <Typography variant="h6">
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={130}
                height={25}
              />
            ) : (
              'User Assignment'
            )}
          </Typography>
          <Typography
            color="text.secondary"
            sx={{ mt: 1 }}
            variant="body2"
          >
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={230}
                height={10}
              />
            ) : (
              'Assign users to the group with the defined access'
            )}
          </Typography>
        </Stack>
        <Stack>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={110}
              height={42}
            />
          ) : (
            <Button
              variant="outlined"
              disableElevation
              endIcon={
                <SvgIcon>
                  <KeyboardArrowDownIcon />
                </SvgIcon>
              }
              onClick={(e) => {
                setactionMenu(e.currentTarget);
              }}
            >
              Action
            </Button>
          )}
          <Menu
            id="project-menu"
            anchorEl={actionMenu}
            open={openactionMenu}
            onClose={() => {
              handleClose();
            }}
            MenuListProps={{
              'aria-labelledby': 'project-menu',
            }}
          >
            <MenuItem onClick={handleClose}>Edit</MenuItem>
            <MenuItem onClick={handleClose}>Disable</MenuItem>
          </Menu>
        </Stack>
      </Stack>
      <Card
        sx={{
          minHeight: 'calc(100vh - 208px)',
        }}
      >
        {/* <Box
          sx={{
            py: 2,
            px: 2,
          }}
        >
          <UserFilterBar
            placeHolderText="Search Users"
            openDrawer={userDrawerOpen}
          /> 
        </Box> */}
        <div style={{ height: 'calc(100vh - 208px)' }}>
          <StyledDataGrid
            rows={customFilteredRows}
            columns={columns}
            density={density}
            onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
            sx={dataGridStylesListView}
            pagination={showPagination}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 100,
                },
              },
            }}
            disableVirtualization
            getRowClassName={(params) => `super-app-theme--${params.row.status}`}
            pageSizeOptions={[25, 50, 100]}
            checkboxSelection
            disableRowSelectionOnClick
            disableAggregation
            disableRowGrouping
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
                showCustomMenuButton: false,
                showCreateButton: true,
                showFilterButton: false,
                onCustomFilterButtonClick,
                showCustomFilterButton: true,
                appliedFilterCount, // Use memoized filter count here
                resetFilters,
                buttonText: 'Add User',
                singleButtonIcon: faPlus,
                onCreateButtonClick: userModalOpen,
                RowSelectionModel: rowSelectionModel,
                onTrashButtonClick: () => {
                  setDialogOpen(true);
                },
                showEllipsisButton: false,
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
            //       showCustomMenuButton={false}
            //       showCreateButton={true}
            //       buttonText="Add User"
            //       singleButtonIcon={faPlus}
            //       onCreateButtonClick={userModalOpen}
            //       RowSelectionModel={rowSelectionModel}
            //       onTrashButtonClick={() => {
            //         setDialogOpen(true);
            //       }}
            //       showEllipsisButton={false}
            //       showEllipsisMenuButton={false}
            //     />
            //   ),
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
        <MenuItem onClick={handleClose}>Edit</MenuItem>
        <MenuItem onClick={handleClose}>Delete</MenuItem>
      </Menu>

      <CustomDrawer
        isOpen={openUser}
        onClose={userModalClose}
        title={'Users & Groups'}
        subTitle={'Select Users'}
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
                    isSelectedAssignee.length > 0 ? 'calc(100vh - 266px)' : 'calc(100vh - 186px)',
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
        iconBackgroundColor="#FF1100"
        title={'Delete User(s)'}
        content={'Are you sure you want to delete the selected user(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'User(s) deleted successfully');
          setDialogOpen(false);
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
