import { faExclamationCircle, faInfoCircle } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Card, CardContent, Grid, Stack, SvgIcon, Typography } from '@mui/material';
import { GridColDef, GridDensity } from '@mui/x-data-grid-pro';
import React, { FC } from 'react';
import { Scrollbar } from 'src/components/scrollbar';
import { StyledDataGrid } from 'src/custom-components/reusable-functions/functions';
import { CustomToolbarDrawer } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar-drawers';
import {
  dataGridStylesListView,
  dataGridStylesDrawerListView,
  dataGridStylesDrawerFullpage,
} from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { blue, green, indigo, purple, success, info, warning, error } from 'src/theme/colors';
import { locationRows } from 'src/app/dashboard/locations/table-data/locations';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';

interface AssetsAssignDrawerProps {
  onClose?: () => void;
  onUpdate?: () => void;
  open?: boolean;
  title?: string;
}

const rows = [
  {
    id: 0,
    requestID: 'MR00042',
    origin: 'FL04A',
    destination: 'GA104D',
    status: 'Awaiting Approval',
    createdBy: 'Eva Wilson',
  },
  {
    id: 1,
    requestID: 'MR00058',
    origin: 'FL04A',
    destination: 'PA106D',
    status: 'Arrived',
    createdBy: 'Sara Miller',
  },
];

const AssetsAssignDrawer: FC<AssetsAssignDrawerProps> = (props) => {
  const { onClose,onUpdate, open = false, title = 'Locations' } = props;
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

  const columns: GridColDef[] = [
    {
      field: 'requestID',
      headerName: 'Request ID',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
    },
    {
      field: 'origin',
      headerName: 'Origin',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
    },
    {
      field: 'destination',
      headerName: 'Destination',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
    },
    {
      field: 'status',
      headerName: 'Status',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
    },
    {
      field: 'createdBy',
      headerName: 'Created By',
      minWidth: 100,
      flex: 0.1,
      display: 'flex',
    },
  ];

  return (
    <>
      <CustomDrawer
        isOpen={open}
        onClose={onClose}
        drawerWidth={800}
        contentPadding={0}
        title={title}
        subTitle={'Update Move Request'}
        content={
          <Grid
            p={2}
            sx={{
              padding: '16px !important',
              backgroundColor: (theme) =>
                theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
            }}
          >
            <Stack gap={2}>
              <Card>
                <CardContent
                  sx={{
                    padding: '16px !important',
                    backgroundColor: (theme) =>
                      theme.palette.mode === 'dark' ? 'neutral.700' : '#EBEEFE',
                  }}
                >
                  <Stack
                    direction="row"
                    gap={0.5}
                  >
                    <SvgIcon
                      sx={{
                        color: '#6366F1',
                        height: '20px',
                        width: '20px',
                        position: 'relative',
                        top: '4px',
                      }}
                    >
                      <FontAwesomeIcon icon={faInfoCircle} />
                    </SvgIcon>
                    <Typography variant="caption">
                      Selected assets can only be added to Move Requests which are &quot;Awaiting
                      Approval&quot; on its Origin Location. Search & select a single request
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>
              <Card>
                <CardContent
                  sx={{
                    padding: '16px !important',
                    backgroundColor: (theme) =>
                      theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                  }}
                >
                  <div style={{ maxHeight: 'calc(100vh - 236px)', margin: '0 -16px' }}>
                    <StyledDataGrid
                      rows={rows}
                      columns={columns}
                      density={density}
                      onDensityChange={(newDensity) => setDensity(newDensity)}
                      sx={dataGridStylesDrawerListView}
                      getRowClassName={(params) => `super-app-theme--${params.row.status}`}
                      disableRowSelectionOnClick
                      disableAggregation
                      disableRowGrouping
                      disableVirtualization
                      slots={{
                        toolbar: () => (
                          <CustomToolbarDrawer
                            showCustomMenuButton={false}
                            showEllipsisMenuButton={false}
                            showEllipsisButton={false}
                            showCustomMenuButtonOnClick={false}
                            showTrashButton={false}
                            showColumnsButton={false}
                            showDensitySelector={false}
                            showExportButton={false}
                            showFilterButton={false}
                          />
                        ),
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
                    />
                  </div>
                </CardContent>
              </Card>
            </Stack>
          </Grid>
        }
        actionButton={
          <>
            <Button
              onClick={onClose}
              variant="text"
            >
              Cancel
            </Button>
            <Button
              onClick={onUpdate}
              variant="contained"
            >
              Update
            </Button>
          </>
        }
      />
    </>
  );
};

export default AssetsAssignDrawer;
