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
  Stack,
  SvgIcon,
  TextField,
  Tooltip,
  Typography,
  Skeleton,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import { useUI } from 'src/lib/hooks/use-ui';
import React, { useEffect, useState, ElementRef } from 'react';
import { Scrollbar } from 'src/components/scrollbar';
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
import CloseIcon from '@mui/icons-material/Close';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEllipsisStrokeVertical,
  faFileExport,
  faPlus,
  faTableColumns,
  faBars,
  faMagnifyingGlass,
  faTrash,
} from '@fortawesome/pro-light-svg-icons';
import { paths } from 'src/paths';
import { padding } from '@mui/system';
import { useRouter } from 'src/lib/hooks/use-router';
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
} from 'src/custom-components/reusable-functions/functions';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { UserGroupPermissionGuard } from 'src/components/guards/user-group-permission-guard';

type DataRowModel = {
  name: string;
  users: number;
  login: string;
};

const rows = [
  {
    id: 0,
    name: 'Project Managers',
    users: 10,
    login: 'June 12, 2024 | 02:24 PM',
    description: ' Plan, execute, and monitor projects from start to finish',
  },
  {
    id: 1,
    name: 'Network Operations Center',
    users: 5,
    login: 'August 12, 2024 | 08:51 PM',
    description: 'Oversee network performance and maintenance activities',
  },
  {
    id: 2,
    name: 'Logistics Coordinators',
    users: 7,
    login: 'June 08, 2024 | 10:11 AM',
    description: 'Coordinate the flow of goods and materials seamlessly',
  },
  {
    id: 3,
    name: 'Supplier Managers',
    users: 3,
    login: 'October 19, 2023 | 01:48 PM',
    description: 'Handle relationships and agreements with vendors and suppliers',
  },
  {
    id: 4,
    name: 'Site Managers',
    users: 6,
    login: 'August 17, 2024 | 05:53 AM',
    description: 'Supervise and maintain physical site operations',
  },
  {
    id: 5,
    name: 'Field Technicians',
    users: 10,
    login: 'July 12, 2024 | 05:45 PM',
    description: 'Manage on-site tasks and field workforce efficiently',
  },
];

