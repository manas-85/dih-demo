'use client';

import {
  Box,
  Card,
  IconButton,
  MenuItem,
  Menu,
  DialogContent,
  Drawer,
  Stack,
  DialogTitle,
  DialogActions,
  Button,
  Link,
  Avatar,
  SvgIcon,
} from '@mui/material';
import React, { useState, useEffect } from 'react';
import { Scrollbar } from 'src/components/scrollbar';
import {
  GridColDef,
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridRowParams,
  GridDensity,
} from '@mui/x-data-grid-pro';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEllipsisStrokeVertical,
  faPlus,
  faAngleDown,
  faPen,
  faArrowRotateRight,
  faThumbsUp,
  faBan,
} from '@fortawesome/pro-light-svg-icons';
import {
  convertHexToRGBA,
  formatCustomCompleteDate,
  formatCustomTime,
  StyledDataGrid,
  CustomNoRowsOverlay,
  CustomNoResultOverlay,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { SeverityPill } from 'src/components/severity-pill';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { logsRowsData } from 'src/app/dashboard/event-logs/logs/logs-row-data';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';

const Page = () => {
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const loading = useLoadingDelay(1000);

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null

  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);
  const showPagination = logsRowsData.length >= 100; // Determine if pagination should be shown
  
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

  function stringAvatar(name: string) {
    return {
      children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
    };
  }

  const columns: GridColDef[] = [
    {
      field: 'eventID',
      headerName: 'Event ID',
      minWidth: 180,
      flex: 0.3,
      display: 'flex',
      renderCell: (params: any) => (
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
            <Link>{params.value}</Link>
          </Box>
        </>
      ),
    },
    {
      field: 'title',
      headerName: 'Title',
      minWidth: 180,
      flex: 0.3,
      display: 'flex',
      renderCell: (params: any) => (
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
            <Link>{params.value}</Link>
          </Box>
        </>
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      minWidth: 100,
      flex: 0.06,
      display: 'flex',
    },
    {
      field: 'severity',
      headerName: 'Severity',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => {
        let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
        switch (params.value) {
          case 'Critical':
            color = 'error';
            break;
          case 'Low':
            color = 'info';
            break;
          case 'Medium':
            color = 'primary';
            break;
          case 'High':
            color = 'warning';
            break;
          default:
            color = 'secondary';
        }

        return (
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
        );
      },
    },
    {
      field: 'location',
      headerName: 'Location',
      minWidth: 240,
      flex: 0.4,
      display: 'flex',
    },
    {
      field: 'rmsDate',
      headerName: 'Reported on RMS',
      minWidth: 200,
      flex: 0.5,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          <Box>
            {formatCustomCompleteDate(params.value, storedDateFormat)} -{' '}
            {formatCustomTime(params.row.rmsTime, storedTimeFormat)}
          </Box>
        </>
      ),
    },
    {
      field: 'ffDate',
      headerName: 'Received at FF',
      minWidth: 200,
      flex: 0.5,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          <Box>
            {formatCustomCompleteDate(params.value, storedDateFormat)} -{' '}
            {formatCustomTime(params.row.ffTime, storedTimeFormat)}
          </Box>
        </>
      ),
    },
    {
      field: 'lapsed',
      headerName: 'ELAPSED TIME',
      minWidth: 120,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          <Box sx={{ color: 'red' }}>{params.value}</Box>
        </>
      ),
    },
    {
      field: 'assign',
      headerName: 'ASSIGNEE(S)',
      minWidth: 160,
      flex: 0.2,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {params.value && (
            <Box>
              <Stack
                direction="row"
                gap={0.5}
                alignItems="center"
              >
                <Avatar
                  sx={{
                    width: '25px',
                    height: '25px',
                    fontSize: '12px',
                    backgroundColor:
                      avatarBackgroundColors.find((color) => color.id === params.row.id)?.color ||
                      '#FFFFFF',
                  }}
                  {...stringAvatar(params.value)}
                />
                {params.value}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'tenant',
      headerName: 'TENANT',
      minWidth: 120,
      flex: 0.1,
      display: 'flex',
    },
    {
      field: 'wo',
      headerName: 'WORK ORDER',
      minWidth: 120,
      flex: 0.1,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {params.value ? (
            <Box>{params.value}</Box>
          ) : (
            <Button
              color="inherit"
              variant="text"
              endIcon={
                <SvgIcon sx={{ fontSize: '14px !important' }}>
                  <FontAwesomeIcon icon={faPlus} />
                </SvgIcon>
              }
              size="small"
            >
              Create
            </Button>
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
      maxWidth: 60,
      flex: 0.02,
      align: 'center',
      cellClassName: 'option-cell',
      display: 'flex',
      renderCell: (params: any) => (
        <>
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
      ),
    },
  ];
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);

  const [openDrawer, setOpenDrawer] = React.useState(false);

  const userDrawerOpen = () => {
    setOpenDrawer(true);
  };
  const userDrawerClose = () => {
    setOpenDrawer(false);
  };

  useEffect(() => {
    const initialColors = logsRowsData.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
  }, []);

  return (
    <>
      <Card
        sx={{
          minHeight: 'calc(100vh - 138px)',
        }}
      >
        <Scrollbar sx={{ maxHeight: 'calc(100vh - 138px)' }}>
          <StyledDataGrid
            rows={logsRowsData}
            columns={columns}
            density={density}
            onDensityChange={(newDensity) => setDensity(newDensity)}
            sx={dataGridStylesListView}
            pagination={showPagination}
            getRowClassName={(params) => `super-app-theme--${params.row.status}`}
            pageSizeOptions={[25, 50, 100]}
            checkboxSelection
            isRowSelectable={(params: GridRowParams) => params.row.status != 'Inactive'}
            disableRowSelectionOnClick
            disableAggregation
            disableRowGrouping
            disableVirtualization
            initialState={{
              //pinnedColumns: { left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'eventID', 'title'] },
              pagination: {
                paginationModel: {
                  pageSize: 100,
                },
              },
              sorting: { sortModel: [{ field: 'rmsDate', sort: 'asc' }] },
            }}
            slots={{
              toolbar: () => (
                <CustomToolbar
                  loadingState={loading}
                  showCustomMenuButton={false}
                  showCustomChecklistButton={true}
                  showCreateButton={true}
                  buttonText="Create"
                  onCreateButtonClick={handleClose}
                  singleButtonIcon={faPlus}
                  showRefreshButton={true}
                  refreshButtonText="Refresh"
                  onRefreshButtonClick={handleClose}
                  refreshButtonIcon={faArrowRotateRight}
                  RowSelectionModel={rowSelectionModel}
                  showEllipsisMenuButton={false}
                  showEllipsisButton={false}
                  showTrashButton={false}
                  showCustomMenuButtonOnClick={true}
                  customChecklistButtonProps={{
                    buttonText: 'Show',
                    endIcon: faAngleDown,
                    buttonColor: 'inherit',
                    buttonVariant: 'text',
                    menuItems: [
                      {
                        title: 'Active',
                        onClick: () => {
                          handleClose();
                        },
                      },
                      {
                        title: 'Inactive',
                        onClick: handleClose,
                      },
                      {
                        title: 'Closed',
                        onClick: handleClose,
                      },
                    ],
                  }}
                  onClickCustomMenuButtonProps={{
                    buttonText: 'Action',
                    endIcon: faAngleDown,
                    buttonColor: 'inherit',
                    buttonVariant: 'text',
                    menuItems: [
                      {
                        icon: faThumbsUp,
                        title: 'Acknowledge',
                        text: 'One line description',
                        onClick: handleClose,
                      },
                      {
                        icon: faBan,
                        title: 'Discard',
                        text: 'One line description',
                        onClick: handleClose,
                      },
                    ],
                  }}
                />
              ),
              noRowsOverlay: CustomNoRowsOverlay,
              noResultsOverlay: CustomNoResultOverlay,
            }}
            slotProps={{
              columnsPanel: {
                sx: {
                  [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                    {
                      display: 'none',
                    },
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
        </Scrollbar>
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
        <MenuItem onClick={handleClose}>Acknowledge</MenuItem>
        <MenuItem onClick={handleClose}>Discard</MenuItem>
      </Menu>

      <Drawer
        anchor="right"
        open={openDrawer}
        onClose={userDrawerClose}
        sx={{
          '& .MuiPaper-root': {
            width: '100%',
            maxWidth: 1000,
            borderTopLeftRadius: 20,
            borderBottomLeftRadius: 20,
          },
        }}
      >
        <Stack
          direction="row"
          gap={2}
          justifyContent="space-between"
          alignItems="center"
          py={2}
          px={3}
        >
          <DialogTitle
            id="customized-dialog-title"
            sx={{
              padding: 0,
              mt: 0.75,
              maxWidth: { xs: 160, lg: 'none' },
              lineHeight: { xs: 1.3, lg: 1.2 },
            }}
          >
            Projects
          </DialogTitle>
          <DialogActions sx={{ padding: 0 }}>
            <Stack
              direction="row"
              spacing={2}
            >
              <Button
                onClick={userDrawerClose}
                variant="text"
                sx={{ color: 'inherit' }}
              >
                Cancel
              </Button>
            </Stack>
          </DialogActions>
        </Stack>
        <DialogContent dividers>
          <Scrollbar sx={{ maxHeight: 'calc(100vh - 114px)' }}>content</Scrollbar>
        </DialogContent>
      </Drawer>
    </>
  );
};

export default Page;
