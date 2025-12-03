'use client';

import React, { useState, useEffect, ChangeEvent } from 'react';

import { Menu, MenuItem, Skeleton } from '@mui/material';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { GridColDef, GridRowSelectionModel } from '@mui/x-data-grid-pro';
import {
  StyledDataGrid,
  CustomNoRowsOverlay,
  CustomNoResultOverlay,
} from 'src/custom-components/reusable-functions/functions';
import {
  Box,
  Stack,
  Typography,
  Chip,
  IconButton,
  Card,
  Table,
  TableBody,
  TableRow,
  TableCell,
  Button,
  Autocomplete,
  Breadcrumbs,
  TextField,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsisStrokeVertical, faPlus, faCirclePlus } from '@fortawesome/pro-light-svg-icons';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { faChevronDown, faChevronUp } from '@fortawesome/pro-solid-svg-icons';
import { Scrollbar } from 'src/components/scrollbar';
import { useUI } from 'src/hooks/use-ui';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { useMounted } from 'src/hooks/use-mounted';
import { UiContextType } from 'src/contexts/ui';
import NavInfo from 'src/sections/dashboard/templates/nav-info';
import NextLink from 'next/link';
import { paths } from 'src/paths';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);

  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const loading = useLoadingDelay(1000);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const { showSnackbar } = useUI();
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
      field: 'partname',
      headerName: 'Part Name',
      minWidth: 250,
      flex: 0.3,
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
                Part Name
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={170} /> : params.value}</>,
    },
    {
      field: 'partnumber',
      headerName: 'Part #',
      minWidth: 200,
      flex: 0.3,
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
                Part #
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              width={170}
              animation="wave"
              variant="rounded"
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
              {params.value}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'specification',
      headerName: 'Specifications',
      minWidth: 300,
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
                Specifications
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
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                {params.value}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'qty',
      headerName: 'Quantity',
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
                width={200}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Quantity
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
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                {params.value}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'unitmeasurement',
      headerName: 'Unit of Measure',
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
                width={200}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Unit of Measure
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
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                {params.value}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'unitprice',
      headerName: 'Unit Price (USD)',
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
                width={200}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Unit Price (USD)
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
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                {params.value}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'cost',
      headerName: 'Cost (USD)',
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
                width={200}
              />
            ) : (
              <Typography
                variant="subtitle2"
                fontWeight={600}
              >
                Cost (USD)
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
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                {params.value}
              </Stack>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'location',
      headerName: 'Location',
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
                width={200}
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
            <Skeleton width={170} />
          ) : (
            <Box>
              <Stack
                direction="row"
                gap={1}
                alignItems="center"
              >
                {params.value}
              </Stack>
            </Box>
          )}
        </>
      ),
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
            <Skeleton
              width={30}
              height={30}
              animation="wave"
              variant="rounded"
            />
          ) : (
            <IconButton
              aria-label="project-menu"
              sx={{ width: '34px' }}
              onClick={(e) => {
                handleProjectBtn(e, params.row.id);
              }}
              disabled={mainGridSelectedRows.length > 1}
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
  const rows = [
    {
      id: 0,
      partname: 'Main Server Rack',
      partnumber: 'DC-RK-42U',
      specification: 'Standard 42U, 19" width, airflow panels',
      qty: 10,
      unitmeasurement: 'Units',
      unitprice: 1200,
      cost: 12000,
      location: '-',
    },
    {
      id: 1,
      partname: 'Fiber Backbone Cable',
      partnumber: 'DC-FB-144C',
      specification: '144-core single Mode Fiber',
      qty: 20,
      unitmeasurement: 'Meter',
      unitprice: 70,
      cost: 1400,
      location: 'FL04A',
    },
  ];
  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const showPagination = rows.length >= 100;
  const [mainGridSelectedRows, setMainGridSelectedRows] = React.useState<GridRowSelectionModel>([]);
  const [createDrawer, setCreateDrawer] = React.useState(false);

  const createDrawerOpen = () => {
    setCreateDrawer(true);
  };

  const createDrawerClose = () => {
    setCreateDrawer(false);
  };

  const [openManufacturerDrawer, setOpenManufacturerDrawer] = React.useState(false);

  const manufacturerDrawerOpen = () => {
    setOpenManufacturerDrawer(true);
  };
  const manufacturerDrawerClose = () => {
    setOpenManufacturerDrawer(false);
  };
  const handleManufacturerChange = (event: React.SyntheticEvent, newValue: any) => {
    setManufacturerValue(newValue);
  };

  const Manufacturer = [
    {
      id: 0,
      name: 'Nokia',
    },
    {
      id: 1,
      name: 'Ericsson',
    },
    {
      id: 2,
      name: 'Perkins',
    },
    {
      id: 3,
      name: 'Eltek',
    },
    {
      id: 4,
      name: 'Excide',
    },
    {
      id: 5,
      name: 'EnerSys',
    },
  ];
  const [partNumber, setPartNumber] = useState('');
  const [partName, setPartName] = useState('');
  const isManufacturerEnabled = Boolean(partNumber.trim() && partName.trim());
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const maxLength = 500;
  const [manufacturerValue, setManufacturerValue] = useState('');
  const [manufacturerList, setManufacturerList] = useState(Manufacturer);
  const [newManufacturerName, setNewManufacturerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [touchedFields, setTouchedFields] = useState({ name: false });
  const isAddButtonDisabled = !newManufacturerName.trim();
  const isCreateButtonDisabled =
    !partNumber.trim() || !partName.trim() || !manufacturerValue.trim();
  const [status, setStatus] = useState<'Draft' | 'In Review' | 'Approved' | 'Active' | 'Obsolete'>(
    'Draft'
  );

  const getStatusColors = (statusValue: string) => {
    switch (statusValue) {
      case 'Draft':
        return {
          backgroundColor: 'rgba(0, 0, 0, 0.08)', // light gray
          color: 'rgba(0, 0, 0, 0.6)', // dark gray text
        };
      case 'In Review':
        return {
          backgroundColor: 'rgba(247, 144, 9, 0.1)', // light orange
          color: '#F79009', // orange text
        };
      case 'Approved':
        return {
          backgroundColor: 'rgba(6, 174, 212, 0.1)', // light blue/cyan
          color: '#06AED4', // blue text
        };
      case 'Active':
        return {
          backgroundColor: 'rgba(16, 185, 129, 0.1)', // light green
          color: '#10B981', // green text
        };
      case 'Obsolete':
        return {
          backgroundColor: 'rgba(0, 0, 0, 0.08)', // light gray
          color: 'rgba(0, 0, 0, 0.6)', // dark gray text
        };
      default:
        return {
          backgroundColor: 'rgba(220, 0, 105, 0.1)',
          color: 'primary',
        };
    }
  };

  const handleDescriptionChange = (event: any) => {
    setDescription(event.target.value.slice(0, maxLength));
  };

  const handleAddressChange = (event: any) => {
    setAddress(event.target.value.slice(0, maxLength));
  };

  const handleOnChange = (value: string | ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const phoneValue = typeof value === 'string' ? value : value.target.value;
    setPhoneNumber(phoneValue);
  };

  const handleAddManufacturer = () => {
    if (newManufacturerName.trim()) {
      const newManufacturer = {
        id: manufacturerList.length,
        name: newManufacturerName,
      };
      setManufacturerList([...manufacturerList, newManufacturer]);
      setNewManufacturerName('');
    }
    manufacturerDrawerClose();
  };

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                  sx={{
                    '& .MuiBreadcrumbs-li': {
                      '& a': {
                        textDecoration: 'none',
                        fontWeight: 'normal',
                        color: 'text.primary',
                        fontSize: '20px',
                        '&:hover': {
                          textDecoration: 'underline',
                        },
                      },
                      '&:last-child': {
                        '& a': {
                          fontWeight: '700',
                          cursor: 'default',
                          '&:hover': {
                            textDecoration: 'none',
                          },
                        },
                      },
                    },
                  }}
                >
                  {/* <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.templates.assetTypes.index}
                    variant="h2"
                  >
                    Asset Type
                  </Link> */}
                  <NextLink href={paths.dashboard.templates.assetTypes.bom.index}>BOM</NextLink>
                  <NextLink href={''}>BOM Details</NextLink>
                </Breadcrumbs>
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
      <Card
        sx={{
          minHeight: 'calc(100vh - 80px)',
          position: 'relative',
          mt: 1,
        }}
      >
        <div style={{ height: 'calc(100vh - 80px)' }}>
          <StyledDataGrid
            rows={rows}
            columns={columns}
            className="editableDrawerTables"
            density="standard"
            sx={dataGridStylesListView}
            pagination={showPagination}
            initialState={{
              columns: {
                columnVisibilityModel: {
                  location: false,
                },
              },
              pagination: {
                paginationModel: {
                  pageSize: 100,
                },
              },
            }}
            slots={{
              toolbar: CustomToolbar,
              noRowsOverlay: CustomNoRowsOverlay,
              noResultsOverlay: CustomNoResultOverlay,
            }}
            slotProps={{
              panel: {
                anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                placement: 'bottom-end',
              },
              toolbar: {
                setFilterButtonEl,
                setColumnsButtonEl,
                setFilterActive,
                loadingState: loading,
                showCreateButton: true,
                buttonText: 'Add',
                singleButtonIcon: faPlus,
                onCreateButtonClick: () => {
                  createDrawerOpen();
                },
                RowSelectionModel: rowSelectionModel,
                showCustomMenuButton: false,
                onTrashButtonClick: () => {
                  showSnackbar('error', 'BOM has been deleted!');
                },
                showEllipsisButton: false,
                menuItems: [
                  {
                    text: 'Change Description',
                    onClick: () => {
                      handleClose();
                    },
                  },
                ],
                showEllipsisMenuButton: false,
                showFilterButton: false,
                showColumnsButton: true,
                showDensitySelector: false,
                showExportButton: false,
                toolbarSwitchView: (
                  <CustomMenuButton
                    buttonText={
                      <>
                        <Chip
                          sx={{
                            ...getStatusColors(status),
                          }}
                          size="small"
                          label={
                            <Typography
                              variant="caption"
                              sx={{
                                color: getStatusColors(status).color,
                              }}
                            >
                              {status}
                            </Typography>
                          }
                        />
                      </>
                    }
                    buttonVariant="text"
                    endIcon={faChevronDown}
                    menuItems={[
                      {
                        title: 'In Review',
                        onClick: () => {
                          setStatus('In Review');
                        },
                      },
                      {
                        title: 'Approved',
                        onClick: () => {
                          setStatus('Approved');
                        },
                      },
                      {
                        title: 'Active',
                        onClick: () => {
                          setStatus('Active');
                        },
                      },
                      {
                        title: 'Obsolete',
                        onClick: () => {
                          setStatus('Obsolete');
                        },
                      },
                    ]}
                  />
                ),
              },
              columnsPanel: {
                sx: {
                  [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                    {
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
            onRowSelectionModelChange={(newRowSelectionModel) => {
              {
                newRowSelectionModel.length > 0
                  ? setRowSelectionModel(true)
                  : setRowSelectionModel(false);
                setMainGridSelectedRows(newRowSelectionModel);
              }
            }}
          />
        </div>
      </Card>

      <Menu
        id="project-menu"
        anchorEl={anchorProjectBtn}
        open={Boolean(anchorProjectBtn)}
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
          }}
        >
          Edit
        </MenuItem>
        <MenuItem
          onClick={() => {
            handleClose();
            showSnackbar('error', 'Part Definition has been deleted!');
          }}
        >
          Delete
        </MenuItem>
      </Menu>

      <CustomDrawer
        isOpen={createDrawer}
        onClose={createDrawerClose}
        title={'BOM-001'}
        subTitle={'Add Material'}
        drawerWidth={'50vw'}
        actionButton={
          <>
            <Button
              onClick={() => {
                setCreateDrawer(false);
              }}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                setCreateDrawer(false);
              }}
              color="primary"
              variant="contained"
            >
              Add
            </Button>
          </>
        }
        content={
          <Scrollbar sx={{ maxHeight: 'calc(100vh - 120px)' }}>
            <Stack
              mt={1}
              pr={1}
            >
              <Table
                className="editable-tasks-drawer noRowBorders standardPadding"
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
                      Part Name <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <TextField
                        placeholder="Part Name"
                        fullWidth
                        value={partName}
                        onChange={(e) => setPartName(e.target.value)}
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
                            paddingTop: '16px !important',
                            paddingBottom: '14px !important',
                          },
                          mb: 1,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      Part # <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <TextField
                        placeholder="Part Number"
                        fullWidth
                        value={partNumber}
                        onChange={(e) => setPartNumber(e.target.value)}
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
                            paddingTop: '16px !important',
                            paddingBottom: '14px !important',
                          },
                          mb: 1,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Specifications</TableCell>
                    <TableCell>
                      <TextField
                        className="no-label-textarea-field"
                        placeholder="Add Specifications"
                        fullWidth
                        multiline={true}
                        rows={3}
                        inputProps={{
                          maxLength: 500,
                        }}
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
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      Quantity <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <TextField
                        fullWidth
                        placeholder="Quantity"
                        type="number"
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
                            paddingTop: '16px !important',
                            paddingBottom: '14px !important',
                          },
                          mb: 1,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      Unit of Measure <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <Autocomplete
                        options={[
                          'Units',
                          'Meters',
                          'Kilograms',
                          'Grams',
                          'Liters',
                          'Gallons',
                          'Cups',
                          'Pounds',
                          'Ounces',
                          'Inches',
                          'Feet',
                          'Yards',
                          'Miles',
                          'Centimeters',
                          'Kilometers',
                        ]}
                        fullWidth
                        placeholder="Unit of Measure"
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            placeholder="Unit of Measure"
                            sx={{ flexGrow: 1 }}
                            className="no-label-autocomplete-field"
                          />
                        )}
                        sx={{
                          flexGrow: 1,
                          '&.MuiTextField-root .MuiInputBase-root:hover': {
                            borderColor: 'neutral.200',
                          },
                          '& .MuiFormLabel-asterisk': {
                            color: 'error.main',
                          },
                          '& .MuiInputBase-root': {
                            paddingBottom: '8px',
                            paddingTop: '8px',
                          },
                          mb: 1,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      Unit Price (USD) <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <TextField
                        fullWidth
                        placeholder="Unit Price"
                        type="number"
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
                            paddingTop: '16px !important',
                            paddingBottom: '14px !important',
                          },
                          mb: 1,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      Cost (USD) <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <TextField
                        fullWidth
                        placeholder="Cost"
                        type="number"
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
                            paddingTop: '16px !important',
                            paddingBottom: '14px !important',
                          },
                          mb: 1,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Location</TableCell>
                    <TableCell>
                      <Autocomplete
                        options={['FL04A', 'SC105E', 'GA01A']}
                        fullWidth
                        placeholder="Location"
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            placeholder="Location"
                            sx={{ flexGrow: 1 }}
                            className="no-label-autocomplete-field"
                          />
                        )}
                        sx={{
                          flexGrow: 1,
                          '&.MuiTextField-root .MuiInputBase-root:hover': {
                            borderColor: 'neutral.200',
                          },
                          '& .MuiFormLabel-asterisk': {
                            color: 'error.main',
                          },
                          '& .MuiInputBase-root': {
                            paddingBottom: '8px',
                            paddingTop: '8px',
                          },
                          mb: 1,
                        }}
                      />
                    </TableCell>
                  </TableRow>

                  {/* <TableRow>
                    <TableCell>
                      Manufacturer <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <Stack
                        direction="row"
                        spacing={2}
                        alignItems="center"
                        sx={{
                          width: '100%',
                        }}
                      >
                        <Autocomplete
                          options={manufacturerList.map((type) => type.name)}
                          className="no-label-autocomplete-field"
                          value={manufacturerValue}
                          onChange={handleManufacturerChange}
                          disabled={!isManufacturerEnabled}
                          sx={{ flexGrow: 1 }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              placeholder="Manufacturer"
                              sx={{ flexGrow: 1 }}
                            />
                          )}
                        />

                        <Link
                          color="primary"
                          sx={{ cursor: 'pointer', whiteSpace: 'nowrap', fontSize: '30px' }}
                          onClick={manufacturerDrawerOpen}
                        >
                          <FontAwesomeIcon icon={faCirclePlus} />
                        </Link>
                      </Stack>
                    </TableCell>
                  </TableRow> */}
                </TableBody>
              </Table>
            </Stack>
          </Scrollbar>
        }
      />
    </>
  );
};

export default Page;
