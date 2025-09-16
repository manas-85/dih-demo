'use client';

import {
  Box,
  Card,
  MenuItem,
  Stack,
  Menu,
  Avatar,
  SvgIcon,
  Tooltip,
  AvatarGroup,
  IconButton,
  Typography,
  Skeleton,
  LinearProgress,
} from '@mui/material';
import React, { ElementRef, useEffect } from 'react';
import { useRouter } from 'src/hooks/use-router';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCircleInfo,
  faEllipsisStrokeVertical,
  faTrash,
  faListTree,
  faAngleDown,
} from '@fortawesome/pro-light-svg-icons';
import { SeverityPill } from 'src/components/severity-pill';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import { UiContextType } from 'src/contexts/ui';
import Link from '@mui/material/Link';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import {
  AvatarBackgroundColor,
  getColorByIndex,
  getLighterColorByIndex,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  convertHexToRGBA,
  formatCustomCompleteDate,
  stringAvatar,
} from 'src/custom-components/reusable-functions/functions';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { GridColDef, GridDensity } from '@mui/x-data-grid-pro';
import { projectWo } from 'src/app/dashboard/my-projects/table-data/projects-workorders';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon-project';
import { useDialog } from 'src/hooks/use-dialog';
//import { TaskDetailsDrawer } from 'src/sections/dashboard/my-projects/ticket-details-drawer';
import { TaskDetailsDrawer } from 'src/sections/dashboard/locations/task-details-drawer';

const Page = () => {
  const isMounted = useMounted();
  const loading = useLoadingDelay(1000);
  const { setComponent } = useUI<UiContextType>();
  const TaskDetailsDialog = useDialog();
  const router = useRouter();
  const { showSnackbar } = useUI();
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [selectedStatuses, setSelectedStatuses] = React.useState<string[]>([]);

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const showPagination = projectWo.length >= 100; // Determine if pagination should be shown
  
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
      field: 'label',
      headerName: 'Ticket ID',
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={130}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Ticket ID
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
                    cursor: 'pointer',
                  },
                },
              }}
            >
              <Link onClick={TaskDetailsDialog.handleOpen}>{params.value}</Link>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'location',
      headerName: 'Location',
      editable: false,
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={130}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Location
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'type',
      headerName: 'Ticket Type',
      editable: false,
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={130}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Ticket Type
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'workflow',
      headerName: 'Workflow',
      editable: false,
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={130}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Workflow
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
            params.value
          )}
        </>
      ),
    },
    {
      field: 'date',
      headerName: 'Planned Date',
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
                width={160}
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
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={160}
            />
          ) : (
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          )}
        </>
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      type: 'string',
      editable: false,
      minWidth: 110,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={90}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Status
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
            color = 'info';
            break;
          case 'Arrived at Location':
            color = 'primary';
            break;
          case 'Assigned to Technician':
            color = 'warning';
            break;
          case 'Unassigned':
            color = 'error';
            break;
          case 'Accepted by Reviewer 1':
            color = 'info';
            break;
          case 'Accepted by Reviewer 2':
            color = 'secondary';
            break;
          case 'Rejected by Reviewer 1':
            color = 'error';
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
                width={90}
              />
            ) : (
              <SeverityPill
                sx={(theme) => ({
                  color: theme.palette[color].main,
                  backgroundColor:
                    theme.palette.mode === 'dark'
                      ? 'transparent'
                      : convertHexToRGBA(theme.palette[color].main, params.row.statusBgOpacity),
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
      field: 'assignedTo',
      headerName: 'Assigned To',
      sortable: false,
      minWidth: 90,
      flex: 0.3,
      editable: false,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={80}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Assigned To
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
                    console.log(avatarBackgroundColors);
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
    // {
    //   field: 'Actions',
    //   headerName: '',
    //   hideable: false,
    //   type: 'string',
    //   editable: false,
    //   disableColumnMenu: true,
    //   sortable: false,
    //   minWidth: 60,
    //   flex: 0.1,
    //   align: 'right',
    //   cellClassName: 'option-cell',
    //   renderCell: (params: any) => (
    //     <>
    //       <IconButton
    //         aria-label="project-menu"
    //         sx={{ width: '34px' }}
    //         onClick={(e) => {
    //           handleProjectBtn(e, params.row.id);
    //         }}
    //       >
    //         <FontAwesomeIcon
    //           icon={faEllipsisStrokeVertical}
    //           fontSize="18px"
    //         />
    //       </IconButton>
    //     </>
    //   ),
    // },
  ];

  const handleDialogClose = () => {
    setDialogOpen(false);
  };

  useEffect(() => {
    const initialColors = projectWo.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                justifyItems="center"
                alignItems="center"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.myprojects.index}
                    variant="h2"
                  >
                    Projects
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    5G RAN Deployment
                  </Link>
                </Breadcrumbs>
                <FavIcon />
              </Stack>
            </>
          }
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <Card>
        <div style={{ height: 'calc(100vh - 127px)' }}>
          <StyledDataGrid
            rows={projectWo}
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
              sorting: { sortModel: [{ field: 'title', sort: 'asc' }] },
            }}
            getRowClassName={(params) => `super-app-theme--${params.row.status}`}
            pageSizeOptions={[25, 50, 100]}
            checkboxSelection={false}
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
                showCreateButton: false,
                buttonText: "Assign",
                showCustomChecklistButton: false,
                customChecklistButtonProps: {
                  buttonText: 'Status',
                  endIcon: faAngleDown,
                  buttonColor: 'inherit',
                  buttonVariant: 'text',
                  menuItems: [
                    {
                      title: 'Completed',
                      onClick: () => console.log('1'),
                    },
                    {
                      title: 'In Progress',
                      onClick: () => console.log('1'),
                    },
                    {
                      title: 'Not Started',
                      onClick: () => console.log('1'),
                    },
                  ],
                },
                showEllipsisMenuButton: false,
                showEllipsisButton: true,
                onTrashButtonClick: () => {
                  setDialogOpen(true);
                },
                menuItems: [
                  {
                    text: 'Edit',
                    onClick: () => {
                      handleClose();
                    },
                  },
                  {
                    text: 'Delete',
                    onClick: () => {
                      handleClose();
                    },
                  },
                  {
                    text: 'Add to Favorite',
                    onClick: () => {
                      handleClose();
                    },
                  },
                ], 
                RowSelectionModel: rowSelectionModel,
              },
              columnsPanel: {
                sx: {
                  /* [`& .MuiDataGrid-columnsManagement > label:last-child`]: {
                    display: 'none',
                  }, */
                },
              },
            }}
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
        <MenuItem onClick={handleClose}>Add to Favorite</MenuItem>
      </Menu>

      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor="#FF1100"
        title={'Delete Project ?'}
        content={'Are you sure you want to delete 5G Deployment Project?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('error', '5G Deployment has been Deleted!');
          setDialogOpen(false);
        }}
      />
      <TaskDetailsDrawer
        onClose={TaskDetailsDialog.handleClose}
        open={TaskDetailsDialog.open}
      />
    </>
  );
};

export default Page;
