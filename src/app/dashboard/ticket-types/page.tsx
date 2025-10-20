'use client';

import React, { useEffect, useState } from 'react';
import { faEllipsisStrokeVertical, faPlus, faTrash } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Card, Menu, MenuItem, Typography, IconButton, Skeleton, Table, TableBody, TableRow, TableCell, TextField, Avatar } from '@mui/material';
import { Box, Stack } from '@mui/system';
import { useRouter } from 'next/navigation';
import { GridColDef } from '@mui/x-data-grid-pro';
import Link from 'next/link';
import { Scrollbar } from 'src/components/scrollbar';
import { UiContextType } from '@/providers/ui';
import { useMounted } from '@/hooks/use-mounted';
import { useUI } from '@/hooks/use-ui';
import NavInfo from '@/sections/dashboard/templates/nav-info';
import CustomDialog from '@/custom-components/custom-dialog/custom-dialog';
import { CustomToolbar } from '@/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from '@/custom-components/custom-datagridpro/dataGridStyles';
import { StyledDataGrid, stringAvatar } from '@/custom-components/reusable-functions/functions';
import { getColorByIndex, getLighterColorByIndex, AvatarBackgroundColor } from '@/custom-components/avatar-background-color/avatarBgColor';
import { useLoadingDelay } from '@/custom-hooks/useLoadingDelay';
import CustomDrawer from '@/custom-components/custom-drawer/custom-drawer';
import { paths } from '@/paths';
import { Seo } from '@/components/seo';
import { UserGroupPermissionGuard } from '@/components/guards/admin-permission-guard';

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const { showSnackbar } = useUI();
  const loading = useLoadingDelay(1000);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [createDrawer, setCreateDrawer] = React.useState(false);
  const router = useRouter();
  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);
  const [isDescriptionValue, setDescriptionValue] = useState<string>('');
  const [isMaxLength, setMaxLength] = useState<number>(500);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);

  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorProjectBtn(event.currentTarget);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };
  const handleDialogClose = () => {
    setDialogOpen(false);
  };

  const handleClose = () => {
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach(row => {
      row.classList.remove('Mui-hovered');
    });
  };

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<AvatarBackgroundColor[]>([]);

  const columns: GridColDef[] = [
    {
      field: 'Template',
      headerName: 'Types',
      minWidth: 200,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={200} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Types
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton width={170} animation='wave' variant='rounded' />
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
              <Link href={''}>{params.value}</Link>
              {/* {params.row.status && (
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
              )} */}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'Description',
      headerName: 'Description',
      minWidth: 450,
      flex: 0.7,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={200} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                DESCRIPTION
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={170} /> : params.value}</>,
    },
    {
      field: 'CreatedBy',
      headerName: 'Created By',
      minWidth: 120,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={200} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                CREATED BY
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
            <Box>
              <Stack direction='row' gap={1} alignItems='center'>
                <Avatar
                  sx={{
                    width: '25px',
                    height: '25px',
                    fontSize: '12px',
                    backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.id)?.color || '#FFFFFF',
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
      field: 'LastUpdate',
      headerName: 'Last Modified',
      minWidth: 160,
      flex: 0.3,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={200} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                LAST Modified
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
            <Skeleton width={30} height={30} animation='wave' variant='rounded' />
          ) : (
            <IconButton
              aria-label='project-menu'
              sx={{ width: '34px' }}
              onClick={e => {
                handleProjectBtn(e, params.row.id);
              }}
            >
              <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize='18px' />
            </IconButton>
          )}
        </>
      ),
    },
  ];

  const rows = [
    {
      id: 0,
      Template: 'Maintenance',
      Description: 'Manage preventive and corrective maintenance activities for network sites and equipment',
      CreatedBy: 'David Taylor',
      LastUpdate: 'June 12, 2023 | 07:47 PM',
      status: 'Default',
    },
    {
      id: 1,
      Template: 'Assets',
      Description: 'Track, audit, and manage physical or digital assets across operational sites',
      CreatedBy: 'Olivia Thomas',
      LastUpdate: 'August 18, 2023 | 11:13 PM',
      status: '',
    },
    {
      id: 2,
      Template: 'Travel Expense',
      Description: 'Record and approve travel-related costs and reimbursements for field or project work',
      CreatedBy: 'Eva Wilson',
      LastUpdate: 'March 26, 2023 | 12:55 PM',
      status: 'Default',
    },
    {
      id: 3,
      Template: 'Deployment',
      Description: 'Oversee site rollout, installation, and acceptance processes for new deployments',
      CreatedBy: 'David Taylor',
      LastUpdate: 'May 5, 2023 | 05:10 PM',
      status: '',
    },
    {
      id: 4,
      Template: 'Operations',
      Description: 'Monitor and troubleshoot live network operations, ensuring uptime and performance',
      CreatedBy: 'David Taylor',
      LastUpdate: 'May 5, 2023 | 05:10 PM',
      status: '',
    },
    {
      id: 5,
      Template: 'Inspection',
      Description: 'Conduct site inspections and performance checks to ensure compliance and standards',
      CreatedBy: 'David Taylor',
      LastUpdate: 'May 5, 2023 | 05:10 PM',
      status: '',
    },
  ];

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
          title='Ticket Types'
          showProjectInfo={true}
          subTitle='Categories of operational activities that define a ticket’s configuration, data fields, and workflows'
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <UserGroupPermissionGuard>
        <Seo title='Ticket Types' />
        <Box
          sx={theme => ({
            borderBottom: '1px solid',
            borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
            marginTop: '8px',
          })}
        ></Box>
        <Card
          sx={{
            mt: 2,
            minHeight: 'calc(100vh - 134px)',
            position: 'relative',
            marginLeft: 2,
            marginRight: 2,
          }}
        >
          <div style={{ height: 'calc(100vh - 118px)' }}>
            <StyledDataGrid
              rows={rows}
              columns={columns}
              density='standard'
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
                  buttonText: 'Create',
                  singleButtonIcon: faPlus,
                  onCreateButtonClick: () => {
                    setCreateDrawer(true);
                  },
                  RowSelectionModel: rowSelectionModel,
                  showCustomMenuButton: false,
                  onTrashButtonClick: () => {
                    setDialogOpen(true);
                  },
                  showEllipsisButton: true,
                  menuItems: [
                    {
                      text: 'Change Description',
                      onClick: () => {
                        handleClose();
                      },
                    },
                  ],
                  showEllipsisMenuButton: false,
                },
                columnsPanel: {
                  sx: {
                    [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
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
          anchorEl={anchorProjectBtn}
          open={openProjectBtn}
          onClose={() => {
            handleClose();
          }}
          MenuListProps={{
            'aria-labelledby': 'project-menu',
          }}
        >
          <MenuItem onClick={handleClose}>Inactive</MenuItem>
          <MenuItem onClick={handleClose}>Delete</MenuItem>
        </Menu>
        <CustomDialog
          isOpen={isDialogOpen}
          onClose={handleDialogClose}
          icon={faTrash}
          iconBackgroundColor='#FF1100'
          title={'Delete Location Template ?'}
          content={'Are you sure you want to delete this Location Template?'}
          button1Text={'No'}
          button2Text={'Yes'}
          Button1={() => {
            setDialogOpen(false);
          }}
          Button2={() => {
            showSnackbar('error', 'Location Template has been Deleted!');
            setDialogOpen(false);
          }}
        />

        <CustomDrawer
          isOpen={createDrawer}
          onClose={() => setCreateDrawer(false)}
          title={'Ticket Types'}
          subTitle={'Create Type'}
          drawerWidth={'50vw'}
          actionButton={
            <>
              <Button
                onClick={() => {
                  setCreateDrawer(false);
                }}
                variant='text'
                sx={{ color: 'inherit' }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setCreateDrawer(false);
                  showSnackbar('success', 'Ticket Type has been Created!');
                  router.push(paths.dashboard.ticketTypes.ticketFieldSetup.index);
                }}
                color='primary'
                variant='contained'
              >
                Create
              </Button>
            </>
          }
          content={
            <Scrollbar sx={{ maxHeight: 'calc(100vh - 116px)' }}>
              <Stack p={'2px'}>
                <Table
                  className='editable-tasks-drawer noRowBorders standardPadding'
                  sx={{
                    minWidth: 700,
                    '& .MuiTableCell-body:first-child': {
                      width: '226px',
                      color: 'text.secondary',
                    },
                  }}
                >
                  <TableBody>
                    <TableRow>
                      <TableCell>
                        Type <sup className='required-asterisk'>*</sup>
                      </TableCell>
                      <TableCell>
                        <TextField
                          type='text'
                          placeholder='Type Name'
                          fullWidth
                          sx={{
                            flexGrow: 1,
                            '&.MuiTextField-root .MuiInputBase-root:hover': {
                              borderColor: 'neutral.200',
                            },
                            '& .MuiFormLabel-asterisk': {
                              color: 'error.main',
                            },
                            '& .MuiInputBase-root': {
                              overflow: 'hidden', // Prevent scrollbar from appearing
                            },
                            '& .MuiFilledInput-input': {
                              paddingTop: '16px !important',
                              paddingBottom: '14px !important',
                            },
                            mb: 1,
                          }}
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Description</TableCell>
                      <TableCell>
                        <TextField
                          fullWidth
                          placeholder='Add Description'
                          className='no-label-textarea-field'
                          value={isDescriptionValue}
                          onChange={e => {
                            setDescriptionValue(e.target.value);
                          }}
                          inputProps={{
                            maxLength: isMaxLength,
                          }}
                          multiline={true}
                          rows={3}
                          sx={{
                            flexGrow: 1,
                            '&.MuiTextField-root .MuiInputBase-root:hover': {
                              borderColor: 'neutral.200',
                            },
                            '& .MuiFormLabel-asterisk': {
                              color: 'error.main',
                            },
                            '& .MuiInputBase-root': {
                              overflow: 'hidden', // Prevent scrollbar from appearing
                            },
                          }}
                        />
                        <div
                          style={{
                            textAlign: 'right',
                            margin: '5px 10px -10px auto',
                            fontSize: '0.75em',
                            fontWeight: 300,
                          }}
                        >{`${isDescriptionValue.length}/${isMaxLength}`}</div>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Stack>
            </Scrollbar>
          }
        />
      </UserGroupPermissionGuard>
    </>
  );
};

export default Page;
