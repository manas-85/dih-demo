'use client';

import { Box, Card, MenuItem, Stack, Menu, Avatar, SvgIcon, Tooltip, AvatarGroup, IconButton, Typography, Skeleton, LinearProgress } from '@mui/material';
import React, { ElementRef, useEffect, useState, useMemo } from 'react';
import { useRouter } from 'src/lib/hooks/use-router';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleInfo, faClock, faTrash, faCheck, faFile, faAngleDown, faPause } from '@fortawesome/pro-light-svg-icons';
import { SeverityPill } from 'src/components/severity-pill';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import Link from '@mui/material/Link';
import { paths } from 'src/paths';
import { RouterLink } from 'src/components/router-link';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import { AvatarBackgroundColor, getColorByIndex, getLighterColorByIndex } from 'src/custom-components/avatar-background-color/avatarBgColor';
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
import { GridColDef } from '@mui/x-data-grid-pro';
import { projectRowsV2 } from 'src/app/dashboard/my-projects/table-data/projects-table-v2';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon';
import { useDialog } from 'src/lib/hooks/use-dialog';
import Grid from '@mui/material/Unstable_Grid2';
import { ProjectDetailsDrawer } from 'src/sections/dashboard/locations/project-details-drawer';
import { CustomWidgetCard } from 'src/custom-components/custom-card/widgets-cards-component/custom-widget-card';
import AdvancedFiltersPanel from 'src/custom-components/custom-filter-view/custom-filter-view';
import { useParams } from 'next/navigation';
import { useGridDensity, useDateTimeFormats, useFilterPanel, useMenuAnchor, useFilterCategories } from '@/app/dashboard/locations/hooks';

