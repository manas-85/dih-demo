'use client';

import React, { ElementRef, useEffect, useState, useCallback } from 'react';
import {
  faEllipsisStrokeVertical,
  faFileExport,
  faPlus,
  faTableColumns,
  faTrash,
} from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import CloseIcon from '@mui/icons-material/Close';
import {
  Button,
  Card,
  DialogActions,
  DialogContent,
  DialogTitle,
  Drawer,
  Grid,
  Menu,
  MenuItem,
  Typography,
  FormGroup,
  FormControl,
  FormControlLabel,
  Switch,
  OutlinedInput,
  InputLabel,
  Select,
  InputAdornment,
  SvgIcon,
  IconButton,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Checkbox,
  Chip,
  Skeleton,
  Divider,
  Table,
  TableBody,
  TableRow,
  TableCell,
  TextField,
  Autocomplete,
} from '@mui/material';
import { Box, Stack } from '@mui/system';
import { useRouter } from 'src/hooks/use-router';
import {
  DataGridPro,
  GridColDef,
  GridRowSelectionModel,
  GridToolbarColumnsButton,
  GridToolbarContainer,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarFilterButton,
  GridToolbarQuickFilter,
  gridClasses,
} from '@mui/x-data-grid-pro';
import Link from 'next/link';
import { Scrollbar } from 'src/components/scrollbar';
import { UiContextType } from 'src/contexts/ui';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import NavInfo from 'src/sections/dashboard/templates/nav-info';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
  StyledDataGrid,
  CustomNoRowsOverlay,
  CustomNoResultOverlay,
  convertHexToRGBA,
  stringAvatar,
} from 'src/custom-components/reusable-functions/functions';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { SeverityPill } from 'src/components/severity-pill';
import { paths } from 'src/paths';
import type { PaletteColor } from '@mui/material/styles/createPalette';

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const { showSnackbar } = useUI();
  const loading = useLoadingDelay(1000);

  // Define createFromOptions before useState hooks that use it
  const createFromOptions = [
    { value: 'basebandunit', label: 'Base Band Unit' },
    { value: 'rectifier', label: 'Rectifier' },
    { value: 'microwave', label: 'Microwave' },
  ];

  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const [createDrawer, setCreateDrawer] = React.useState(false);
  const router = useRouter();
  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);
  const [isDescriptionValue, setDescriptionValue] = useState<string>('');
  const [isMaxLength, setMaxLength] = useState<number>(500);
  const [categories, setCategories] = useState<string[]>([]);
  const [newCategory, setNewCategory] = useState<string>('');
  const [enableCategories, setEnableCategories] = useState<boolean>(true);
  const [typeName, setTypeName] = useState<string>('');
  const [formType, setFormType] = useState<string>('empty');
  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const [createFromValue, setCreateFromValue] = useState<string>('emptyform');
  const [isPrefixValue, setPrefixValue] = useState<string>('');
  const [autocompleteInputValue, setAutocompleteInputValue] = useState<string>('');
  const [createFromOptionsState, setCreateFromOptionsState] =
    useState<typeof createFromOptions>(createFromOptions);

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
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

  const handleAddCategory = () => {
    if (newCategory.trim() && !categories.includes(newCategory.trim())) {
      setCategories([...categories, newCategory.trim()]);
      setNewCategory('');
    }
  };

  const handleRemoveCategory = (categoryToRemove: string) => {
    setCategories(categories.filter((category) => category !== categoryToRemove));
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter') {
      handleAddCategory();
    }
  };
  const columns: GridColDef[] = [
    {
      field: 'Name',
      headerName: 'Name',
      minWidth: 300,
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
                NAME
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
              <Link href={paths.dashboard.templates.assetTypes.bom.bomFlow.index}>
                {params.value}
              </Link>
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
      field: 'Category',
      headerName: 'Type',
      minWidth: 180,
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
                Type
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={170} /> : params.value}</>,
    },
    {
      field: 'description',
      headerName: 'Description',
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
            <Box
              sx={{
                width: '100%',
                textOverflow: 'ellipses',
                overflow: 'hidden',
                whiteSpace: 'no-wrap',
              }}
            >
              {params.value}
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      minWidth: 160,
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
                STATUS
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success' | 'neutral';
        switch (params.value) {
          case 'Active':
            color = 'success';
            break;
          case 'Draft':
            color = 'neutral';
            break;
          case 'In Review':
            color = 'warning';
            break;
          case 'Approved':
            color = 'info';
            break;
          default:
            color = 'secondary';
        }

        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={80}
              />
            ) : (
              <SeverityPill
                sx={(theme) => {
                  let colorValue: string;
                  if (color === 'neutral') {
                    colorValue = theme.palette.neutral[500];
                  } else {
                    colorValue = (theme.palette[color] as PaletteColor).main;
                  }

                  return {
                    color: colorValue,
                    backgroundColor:
                      theme.palette.mode === 'dark'
                        ? 'transparent'
                        : convertHexToRGBA(colorValue, 0.2),
                    borderColor: colorValue,
                    borderStyle: 'solid',
                    borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                  };
                }}
              >
                {params.value}
              </SeverityPill>
            )}
          </>
        );
      },
    },
    {
      field: 'CreatedBy',
      headerName: 'Created By',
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
              <Stack
                direction="row"
                gap={1}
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
      field: 'LastUpdate',
      headerName: 'Last Modified',
      minWidth: 350,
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
                LAST Modified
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
            <Stack
              direction="row"
              gap={1}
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
                {...stringAvatar(params.row.CreatedBy)}
              />
              {params.row.CreatedBy} | {params.value}
            </Stack>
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

  const formTypes = [
    { value: 'category', label: 'Asset Category' },
    { value: 'movement', label: 'Asset Movement' },
  ];

  const rows = [
    {
      id: 0,
      Name: 'Data Center Core Infrastructure',
      Category: 'Infrastructure',
      description:
        'Core setup including structural, network backbone, power redundancy and cable trays',
      CreatedBy: 'David Taylor',
      LastUpdate: 'November 22, 2024',
      status: 'Draft',
    },
    {
      id: 1,
      Name: 'Server & Compute Hardware',
      Category: 'Hardware',
      description: 'UPS system, diesel generator, automatic transfer switch, PDUs',
      CreatedBy: 'Sarah Paul',
      LastUpdate: 'November 27, 2025',
      status: 'In Review',
    },
    {
      id: 2,
      Name: 'Network & Security Infrastructure',
      Category: 'Infrastructure',
      description: 'Firewalls, core switches, access switches, patch panels, structured cabling',
      CreatedBy: 'Michael Chen',
      LastUpdate: 'October 12, 2025',
      status: 'Approved',
    },
    {
      id: 3,
      Name: 'Cooling & HVAC System',
      Category: 'Mechanical',
      description:
        'Precision cooling units, CRAC/CRAH systems, chilled water piping, temperature sensors',
      CreatedBy: 'David Taylor',
      LastUpdate: 'December 18, 2025',
      status: 'Active',
    },
    {
      id: 4,
      Name: 'Backup Power System',
      Category: 'Electrical',
      description: 'Battery banks, rectifiers, power distribution units, transfer panels',
      CreatedBy: 'Carlos Mendes',
      LastUpdate: 'November 10, 2025',
      status: 'Active',
    },
    {
      id: 5,
      Name: 'Rack Mount Accessories',
      Category: 'Hardware',
      description: 'Cable managers, shelves, rack rails, airflow management panels',
      CreatedBy: 'Sarah Paul',
      LastUpdate: 'October 5, 2025',
      status: 'Approved',
    },
  ];

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const showPagination = rows.length >= 100; // Determine if pagination should be shown
  const [mainGridSelectedRows, setMainGridSelectedRows] = React.useState<GridRowSelectionModel>([]);

  useEffect(() => {
    if (formType === 'empty') {
      setCreateFromValue('emptyform');
    }
    const initialColors = rows.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
    if (isMounted()) {
      setComponent(
        <NavInfo
          title="Asset Type"
          showProjectInfo={false}
          subTitle="Fundamental infrastructure components configured and managed within the platform"
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <Card
        sx={{
          minHeight: 'calc(100vh - 138px)',
          position: 'relative',
        }}
      >
        <div style={{ height: 'calc(100vh - 126px)' }}>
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
                  [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
                    {
                      display: 'none',
                    },
                  /* [`& .MuiDataGrid-columnsManagementFooter .MuiFormControlLabel-root`]: {
                    display: 'none',
                  }, */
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
      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faTrash}
        iconBackgroundColor="#FF1100"
        title={'Delete Asset Template ?'}
        content={'Are you sure you want to delete this Asset Template?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('error', 'Asset Template has been Deleted!');
          setDialogOpen(false);
        }}
      />

      <CustomDrawer
        isOpen={createDrawer}
        onClose={() => setCreateDrawer(false)}
        title={'BOM'}
        subTitle={'Create BOM'}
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
                showSnackbar('success', 'BOM has been Created!');
                router.push(paths.dashboard.templates.assetTypes.bom.bomFlow.index);
              }}
              color="primary"
              variant="contained"
            >
              Create
            </Button>
          </>
        }
        content={
          <Scrollbar sx={{ maxHeight: 'calc(100vh - 116px)' }}>
            <Stack p={'2px'}>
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
                      <Typography>BOM Name</Typography>
                    </TableCell>
                    <TableCell>
                      <TextField
                        type="text"
                        placeholder="BOM Name"
                        value={typeName}
                        onChange={(e) => setTypeName(e.target.value)}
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
                    <TableCell>
                      <Typography>
                        Type <sup className="required-asterisk">*</sup>
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Autocomplete
                        freeSolo
                        fullWidth
                        inputValue={autocompleteInputValue}
                        onInputChange={(_, newInputValue) => {
                          setAutocompleteInputValue(newInputValue);
                        }}
                        options={createFromOptionsState.map((type) => type.label)}
                        filterOptions={(options, { inputValue }) => {
                          const filtered = options.filter((option) =>
                            option.toLowerCase().includes(inputValue.toLowerCase())
                          );

                          // If there's input and no matches, add "Add [value]" option
                          if (inputValue && filtered.length === 0 && inputValue.trim() !== '') {
                            return [`__ADD__${inputValue}`];
                          }

                          return filtered;
                        }}
                        value={
                          createFromValue === 'emptyform'
                            ? ''
                            : createFromOptionsState.find((type) => type.value === createFromValue)
                                ?.label || createFromValue
                        }
                        onChange={(_, newValue) => {
                          if (!newValue) {
                            setCreateFromValue('emptyform');
                            setAutocompleteInputValue('');
                            return;
                          }

                          // Check if it's the "Add" option
                          if (typeof newValue === 'string' && newValue.startsWith('__ADD__')) {
                            const newTypeValue = newValue.replace('__ADD__', '');

                            setCreateFromOptionsState((prev) => {
                              const exists = prev.some(
                                (opt) =>
                                  opt.label.toLowerCase() === newTypeValue.toLowerCase().trim()
                              );
                              if (exists) {
                                return prev;
                              }
                              return [
                                ...prev,
                                {
                                  value: newTypeValue,
                                  label: newTypeValue,
                                },
                              ];
                            });

                            setCreateFromValue(newTypeValue);
                            setAutocompleteInputValue(newTypeValue);
                            return;
                          }

                          const matchedOption = createFromOptionsState.find(
                            (type) => type.label === newValue
                          );

                          if (matchedOption) {
                            setCreateFromValue(matchedOption.value);
                            setAutocompleteInputValue(matchedOption.label);
                          } else {
                            // New value typed by user (not yet in options) -> add to options
                            const newTypeValue = String(newValue);

                            setCreateFromOptionsState((prev) => {
                              const exists = prev.some(
                                (opt) =>
                                  opt.label.toLowerCase() === newTypeValue.toLowerCase().trim()
                              );
                              if (exists) {
                                return prev;
                              }
                              return [
                                ...prev,
                                {
                                  value: newTypeValue,
                                  label: newTypeValue,
                                },
                              ];
                            });

                            setCreateFromValue(newTypeValue);
                            setAutocompleteInputValue(newTypeValue);
                          }
                        }}
                        getOptionLabel={(option) => {
                          if (typeof option === 'string' && option.startsWith('__ADD__')) {
                            return option.replace('__ADD__', '');
                          }
                          return option;
                        }}
                        renderOption={(props, option) => {
                          if (typeof option === 'string' && option.startsWith('__ADD__')) {
                            const newTypeValue = option.replace('__ADD__', '');
                            return (
                              <Box
                                component="li"
                                {...props}
                                key={option}
                                sx={{ p: 0 }}
                              >
                                <Button
                                  fullWidth
                                  startIcon={<FontAwesomeIcon icon={faPlus} />}
                                  sx={{
                                    justifyContent: 'flex-start',
                                    textTransform: 'none',
                                    px: 2,
                                    py: 1.5,
                                    color: 'primary.main',
                                    '&:hover': {
                                      backgroundColor: 'action.hover',
                                    },
                                  }}
                                >
                                  Add "{newTypeValue}"
                                </Button>
                              </Box>
                            );
                          }
                          return (
                            <Box
                              component="li"
                              {...props}
                              key={option}
                            >
                              <Typography>{option}</Typography>
                            </Box>
                          );
                        }}
                        sx={{
                          '&.Mui-disabled .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#E5E7EB',
                          },
                          '& .MuiInputBase-root': {
                            paddingTop: 1,
                            paddingBottom: 1,
                          },
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            placeholder="Type Name"
                          />
                        )}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <Typography>Description</Typography>
                    </TableCell>
                    <TableCell>
                      <TextField
                        className="no-label-textarea-field"
                        placeholder="Add Description"
                        fullWidth
                        multiline={true}
                        rows={3}
                        value={isPrefixValue}
                        inputProps={{
                          maxLength: 500,
                        }}
                        onChange={(e) => {
                          setPrefixValue(e.target.value);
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
                      <div
                        style={{
                          textAlign: 'right',
                          margin: '5px 10px -10px auto',
                          fontSize: '0.75em',
                          fontWeight: 300,
                        }}
                      >{`${isPrefixValue.length}/500`}</div>
                    </TableCell>
                  </TableRow>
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
