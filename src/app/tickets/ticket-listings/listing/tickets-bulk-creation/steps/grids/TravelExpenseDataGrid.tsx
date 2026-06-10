'use client';

import React, { useState, FC } from 'react';
import {
  Avatar,
  Box,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  SvgIcon,
  TextField,
  Typography,
  useTheme,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/pro-light-svg-icons';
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
import type { TravelExpenseRowType, EditedCells } from '../../types';
import { tempRowsTravelExpense, travelFrom, travelTo } from '../../data/mock-data';
import { generateAvatarInitials } from '../../utils';

interface TravelExpenseDataGridProps {
  loading: boolean;
  density: GridDensity;
  onDensityChange: (density: GridDensity) => void;
  avatarBackgroundColors: AvatarBackgroundColor[];
  setEditedCells: React.Dispatch<React.SetStateAction<EditedCells>>;
  storedDateFormat: string;
}

export const TravelExpenseDataGrid: FC<TravelExpenseDataGridProps> = ({
  loading,
  density,
  onDensityChange,
  avatarBackgroundColors,
  setEditedCells,
  storedDateFormat,
}) => {
  const theme = useTheme();

  const [rowsTravelExpense, setRowsTravelExpense] = useState<TravelExpenseRowType[]>(tempRowsTravelExpense);
  const [newTravelExpenseRowsCount, setNewTravelExpenseRowsCount] = useState<number | string>(500 - tempRowsTravelExpense.length);

  const handleAddTravelExpenseRows = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter') {
      const numberOfRows = Number(newTravelExpenseRowsCount);

      if (isNaN(numberOfRows) || numberOfRows <= 0) {
        return;
      }

      const newTravelExpenseRows = Array.from({ length: numberOfRows }, (_, index) => ({
        id: rowsTravelExpense.length + index,
        employee: '',
        driver: '',
        date: '',
        travelFrom: 'Select City',
        travelTo: 'Select City',
      }));

      setRowsTravelExpense(prevRows => [...prevRows, ...newTravelExpenseRows]);

      setNewTravelExpenseRowsCount(500 - (rowsTravelExpense.length + numberOfRows));
    }
  };

  const renderEditInputCellRowsTravelExpense: GridColDef['renderCell'] = params => {
    return (
      <CustomAssigneeEditComponent
        {...params}
        assignedRows={rowsTravelExpense}
        setAssignedRows={setRowsTravelExpense}
        setEditedCells={setEditedCells}
        rowDataset={tempRowsTravelExpense}
        avatarBackgroundColors={avatarBackgroundColors}
        isSingleSelect={true}
      />
    );
  };

  const travelExpenseColumns: GridColDef[] = [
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
      field: 'employee',
      headerName: 'Employee',
      minWidth: 365,
      flex: 0.3,
      display: 'flex',
      editable: true,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              {'EMPLOYEE *'}
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={130} />
          ) : params.value ? (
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
                <Typography
                  variant={params.value === 'Select Employee' ? 'body2' : 'subtitle2'}
                  color={params.value === 'Select Employee' ? 'text.secondary' : 'text.primary'}
                >
                  {params.value}
                </Typography>
              </Stack>
            </Box>
          ) : (
            <Stack direction='row' alignItems='center' sx={{ height: '100%' }}>
              <Typography variant='body2' color='text.secondary'>
                Select Employee
              </Typography>
            </Stack>
          )}
        </>
      ),
      renderEditCell: renderEditInputCellRowsTravelExpense,
    },
    {
      field: 'driver',
      headerName: 'Driver',
      minWidth: 360,
      flex: 0.3,
      display: 'flex',
      editable: true,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              {'DRIIVER *'}
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={130} />
          ) : params.value ? (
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
            <Stack direction='row' alignItems='center' sx={{ height: '100%' }}>
              <Typography variant='body2' color='text.secondary'>
                Select Driver
              </Typography>
            </Stack>
          )}
        </>
      ),
      renderEditCell: renderEditInputCellRowsTravelExpense,
    },
    {
      field: 'travelFrom',
      headerName: 'Travel From',
      minWidth: 360,
      flex: 0.3,
      display: 'flex',
      editable: true,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              TRAVEL FROM *
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => {
        return <>{loading ? <Skeleton animation='wave' variant='rounded' width={80} /> : params.value}</>;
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
          {travelFrom.map(location => (
            <MenuItem key={location.id} value={location.name}>
              {location.name}
            </MenuItem>
          ))}
        </Select>
      ),
    },
    {
      field: 'travelTo',
      headerName: 'Travel To',
      minWidth: 360,
      flex: 0.3,
      display: 'flex',
      editable: true,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={80} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              TRAVEL To *
            </Typography>
          )}
        </>
      ),
      renderCell: (params: any) => {
        return <>{loading ? <Skeleton animation='wave' variant='rounded' width={80} /> : params.value}</>;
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
          {travelTo.map(location => (
            <MenuItem key={location.id} value={location.name}>
              {location.name}
            </MenuItem>
          ))}
        </Select>
      ),
    },
    {
      field: 'date',
      headerName: 'Date',
      minWidth: 360,
      flex: 0.3,
      display: 'flex',
      editable: true,
      renderHeader: () => (
        <>
          {loading ? (
            <Skeleton animation='wave' variant='rounded' width={120} />
          ) : (
            <Typography variant='subtitle2' fontWeight={600}>
              Date *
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
                Select Date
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
                field: 'date',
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
  ];

  return (
    <Stack sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ maxHeight: 'calc(100dvh - 142px)', flex: 1, overflow: 'auto' }}>
        <StyledDataGrid
          className='editableDrawerTables'
          rows={rowsTravelExpense}
          columns={travelExpenseColumns}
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
              left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'id', 'employee'],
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
          value={newTravelExpenseRowsCount}
          onChange={e => setNewTravelExpenseRowsCount(e.target.value)}
          onKeyPress={handleAddTravelExpenseRows}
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
          {rowsTravelExpense.length} / 500 more rows at the bottom.
        </Typography>
      </Stack>
    </Stack>
  );
};
