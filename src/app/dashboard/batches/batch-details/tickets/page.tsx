'use client';

import {
  Box,
  Card,
  Menu,
  MenuItem,
  Stack,
  Skeleton,
  Typography,
  IconButton,
  Chip,
  Avatar,
  AvatarGroup,
  Tooltip,
  SvgIcon,
  Link,
  Button,
} from '@mui/material';
import {
  faAngleDown,
  faEllipsisStrokeVertical,
  faFileExport,
  faPlus,
  faTableColumns,
  faTrash,
  faCircleInfo,
  faRedo,
  faTimes,
  faXmark,
  faArrowRotateLeft,
} from '@fortawesome/pro-light-svg-icons';
import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { useRouter } from 'src/lib/hooks/use-router';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/contexts/ui';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import Grid from '@mui/material/Unstable_Grid2';
import { GridColDef } from '@mui/x-data-grid-pro';
import { SeverityPill } from 'src/components/severity-pill';
import {
  StyledDataGrid,
  convertHexToRGBA,
  CustomNoRowsOverlay,
  CustomNoResultOverlay,
  formatCustomCompleteDate,
  stringAvatar,
} from 'src/custom-components/reusable-functions/functions';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { ticketRows } from '../../table-data/tickets';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { useDialog } from 'src/lib/hooks/use-dialog';
import { BatchTicketsDetailsDrawer } from 'src/sections/dashboard/batches/batch-tickets-details-drawer';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

