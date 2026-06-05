'use client';

import React, { useState, FC } from 'react';
import {
  AvatarGroup,
  Box,
  Button,
  Stack,
  SvgIcon,
  Typography,
  TextField,
  Skeleton,
  Tooltip,
  Avatar,
  Alert,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import LinearProgress from '@mui/material/LinearProgress';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleExclamation } from '@fortawesome/pro-light-svg-icons';
import { faGears } from '@fortawesome/pro-light-svg-icons';
import { faCircleCheck } from '@fortawesome/pro-regular-svg-icons';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  formatCustomCompleteDate,
} from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {
  GridColDef,
  GridDensity,
  GridRowSelectionModel,
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  GridRenderCellParams,
  GridRenderEditCellParams,
  MuiEvent,
} from '@mui/x-data-grid-premium';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { AvatarBackgroundColor } from 'src/custom-components/avatar-background-color/avatarBgColor';
import CustomAssigneeEditComponent from 'src/custom-components/custom-assignee-edit/custom-assignee-edit';
import { bulkUploadRows } from 'src/app/dashboard/tickets/table-data/ticket-table';
import type { TaskRow, EditedCells } from '../types';
import { generateAvatarInitials, validateDateFormat, getCellClassForRow } from '../utils';

interface ValidationReviewProps {
  loading: boolean;
  density: GridDensity;
  onDensityChange: (density: GridDensity) => void;
  isErrorEditable: boolean;
  setErrorEditable?: (value: boolean) => void;
  isReviewDone?: boolean;
  setReviewDone?: (value: boolean) => void;
  locationTaskAssign: TaskRow[];
  setLocationTaskAssign: React.Dispatch<React.SetStateAction<TaskRow[]>>;
  updateLocationTaskAssign: (id: number, field: keyof TaskRow, value: string | string[] | Date | null) => void;
  errorRows: TaskRow[];
  totalRows: number;
  successfulRows: number;
  showPagination: boolean;
  setEditedCells: React.Dispatch<React.SetStateAction<EditedCells>>;
  avatarBackgroundColors: AvatarBackgroundColor[];
  storedDateFormat: string;
  isImportSuccess: boolean;
  onDeleteClick: () => void;
  onUploadClick: () => void;
  onViewBatchProcess: () => void;
  onGoBack: () => void;
}

