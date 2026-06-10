'use client';

import {
  Box,
  Button,
  Card,
  Chip,
  IconButton,
  Link,
  Menu,
  MenuItem,
  Stack,
  SvgIcon,
  TextField,
  Typography,
  styled,
  useTheme,
} from '@mui/material';
import React, { useEffect, useState, useMemo } from 'react';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { useRouter } from 'src/lib/hooks/use-router';
import { GridRowSelectionModel, GridDensity, GRID_CHECKBOX_SELECTION_COL_DEF, GridPaginationModel } from '@mui/x-data-grid-pro';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Grid from '@mui/material/Unstable_Grid2';
import { faAngleDown, faTrash, faMemoCircleCheck, faXmark } from '@fortawesome/pro-light-svg-icons';

import { getColorByIndex, getLighterColorByIndex, AvatarBackgroundColor } from 'src/custom-components/avatar-background-color/avatarBgColor';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid } from 'src/custom-components/reusable-functions/functions';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar-drawers';
import { CustomToolbarDrawer } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar-drawers';
import { approvalsTicketRows } from '../dashboard/tickets/table-data/ticket-table';
import { dataGridStylesDrawerListView, dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { useLoadingDelay, useDateTimeFormats, useGridDensity, useFilterPanel } from '@/custom-hooks';
import useMediaQuery from '@mui/material/useMediaQuery';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import CustomGroupButton from 'src/custom-components/custom-group-button/custom-group-button';

import AdvancedFiltersPanel, {
  FilterCategoryMapping,
  QuickFilterType,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

import { TicketsEdit } from '../dashboard/tickets/tickets-edit-drawer/customTicketsEdit';

import { ApprovalDetailTabs } from '@/sections/dashboard/tickets-approval/approval-detail-tabs';
import { createMainColumns, createApprovalAcceptedColumns } from '@/sections/dashboard/tickets-approval/approval-columns';

const rowsApprovalAccepted = [
  { id: 0, ticketID: 'T00585', type: 'Maintenance', workflow: 'Preventive Maintenance' },
  { id: 1, ticketID: 'T00587', type: 'Travel Expense', workflow: 'Operational Visit' },
  { id: 2, ticketID: 'T00119', type: 'Operations', workflow: 'Backhaul Troubleshooting' },
];

type AppliedFilters = {
  approver: string[];
  ticketType: string[];
  approvalCategory: string[];
  requestedBy: string[];
  workflow: string[];
  requestedOn: Date[];
};

const normalizeCategoryName: any = (categoryName: string) => {
  return categoryName.replace(/\s+/g, '').replace(/^./, str => str.toLowerCase());
};

const TicketsApproval = () => {
  const theme = useTheme();
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const router = useRouter();
  const { showSnackbar } = useUI();
  const {
    openAdvanceFilters,
    isDocktToLeft,
    advancedFiltersPanelRef,
    filterButtonEl,
    setFilterButtonEl,
    columnsButtonEl,
    setColumnsButtonEl,
    isFilterActive,
    setFilterActive,
    onCustomFilterButtonClick: openFilterPanel,
    handleCloseAdvanceFilters,
    handleDockChange,
  } = useFilterPanel();
  const loading = useLoadingDelay(1000);
  const [isTableLoading, setTableLoading] = useState<boolean>(false);

  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));

  const { dateFormat: storedDateFormat, timeFormat: storedTimeFormat } = useDateTimeFormats();
  const [density, setDensity] = useGridDensity();

  const [selectedRows, setSelectedRows] = React.useState<GridRowSelectionModel>([]);
  const [checkboxSelectionVisibleOnly, setCheckboxSelectionVisibleOnly] = React.useState(true);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [allRowDrawerSelection, setAllRowDrawerSelection] = React.useState<boolean>(false);
  const [paginationModel, setPaginationModel] = React.useState<GridPaginationModel>({ page: 0, pageSize: 100 });

  const [isStoredTicketID, setStoredTicketID] = useState<string>('');
  const [isWorkflowType, setWorkflowType] = useState<string>('');
  const [isTicketType, setTicketType] = useState<string>('');
  const [anchorProjectBtn, setAnchorProjectBtn] = useState<null | HTMLElement>(null);
  const [isUnarchiveSingleOpen, setUnarchiveSingleOpen] = useState(false);
  const [isArchiveSingleOpen, setArchiveSingleOpen] = useState(false);
  const [isMenuButtonText, setMenuButtonText] = useState<string>('All');
  const openProjectBtn = Boolean(anchorProjectBtn);
  const showPagination = approvalsTicketRows.length >= 100;

  const [approvalCategory, setApprovalCategory] = useState<filterHeaderType[]>([]);
  const [ticketsType, setTicketsType] = useState<filterHeaderType[]>([]);
  const [requestedBy, setRequestedBy] = useState<filterHeaderType[]>([]);
  const [workflow, setWorkflow] = useState<filterHeaderType[]>([]);
  const [approver, setApprover] = useState<filterHeaderType[]>([]);
  const [dateFilters, setDateFilters] = useState<{ [key: string]: Date | [Date | null, Date | null] | null }>({ 'Requested On': null });
  const [selectedDropdownValue, setSelectedDropdownValue] = useState<{ [key: string]: filterHeaderType[] }>({
    Approver: [],
    'Requested By': [],
    'Approval Category': [],
    Workflow: [],
  });
  const [initialApprovalCategory, setInitialApprovalCategory] = useState<filterHeaderType[]>([]);
  const [initialTicketsType, setInitialTicketsType] = useState<filterHeaderType[]>([]);
  const [initialWorkflow, setInitialWorkflow] = useState<filterHeaderType[]>([]);
  const [initialRequestedBy, setInitialRequestedBy] = useState<filterHeaderType[]>([]);
  const [initialApprover, setInitialApprover] = useState<filterHeaderType[]>([]);
  const [drawerOpen, setDraweropen] = useState<boolean>(false);
  const [filterTypes, setFilterTypes] = useState<string[]>([]);
  const [filteredRows, setFilteredRows] = useState(approvalsTicketRows);
  const [useCustomFilters, setUseCustomFilters] = useState(false);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<AvatarBackgroundColor[]>([]);
  const [detailDrawer, setDetailDrawer] = React.useState(false);
  const [isTicketDetailDrawer, setTicketDetailDrawer] = React.useState(false);
  const [isAcceptDrawer, setAcceptDrawer] = useState(false);
  const [isNextTicket, setNextTicket] = useState<boolean>(false);
  const [appliedFilters, setAppliedFilters] = useState({
    approver: [],
    ticketType: [],
    approvalCategory: [],
    requestedBy: [],
    workflow: [],
    requestedOn: [],
  });
  const [isDrawerButton, setDrawerButton] = useState<string>('');
  const [drawerFilterButtonEl, setDrawerFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);

  const quickFilterLabels: QuickFilterType[] = [
    { id: 1, value: 'pending', label: 'Pending tickets this week' },
    { id: 2, value: 'overdue', label: 'Overdue tickets' },
    { id: 3, value: 'completed', label: 'Completed tickets' },
  ];

  const handleDateChange = (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
    setDateFilters(prevFilters => ({ ...prevFilters, [categoryName]: date }));
  };

  const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
    setSelectedDropdownValue(prevValues => ({ ...prevValues, [categoryName]: newValue }));
  };

  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    'Ticket Type': { name: 'Ticket Type', items: ticketsType, onChange: setTicketsType, isExpanded: true, fieldType: 'text' },
    Workflow: {
      name: 'Workflow',
      items: workflow,
      onChange: setWorkflow,
      selectedDropdownValue: selectedDropdownValue['Workflow'],
      setSelectedDropdownValue: handleDropdownValueChange('Workflow'),
      isExpanded: true,
      fieldType: 'dropdown',
    },
    'Approval Category': {
      name: 'Approval Category',
      items: approvalCategory,
      onChange: setApprovalCategory,
      selectedDropdownValue: selectedDropdownValue['Approval Category'],
      setSelectedDropdownValue: handleDropdownValueChange('Approval Category'),
      isExpanded: true,
      fieldType: 'dropdown',
    },
    'Requested By': {
      name: 'Requested By',
      items: requestedBy,
      onChange: setRequestedBy,
      selectedDropdownValue: selectedDropdownValue['Requested By'],
      setSelectedDropdownValue: handleDropdownValueChange('Requested By'),
      isExpanded: true,
      fieldType: 'dropdown',
    },
    'Requested On': {
      name: 'Requested On',
      value: dateFilters['Requested On'],
      onChange: handleDateChange('Requested On'),
      fieldType: 'date',
    },
    Approver: {
      name: 'Approver',
      items: approver,
      onChange: setApprover,
      selectedDropdownValue: selectedDropdownValue['Approver'],
      setSelectedDropdownValue: handleDropdownValueChange('Approver'),
      isExpanded: true,
      fieldType: 'dropdown',
    },
  };

  const customFilteredRows = useMemo(() => {
    return approvalsTicketRows.filter(row => {
      let matches = true;
      if (appliedFilters?.ticketType?.length > 0) {
        matches = matches && appliedFilters.ticketType?.some(type => row.type.includes(type));
      }
      if (appliedFilters?.requestedBy?.length > 0) {
        matches = matches && appliedFilters.requestedBy?.some(requestedBy => row.requestedBy.includes(requestedBy));
      }
      if (appliedFilters?.approver?.length > 0) {
        matches = matches && appliedFilters.approver?.some(approver => row.approver.includes(approver));
      }
      if (appliedFilters?.workflow?.length > 0) {
        matches = matches && appliedFilters.workflow?.some(workflow => row.ticketForm === workflow);
      }
      if (appliedFilters?.approvalCategory?.length > 0) {
        matches = matches && appliedFilters.approvalCategory?.some(approvalCategory => row.approvalCategory === approvalCategory);
      }
      if (Array.isArray(appliedFilters?.requestedOn) && appliedFilters?.requestedOn?.length > 0) {
        const createdDate = new Date(row.requestedOn);
        const selectedDate = new Date(appliedFilters?.requestedOn[0]);
        matches =
          matches &&
          createdDate.getFullYear() === selectedDate.getFullYear() &&
          createdDate.getMonth() === selectedDate.getMonth() &&
          createdDate.getDate() === selectedDate.getDate();
      }
      return matches;
    });
  }, [appliedFilters]);

  let preventPanelOpen = false;

  const resetFilters = () => {
    setAppliedFilters({ approver: [], ticketType: [], approvalCategory: [], requestedBy: [], workflow: [], requestedOn: [] });
    setApprover(initialApprover);
    setApprovalCategory(initialApprovalCategory);
    setTicketsType(initialTicketsType);
    setRequestedBy(initialRequestedBy);
    setWorkflow(initialWorkflow);
    if (advancedFiltersPanelRef.current) {
      advancedFiltersPanelRef.current.handleClearAll();
    }
    preventPanelOpen = true;
  };

  const onCustomFilterButtonClick = () => {
    if (!preventPanelOpen) {
      setUseCustomFilters(true);
      openFilterPanel();
    }
    preventPanelOpen = false;
  };

  const handleAllTicketsClick = () => {
    setUseCustomFilters(false);
  };

  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorProjectBtn(event.currentTarget);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) currentRow.classList.add('Mui-hovered');
    }, 0);
  };

  const handleDialogClose = () => {
    setUnarchiveSingleOpen(false);
    setArchiveSingleOpen(false);
  };

  const handleClose = () => {
    setAnchorProjectBtn(null);
    document.querySelectorAll('.Mui-hovered').forEach(row => row.classList.remove('Mui-hovered'));
  };

  const setLocalStorageValues = (params: any) => {
    const ticketFormsMap: any = {
      'Preventive Maintenance': 'Preventive Maintenance',
      'Corrective Maintenance': 'Corrective Maintenance',
      'Operational Visit': 'Operational Visit',
      'Site Assessment': 'Site Assessment',
      SAR: 'SAR',
      'C&I Acceptance': 'C&I Acceptance',
      PAC: 'PAC',
      'Backhaul Troubleshooting': 'Backhaul Troubleshooting',
      'Site Access Management': 'Site Access Management',
      'Performance Testing': 'Performance Testing',
      'Performance Check': 'Performance Check',
      'Asset Decommissioning': 'Asset Decommissioning',
      'Asset Audit': 'Asset Audit',
    };
    if (ticketFormsMap[params.row.ticketForm]) {
      localStorage.setItem('workFlow', ticketFormsMap[params.row.ticketForm]);
    }
    localStorage.setItem('Approver', params.value);
    localStorage.setItem('TicketStatus', params.row.status);
  };

  const columns = useMemo(
    () =>
      createMainColumns({
        loading,
        macSize,
        laptopSize,
        laptopSmallSize,
        avatarBackgroundColors,
        storedDateFormat,
        setLocalStorageValues,
        setStoredTicketID,
        setWorkflowType,
        setTicketType,
        setNextTicket,
        detailDrawerOpen: () => setDetailDrawer(true),
        handleProjectBtn,
      }),
    [loading, macSize, laptopSize, laptopSmallSize, avatarBackgroundColors, storedDateFormat]
  );

  const columnsApprovalAccepted = useMemo(() => createApprovalAcceptedColumns(() => setTicketDetailDrawer(true)), []);

  const filterCategories: FilterCategoryMapping[] = columns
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

  const appliedFilterCount = useMemo(() => {
    let count = 0;
    const categoryMap = filterCategories.reduce(
      (acc, curr) => {
        acc[normalizeCategoryName(curr.name)] = curr;
        return acc;
      },
      {} as { [key: string]: FilterCategoryMapping }
    );
    Object.keys(appliedFilters).forEach(key => {
      const filterValue = appliedFilters[key as keyof AppliedFilters];
      const category = categoryMap[key];
      if (!category) return;
      if (Array.isArray(filterValue)) {
        if (category.fieldType === 'dateRange' && filterValue.length === 2 && filterValue[0] !== null && filterValue[1] !== null) {
          count += 1;
        } else if (category.fieldType !== 'dateRange' && filterValue.length > 0) {
          count += filterValue.length;
        }
      } else if (filterValue && !Array.isArray(filterValue)) {
        count += 1;
      }
    });
    return count;
  }, [appliedFilters]);

  const handleFilterChange = (type: string) => {
    setFilterTypes(prev => {
      const index = prev.indexOf(type);
      return index > -1 ? prev.filter(t => t !== type) : [...prev, type];
    });
  };

  const displayedRows = useCustomFilters ? customFilteredRows : filteredRows;

  const detailDrawerClose = () => {
    setDetailDrawer(false);
    setAcceptDrawer(false);
  };

  useEffect(() => {
    const initialColors = approvalsTicketRows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
    if (filterTypes.length > 0) {
      setFilteredRows(approvalsTicketRows.filter(row => filterTypes.includes(row.type)));
    } else {
      setFilteredRows(approvalsTicketRows);
    }
  }, [filterTypes, isStoredTicketID, isWorkflowType, isTicketType]);

  useEffect(() => {
    const approvalCategoryCountMap: { [key: string]: number } = {};
    const ticketsTypeCountMap: { [key: string]: number } = {};
    const requestedByMap: { [key: string]: number } = {};
    const workFlowCountMap: { [key: string]: number } = {};
    const approverCountMap: { [key: string]: number } = {};

    approvalsTicketRows.forEach(tickets => {
      const { type, requestedBy, ticketForm, approver, approvalCategory } = tickets;
      approvalCategoryCountMap[approvalCategory] = (approvalCategoryCountMap[approvalCategory] || 0) + 1;
      ticketsTypeCountMap[type] = (ticketsTypeCountMap[type] || 0) + 1;
      workFlowCountMap[ticketForm] = (workFlowCountMap[ticketForm] || 0) + 1;
      requestedBy.forEach(person => {
        requestedByMap[person] = (requestedByMap[person] || 0) + 1;
      });
      approver.forEach(person => {
        approverCountMap[person] = (approverCountMap[person] || 0) + 1;
      });
    });

    const mapToArray = (countMap: { [key: string]: number }) =>
      Object.keys(countMap)
        .map((key, index) => ({ id: index + 1, label: key, count: countMap[key], checked: false }))
        .sort((a, b) => a.label.localeCompare(b.label));

    const approvalCategoryArray = mapToArray(approvalCategoryCountMap);
    const ticketsTypeArray = mapToArray(ticketsTypeCountMap);
    const assigneesArray = mapToArray(requestedByMap);
    const workflowArray = mapToArray(workFlowCountMap);
    const approverArray = mapToArray(approverCountMap);

    setApprovalCategory(approvalCategoryArray);
    setTicketsType(ticketsTypeArray);
    setRequestedBy(assigneesArray);
    setWorkflow(workflowArray);
    setApprover(approverArray);
    setInitialApprovalCategory(approvalCategoryArray);
    setInitialTicketsType(ticketsTypeArray);
    setInitialRequestedBy(assigneesArray);
    setInitialWorkflow(workflowArray);
    setInitialApprover(approverArray);
  }, []);

  return (
    <>
      <Stack px={1}>
        <Card>
          <div
            style={{
              height: tabletSize ? 'calc(100dvh - 218px)' : 'calc(100dvh - 172px)',
              width: '100%',
            }}
          >
            <StyledDataGrid
              rows={displayedRows}
              columns={columns}
              density={density}
              onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
              disableVirtualization
              sx={dataGridStylesListView}
              pagination={showPagination}
              initialState={{
                pagination: { paginationModel: { pageSize: 100 } },
                columns: {
                  columnVisibilityModel: {
                    requestedOn: macSize ? false : true,
                    priority: false,
                    project: false,
                    completionDate: false,
                    plannedDate: false,
                  },
                },
                pinnedColumns: {
                  left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'ticketId'],
                  right: ['Actions'],
                },
              }}
              getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
              pageSizeOptions={[25, 50, 100]}
              checkboxSelection
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
              hideFooterRowCount
              hideFooter
              hideFooterSelectedRowCount
              slots={{
                toolbar: CustomToolbar,
                noRowsOverlay: CustomNoRowsOverlay,
                noResultsOverlay: CustomNoResultOverlay,
              }}
              slotProps={{
                panel: {
                  anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                  ...(isFilterActive === false && { placement: 'bottom-end' }),
                },
                toolbar: {
                  setColumnsButtonEl,
                  setFilterActive,
                  loadingState: loading,
                  showApproveButton: true,
                  approveButtonText: 'Accept',
                  approveButtonColor: 'success',
                  onApproveButtonClick: () => {
                    setDrawerButton('Accept');
                    setAcceptDrawer(true);
                    setDetailDrawer(true);
                  },
                  showRejectButton: true,
                  rejectButtonText: 'Reject',
                  rejectButtonColor: 'error',
                  onRejectButtonClick: () => {
                    setDrawerButton('Reject');
                    setAcceptDrawer(true);
                    setDetailDrawer(true);
                  },
                  RowSelectionModel: rowSelectionModel,
                  onCustomFilterButtonClick,
                  showCustomFilterButton: true,
                  appliedFilterCount,
                  resetFilters,
                  showCreateButton: false,
                  showFilterButton: false,
                  showCustomChecklistButton: true,
                  customChecklistButtonProps: {
                    buttonText: 'Quick Filter',
                    endIcon: faAngleDown,
                    buttonColor: 'inherit',
                    buttonVariant: 'text',
                    onClick: handleAllTicketsClick,
                    menuItems: [
                      { title: 'Maintenance', onClick: () => handleFilterChange('Maintenance') },
                      { title: 'Assets', onClick: () => handleFilterChange('Assets') },
                      { title: 'Travel Expense', onClick: () => handleFilterChange('Travel Expense') },
                      { title: 'Operations', onClick: () => handleFilterChange('Operations') },
                      { title: 'Deployment', onClick: () => handleFilterChange('Deployment') },
                      { title: 'Inspection', onClick: () => handleFilterChange('Inspection') },
                    ],
                  },
                  showCustomMenuButton2: false,
                  customMenuButtonProps2: {
                    endIcon: faAngleDown,
                    buttonColor: 'inherit',
                    buttonText: (
                      <Stack direction='row'>
                        <Typography variant='body2'>View:&nbsp;</Typography>
                        <Typography variant='body2' sx={{ fontWeight: 600 }}>
                          {isMenuButtonText}
                        </Typography>
                      </Stack>
                    ),
                    buttonVariant: 'text',
                    menuItems: [
                      {
                        icon: faMemoCircleCheck,
                        title: isMenuButtonText === 'All' ? 'Completed' : 'All',
                        text: isMenuButtonText === 'All' ? 'View completed projects' : 'View all projects',
                        onClick: () => setMenuButtonText(prev => (prev === 'All' ? 'Completed' : 'All')),
                      },
                    ],
                  },
                  showEllipsisMenuButton: false,
                  showTrashButton: true,
                  onTrashButtonClick: () => setUnarchiveSingleOpen(true),
                  showEllipsisButton: false,
                  onCustomButtonClick: () => {},
                  onCustomButtonClick1: () => {},
                  menuItems: [
                    {
                      text: 'Delete',
                      onClick: () => {
                        handleClose();
                        setUnarchiveSingleOpen(true);
                      },
                    },
                  ],
                } as CustomToolbarProps,
                columnsPanel: {
                  sx: {
                    [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
                      display: 'none',
                    },
                  },
                },
              }}
              rowSelectionModel={selectedRows}
              onRowSelectionModelChange={(newRowSelectionModel: any) => {
                if (newRowSelectionModel.length === 0) setCheckboxSelectionVisibleOnly(true);
                newRowSelectionModel.length > 0 ? setRowSelectionModel(true) : setRowSelectionModel(false);
                checkboxSelectionVisibleOnly && newRowSelectionModel.length >= paginationModel.pageSize
                  ? setAllRowDrawerSelection(true)
                  : setAllRowDrawerSelection(false);
                setSelectedRows(newRowSelectionModel);
              }}
            />
          </div>
        </Card>

        <Menu
          id='project-menu'
          anchorEl={anchorProjectBtn}
          open={openProjectBtn}
          onClose={handleClose}
          MenuListProps={{ 'aria-labelledby': 'project-menu' }}
        >
          <MenuItem
            onClick={() => {
              setDraweropen(true);
              handleClose();
            }}
          >
            Edit
          </MenuItem>
          <MenuItem
            onClick={() => {
              setArchiveSingleOpen(true);
              handleClose();
            }}
          >
            Delete
          </MenuItem>
        </Menu>

        <CustomDialog
          isOpen={isArchiveSingleOpen}
          onClose={handleDialogClose}
          icon={faTrash}
          iconBackgroundColor='#ff1100'
          title='Delete Ticket'
          content='Are you sure you want to delete this ticket?'
          button1Text='No'
          button2Text='Yes'
          Button1={() => setArchiveSingleOpen(false)}
          Button2={() => setArchiveSingleOpen(false)}
        />

        <CustomDialog
          isOpen={isUnarchiveSingleOpen}
          onClose={handleDialogClose}
          icon={faTrash}
          iconBackgroundColor='#ff1100'
          title='Delete Ticket(s)'
          content='Are you sure you want to delete the selected ticket(s)?'
          button1Text='No'
          button2Text='Yes'
          Button1={() => setUnarchiveSingleOpen(false)}
          Button2={() => setUnarchiveSingleOpen(false)}
        />

        {/* Detail Drawer */}
        <CustomDrawer
          isOpen={detailDrawer}
          onClose={detailDrawerClose}
          title={isAcceptDrawer ? 'Tickets' : !isNextTicket ? isStoredTicketID : 'T00877'}
          subTitle={isAcceptDrawer ? 'Bulk Review' : !isNextTicket ? isTicketType : 'Travel Expense'}
          drawerWidth={1400}
          actionButton={
            <>
              {!isAcceptDrawer ? (
                <>
                  <Button onClick={detailDrawerClose} variant='text' sx={{ color: 'inherit' }}>
                    Cancel
                  </Button>
                  <CustomGroupButton
                    buttonText='Reject'
                    buttonColor='error'
                    buttonVariant='contained'
                    onButtonClick={() => {
                      detailDrawerClose();
                      showSnackbar('error', 'Ticket rejected successfully\t');
                    }}
                    menuItems={[
                      {
                        title: 'Reject & Proceed to Next',
                        onClick: () => {
                          setTableLoading(true);
                          setNextTicket(!isNextTicket);
                          setTimeout(() => showSnackbar('error', 'Ticket rejected successfully\t'), 2000);
                          setTimeout(() => setTableLoading(false), 1000);
                        },
                      },
                    ]}
                  />
                  <CustomGroupButton
                    buttonText='Accept'
                    buttonColor='success'
                    buttonVariant='contained'
                    onButtonClick={() => {
                      detailDrawerClose();
                      showSnackbar('success', 'Ticket approved successfully\t');
                    }}
                    menuItems={[
                      {
                        title: 'Accept & Proceed to Next',
                        onClick: () => {
                          setTableLoading(true);
                          setNextTicket(!isNextTicket);
                          setTimeout(() => showSnackbar('success', 'Ticket approved successfully\t'), 2000);
                          setTimeout(() => setTableLoading(false), 1000);
                        },
                      },
                    ]}
                  />
                </>
              ) : (
                <>
                  <Button
                    onClick={() => {
                      detailDrawerClose();
                      setAcceptDrawer(false);
                    }}
                    variant='text'
                    sx={{ color: 'inherit' }}
                  >
                    Cancel
                  </Button>
                  <Button
                    color={isDrawerButton === 'Accept' ? 'success' : 'error'}
                    onClick={() => {
                      setRowSelectionModel(false);
                      detailDrawerClose();
                      showSnackbar(
                        isDrawerButton === 'Accept' ? 'success' : 'error',
                        isDrawerButton === 'Accept' ? 'Selected ticket(s) have been approved!' : 'Selected ticket(s) have been rejected!'
                      );
                      setAcceptDrawer(false);
                      setDrawerButton('');
                      setSelectedRows([]);
                    }}
                    variant='contained'
                  >
                    {isDrawerButton}
                  </Button>
                </>
              )}
            </>
          }
          content={
            <Grid container spacing={2} height={'calc(100dvh - 104px)'} sx={{ marginX: 'auto' }}>
              <Grid lg={6} xl={6} md={6} xs={6}>
                {!isAcceptDrawer ? (
                  <ApprovalDetailTabs
                    isNextTicket={isNextTicket}
                    isTableLoading={isTableLoading}
                    workflowType={isWorkflowType}
                    density={density}
                    onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                    avatarBackgroundColors={avatarBackgroundColors}
                  />
                ) : (
                  <div style={{ height: 'calc(100dvh - 124px)', margin: '16px 0px 0px -16px' }}>
                    <StyledDataGrid
                      rows={rowsApprovalAccepted}
                      columns={columnsApprovalAccepted}
                      density={density}
                      onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                      sx={dataGridStylesDrawerListView}
                      getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
                      disableRowSelectionOnClick
                      disableVirtualization
                      checkboxSelection
                      slots={{ toolbar: CustomToolbarDrawer }}
                      slotProps={{
                        panel: { anchorEl: drawerFilterButtonEl, placement: 'bottom' },
                        toolbar: {
                          setDrawerFilterButtonEl,
                          setFilterActive,
                          showViewButton: true,
                          showCreateButton: false,
                          showColumnsButton: false,
                          buttonText: 'Create',
                          showDensitySelector: false,
                          showExportButton: false,
                          showFilterButton: false,
                        } as any,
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
                )}
              </Grid>
              <Grid lg={6} xl={6} md={6} xs={6} sx={{ borderLeft: '1px solid #EFEFEF' }}>
                <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2, ml: '0px' }}>
                  <Stack mb={1}>
                    <Typography sx={{ fontSize: '16px', fontWeight: 500 }}>Add Comment</Typography>
                    <Typography variant='body2'>Tag a user, reference a specific question, or add a custom label to your comment</Typography>
                  </Stack>
                </Box>
                <Box sx={{ p: 2 }}>
                  <Stack direction='row' gap={1.5}>
                    <Chip label='# Tags' style={{ backgroundColor: 'rgba(247, 144, 9, 0.12)', color: '#B54708' }} />
                    <Chip label='@ Mentions' style={{ backgroundColor: 'rgba(254, 228, 226, 1)', color: '#B42318' }} />
                    <Chip label='? Questions' style={{ backgroundColor: 'rgba(220, 226, 255, 1)', color: '#6366F1' }} />
                  </Stack>
                </Box>
                <Box sx={{ px: 2 }}>
                  {isDrawerButton !== 'Accept' && isDrawerButton !== 'Reject' && (
                    <TextField fullWidth multiline label='Comments' rows={26} />
                  )}
                  {isDrawerButton === 'Accept' && (
                    <Box sx={{ padding: '10px', border: '1px solid #ccc', borderRadius: '12px', height: 'calc(100dvh - 240px)' }}>
                      <Typography>
                        Verified that the{' '}
                        <Chip label='Battery Test Result' sx={{ backgroundColor: 'rgba(220, 226, 255, 1)', color: '#6366F1', fontSize: '12px', mr: '5px' }} />{' '}
                        and{' '}
                        <Chip label='Battery Health' sx={{ backgroundColor: 'rgba(247, 144, 9, 0.12)', color: '#B54708', fontSize: '12px', mr: '5px' }} />{' '}
                        are within acceptable ranges and that the manufacturer&apos;s documentation and the{' '}
                        <Chip label='Battery Test Date' sx={{ backgroundColor: 'rgba(220, 226, 255, 1)', color: '#6366F1', fontSize: '12px', mr: '5px' }} />{' '}
                        aligns with our maintenance schedule. Hence, Approved.
                      </Typography>
                    </Box>
                  )}
                  {isDrawerButton === 'Reject' && (
                    <Box sx={{ padding: '10px', border: '1px solid #ccc', borderRadius: '12px', height: 'calc(100dvh - 240px)' }}>
                      <Typography>
                        <Chip label='Battery Test Result' sx={{ backgroundColor: 'rgba(220, 226, 255, 1)', color: '#6366F1', fontSize: '12px', mr: '5px' }} />{' '}
                        indicate that the{' '}
                        <Chip label='Battery Health' sx={{ backgroundColor: 'rgba(247, 144, 9, 0.12)', color: '#B54708', fontSize: '12px', mr: '5px' }} />{' '}
                        Battery Health is significantly below acceptable thresholds. Additionally, the{' '}
                        <Chip label='Battery Condition' sx={{ backgroundColor: 'rgba(247, 144, 9, 0.12)', color: '#B54708', fontSize: '12px', mr: '5px' }} />{' '}
                        is poor, showing signs of degradation that compromise its reliability and performance. Based on these factors, the battery does not meet
                        the required standards for operation. Hence, rejecting the ticket{' '}
                        <Chip label='Alice Spencer' sx={{ backgroundColor: 'rgba(240, 68, 56, 0.2)', color: '#f04438', fontSize: '12px', mr: '5px' }} />
                        {'  '}
                        <Chip label='Eva Willson' sx={{ backgroundColor: 'rgba(240, 68, 56, 0.2)', color: '#f04438', fontSize: '12px', mr: '5px' }} />
                        {'  '}
                        <Chip label='Mark Cooper' sx={{ backgroundColor: 'rgba(240, 68, 56, 0.2)', color: '#f04438', fontSize: '12px', mr: '5px' }} />
                        {'  '}
                        <Chip label='David Taylor' sx={{ backgroundColor: 'rgba(240, 68, 56, 0.2)', color: '#f04438', fontSize: '12px', mr: '5px' }} />
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Grid>
            </Grid>
          }
        />

        {/* Ticket Detail Drawer */}
        <CustomDrawer
          isOpen={isTicketDetailDrawer}
          onClose={() => setTicketDetailDrawer(false)}
          title='T00585'
          subTitle='Maintenance'
          drawerWidth={750}
          actionButton={
            <SvgIcon fontSize='small' sx={{ width: '18px', cursor: 'pointer', color: '#6C737F' }} onClick={() => setTicketDetailDrawer(false)}>
              <FontAwesomeIcon icon={faXmark} />
            </SvgIcon>
          }
          content={
            <Grid container height={'calc(100dvh - 128px)'} sx={{ marginX: 'auto' }}>
              <Grid lg={12} xl={12} md={12} xs={12}>
                <ApprovalDetailTabs
                  workflowType={isWorkflowType}
                  density={density}
                  onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                  avatarBackgroundColors={avatarBackgroundColors}
                  tabsContainerSx={{ mt: '-8px' }}
                />
              </Grid>
            </Grid>
          }
        />

        <AdvancedFiltersPanel
          ref={advancedFiltersPanelRef}
          open={openAdvanceFilters}
          onClose={handleCloseAdvanceFilters}
          onApplyFilters={(filters: any) => setAppliedFilters(filters)}
          filterCategories={filterCategories}
          onDockChange={handleDockChange}
          quickFilterLabels={quickFilterLabels}
          handleDateChange={handleDateChange}
          appliedFilters={appliedFilters}
        />

        <TicketsEdit title='Tickets' subTiile='T00585' openDrawer={drawerOpen} closeDrawer={() => setDraweropen(false)} drawerWidth={1000} />
      </Stack>
    </>
  );
};

export default TicketsApproval;