const Page = () => {
  const router = useRouter();
  const [openUser, setOpenUser] = React.useState(false);
  const loading = useLoadingDelay(1000);
  const { showSnackbar } = useUI();
  const [isDialogOpen, setDialogOpen] = React.useState(false);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const showPagination = rows.length >= 100; // Determine if pagination should be shown

  const [isRowLevelAction, setRowLevelAction] = React.useState<boolean>(false);

  const handleDialogClose = () => {
    setDialogOpen(false);
    setTimeout(() => {
      setRowLevelAction(false);
    }, 1000);
  };

  const userModalOpen = () => {
    setOpenUser(true);
  };

  const userModalClose = () => {
    setOpenUser(false);
  };

  const [openAssign, setopenAssign] = React.useState(false);

  const userAssignCloseOpen = () => {
    setopenAssign(true);
  };

  const userAssignClose = () => {
    setopenAssign(false);
  };

  const [isSelectedAssignee, setSelectedAssignee] = useState<string[]>([]);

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

  const [selectAll, setSelectAll] = useState(false);
  const [totalUsersCount, setTotalUsersCount] = useState<number>(yourAssigneesArray.length);
  const [selectedUsersCount, setSelectedUsersCount] = useState<number>(0);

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

  const [groupEdit, setgroupEdit] = React.useState<boolean>(false);

  const GroupEdit = () => {
    setgroupEdit(true);
    localStorage.setItem('Edit', String(!groupEdit));
  };

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);

  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);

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
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  const columns: GridColDef[] = [
    {
      field: 'name',
      headerName: 'Group Name',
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
                width={250}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                GROUP NAME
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
              width={200}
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
              onClick={() => {
                GroupEdit();
              }}
            >
              <Link href={paths.dashboard.users.createGroups.general}>{params.value}</Link>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'users',
      headerName: 'Users',
      type: 'number',
      editable: false,
      minWidth: 140,
      flex: 0.3,
      align: 'left',
      headerAlign: 'left',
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
                USERS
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
              <Link href={paths.dashboard.users.createGroups.user}>{params.value} Users</Link>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'login',
      headerName: 'Modified On',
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
                width={200}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                MODIFIED ON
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
              width={180}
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
      field: 'description',
      headerName: 'Description',
      type: 'string',
      editable: false,
      minWidth: 300,
      flex: 0.5,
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
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={180}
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
      hideable: false,
      headerName: '',
      type: 'string',
      editable: false,
      disableColumnMenu: true,
      sortable: false,
      minWidth: 60,
      maxWidth: 60,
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

  return (
    <UserGroupPermissionGuard>
      <Card
        sx={{
          minHeight: 'calc(100vh - 142px)',
        }}
      >
        {/* <Box
          sx={{
            p: 3,
          }}
        >
          <GroupFilterBar
            placeHolderText="Search Groups"
            openUsers={userModalOpen}
          />
        </Box> */}
        <div style={{ height: 'calc(100vh - 142px)' }}>
          <StyledDataGrid
            rows={rows}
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
            pageSizeOptions={[25, 50, 100]}
            checkboxSelection
            disableRowSelectionOnClick
            disableAggregation
            disableRowGrouping
            disableVirtualization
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
                buttonText: 'Create',
                singleButtonIcon: faPlus,
                onCreateButtonClick: userModalOpen,
                RowSelectionModel: rowSelectionModel,
                onTrashButtonClick: () => {
                  setDialogOpen(true);
                },
                showEllipsisButton: false,
                showEllipsisMenuButton: false,
              } as any,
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
            //       buttonText="Create Group"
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
        <MenuItem
          onClick={() => {
            handleClose();
            router.push(paths.dashboard.users.createGroups.general);
          }}
        >
          Edit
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
        title={'Users & Groups'}
        subTitle={'Create Group'}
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
                userAssignCloseOpen();
              }}
              variant="contained"
            >
              Continue
            </Button>
          </>
        }
        content={
          <Box
            component="form"
            sx={{ flexGrow: 1, height: 'auto' }}
          >
            <Typography
              variant="subtitle1"
              mb={1}
            >
              Group Name
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              mb={1.5}
            >
              Type a name to create a new group
            </Typography>
            <TextField
              fullWidth
              required
              label="Group Name"
              name="gname"
              sx={{
                mb: 3,
              }}
            />
            <Typography
              variant="subtitle1"
              mb={1}
            >
              Description
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              mb={1.5}
            >
              Type a description to create a new group
            </Typography>
            <TextField
              fullWidth
              label="Description"
              name="description"
              multiline
              rows={3}
              sx={{
                mb: 3,
              }}
            />
          </Box>
        }
      />

      <CustomDrawer
        isOpen={openAssign}
        onClose={userAssignClose}
        title={'Users & Groups'}
        subTitle={'Select Users'}
        drawerWidth={600}
        actionButton={
          <>
            <Button
              onClick={userAssignClose}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Back
            </Button>
            <Button
              onClick={() => {
                userAssignClose(),
                  userModalClose(),
                  showSnackbar('success', 'Group created successfully');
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
        iconBackgroundColor="error.main"
        title={isRowLevelAction ? 'Delete Group' : 'Delete Group(s)'}
        content={
          isRowLevelAction
            ? 'Are you sure you want to delete this group?'
            : 'Are you sure you want to delete the selected group(s)?'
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
            isRowLevelAction ? 'Group deleted successfully' : 'Group(s) deleted successfully'
          );
          setDialogOpen(false);
          setTimeout(() => {
            setRowLevelAction(false);
          }, 1000);
        }}
      />
    </UserGroupPermissionGuard>
  );
};

export default Page;
