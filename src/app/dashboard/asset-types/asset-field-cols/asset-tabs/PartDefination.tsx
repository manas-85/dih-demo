import React, { useState, ChangeEvent } from 'react';

import { FormPills } from './FormPills';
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
  Link,
  Card,
  Table,
  TableBody,
  TableRow,
  TableCell,
  Button,
  Autocomplete,
  TextField,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsisStrokeVertical, faPlus, faCirclePlus } from '@fortawesome/pro-light-svg-icons';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { Scrollbar } from 'src/components/scrollbar';
import { useUI } from 'src/lib/hooks/use-ui';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import MuiPhoneNumber from 'mui-phone-number';

export const PartDefination = () => {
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
      field: 'partnumber',
      headerName: 'Part Number',
      minWidth: 240,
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
                Part Number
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
              <Link href={''}>{params.value}</Link>
              {params.row.status && (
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
              )}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'partname',
      headerName: 'Part Name',
      minWidth: 400,
      flex: 0.6,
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
      field: 'manufacturer',
      headerName: 'Manufacturer',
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
                Manufacturer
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
      field: 'description',
      headerName: 'Description',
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
                Description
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
      partnumber: 'BBU-4729',
      partname: 'Baseband Unit',
      manufacturer: 'Ericsson',
      description: '6 slot -48VDC with CPRI',
    },
    {
      id: 1,
      partnumber: 'BBU-3920',
      partname: 'BBU3600',
      manufacturer: 'Ericsson',
      description: 'LTE TDD BBU Operating Temperature: -10℃~+55℃',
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
  return (
    <>
      {/* <FormPills canAddNewChip={false} /> */}

      <Card
        sx={{
          minHeight: 'calc(100vh - 126px)',
          position: 'relative',
          mt: 2,
          marginLeft: 2,
          marginRight: 2,
        }}
      >
        <div style={{ height: 'calc(100vh - 126px)' }}>
          <StyledDataGrid
            rows={rows}
            columns={columns}
            className="editableDrawerTables"
            density="standard"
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
              noRowsOverlay: CustomNoRowsOverlay,
              noResultsOverlay: CustomNoResultOverlay,
            }}
            slotProps={{
              panel: {
                anchorEl: anchorProjectBtn,
              },
              toolbar: {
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
                  showSnackbar('error', 'Part Definition has been deleted!');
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
                showColumnsButton: false,
                showDensitySelector: false,
                showExportButton: false,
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
        title={'Part Definition'}
        subTitle={'Create Part Definition'}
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
              disabled={isCreateButtonDisabled}
            >
              Create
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
                  </TableRow>
                  <TableRow>
                    <TableCell>Description</TableCell>
                    <TableCell>
                      <TextField
                        fullWidth
                        placeholder="Description"
                        className="no-label-textarea-field"
                        value={description}
                        onChange={handleDescriptionChange}
                        inputProps={{
                          maxLength: maxLength,
                        }}
                        multiline={true}
                        rows={3}
                        disabled={!isManufacturerEnabled}
                        helperText={`${description.length}/${maxLength}`}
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
                        }}
                      />
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Stack>
          </Scrollbar>
        }
      />
      {/* <CustomDrawer
        isOpen={openManufacturerDrawer}
        onClose={manufacturerDrawerClose}
        title={'Manufacturer'}
        subTitle={'Add Manufacturer'}
        contentPadding={0}
        drawerWidth="50vw"
        actionButton={
          <>
            <Button
              onClick={manufacturerDrawerClose}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddManufacturer}
              variant="contained"
              disabled={isAddButtonDisabled}
            >
              Add
            </Button>
          </>
        }
        content={
          <Stack
            spacing={2}
            sx={{ p: 5 }}
          >
            <TextField
              label="Name"
              required
              fullWidth
              value={newManufacturerName}
              onChange={(e) => {
                setNewManufacturerName(e.target.value);
                setTouchedFields({ ...touchedFields, name: true });
              }}
              error={touchedFields.name && !newManufacturerName.trim()}
            />
            <TextField
              label="Identity #"
              fullWidth
            />
            <MuiPhoneNumber
              defaultCountry={'us'}
              value={phoneNumber}
              onChange={handleOnChange}
              disableAreaCodes={true}
              dropdownClass="phone-dropdown"
              label="Phone Number"
              variant="filled"
              fullWidth
              required
            />
            <TextField
              label="Email"
              fullWidth
            />
            <TextField
              label="Address"
              value={address}
              onChange={handleAddressChange}
              multiline
              rows={4}
              fullWidth
              helperText={`${address.length}/${maxLength}`}
              inputProps={{
                maxLength: maxLength,
              }}
            />
          </Stack>
        }
      /> */}
    </>
  );
};