export const ValidationReview: FC<ValidationReviewProps> = ({
  loading,
  density,
  onDensityChange,
  isErrorEditable,
  setErrorEditable,
  isReviewDone,
  setReviewDone,
  locationTaskAssign,
  setLocationTaskAssign,
  updateLocationTaskAssign,
  errorRows,
  totalRows,
  successfulRows,
  showPagination,
  setEditedCells,
  avatarBackgroundColors,
  storedDateFormat,
  isImportSuccess,
  onDeleteClick,
  onUploadClick,
  onViewBatchProcess,
  onGoBack,
}) => {
  const theme = useTheme();
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));

  const [rowSelectionModel, setRowSelectionModel] = useState<boolean>(false);
  const [showProcessing, setShowProcessing] = useState(false);
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = useState(true);
  const [filterButtonEl] = useState<HTMLButtonElement | null>(null);

  const renderEditInputCell: GridColDef['renderCell'] = params => {
    return (
      <CustomAssigneeEditComponent
        {...params}
        assignedRows={locationTaskAssign}
        setAssignedRows={setLocationTaskAssign}
        setEditedCells={setEditedCells}
        rowDataset={bulkUploadRows}
        avatarBackgroundColors={avatarBackgroundColors}
      />
    );
  };

  const renderLimitedTags = (params: GridRenderCellParams) => {
    return (
      <>
        <Box>
          <Stack
            direction='row'
            gap={0.5}
            alignItems='center'
            sx={{
              '& .MuiAvatar-circular.MuiAvatar-colorDefault': {
                width: 24,
                height: 24,
              },
            }}
          >
            {params.value.length > 1 ? (
              <AvatarGroup max={3}>
                {params.value.map((item: string, index: number) => (
                  <Tooltip title={item} key={index}>
                    <Avatar
                      sx={{
                        width: 24,
                        height: 24,
                        marginRight: '0 !important',
                        backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || 'background.paper',
                      }}
                    >
                      {generateAvatarInitials(item)}
                    </Avatar>
                  </Tooltip>
                ))}
              </AvatarGroup>
            ) : params.value && params.value.length === 1 ? (
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <Avatar
                  sx={{
                    width: 24,
                    height: 24,
                    mr: 1,
                    backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.id)?.color || 'background.paper',
                  }}
                >
                  {generateAvatarInitials(params.value)}
                </Avatar>
                {params.value}
              </div>
            ) : (
              <Typography variant='body2' color='text.secondary'>
                Please Select
              </Typography>
            )}
          </Stack>
        </Box>
      </>
    );
  };

  const CustomEditCell = (params: GridRenderEditCellParams) => {
    const { id, field, value } = params;

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      let newValue: string | Date | null = event.target.value;

      if (params.colDef.type === 'date') {
        newValue = event.target.value ? new Date(event.target.value) : null;
      }

      params.api?.setEditCellValue({ id, field, value: newValue }, event);
      updateLocationTaskAssign(id as number, field as keyof TaskRow, newValue);
    };

    return params.colDef.type === 'date' ? (
      <TextField
        type='date'
        value={value ? value?.toISOString().split('T')[0] : ''}
        onChange={handleChange}
        variant='outlined'
        size='small'
        fullWidth
      />
    ) : (
      <TextField value={value || ''} onChange={handleChange} variant='outlined' size='small' />
    );
  };

  const ticketsColumns: GridColDef[] = [
    {
      field: 'ticket',
      headerName: 'Location ID',
      minWidth: macSize && !laptopSize && !laptopSmallSize ? 180 : laptopSize && !laptopSmallSize ? 130 : laptopSmallSize ? 130 : 235,
      flex: 1,
      display: 'flex',
      cellClassName: getCellClassForRow,
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={180} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Location ID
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
                  minWidth: '100%',
                  textOverflow: 'ellipsis',
                  overflow: 'hidden',
                  '&:hover': {
                    textDecoration: 'underline',
                  },
                },
                display: 'flex',
                alignItems: 'center',
              }}
            >
              {params.value}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'streetAddress',
      headerName: 'Street Address',
      minWidth: macSize ? 180 : 250,
      flex: 1,
      display: 'flex',
      cellClassName: getCellClassForRow,
      editable: isErrorEditable ? true : false,
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={80} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Street Address
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={80} /> : params.value}</>,
      renderEditCell: CustomEditCell,
    },
    {
      field: 'plannedDate',
      headerName: 'Planned Date',
      editable: isErrorEditable ? true : false,
      minWidth: 160,
      flex: 0.1,
      display: 'flex',
      cellClassName: getCellClassForRow,
      type: 'date',
      pastedValueParser: (value, params) => {
        return validateDateFormat(value) ? new Date(value) : params.value;
      },
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={150} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Planned Date
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={150} />
          ) : (
            <>
              <Tooltip
                title={
                  <>
                    <Typography variant='h6'>Missing Data</Typography>
                    <List>
                      <ListItem sx={{ px: 0 }}>
                        <ListItemIcon sx={{ mr: 1 }}>
                          <SvgIcon
                            sx={{
                              fontSize: 14,
                              color: theme => (theme.palette.mode === 'dark' ? '#10B981' : '#10B981'),
                            }}
                          >
                            <FontAwesomeIcon icon={faCircleCheck} />
                          </SvgIcon>
                        </ListItemIcon>
                        <ListItemText primary={<Typography variant='body2'>Single-line item</Typography>} />
                      </ListItem>
                    </List>
                  </>
                }
                placement='right'
                arrow
              >
                <Box sx={{ width: '100%', height: '100%', position: 'relative' }}>
                  {formatCustomCompleteDate(params.value, storedDateFormat)}
                  <Box sx={{ position: 'absolute', right: 0, top: '16px' }}>
                    <SvgIcon
                      sx={{
                        fontSize: 14,
                        color: theme => (theme.palette.mode === 'dark' ? 'primary.white' : 'neutral.900'),
                        ml: '4px',
                      }}
                    >
                      <FontAwesomeIcon icon={faCircleExclamation} />
                    </SvgIcon>
                  </Box>
                </Box>
              </Tooltip>
            </>
          )}
        </>
      ),
      renderEditCell: isErrorEditable ? CustomEditCell : undefined,
    },
    {
      field: 'assigne1',
      headerName: 'Assigne 1',
      minWidth: 180,
      flex: 0.2,
      editable: isErrorEditable ? true : false,
      display: 'flex',
      cellClassName: getCellClassForRow,
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, assigne1: newValue };
      },
    },
    {
      field: 'assigne2',
      headerName: 'Assigne 2',
      minWidth: 180,
      flex: 0.2,
      editable: isErrorEditable ? true : false,
      display: 'flex',
      cellClassName: getCellClassForRow,
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, assigne2: newValue };
      },
    },
    {
      field: 'assigne3',
      headerName: 'Assigne 3',
      minWidth: 180,
      flex: 0.2,
      editable: isErrorEditable ? true : false,
      display: 'flex',
      cellClassName: getCellClassForRow,
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, assigne3: newValue };
      },
    },
    {
      field: 'assigne4',
      headerName: 'Assigne 4',
      minWidth: 180,
      flex: 0.2,
      editable: isErrorEditable ? true : false,
      display: 'flex',
      cellClassName: getCellClassForRow,
      renderCell: renderLimitedTags,
      renderEditCell: renderEditInputCell,
      valueSetter: (value, row) => {
        let newValue = value;
        if (typeof value === 'string') {
          newValue = value.split(',');
        }
        return { ...row, assigne4: newValue };
      },
    },
    {
      field: 'description',
      headerName: 'Description',
      minWidth: macSize ? 250 : 350,
      flex: 1,
      display: 'flex',
      cellClassName: getCellClassForRow,
      editable: isErrorEditable ? true : false,
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={80} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Description
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Box
              sx={{
                width: '100%',
                textOverflow: 'ellipsis',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
              }}
            >
              {params.value}
            </Box>
          )}
        </>
      ),
      renderEditCell: CustomEditCell,
    },
    {
      field: 'comments',
      headerName: 'Comments',
      minWidth: macSize ? 180 : 250,
      flex: 1,
      display: 'flex',
      cellClassName: getCellClassForRow,
      editable: isErrorEditable ? true : false,
      renderHeader: () => {
        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={80} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Comments
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton animation='wave' variant='rounded' width={80} /> : params.value}</>,
      renderEditCell: CustomEditCell,
    },
  ];

  if (!isImportSuccess) {
    return (
      <Box
        sx={{
          width: '100%',
          marginBottom: '8px !important',
        }}
      >
        <Grid xl={12} lg={12} sx={{ margin: 'auto' }}>
          <Stack
            display='flex'
            justifyContent='center'
            alignItems='center'
            mt={isErrorEditable ? 0 : 2}
            px={2}
            sx={{
              height: '100%',
            }}
          >
            <Stack spacing={2} sx={{ width: '100%' }}>
              {!isErrorEditable && (
                <>
                  <Stack flexDirection='row' gap={2}>
                    <Alert severity='error' sx={{ flexGrow: 1 }}>
                      {errorRows.length} rows failed validation. Please fix the errors and validate again
                    </Alert>
                    <Button
                      sx={{ minWidth: '98px' }}
                      onClick={() => {
                        if (setErrorEditable) {
                          setErrorEditable(true);
                        }

                        if (setReviewDone) {
                          setReviewDone(true);
                        }
                      }}
                    >
                      Review
                    </Button>
                  </Stack>
                  <Stack flexDirection='row' gap={2}>
                    <Alert severity='success' sx={{ flexGrow: 1 }}>
                      {successfulRows} rows successfully validated and uploaded
                    </Alert>
                    <Button
                      onClick={() => {
                        onUploadClick();
                      }}
                    >
                      Proceed
                    </Button>
                  </Stack>
                </>
              )}
              <>
                {!isReviewDone ? (
                  <div
                    style={{
                      height: isErrorEditable ? 'calc(100dvh - 156px)' : 'calc(100dvh - 246px)',
                      width: '100%',
                    }}
                  >
                    <StyledDataGrid
                      className='editableDrawerTables'
                      rows={locationTaskAssign}
                      columns={ticketsColumns}
                      density={density}
                      onDensityChange={onDensityChange}
                      disableVirtualization
                      sx={dataGridStylesListView}
                      pagination={showPagination}
                      initialState={{
                        pagination: {
                          paginationModel: {
                            pageSize: 100,
                          },
                        },
                        columns: {
                          columnVisibilityModel: {
                            plannedDate: true,
                          },
                        },
                        pinnedColumns: {
                          left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'ticket'],
                        },
                      }}
                      getRowClassName={(params: { row: { status: string } }) => `super-app-theme--${params.row.status}`}
                      pageSizeOptions={[25, 50, 100]}
                      checkboxSelection
                      disableRowSelectionOnClick
                      disableAggregation
                      disableRowGrouping
                      hideFooterRowCount
                      hideFooter
                      hideFooterSelectedRowCount
                      onCellEditStop={(params: GridCellEditStopParams, event: MuiEvent) => {
                        if (params.reason === GridCellEditStopReasons.cellFocusOut) {
                          event.defaultMuiPrevented = true;
                        }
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
                          setColumnsButtonEl,
                          setFilterActive,
                          loadingState: loading,
                          RowSelectionModel: rowSelectionModel,
                          onCustomFilterButtonClick: () => {},
                          showCustomFilterButton: false,
                          appliedFilterCount: 0,
                          resetFilters: () => {},
                          showCreateButton: false,
                          showFilterButton: false,
                          showColumnsButton: false,
                          showDensitySelector: false,
                          showTrashButton: true,
                          onTrashButtonClick: () => {
                            onDeleteClick();
                          },
                          showEllipsisMenuButton: false,
                          showEllipsisButton: false,
                        } as any,
                        columnsPanel: {
                          sx: {
                            [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
                              display: 'none',
                            },
                          },
                        },
                      }}
                      onRowSelectionModelChange={(newRowSelectionModel: GridRowSelectionModel) => {
                        {
                          newRowSelectionModel.length > 0 ? setRowSelectionModel(true) : setRowSelectionModel(false);
                        }
                      }}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      height: isErrorEditable ? 'calc(100dvh - 156px)' : 'calc(100dvh - 246px)',
                      width: '100%',
                    }}
                  >
                    <StyledDataGrid
                      className='editableDrawerTables'
                      rows={locationTaskAssign}
                      columns={ticketsColumns}
                      density={density}
                      onDensityChange={onDensityChange}
                      disableVirtualization
                      sx={dataGridStylesListView}
                      pagination={showPagination}
                      initialState={{
                        pagination: {
                          paginationModel: {
                            pageSize: 100,
                          },
                        },
                        columns: {
                          columnVisibilityModel: {
                            plannedDate: true,
                          },
                        },
                        pinnedColumns: {
                          left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'ticket'],
                        },
                      }}
                      getRowClassName={(params: { row: { status: string } }) => `super-app-theme--${params.row.status}`}
                      pageSizeOptions={[25, 50, 100]}
                      checkboxSelection
                      disableRowSelectionOnClick
                      disableAggregation
                      disableRowGrouping
                      hideFooterRowCount
                      hideFooter
                      hideFooterSelectedRowCount
                      onCellEditStop={(params: GridCellEditStopParams, event: MuiEvent) => {
                        if (params.reason === GridCellEditStopReasons.cellFocusOut) {
                          event.defaultMuiPrevented = true;
                        }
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
                          setColumnsButtonEl,
                          setFilterActive,
                          loadingState: loading,
                          RowSelectionModel: rowSelectionModel,
                          onCustomFilterButtonClick: () => {},
                          showCustomFilterButton: false,
                          appliedFilterCount: 0,
                          resetFilters: () => {},
                          showCreateButton: false,
                          showFilterButton: false,
                          showColumnsButton: false,
                          showDensitySelector: false,
                          showTrashButton: true,
                          onTrashButtonClick: () => {
                            onDeleteClick();
                          },
                          showEllipsisMenuButton: false,
                          showEllipsisButton: false,
                        } as any,
                        columnsPanel: {
                          sx: {
                            [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]: {
                              display: 'none',
                            },
                          },
                        },
                      }}
                      onRowSelectionModelChange={(newRowSelectionModel: GridRowSelectionModel) => {
                        {
                          newRowSelectionModel.length > 0 ? setRowSelectionModel(true) : setRowSelectionModel(false);
                        }
                      }}
                    />
                  </div>
                )}
              </>
            </Stack>
          </Stack>
        </Grid>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        width: '100%',
        marginBottom: '8px !important',
      }}
    >
      <Grid xl={12} lg={12} sx={{ margin: 'auto' }}>
        <Stack
          display='flex'
          justifyContent='center'
          alignItems='center'
          mt={2}
          px={2}
          sx={{
            height: 'calc(100dvh - 100px)',
            margin: '0 auto',
          }}
        >
          <Stack sx={{ maxWidth: '450px', textAlign: 'center' }} gap={3} alignItems='center'>
            <SvgIcon sx={{ fontSize: '60px', color: 'primary.main' }}>
              <FontAwesomeIcon icon={faGears} />
            </SvgIcon>
            {!showProcessing ? (
              <>
                <Typography variant='h6'>File Ready for Bulk Creation</Typography>
                <Typography variant='body2'>
                  The file has been uploaded successfully.
                  <br />
                  Review and confirm by clicking <strong>&quot;Proceed to Bulk Creation&quot;</strong> to process the available 500 records.
                </Typography>

                <Button variant='contained' color='primary' onClick={() => setShowProcessing(true)}>
                  Proceed to Bulk Creation
                </Button>
              </>
            ) : (
              <>
                <Typography variant='h6'>Processing Bulk Creation</Typography>
                <Box sx={{ width: '100%', mb: 2 }}>
                  <LinearProgress />
                </Box>
                <Typography variant='body2'>
                  We are processing your bulk creation request.
                  <br />
                  Time Remaining: Approximately 2 minutes
                  <br />
                  Stay updated on the process or return to the tickets list.
                </Typography>

                <Stack flexDirection='row' gap={2}>
                  <Button
                    variant='contained'
                    color='primary'
                    onClick={onViewBatchProcess}
                  >
                    View Batch Process
                  </Button>
                  <Button variant='contained' color='primary' onClick={onGoBack}>
                    Go Back to Tickets List
                  </Button>
                </Stack>
              </>
            )}
          </Stack>
        </Stack>
      </Grid>
    </Box>
  );
};
