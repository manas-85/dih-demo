'use client';
import {
  Box,
  Card,
  Menu,
  MenuItem,
  Stack,
  Avatar,
  Autocomplete,
  TextField,
  Typography,
} from '@mui/material';
import { SeverityPill } from 'src/components/severity-pill';
import React, { useState, useEffect } from 'react';
import { useDialog } from 'src/hooks/use-dialog';
import { TaskDetailsDrawer } from 'src/sections/dashboard/locations/task-details-drawer';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import { UiContextType } from 'src/contexts/ui';
import { GridColDef } from '@mui/x-data-grid-pro';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { rows } from 'src/app/dashboard/locations/table-data/tasks';
import Link from '@mui/material/Link';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  convertHexToRGBA,
  stringAvatar,
  formatCustomCompleteDate,
  formatCustomTime,
} from 'src/custom-components/reusable-functions/functions';
import {
  AvatarBackgroundColor,
  getColorByIndex,
  getLighterColorByIndex,
} from 'src/custom-components/avatar-background-color/avatarBgColor';

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const TaskDetailsDialog = useDialog();

  // Function to generate avatar initials
  const generateAvatarInitials = (name: any) => {
    if (name) {
      const nameParts = name.split(' ');
      return nameParts
        .map((part: any) => {
          if (part.trim()) {
            return part[0].toUpperCase();
          }
          return '';
        })
        .join('');
    }
    return '';
  };

  const renderOption = ({ key, ...props }: any, rows: any) => (
    <li
      key={key}
      {...props}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
      >
        <Avatar
          sx={{
            width: 24,
            height: 24,
            backgroundColor:
              avatarBackgroundColors.find((color) => color.id === rows.id)?.color || '#FFFFFF',
          }}
        >
          {generateAvatarInitials(rows.createdBy)}
        </Avatar>
        <Typography>{rows.createdBy}</Typography>
      </Stack>
    </li>
  );

  const columns: GridColDef[] = [
    {
      field: 'label',
      headerName: 'Task ID',
      minWidth: 150,
      flex: 0.2,
      display: 'flex',
      renderCell: (params: any) => (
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
      ),
    },
    {
      field: 'type',
      headerName: 'Type',
      editable: false,
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
    },
    {
      field: 'project',
      headerName: 'Project',
      editable: false,
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
    },
    {
      field: 'tag',
      headerName: 'Status',
      type: 'string',
      editable: false,
      minWidth: 110,
      flex: 0.3,
      display: 'flex',
      renderCell: (params: any) => {
        let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
        switch (params.value) {
          case 'Completed':
            color = 'success';
            break;
          case 'In-Progress':
            color = 'info';
            break;
          case 'Draft':
            color = 'primary';
            break;
          case 'Rejected':
            color = 'error';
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
                  : convertHexToRGBA(theme.palette[color].main, params.row.statusBgOpacity),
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
      field: 'createdBy',
      headerName: 'Assignee',
      sortable: false,
      minWidth: 90,
      flex: 0.4,
      editable: true,
      display: 'flex',
      renderCell: (params: any) => (
        <>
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
        </>
      ),
      renderEditCell: (params: any) => (
        <Autocomplete
          options={rows}
          sx={{ width: '100%' }}
          getOptionLabel={(item) => item.createdBy} // accessing createdBy property from each item
          // defaultValue={assigneeItems[1]}
          defaultValue={rows[1]}
          isOptionEqualToValue={(option, value) => option.id === value.id}
          renderOption={renderOption}
          renderInput={(params) => (
            <TextField
              {...params}
              // label="Collaborator"
            />
          )}
          renderTags={(value, getTagProps) =>
            value.map((item, index) => (
              <div
                key={index}
                style={{ display: 'flex', alignItems: 'center' }}
              >
                <Avatar
                  sx={{
                    width: '25px',
                    height: '25px',
                    fontSize: '12px',
                  }}
                >
                  {generateAvatarInitials(item.createdBy)}
                </Avatar>
                {params.value}
              </div>
            ))
          }
        />
      ),
    },
    {
      field: 'date',
      headerName: 'Due Date & Time',
      editable: false,
      minWidth: 150,
      flex: 0.3,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          <Box>
            {formatCustomCompleteDate(params.value, storedDateFormat)} -{' '}
            {formatCustomTime(params.row.time, storedTimeFormat)}
          </Box>
        </>
      ),
    },
  ];
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const showPagination = rows.length >= 100; // Determine if pagination should be shown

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

  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);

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
          title="Tasks"
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent]);
  return (
    <>
      <Box
        sx={{
          flexGrow: 1,
          mt: 2,
        }}
      >
        <Card>
          <div style={{ height: 'calc(100vh - 127px)' }}>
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
                sorting: { sortModel: [{ field: 'date', sort: 'desc' }] },
              }}
              disableVirtualization
              getRowClassName={(params) => `super-app-theme--${params.row.status}`}
              pageSizeOptions={[25, 50, 100]}
              checkboxSelection={true}
              disableRowSelectionOnClick
              disableAggregation
              disableRowGrouping
              slots={{
                toolbar: () => (
                  <CustomToolbar
                    showCustomMenuButton2={true}
                    showEllipsisButton={true}
                    showEllipsisMenuButton={false}
                    menuItems={[
                      {
                        text: 'Change Status',
                        onClick: () => {
                          handleClose();
                        },
                      },
                      {
                        text: 'Change Due Date',
                        onClick: () => {
                          handleClose();
                        },
                      },
                    ]}
                    RowSelectionModel={rowSelectionModel}
                    showCreateButton={true}
                    buttonText="Create"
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
        </Menu>
      </Box>

      <TaskDetailsDrawer
        onClose={TaskDetailsDialog.handleClose}
        open={TaskDetailsDialog.open}
      />
    </>
  );
};

export default Page;