const Page = () => {
  const isMounted = useMounted();
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const loading = useLoadingDelay(1000);
  const { setComponent } = useUI<UiContextType>();
  const params = useParams();
  const router = useRouter();
  const { showSnackbar } = useUI();
  const projectMenu = useMenuAnchor();
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<AvatarBackgroundColor[]>([]);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [selectedStatuses, setSelectedStatuses] = React.useState<string[]>([]);
  const ProjectDetailsDialog = useDialog();

  const { dateFormat: storedDateFormat } = useDateTimeFormats();
  const [density, setDensity] = useGridDensity();

  const {
    openAdvanceFilters, isDocktToLeft, advancedFiltersPanelRef,
    filterButtonEl, setFilterButtonEl, columnsButtonEl, setColumnsButtonEl,
    isFilterActive, setFilterActive,
    onCustomFilterButtonClick, handleCloseAdvanceFilters, handleDockChange,
  } = useFilterPanel();

  const showPagination = projectRowsV2.length >= 100; // Determine if pagination should be shown

  const PROJECT_FILTER_CATEGORIES = useMemo(() => [
    { name: 'Type', fieldType: 'text' as const },
    { name: 'Status', fieldType: 'text' as const },
    { name: 'Start Date', fieldType: 'date' as const },
    { name: 'End Date', fieldType: 'date' as const },
  ], []);

  const {
    appliedFilters,
    setAppliedFilters,
    appliedFilterCount,
    handleApplyFilters,
    resetFilters: resetFilterCategories,
    filterCategories,
    categoryItems,
    setCategoryItems,
    initializeCategories,
    dateFilters,
    handleDateChange,
  } = useFilterCategories(PROJECT_FILTER_CATEGORIES, advancedFiltersPanelRef);

  const customFilteredRows = useMemo(() => {
    return projectRowsV2.filter(row => {
      let matches = true;

      if (appliedFilters?.['status']?.length > 0) {
        matches = matches && appliedFilters['status']?.some((status: string) => row.status === status);
      }

      if (appliedFilters?.['type']?.length > 0) {
        matches = matches && appliedFilters['type']?.some((type: string) => row.type === type);
      }

      if (appliedFilters?.['startDate']?.length > 0) {
        const selectedStartDate = new Date(appliedFilters['startDate'][0]);
        matches =
          matches &&
          selectedStartDate.getFullYear() === row.startDate.getFullYear() &&
          selectedStartDate.getMonth() === row.startDate.getMonth() &&
          selectedStartDate.getDate() === row.startDate.getDate();
      }

      if (appliedFilters?.['endDate']?.length > 0) {
        const selectedEndDate = new Date(appliedFilters['endDate'][0]);
        matches =
          matches &&
          selectedEndDate.getFullYear() === row.endDate.getFullYear() &&
          selectedEndDate.getMonth() === row.endDate.getMonth() &&
          selectedEndDate.getDate() === row.endDate.getDate();
      }

      return matches;
    });
  }, [appliedFilters]);

  const resetFilters = resetFilterCategories;

  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    projectMenu.handleClick(event);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };

  const handleClose = () => {
    projectMenu.handleClose();
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach(row => {
      row.classList.remove('Mui-hovered');
    });
  };

  const columns: GridColDef[] = [
    {
      field: 'project',
      headerName: 'Project',
      minWidth: 220,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={180} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Project
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={180} />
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
                '& .MuiSvgIcon-root': {
                  opacity: 0,
                },
                display: 'flex',
                alignItems: 'center',
                '&:hover': {
                  '& .MuiSvgIcon-root': {
                    opacity: 1,
                  },
                },
              }}
            >
              <Link onClick={ProjectDetailsDialog.handleOpen}>{params.value}</Link>
              <Tooltip title={params.row.description} placement='right'>
                <SvgIcon
                  className='descriptionIcon'
                  sx={{
                    fontSize: 14,
                    color: theme => (theme.palette.mode === 'dark' ? 'primary.white' : 'neutral.900'),
                    ml: '4px',
                  }}
                >
                  <FontAwesomeIcon icon={faCircleInfo} />
                </SvgIcon>
              </Tooltip>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'type',
      headerName: 'Type',
      minWidth: 180,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={160} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Type
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={160} /> : params.value}</>,
    },
    {
      field: 'status',
      headerName: 'Status',
      minWidth: 100,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={80} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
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
          case 'Draft':
            color = 'primary';
            break;
          case 'Not Started':
            color = 'error';
            break;
          default:
            color = 'secondary';
        }

        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={80} />
            ) : (
              <SeverityPill
                sx={theme => ({
                  color: theme.palette[color].main,
                  backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : convertHexToRGBA(theme.palette[color].main, params.row.statusBgOpacity),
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

    /* {
      field: 'progress',
      headerName: 'Progress',
      minWidth: 180,
      flex: 0.3,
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
                Progress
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
            <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
              <Box sx={{ width: '100%', mr: 1 }}>
                <LinearProgress
                  variant="determinate"
                  value={params.value}
                  sx={{ height: 8, borderRadius: 5 }}
                />
              </Box>
              <Box sx={{ minWidth: 35 }}>
                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  {params.value}%
                </Typography>
              </Box>
            </Box>
          )}
        </>
      ),
    }, */

    {
      field: 'projectOwner',
      headerName: 'Project Owner',
      minWidth: 160,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={140} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                {'Project Owner(s)'}
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={130} />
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
                              backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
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
                        <Stack direction='row' gap={1} alignItems='center'>
                          <Avatar
                            sx={{
                              width: '25px',
                              height: '25px',
                              fontSize: '12px',
                              backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.id)?.color || '#FFFFFF',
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
      field: 'startDate',
      headerName: 'Start Date',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={80} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Start Date
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>{loading ? <Skeleton animation='wave' variant='rounded' width={80} /> : <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>}</>
      ),
    },
    {
      field: 'endDate',
      headerName: 'End Date',
      minWidth: 100,
      flex: 0.2,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={80} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                End Date
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>{loading ? <Skeleton animation='wave' variant='rounded' width={80} /> : <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>}</>
      ),
    },
    /* {
      field: 'Actions',
      hideable: false,
      filterable: false,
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
              animation="wave"
              variant="rounded"
              width={30}
              height={30}
            />
          ) : (
            <>
              <IconButton sx={{ width: '34px' }}>
                <FontAwesomeIcon
                  icon={faListTree}
                  fontSize="18px"
                />
              </IconButton>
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
            </>
          )}
        </>
      ),
    }, */
  ];
  //   --------------------------------------------------------------------------------------------------------

  const handleDialogClose = () => {
    setDialogOpen(false);
  };

  //   ------------------------------------------------------ useEffect ------------------------------------------------

  useEffect(() => {
    const statusCountMap: { [key: string]: number } = {};
    const projectCountMap: { [key: string]: number } = {};
    const typeCountMap: { [key: string]: number } = {};
    const projectOwnerCountMap: { [key: string]: number } = {};

    // Iterate over the project rows to count occurrences for each field
    projectRowsV2.forEach(row => {
      const { status, project, type, projectOwner } = row;

      // Count status
      statusCountMap[status] = (statusCountMap[status] || 0) + 1;

      // Count project
      projectCountMap[project] = (projectCountMap[project] || 0) + 1;

      // Count type
      typeCountMap[type] = (typeCountMap[type] || 0) + 1;

      // Count project owner (since projectOwner is an array)
      projectOwner.forEach((owner: string) => {
        projectOwnerCountMap[owner] = (projectOwnerCountMap[owner] || 0) + 1;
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

    // Convert maps to arrays and initialize via hook
    initializeCategories({
      'Type': mapToArray(typeCountMap),
      'Status': mapToArray(statusCountMap),
    });
  }, []);

  useEffect(() => {
    const initialColors = projectRowsV2.map((row, index) => ({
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
              <Stack direction='row' justifyItems='center' alignItems='center' gap={1}>
                <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize='small' />}>
                  <Link color='text.primary' component={RouterLink} href={paths.dashboard.locations.index} variant='h2'>
                    Locations
                  </Link>
                  <Link
                    color='text.primary'
                    variant='h2'
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    <Stack direction='row' justifyItems='center' alignItems='center' gap={2}>
                      <Typography sx={{ fontWeight: 700, fontSize: '20px' }}> {params?.locationCode}</Typography>
                    </Stack>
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
      <Stack mt={2}>
        <Grid container columnSpacing={2} rowSpacing={0}>
          <Grid xs={12} md={6} lg={4} xl={4} mb={tabletSize ? 2 : 0}>
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarIcon={faClock}
              avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor='primary.main'
              cardHeight='88px'
              showTitleAndValue={true}
              showCardContent={false}
              title='IN PROGRESS'
              showAmount={true}
              amount='4'
            />
          </Grid>
          <Grid xs={12} md={6} lg={4} xl={4}>
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarIcon={faCheck}
              avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor='primary.main'
              cardHeight='88px'
              showTitleAndValue={true}
              showCardContent={false}
              title='COMPLETED'
              showAmount={true}
              amount='2'
            />
          </Grid>
          <Grid xs={12} md={6} lg={4} xl={4}>
            <CustomWidgetCard
              widgetSize={macSize && !laptopSize ? 'small' : laptopSize ? 'small' : 'large'}
              showAvatarLeft={true}
              avatarIcon={faPause}
              avatarColor={theme => (theme.palette.mode === 'dark' ? 'neutral.900' : '#FFFFFF')}
              avatarIconHeight={30}
              avatarIconWidth={30}
              iconColor='primary.main'
              cardHeight='88px'
              showTitleAndValue={true}
              showCardContent={false}
              title='ON HOLD'
              showAmount={true}
              amount='1'
            />
          </Grid>
        </Grid>
      </Stack>
      <Card
        sx={{
          marginTop: '16px',
        }}
      >
        <div
          style={{
            height: tabletSize ? 'calc(100vh - 470px)' : 'calc(100vh - 232px)' /* height: 'calc(100vh - 126px)' */,
          }}
        >
          <StyledDataGrid
            rows={customFilteredRows}
            columns={columns}
            density={density}
            onDensityChange={newDensity => setDensity(newDensity)}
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
            getRowClassName={params => `super-app-theme--${params.row.status}`}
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
                showFilterButton: false,
                onCustomFilterButtonClick,
                showCustomFilterButton: true,
                appliedFilterCount, // Use memoized filter count here
                resetFilters,
                buttonText: 'Assign',
                showCustomChecklistButton: false,
                customChecklistButtonProps: {
                  buttonText: 'Status',
                  endIcon: faAngleDown,
                  buttonColor: 'inherit',
                  buttonVariant: 'text',
                  menuItems: [
                    {
                      title: 'Completed',
                      onClick: () => {},
                    },
                    {
                      title: 'In Progress',
                      onClick: () => {},
                    },
                    {
                      title: 'Not Started',
                      onClick: () => {},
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
            // slots={{
            //   toolbar: () => (
            //     <CustomToolbar
            //       loadingState={loading}
            //       showCreateButton={false}
            //       buttonText="Assign"
            //       showCustomChecklistButton={false}
            //       customChecklistButtonProps={{
            //         buttonText: 'Status',
            //         endIcon: faAngleDown,
            //         buttonColor: 'inherit',
            //         buttonVariant: 'text',
            //         menuItems: [
            //           {
            //             title: 'Completed',
            //             onClick: () => console.log('1'),
            //           },
            //           {
            //             title: 'In Progress',
            //             onClick: () => console.log('1'),
            //           },
            //           {
            //             title: 'Not Started',
            //             onClick: () => console.log('1'),
            //           },
            //         ],
            //       }}
            //       showEllipsisMenuButton={false}
            //       showEllipsisButton={true}
            //       onTrashButtonClick={() => {
            //         setDialogOpen(true);
            //       }}
            //       menuItems={[
            //         {
            //           text: 'Edit',
            //           onClick: () => {
            //             handleClose();
            //           },
            //         },
            //         {
            //           text: 'Delete',
            //           onClick: () => {
            //             handleClose();
            //           },
            //         },
            //         {
            //           text: 'Add to Favorite',
            //           onClick: () => {
            //             handleClose();
            //           },
            //         },
            //       ]}
            //       RowSelectionModel={rowSelectionModel}
            //     />
            //   ),
            //   noRowsOverlay: CustomNoRowsOverlay,
            //   noResultsOverlay: CustomNoResultOverlay,
            // }}
            // slotProps={{
            //   columnsPanel: {
            //     sx: {
            //       /* [`& .MuiDataGrid-columnsManagement > label:last-child`]: {
            //         display: 'none',
            //       }, */
            //     },
            //   },
            // }}
            onRowSelectionModelChange={newRowSelectionModel => {
              {
                newRowSelectionModel.length > 0 ? setRowSelectionModel(true) : setRowSelectionModel(false);
              }
            }}
          />
        </div>
      </Card>
      <Menu
        id='project-menu'
        anchorEl={projectMenu.anchorEl}
        open={projectMenu.open}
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
        iconBackgroundColor='#FF1100'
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
      <ProjectDetailsDrawer onClose={ProjectDetailsDialog.handleClose} open={ProjectDetailsDialog.open} />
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
