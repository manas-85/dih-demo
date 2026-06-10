'use client';

import React, { useState, FC } from 'react';
import {
  Avatar,
  Box,
  Chip,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  SvgIcon,
  TextField,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/pro-light-svg-icons';
import { faFlagPennant } from '@fortawesome/pro-solid-svg-icons';
import {
  GridColDef,
  GridDensity,
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  MuiEvent,
} from '@mui/x-data-grid-premium';
import { CustomNoResultOverlay, CustomNoRowsOverlay, StyledDataGrid, formatCustomCompleteDate } from 'src/custom-components/reusable-functions/functions';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { AvatarBackgroundColor } from 'src/custom-components/avatar-background-color/avatarBgColor';
import CustomAssigneeEditComponent from 'src/custom-components/custom-assignee-edit/custom-assignee-edit';
import type { MaintenanceRowType, EditedCells } from '../../types';
import { tempRowsMaintenance } from '../../data/mock-data';
import { generateAvatarInitials } from '../../utils';

interface MaintenanceDataGridProps {
  loading: boolean;
  density: GridDensity;
  onDensityChange: (density: GridDensity) => void;
  avatarBackgroundColors: AvatarBackgroundColor[];
  setEditedCells: React.Dispatch<React.SetStateAction<EditedCells>>;
  storedDateFormat: string;
  onOpenLocationDrawer: () => void;
}

export const MaintenanceDataGrid: FC<MaintenanceDataGridProps> = ({
  loading,
  density,
  onDensityChange,
  avatarBackgroundColors,
  setEditedCells,
  storedDateFormat,
  onOpenLocationDrawer,
}) => {
  const theme = useTheme();

  const [rowsMaintenance, setRowsMaintenance] = useState<MaintenanceRowType[]>(tempRowsMaintenance);
  const [newMaintenanceRowsCount, setNewMaintenanceRowsCount] = useState<number | string>(500 - tempRowsMaintenance.length);

  const handleAddMaintenanceRows = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter') {
      const numberOfRows = Number(newMaintenanceRowsCount);

      if (isNaN(numberOfRows) || numberOfRows <= 0) {
        return;
      }

      const newMaintenanceRows = Array.from({ length: numberOfRows }, (_, index) => ({
        id: rowsMaintenance.length + index,
        location: ['Select Location'],
        owner: '',
        plannedDate: '',
        priority: '',
      }));

      setRowsMaintenance(prevRows => [...prevRows, ...newMaintenanceRows]);

      setNewMaintenanceRowsCount(500 - (rowsMaintenance.length + numberOfRows));
    }
  };

  const renderEditInputCellRowsMaintenance: GridColDef['renderCell'] = params => {
    return (
      <CustomAssigneeEditComponent
        {...params}
        assignedRows={rowsMaintenance}
        setAssignedRows={setRowsMaintenance}
        setEditedCells={setEditedCells}
        rowDataset={tempRowsMaintenance}
        avatarBackgroundColors={avatarBackgroundColors}
        isSingleSelect={true}
      />
    );
  };

  const maintenanceColumns: GridColDef[] = [
    {
      field: 'id',
      headerName: '',
      maxWidth: 50,
      flex: 0.3,
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={50} />
          ) : (
            <Stack direction='row' alignItems='center' justifyContent='center' sx={{ height: '100%' }}>
              <Typography variant='subtitle2'>{params.value + 1}.</Typography>
            </Stack>
          )}
        </>
      ),
    },
    {
      field: 'location',
      headerName: 'Location(s)',
      minWidth: 440,
      flex: 0.3,
      editable: true,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              {'Location(s) *'}
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Stack direction='row' alignItems='center' sx={{ height: '100%' }}>
              {params.value.length === 0 || params.value[0] === 'Select Location' ? (
                <Chip
                  onClick={() => {
                    onOpenLocationDrawer();
                  }}
                  variant='outlined'
                  label='Select Location'
                  sx={{
                    color: 'primary.main',
                    borderColor: 'primary.main',
                    cursor: 'pointer',
                  }}
                />
              ) : (
                <>
                  {params.value.slice(0, 4).map((location: string, index: number) => (
                    <Chip
                      key={index}
                      label={location}
                      onClick={() => {
                        onOpenLocationDrawer();
                        console.log('click');
                      }}
                      sx={{
                        marginRight: '8px',
                        color: 'primary.main',
                        backgroundColor: 'primary.lightest',
                      }}
                    />
                  ))}
                  {params.value.length > 3 && (
                    <Tooltip title={params.value.slice(4).join(', ')}>
                      <Chip
                        variant='outlined'
                        onClick={() => {
                          onOpenLocationDrawer();
                          console.log('click');
                        }}
                        label={`+${params.value.length - 4} more`}
                        sx={{
                          marginRight: '8px',
                          color: 'primary.main',
                          borderColor: 'primary.main',
                          cursor: 'pointer',
                        }}
                      />
                    </Tooltip>
                  )}
                </>
              )}
            </Stack>
          )}
        </>
      ),
    },
    {
      field: 'owner',
      headerName: 'Assignee',
      minWidth: 440,
      flex: 0.5,
      display: 'flex',
      editable: true,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={130} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Assignee
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={130} />
          ) : params.value.length > 1 ? (
            <Box>
              <Stack direction='row' gap={1} alignItems='center'>
                <Avatar
                  sx={{
                    width: 24,
                    height: 24,
                    mr: 1,
                    backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.id)?.color || 'warning.lightest',
                  }}
                >
                  {generateAvatarInitials(params.value)}
                </Avatar>
                {params.value}
              </Stack>
            </Box>
          ) : (
            <Typography variant='body2' color='text.secondary'>
              Select Assignee
            </Typography>
          )}
        </>
      ),
      renderEditCell: renderEditInputCellRowsMaintenance,
    },
    {
      field: 'plannedDate',
      headerName: 'Planned date',
      minWidth: 440,
      flex: 0.3,
      editable: true,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={120} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Planned date
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={120} />
          ) : params.value ? (
            <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
          ) : (
            <Stack direction='row' alignItems='center' sx={{ height: '100%' }}>
              <Typography variant='body2' color='text.secondary'>
                Select Planned Date
              </Typography>
            </Stack>
          )}
        </>
      ),
      renderEditCell: params => (
        <DatePicker
          value={params.value ? new Date(params.value) : null}
          onChange={(newValue: Date | null) => {
            if (newValue) {
              params.api.setEditCellValue({
                id: params.id,
                field: 'plannedDate',
                value: newValue,
              });
            }
          }}
          slots={{ textField: TextField }}
          slotProps={{
            textField: {
              fullWidth: true,
              autoFocus: true,
            },
          }}
        />
      ),
    },
    {
      field: 'priority',
      headerName: 'Priority',
      minWidth: 440,
      flex: 0.3,
      editable: true,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Priority
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => {
        let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success' = 'secondary';
        switch (params.value) {
          case 'Critical':
            color = 'error';
            break;
          case 'High':
            color = 'warning';
            break;
          case 'Medium':
            color = 'primary';
            break;
          case 'Low':
            color = 'info';
            break;
          default:
            color = 'secondary';
        }

        return (
          <>
            {loading ? (
              <Skeleton animation='wave' variant='rounded' width={80} />
            ) : params.value ? (
              <Stack alignItems='center' gap={2} direction='row' sx={{ height: '100%' }}>
                <SvgIcon fontSize='small' sx={{ color: theme.palette[color].main, width: '14px' }}>
                  <FontAwesomeIcon icon={faFlagPennant} />
                </SvgIcon>
                <Typography sx={{ color: 'text.primary' }} variant='body2'>
                  {params.value}
                </Typography>
              </Stack>
            ) : (
              <Typography variant='body2' color='text.secondary'>
                Select Priority
              </Typography>
            )}
          </>
        );
      },
      renderEditCell: params => (
        <Select
          value={params.value || ''}
          onChange={e => {
            const newValue = e.target.value;
            params.api.setEditCellValue({ id: params.id, field: params.field, value: newValue }, e);
          }}
          fullWidth
          sx={{ width: '100%' }}
        >
          {['Critical', 'High', 'Medium', 'Low'].map(priority => (
            <MenuItem key={priority} value={priority}>
              {priority}
            </MenuItem>
          ))}
        </Select>
      ),
    },
  ];

  return (
    <Stack sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ maxHeight: 'calc(100dvh - 142px)', flex: 1, overflow: 'auto' }}>
        <StyledDataGrid
          className='editableDrawerTables'
          rows={rowsMaintenance}
          columns={maintenanceColumns}
          density={density}
          onDensityChange={onDensityChange}
          disableVirtualization
          sx={dataGridStylesListView}
          pagination={false}
          initialState={{
            pagination: {
              paginationModel: {
                pageSize: 100,
              },
            },
            pinnedColumns: {
              left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'id', 'location'],
            },
          }}
          getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
          pageSizeOptions={[25, 50, 100]}
          checkboxSelection={false}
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
            noRowsOverlay: CustomNoRowsOverlay,
            noResultsOverlay: CustomNoResultOverlay,
          }}
          slotProps={{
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

      <Stack direction='row' gap={1} ml={2} alignItems='center' sx={{ mt: 1 }}>
        <Stack direction='row' alignItems='center' gap={0.5}>
          <SvgIcon sx={{ fontSize: '14px', color: 'text.secondary' }}>
            <FontAwesomeIcon icon={faPlus} />
          </SvgIcon>
          <Typography color='text.secondary' variant='subtitle2'>
            Add
          </Typography>
        </Stack>
        <TextField
          value={newMaintenanceRowsCount}
          onChange={e => setNewMaintenanceRowsCount(e.target.value)}
          onKeyPress={handleAddMaintenanceRows}
          sx={{
            flexGrow: 1,
            '&.MuiTextField-root .MuiInputBase-root:hover': {
              borderColor: 'neutral.200',
            },
            '& .MuiFormLabel-asterisk': {
              color: 'error.main',
            },
            '& .MuiInputBase-root': {
              overflow: 'hidden',
            },
            '& .MuiFilledInput-input': {
              paddingTop: '12px !important',
              paddingBottom: '10px !important',
            },
            maxWidth: '56px !important',
          }}
        />
        <Typography color='text.secondary' variant='subtitle2'>
          {rowsMaintenance.length} / 500 more rows at the bottom.
        </Typography>
      </Stack>
    </Stack>
  );
};
