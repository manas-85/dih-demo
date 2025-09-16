'use client';

import React, { ElementRef, useEffect, useState, useCallback, useRef, useMemo } from 'react';
import {
  faEllipsisStrokeVertical,
  faFileExport,
  faPlus,
  faTableColumns,
  faTrash,
  faBoxArchive,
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
  Grid,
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
  Chip,
  Skeleton,
  Divider,
  AvatarGroup,
  Tooltip,
} from '@mui/material';
import { Box, Stack } from '@mui/system';
import { useRouter } from 'src/lib/hooks/use-router';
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
  GRID_CHECKBOX_SELECTION_COL_DEF,
} from '@mui/x-data-grid-pro';
import Link from 'next/link';
import { Scrollbar } from 'src/components/scrollbar';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import NavInfo from 'src/sections/dashboard/templates/nav-info';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
  StyledDataGrid,
  CustomNoRowsOverlay,
  CustomNoResultOverlay,
  stringAvatar,
  formatCustomCompleteDate,
  formatCustomTime,
} from 'src/custom-components/reusable-functions/functions';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { ProjectPlanBuilder } from './project-plan-builder/projectPlanBuilder';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { paths } from 'src/paths';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

type AppliedFilters = {
  templateName: string[];
  owner: string[];
  createdDate: Date[];
  lastUpdate: Date | null;
};
const rows = [
  {
    id: 0,
    projectPlan: '5G Deployement',
    status: 'Active',
    owner: ['David Taylor'],
    createdDate: new Date('7/22/2024'),
    lastUpdateDate: new Date('8/13/24'),
    lastUpdateTime: '12:00 AM',
    Description: 'Deploy cutting-edge 5G RAN technology to enhance network performance',
  },
  {
    id: 1,
    projectPlan: 'Asset Audit',
    status: 'Active',
    owner: ['Olivia Thomas'],
    createdDate: new Date('8/24/2024'),
    lastUpdateDate: new Date('9/11/24'),
    lastUpdateTime: '3:30 PM',
    Description: 'Audit assets to ensure accurate inventory and optimize operational efficiency',
  },
  {
    id: 2,
    projectPlan: 'Built to Suit',
    status: 'Active',
    owner: ['Simon Moore'],
    createdDate: new Date('8/13/2024'),
    lastUpdateDate: new Date('10/30/24'),
    lastUpdateTime: '11:20 AM',
    Description:
      'Develop customized infrastructure tailored to meet specific client requirements for optimal network performance',
  },
  {
    id: 3,
    projectPlan: 'IoT Network Rollout',
    status: 'Active',
    owner: ['Zoe Jackson'],
    createdDate: new Date('9/7/2024'),
    lastUpdateDate: new Date('10/14/24'),
    lastUpdateTime: '9:20 AM',
    Description: 'Efficiently deploy IoT devices with comprehensive rollout',
  },
  {
    id: 4,
    projectPlan: 'Power Infrastructure Framework',
    status: 'Archived',
    owner: ['Amy Clark'],
    createdDate: new Date('8/12/2023'),
    lastUpdateDate: new Date('9/30/24'),
    lastUpdateTime: '11:20 AM',
    Description: 'Establish a robust power infrastructure to support critical operations',
  },
  {
    id: 5,
    projectPlan: 'Fiber Network Rollout',
    status: 'Active',
    owner: ['Sara Miller'],
    createdDate: new Date('7/28/2024'),
    lastUpdateDate: new Date('8/2/24'),
    lastUpdateTime: '1:20 PM',
    Description:
      'Install fiber optic cables to enhance high-speed internet and telecommunications infrastructure',
  },
  {
    id: 6,
    projectPlan: 'Telecom Safety Plan',
    status: 'Archived',
    owner: ['Grace Russell'],
    createdDate: new Date('9/31/2024'),
    lastUpdateDate: new Date('10/18/24'),
    lastUpdateTime: '5:30 PM',
    Description: 'Implement safety protocols to ensure compliance in telecom operations',
  },
];
const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const { showSnackbar } = useUI();
  const loading = useLoadingDelay(1000);
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';
  const [isArchiveDialogOpen, setArchiveDialogOpen] = React.useState(false);
  const [isRowArchiveDialogOpen, setRowArchiveDialogOpen] = React.useState(false);
  const [isUnarchiveDialogOpen, setUnarchiveDialogOpen] = React.useState(false);
  const [isRowUnarchiveDialogOpen, setRowUnarchiveDialogOpen] = React.useState(false);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);
  const [anchorArchiveBtn, setAnchorArchiveBtn] = React.useState<null | HTMLElement>(null);
  const openArchiveBtn = Boolean(anchorArchiveBtn);
  const [anchorUnarchiveBtn, setAnchorUnarchiveBtn] = React.useState<null | HTMLElement>(null);
  const openUnarchiveBtn = Boolean(anchorUnarchiveBtn);
  const [createDrawer, setCreateDrawer] = React.useState(false);
  const [isStep, setStep] = useState<number>(0);
  const [isReset, setReset] = React.useState<boolean>(false);
  const [isStepMethod, setStepMethod] = useState<string>('');
  const [isViewModeOnly, setViewModeOnly] = useState<boolean>(false);
  const [isEditMode, setEditMode] = useState<boolean>(false);
  const [viewRightPanel, setViewRightPanel] = useState<boolean>(true);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);

  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  const [projectPlan, setProjectPlan] = useState<filterHeaderType[]>([]);
  const [owner, setOwner] = useState<filterHeaderType[]>([]);

  const [initialProjectPlan, setInitialProjectPlan] = useState<filterHeaderType[]>([]);
  const [initialOwner, setInitialOwner] = useState<filterHeaderType[]>([]);

  const [dateFilters, setDateFilters] = useState<{
    [key: string]: Date | [Date | null, Date | null] | null;
  }>({
    'Created Date': null, // Single date
    'Last Update': null,
  });
  const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
    [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
  }>({
    Owner: [],
    'Template Name': [],
  });
  const [appliedFilters, setAppliedFilters] = useState<AppliedFilters>({
    templateName: [],
    owner: [],
    createdDate: [],
    lastUpdate: null,
  });
  const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
    setSelectedDropdownValue((prevValues) => ({
      ...prevValues,
      [categoryName]: newValue, // Update the selectedValue for the specific category
    }));
  };
  // This function updates the specific date filter in the state
  const handleDateChange =
    (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
      setDateFilters((prevFilters) => ({
        ...prevFilters,
        [categoryName]: date, // Update the date or date range in the filters
      }));
    };

  // Mapping column header names to corresponding data and state setters
  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    'Template Name': {
      name: 'Template Name',
      items: projectPlan,
      onChange: setProjectPlan,
      selectedDropdownValue: selectedDropdownValue['Template Name'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Template Name'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    Owner: {
      name: 'Owner',
      items: owner,
      onChange: setOwner,
      selectedDropdownValue: selectedDropdownValue['Owner'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Owner'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    'Created Date': {
      name: 'Created Date',
      value: dateFilters['Created Date'], // Use dateFilters for this field
      onChange: handleDateChange('Created Date'), // Use generic date change handler
      fieldType: 'date',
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

      if (appliedFilters?.templateName?.length > 0) {
        matches =
          matches &&
          appliedFilters.templateName?.some((templateName) => row.projectPlan === templateName);
      }

      if (appliedFilters?.owner?.length > 0) {
        matches = matches && appliedFilters.owner?.some((owner) => row.owner.includes(owner));
      }

      if (Array.isArray(appliedFilters?.createdDate) && appliedFilters?.createdDate?.length > 0) {
        const createdDate = new Date(row?.createdDate);
        const selectedDate = new Date(appliedFilters?.createdDate[0]);

        matches =
          matches &&
          createdDate.getFullYear() === selectedDate.getFullYear() &&
          createdDate.getMonth() === selectedDate.getMonth() &&
          createdDate.getDate() === selectedDate.getDate();
      }

      if (appliedFilters?.['lastUpdate']) {
        // console.log('dateTime main', appliedFilters['date&Time']);
        const rowDate = row?.lastUpdateDate;
        // Convert the row time to 24-hour format and create a combined DateTime object
        const time24 = formatCustomTime(row?.lastUpdateTime, 'HH:MM'); // Convert row.time to 24-hour format
        const [hours, minutes] = time24.split(':'); // Extract hours and minutes
        const combinedRowDateTime = new Date(rowDate); // Use rowDate directly
        const hours24 = parseInt(hours, 10);

        // Set the time components
        combinedRowDateTime.setHours(hours24, parseInt(minutes, 10), 0, 0);
        // Set the hours and minutes for combinedRowDateTime
        // combinedRowDateTime.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0); // Set hours, minutes, and seconds

        // Parse the selected date and time from the filters
        const selectedDateTime = new Date(appliedFilters['lastUpdate']);

        if (!isNaN(selectedDateTime.getTime())) {
          // Compare the date and time parts
          matches =
            matches &&
            combinedRowDateTime.getFullYear() === selectedDateTime.getFullYear() &&
            combinedRowDateTime.getMonth() === selectedDateTime.getMonth() &&
            combinedRowDateTime.getDate() === selectedDateTime.getDate() &&
            combinedRowDateTime.getHours() === selectedDateTime.getHours() &&
            combinedRowDateTime.getMinutes() === selectedDateTime.getMinutes();

          // console.log('combinedRowDateTime:', combinedRowDateTime);
          // console.log('selectedDateTime:', selectedDateTime);
        } else {
          console.error('Invalid selectedDateTime:', appliedFilters['lastUpdate']);
        }
      }
      return matches;
    });
  }, [appliedFilters]);

  const resetFilters = () => {
    console.log('reset filters');

    // Reset AppliedFilters state
    setAppliedFilters({
      templateName: [],
      owner: [],
      createdDate: [],
      lastUpdate: null,
    });

    // Reset individual filter states to their initial values
    setProjectPlan(initialProjectPlan);
    setOwner(initialOwner);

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

  const handleArchiveBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorArchiveBtn(event.currentTarget);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };
  const handleUnarchiveBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorUnarchiveBtn(event.currentTarget);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };
  const handleDialogClose = () => {
    setArchiveDialogOpen(false);
    setRowArchiveDialogOpen(false);
    setUnarchiveDialogOpen(false);
    setRowUnarchiveDialogOpen(false);
  };

  const createDrawerClose = () => {
    setCreateDrawer(false);
  };

  const handleClose = () => {
    setAnchorArchiveBtn(null);
    setAnchorUnarchiveBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };
  const columns: GridColDef[] = [
    {
      field: 'projectPlan',
      headerName: 'Template Name',
      minWidth: 260,
      flex: 0.6,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={200}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                PROJECT PLAN
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              width={170}
              animation="wave"
              variant="rounded"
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
              <Link href={paths.dashboard.templates.project.summary.index}>{params.value}</Link>
              {params.row.status === 'Active' ? (
                <Chip
                  sx={{
                    backgroundColor: 'primary.light',
                    width: 'auto',
                    ml: 1,
                    height: '24px',
                    color: 'primary.main',
                  }}
                  label={params.row.status}
                />
              ) : (
                <Chip
                  sx={{
                    backgroundColor: 'error.light',
                    width: 'auto',
                    ml: 1,
                    height: '24px',
                    color: 'error.main',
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
      field: 'owner',
      headerName: 'Owner',
      minWidth: 130,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={200}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Owner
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
            <>
              {Array.isArray(params.value) && params.value.length > 1 ? (
                <AvatarGroup
                  max={3}
                  sx={{
                    '& .MuiAvatarGroup-avatar': {
                      height: 25,
                      width: 25,
                    },
                  }}
                >
                  {params.value.map((user: any, index: number) => (
                    <Tooltip
                      key={index}
                      title={user}
                    >
                      <Avatar
                        sx={{
                          width: '25px',
                          height: '25px',
                          fontSize: '12px',
                          backgroundColor:
                            avatarBackgroundColors.find((color) => color.id === index)?.color ||
                            '#FFFFFF',
                        }}
                        {...stringAvatar(user)}
                      />
                    </Tooltip>
                  ))}
                </AvatarGroup>
              ) : (
                Array.isArray(params.value) &&
                params.value.map((user: any, index: number) => (
                  <Box key={index}>
                    <Stack
                      direction="row"
                      gap={1}
                      alignItems="center"
                    >
                      <Avatar
                        sx={{
                          width: '25px',
                          height: '25px',
                          fontSize: '12px',
                          backgroundColor:
                            avatarBackgroundColors.find((color) => color.id === params.row.id)
                              ?.color || '#FFFFFF',
                        }}
                        {...stringAvatar(user)}
                      />
                      {user}
                    </Stack>
                  </Box>
                ))
              )}
            </>
          )}
        </>
      ),
    },
    {
      field: 'createdDate',
      headerName: 'Created Date',
      minWidth: 100,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={200}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                CREATED DATE
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          <Box>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={160}
              />
            ) : (
              formatCustomCompleteDate(params.value, storedDateFormat)
            )}
          </Box>
        </>
      ),
    },
    {
      field: 'lastUpdateDate',
      headerName: 'Last Update',
      minWidth: 140,
      flex: 0.4,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={200}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                LAST MODIFIED
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          <Box>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={160}
              />
            ) : (
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                <Typography variant="body2">
                  {formatCustomCompleteDate(params.value, storedDateFormat)}
                </Typography>
                <Typography variant="body2">-</Typography>
                <Typography variant="body2">{params.row.lastUpdateTime}</Typography>
              </Stack>
            )}
          </Box>
        </>
      ),
    },
    {
      field: 'Description',
      headerName: 'Description',
      minWidth: 360,
      flex: 1,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={200}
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
      renderCell: (params: any) => <>{loading ? <Skeleton width={170} /> : params.value}</>,
    },
    {
      field: 'Action',
      hideable: false,
      filterable: false,
      headerName: '',
      type: 'string',
      editable: false,
      disableColumnMenu: true,
      sortable: false,
      minWidth: 60,
      flex: 0.1,
      align: 'right',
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
            <IconButton
              aria-label="project-menu"
              sx={{ width: '34px' }}
              onClick={(e) => {
                if (params.row.status === 'Active') handleArchiveBtn(e, params.row.id);
                if (params.row.status === 'Archived') handleUnarchiveBtn(e, params.row.id);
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
    const projectPlanCountMap: { [key: string]: number } = {};
    const ownerCountMap: { [key: string]: number } = {};

    // Iterate over the rows to count occurrences of projectPlan and owner
    rows.forEach((row) => {
      const { projectPlan, owner } = row;

      // Count occurrences for projectPlan
      projectPlanCountMap[projectPlan] = (projectPlanCountMap[projectPlan] || 0) + 1;

      // Count occurrences for owner
      owner.forEach((own: string) => {
        ownerCountMap[own] = (ownerCountMap[own] || 0) + 1;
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

    // Update states for projectPlan and owner
    setProjectPlan(mapToArray(projectPlanCountMap));
    setOwner(mapToArray(ownerCountMap));

    // Set initial states for projectPlan and owner
    setInitialProjectPlan(mapToArray(projectPlanCountMap));
    setInitialOwner(mapToArray(ownerCountMap));
  }, []);

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const showPagination = rows.length >= 100; // Determine if pagination should be shown

  useEffect(() => {
    const initialColors = rows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
    if (isMounted()) {
      setComponent(
        <NavInfo
          title="Project Plan Templates"
          showProjectInfo={true}
          subTitle="Create, customize, and implement your project plans effectively		"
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
      />
      <Card
        sx={{
          mt: 2,
          minHeight: 'calc(100vh - 134px)',
          position: 'relative',
        }}
      >
        <div style={{ height: 'calc(100vh - 118px)' }}>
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
              // pinnedColumns: {
              //   left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'projectPlan'],
              // },
            }}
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
                showCreateButton: true,
                showFilterButton: false,
                onCustomFilterButtonClick,
                showCustomFilterButton: true,
                appliedFilterCount, // Use memoized filter count here
                resetFilters,
                buttonText: 'Create',
                singleButtonIcon: faPlus,
                onCreateButtonClick: () => {
                  setCreateDrawer(true);
                  setStep(0);
                  setStepMethod('');
                },
                RowSelectionModel: rowSelectionModel,
                showCustomMenuButton: false,
                showTrashButton: false,
                showEllipsisButton: true,
                menuItems: [
                  {
                    text: 'Archive',
                    onClick: () => {
                      setArchiveDialogOpen(true);
                      handleClose();
                    },
                  },
                  {
                    text: 'Unarchive',
                    onClick: () => {
                      setUnarchiveDialogOpen(true);
                      handleClose();
                    },
                  },
                ],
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
      <Menu
        id="project-menu"
        anchorEl={anchorArchiveBtn}
        open={openArchiveBtn}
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
            setRowArchiveDialogOpen(true);
          }}
        >
          Archive
        </MenuItem>
        <MenuItem onClick={handleClose}>Edit</MenuItem>
      </Menu>

      <Menu
        id="project-menu"
        anchorEl={anchorUnarchiveBtn}
        open={openUnarchiveBtn}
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
            setRowUnarchiveDialogOpen(true);
          }}
        >
          Unarchive
        </MenuItem>
        <MenuItem onClick={handleClose}>Edit</MenuItem>
      </Menu>

      <CustomDialog
        isOpen={isArchiveDialogOpen}
        onClose={handleDialogClose}
        icon={faBoxArchive}
        iconBackgroundColor="warning.main"
        title={'Archive Project Plan(s)'}
        content={'Are you sure you want to archive the selected project plan(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setArchiveDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Project Plan(s) archived successfully');
          setArchiveDialogOpen(false);
        }}
      />

      <CustomDialog
        isOpen={isUnarchiveDialogOpen}
        onClose={handleDialogClose}
        icon={faBoxArchive}
        iconBackgroundColor="info.main"
        title={'Unarchive Project Plan(s)'}
        content={'Are you sure you want to unarchive the selected project plan(s)?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setUnarchiveDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Project Plan(s) unarchived successfully');
          setUnarchiveDialogOpen(false);
        }}
      />

      <CustomDialog
        isOpen={isRowArchiveDialogOpen}
        onClose={handleDialogClose}
        icon={faBoxArchive}
        iconBackgroundColor="warning.main"
        title={'Archive Project Plan'}
        content={'Are you sure you want to archive the selected project plan?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setRowArchiveDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Project Plan archived successfully');
          setRowArchiveDialogOpen(false);
        }}
      />

      <CustomDialog
        isOpen={isRowUnarchiveDialogOpen}
        onClose={handleDialogClose}
        icon={faBoxArchive}
        iconBackgroundColor="warning.main"
        title={'Unarchive Project Plan'}
        content={'Are you sure you want to unarchive the selected project plan?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setRowUnarchiveDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('success', 'Project Plan unarchived successfully');
          setRowUnarchiveDialogOpen(false);
        }}
      />

      <CustomDrawer
        isOpen={createDrawer}
        onClose={createDrawerClose}
        title={'Projects'}
        subTitle={'Create Template'}
        fullWidthDrawer={true}
        contentPadding={0}
        actionButton={
          <>
            <Button
              onClick={() => {
                createDrawerClose();
                setReset(true);
                setStep(0);
                setStepMethod('');
              }}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              sx={{ color: 'primary' }}
              disabled={isStep !== 1}
              onClick={() => {
                createDrawerClose();
                setReset(true);
                setStep(0);
                setStepMethod('');
              }}
            >
              {isStep === 0 ? 'Next' : 'Save'}
            </Button>
          </>
        }
        content={
          <>
            <Scrollbar sx={{ maxHeight: 'calc(100vh - 84px)', overflowX: 'hidden' }}>
              <ProjectPlanBuilder
                resetForm={isReset}
                isStep={isStep}
                setStep={setStep}
                isStepMethod={isStepMethod}
                setStepMethod={setStepMethod}
                viewRightPanel={viewRightPanel}
                setViewRightPanel={setViewRightPanel}
                isViewModeOnly={isViewModeOnly}
                setViewModeOnly={setViewModeOnly}
                isEditMode={isEditMode}
                setEditMode={setEditMode}
              />
            </Scrollbar>
          </>
        }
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