type Row = {
  id: number | string;
  BatchID: string;
  BatchType: string;
  Type: string;
  Workflow: string;
  Records: string;
  CreatedBy: string[];
  CreatedOn: string;
  Status: string;
};
type AppliedFilters = {
  type: string[];
  status: string[];
  createdBy: string[];
  workflow: string[];
  createdOn: Date[];
};

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const BatchTicketsDetailsDialog = useDialog();
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const loading = useLoadingDelay(1000);
  const router = useRouter();

  // ------------------------------------------------------ State Variables ------------------------------------------------

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [anchorCompleteBtn, setAnchorCompleteBtn] = useState<null | HTMLElement>(null);
  const [anchorFailedBtn, setAnchorFailedBtn] = useState<null | HTMLElement>(null);
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = useState(true);
  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  const [rowSelectionModel, setRowSelectionModel] = useState<Array<number | string>>([]);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  // const [filteredRows, setFilteredRows] = useState(
  //   ticketRows.filter((row) => ['Failed', 'In Progress','Completed'].includes(row.Status))
  // );
  const [filteredRows, setFilteredRows] = useState(ticketRows);
  const [useCustomFilters, setUseCustomFilters] = useState(false); // Default to using default filters (filteredRows)

  const openCompleteBtn = Boolean(anchorCompleteBtn);
  const openFailedBtn = Boolean(anchorFailedBtn);

  let preventPanelOpen = false; // Declare flag to track the state across clicks

  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
  const [status, setStatus] = useState<filterHeaderType[]>([]);
  const [ticketsType, setTicketsType] = useState<filterHeaderType[]>([]);
  const [createdBy, setCreatedBy] = useState<filterHeaderType[]>([]);
  const [workflow, setWorkflow] = useState<filterHeaderType[]>([]);
  const [dateFilters, setDateFilters] = useState<{
    [key: string]: Date | [Date | null, Date | null] | null;
  }>({
    'Created On': null, // Single date
  });

  const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
    [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
  }>({
    'Created By': [], 
    'Workflow': [], 
  });

  const [initialTicketsType, setInitialTicketsType] = useState<filterHeaderType[]>([]);
  const [initialStatus, setInitialStatus] = useState<filterHeaderType[]>([]);
  const [initialAssignees, setInitialAssignees] = useState<filterHeaderType[]>([]);
  const [initialWorkflow, setInitialWorkflow] = useState<filterHeaderType[]>([]);

  const [appliedFilters, setAppliedFilters] = useState({
    type: [],
    status: [],
    createdBy: [],
    workflow: [],
    createdOn: [],
  });

  const handleDateChange =
    (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
      setDateFilters((prevFilters: any) => ({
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
  //   ------------------------------------------------------ useStates Hooks Close ------------------------------------------------

  // Mapping column header names to corresponding data and state setters
  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    Type: {
      name: 'Type',
      items: ticketsType,
      onChange: setTicketsType,
      isExpanded: true,
      fieldType: 'text',
    },
    Workflow: {
      name: 'Workflow',
      items: workflow,
      onChange: setWorkflow,
      selectedDropdownValue: selectedDropdownValue['Workflow'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Workflow'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    Status: {
      name: 'Status',
      items: status,
      onChange: setStatus,
      isExpanded: true,
      fieldType: 'text',
    },
    'Created By': {
      name: 'Created By',
      items: createdBy,
      onChange: setCreatedBy,
      selectedDropdownValue: selectedDropdownValue['Created By'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Created By'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    'Created On': {
      name: 'Created On',
      value: dateFilters['Created On'], // Use dateFilters for this field
      onChange: handleDateChange('Created On'), // Use generic date change handler
      fieldType: 'date', // Date field
    },
  };
  // Memoize customFilteredRows to avoid unnecessary recalculations
  const customFilteredRows = useMemo(() => {
    console.log('appliedFilters', appliedFilters);
    return ticketRows.filter((row) => {
      let matches = true;

      if (appliedFilters?.type?.length > 0) {
        matches = matches && appliedFilters.type?.some((type) => row.Type.includes(type));
      }

      if (appliedFilters?.status?.length > 0) {
        matches = matches && appliedFilters.status?.some((status) => row.Status === status);
      }

      if (appliedFilters?.createdBy?.length > 0) {
        matches =
          matches &&
          appliedFilters.createdBy?.some((createdBy) => row.CreatedBy.includes(createdBy));
      }

      if (appliedFilters?.workflow?.length > 0) {
        matches = matches && appliedFilters.workflow?.some((workflow) => row.Workflow === workflow);
      }

      if (Array.isArray(appliedFilters?.createdOn) && appliedFilters?.createdOn?.length > 0) {
        const createdDate = new Date(row?.CreatedOn);
        const selectedDate = new Date(appliedFilters?.createdOn[0]);

        matches =
          matches &&
          createdDate.getFullYear() === selectedDate.getFullYear() &&
          createdDate.getMonth() === selectedDate.getMonth() &&
          createdDate.getDate() === selectedDate.getDate();
      }

      return matches;
    });
  }, [appliedFilters]); // Memoize to avoid recomputation unless ticketRows or appliedFilters change
  const resetFilters = () => {
    console.log('reset filters');
    setAppliedFilters({
      type: [],
      status: [],
      createdBy: [],
      workflow: [],
      createdOn: [],
    });
    // Reset filters to their initial state
    setStatus(initialStatus);
    setTicketsType(initialTicketsType);
    setCreatedBy(initialAssignees);
    setWorkflow(initialWorkflow);

    if (advancedFiltersPanelRef.current) {
      console.log('clear all clicked');
      // Call handleClearAll from AdvancedFiltersPanel
      advancedFiltersPanelRef.current.handleClearAll();
    }
    preventPanelOpen = true; // Set the flag to prevent panel opening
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
    // Only open the filter panel if the close button wasn't clicked
    if (!preventPanelOpen) {
      console.log('Custom button clicked');
      setUseCustomFilters(true);
      setOpenAdvanceFilters(true); // Open the advanced filters panel
    }
    preventPanelOpen = false; // Reset the flag after the click
  };

  const handleCloseAdvanceFilters = () => {
    setOpenAdvanceFilters(false);
    console.log('advancedFiltersPanelRef ', advancedFiltersPanelRef.current);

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

  const handleClose = () => {
    setAnchorCompleteBtn(null);
    setAnchorFailedBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  const handleCompleteBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorCompleteBtn(event.currentTarget);
    const currentRow = document.querySelector(`[data-id="${rowId}"]`);
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };

  const handleFailedBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorFailedBtn(event.currentTarget);
    const currentRow = document.querySelector(`[data-id="${rowId}"]`);
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };

  const handleAllTicketsClick = () => {
    // setSelectedFilters([]);
    // setFilteredRows(ticketRows);
    setUseCustomFilters(false);
  };

  const handleFilterChange = (filter: string) => {
    let updatedFilters = [...selectedFilters];

    if (updatedFilters.includes(filter)) {
      updatedFilters = updatedFilters.filter((f) => f !== filter); // Remove filter if it's already selected
    } else {
      updatedFilters.push(filter); // Add filter if not already selected
    }

    setSelectedFilters(updatedFilters);

    // Apply filters to rows
    const newFilteredRows =
      updatedFilters.length === 0
        ? ticketRows // Show all if no filter selected
        : ticketRows.filter((row) => updatedFilters.includes(row.Status));
    setFilteredRows(newFilteredRows);
    setFilterButtonEl(null); // Close filter menu
  };

  const handleRetry = () => {
    console.log('Retrying the failed rows...');
    // Implement retry logic here
  };

  const handleCancel = () => {
    console.log('Cancelling the in-progress rows...');
    // Implement cancel logic here
  };

  const selectedRows = rowSelectionModel
    .map((id) => filteredRows.find((row) => row.id === id))
    .filter(
      (
        row
      ): row is {
        id: number;
        BatchID: string;
        BatchType: string;
        Type: string;
        Workflow: string;
        FailedRecords: number;
        Records: number;
        CreatedBy: string[];
        CreatedOn: Date;
        Status: string;
      } => row !== undefined
    );

  const hasCompletedRows = selectedRows.some((row) => row.Status === 'Completed');
  const hasFailedRows = selectedRows.some((row) => row.Status === 'Failed');
  const hasInProgressRows = selectedRows.some((row) => row.Status === 'In Progress');

  const displayedRows = useCustomFilters ? customFilteredRows : filteredRows;

  //   ------------------------------------------------------ Data Grid Col Defs ------------------------------------------------

  const columns: GridColDef[] = [
    {
      field: 'BatchID',
      headerName: 'Batch ID',
      minWidth: 140,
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
                BATCH ID
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={170} />
          ) : (
            <>
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                {/* <Typography sx={{ fontSize: '14px', fontWeight: 500 }}>{params.value}</Typography> */}
                <Box
                  sx={{
                    '& a': {
                      color: 'text.primary',
                      textDecoration: 'none',
                      fontWeight: '500',
                      '&:hover': {
                        textDecoration: 'underline',
                        cursor: 'pointer',
                      },
                    },
                  }}
                >
                  <Link onClick={BatchTicketsDetailsDialog.handleOpen}>{params.value}</Link>
                </Box>
                {params.row.Status === 'Failed' && (
                  <>
                    <Tooltip
                      title="Lorem ipsum dolor sit amet, consectetur adipisicing elit."
                      placement="right"
                    >
                      <SvgIcon
                        className="descriptionIcon"
                        sx={{
                          fontSize: 14,
                          color: (theme) =>
                            theme.palette.mode === 'dark' ? 'primary.white' : 'neutral.900',
                          ml: '4px',
                        }}
                      >
                        <FontAwesomeIcon icon={faCircleInfo} />
                      </SvgIcon>
                    </Tooltip>
                  </>
                )}
              </Stack>
            </>
          )}
        </>
      ),
    },
    // {
    //   field: 'BatchType',
    //   headerName: 'Batch Type',
    //   minWidth: 140,
    //   flex: 0.6,
    //   display: 'flex',
    //   renderHeader: () => {
    //     return (
    //       <>
    //         {loading ? (
    //           <Skeleton
    //             animation="wave"
    //             variant="rounded"
    //             width={200}
    //           />
    //         ) : (
    //           <Typography
    //             variant="subtitle2"
    //             fontWeight={600}
    //           >
    //             BATCH TYPE
    //           </Typography>
    //         )}
    //       </>
    //     );
    //   },
    //   renderCell: (params: any) => <>{loading ? <Skeleton width={170} /> : params.value}</>,
    // },
    {
      field: 'Type',
      headerName: 'Type',
      minWidth: 140,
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
                TYPE
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={170} /> : params.value}</>,
    },
    {
      field: 'Workflow',
      headerName: 'Workflow',
      minWidth: 180,
      flex: 0.7,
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
                WORKFLOW
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={170} /> : params.value}</>,
    },
    {
      field: 'Records',
      headerName: 'Records',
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
                RECORDS
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={170} />
          ) : (
            <>
              <Box
                sx={{
                  '& a': {
                    color: 'text.primary',
                    textDecoration: 'none',
                    fontWeight: '500',
                    '&:hover': {
                      textDecoration: 'underline',
                      cursor: 'pointer',
                    },
                  },
                }}
              >
                <Link onClick={BatchTicketsDetailsDialog.handleOpen}>
                  {params.row.FailedRecords > 0 && params.row.Status === 'Failed' ? (
                    <>
                      <Stack
                        direction="row"
                        alignItems="center"
                        gap={0.25}
                      >
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500 }}
                          color={'error.main'}
                        >
                          {' '}
                          {params.row.FailedRecords}{' '}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500 }}
                        >
                          {' '}
                          /{' '}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500 }}
                        >
                          {' '}
                          {params.value}{' '}
                        </Typography>
                      </Stack>
                    </>
                  ) : (
                    params.value
                  )}
                </Link>
              </Box>
            </>
          )}
        </>
      ),
    },
    {
      field: 'CreatedBy',
      headerName: 'Created By',
      minWidth: 140,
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
                CREATED BY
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
              {params.value.length > 1 ? (
                <AvatarGroup
                  max={5}
                  sx={{
                    '& .MuiAvatarGroup-avatar': {
                      height: 25,
                      width: 25,
                    },
                  }}
                >
                  {params.value.map((user: any, index: number) => {
                    return (
                      <>
                        <Tooltip title={user}>
                          <Avatar
                            className={'Class-' + index}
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
                      </>
                    );
                  })}
                </AvatarGroup>
              ) : (
                params.value.map((user: any, index: number) => {
                  return (
                    <>
                      <Box>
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
                    </>
                  );
                })
              )}
            </>
          )}
        </>
      ),
    },
    {
      field: 'CreatedOn',
      headerName: 'Created On',
      minWidth: 140,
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
                CREATED ON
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
      field: 'Status',
      headerName: 'Status',
      minWidth: 140,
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
                STATUS
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
        switch (params.value) {
          case 'Completed':
            color = 'success';
            break;
          case 'In Progress':
            color = 'primary';
            break;
          case 'Draft':
            color = 'warning';
            break;
          case 'Failed':
            color = 'error';
            break;
          case 'Traveling to Location':
            color = 'secondary';
            break;
          default:
            color = 'secondary';
        }

        return (
          <>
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
          </>
        );
      },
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
                if (params.row.Status === 'Completed') {
                  handleCompleteBtn(e, params.row.id);
                } else if (params.row.Status === 'Failed') {
                  handleFailedBtn(e, params.row.id);
                }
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

  useEffect(() => {
    const statusCountMap: { [key: string]: number } = {};
    const ticketsTypeCountMap: { [key: string]: number } = {};
    const ownerCountMap: { [key: string]: number } = {};
    const workFlowCountMap: { [key: string]: number } = {};

    // Iterate over the ticketRows to count occurrences of both projects and statuses
    ticketRows.forEach((tickets) => {
      const { Status, Type, CreatedBy, Workflow } = tickets;

      if (statusCountMap[Status]) {
        statusCountMap[Status]++;
      } else {
        statusCountMap[Status] = 1;
      }

      if (ticketsTypeCountMap[Type]) {
        ticketsTypeCountMap[Type]++;
      } else {
        ticketsTypeCountMap[Type] = 1;
      }

      if (workFlowCountMap[Workflow]) {
        workFlowCountMap[Workflow]++;
      } else {
        workFlowCountMap[Workflow] = 1;
      }

      // Count owners (iterate through the CreatedBy array)
      CreatedBy.forEach((person) => {
        if (ownerCountMap[person]) {
          ownerCountMap[person]++;
        } else {
          ownerCountMap[person] = 1;
        }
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
    const statusArray = mapToArray(statusCountMap);
    const ticketsTypeArray = mapToArray(ticketsTypeCountMap);
    const assigneesArray = mapToArray(ownerCountMap);
    const workflowArray = mapToArray(workFlowCountMap);

    setStatus(statusArray);
    setTicketsType(ticketsTypeArray);
    setCreatedBy(assigneesArray);
    setWorkflow(workflowArray);

    // Store initial states
    setInitialStatus(statusArray);
    setInitialTicketsType(ticketsTypeArray);
    setInitialAssignees(assigneesArray);
    setInitialWorkflow(workflowArray);
  }, []);
  useEffect(() => {
    const initialColors = ticketRows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);

    if (isMounted()) {
      setComponent(
        <NavInfo
          title="Batch Processes"
          showProjectInfo={false}
          subTitle="Efficiently manage and monitor all ticket data within a centralized system"
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <Stack mt={2}>
        <Card
          sx={{
            mt: 0,
            minHeight: 'calc(100vh - 134px)',
            position: 'relative',
          }}
        >
          <div style={{ height: 'calc(100vh - 128px)' }}>
            <StyledDataGrid
              rows={displayedRows}
              columns={columns}
              density="standard"
              sx={dataGridStylesListView}
              pagination={false}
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
                  showCreateButton: false,
                  showFilterButton: false,
                  onCustomFilterButtonClick,
                  showCustomFilterButton: true,
                  appliedFilterCount, // Use memoized filter count here
                  resetFilters,
                  buttonText: 'Add Template',
                  singleButtonIcon: faPlus,
                  onCreateButtonClick: () => {
                    console.log('Add Template');
                  },
                  showCustomChecklistButton: true,
                  customChecklistButtonProps: {
                    buttonText: 'Quick Filter',
                    endIcon: faAngleDown,
                    buttonColor: 'inherit',
                    buttonVariant: 'text',
                    onClick: handleAllTicketsClick,
                    menuItems: [
                      {
                        title: 'Failed',
                        onClick: () => handleFilterChange('Failed'),
                      },
                      {
                        title: 'In Progress',
                        onClick: () => handleFilterChange('In Progress'),
                      },
                      {
                        title: 'Completed',
                        onClick: () => handleFilterChange('Completed'),
                      },
                    ],
                  },
                  RowSelectionModel: rowSelectionModel,
                  showTrashButton: hasFailedRows || hasInProgressRows || hasCompletedRows,
                  onTrashButtonClick: () => {
                    setDialogOpen(true);
                  },

                  showCustomButtonOnRowCheck: hasFailedRows || hasInProgressRows,
                  buttonOnRowCheck: (
                    <>
                      <Stack
                        direction="row"
                        alignItems="center"
                      >
                        {hasFailedRows && (
                          <Button
                            variant="text"
                            startIcon={<FontAwesomeIcon icon={faArrowRotateLeft} />}
                            color={'inherit'}
                          >
                            Retry
                          </Button>
                        )}
                        {hasInProgressRows && (
                          <Button
                            variant="text"
                            startIcon={<FontAwesomeIcon icon={faXmark} />}
                            color={'inherit'}
                          >
                            Cancel
                          </Button>
                        )}
                      </Stack>
                    </>
                  ),

                  // showButtonOnSelect: hasFailedRows,
                  // customButtonIcon: faArrowRotateLeft,
                  // customButtonText: 'Retry',

                  // showButtonOnSelect1: hasInProgressRows,
                  // customButtonIcon1: faXmark,
                  // customButtonText1: 'Cancel',

                  showEllipsisButton: false,
                  showCustomMenuButton: false,
                  showEllipsisMenuButton: false,
                  menuItems: [
                    hasFailedRows && {
                      text: 'Retry',
                      icon: <FontAwesomeIcon icon={faRedo} />,
                      onClick: handleRetry,
                    },
                    hasInProgressRows && {
                      text: 'Cancel',
                      icon: <FontAwesomeIcon icon={faTimes} />,
                      onClick: handleCancel,
                    },
                  ].filter(Boolean),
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
                setRowSelectionModel(newRowSelectionModel);
              }}
            />
          </div>
        </Card>
        <Menu
          id="project-menu"
          anchorEl={anchorCompleteBtn}
          open={openCompleteBtn}
          onClose={() => {
            handleClose();
          }}
          MenuListProps={{
            'aria-labelledby': 'project-menu',
          }}
        >
          <MenuItem onClick={handleClose}> View Tickets </MenuItem>
          <MenuItem onClick={handleClose}> Export Uploaded File </MenuItem>
          <MenuItem onClick={handleClose}> Delete Batch Ticket </MenuItem>
        </Menu>
        <Menu
          id="failed-menu"
          anchorEl={anchorFailedBtn}
          open={openFailedBtn}
          onClose={() => {
            handleClose();
          }}
          MenuListProps={{
            'aria-labelledby': 'failed-menu',
          }}
        >
          <MenuItem onClick={handleClose}> Retry Process </MenuItem>
          <MenuItem
            onClick={() => {
              handleClose();
              BatchTicketsDetailsDialog.handleOpen();
            }}
          >
            View Batch Tickets
          </MenuItem>
          <MenuItem onClick={handleClose}> Export Uploaded File </MenuItem>
          <MenuItem onClick={handleClose}> Delete Batch Ticket </MenuItem>
        </Menu>
      </Stack>
      <BatchTicketsDetailsDrawer
        onClose={BatchTicketsDetailsDialog.handleClose}
        open={BatchTicketsDetailsDialog.open}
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
