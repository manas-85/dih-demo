'use client';

import React, { ElementRef, useEffect, useState, useCallback, ChangeEvent } from 'react';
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
  Tab,
  Tabs,
} from '@mui/material';
import { Box, Stack } from '@mui/system';
import { useRouter } from 'next/navigation';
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
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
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
import { paths } from 'src/paths';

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
  const [categories, setCategories] = useState<string[]>([]);
  const [newCategory, setNewCategory] = useState<string>('');
  const [enableCategories, setEnableCategories] = useState<boolean>(true);
  const [typeName, setTypeName] = useState<string>('');
  const [formType, setFormType] = useState<string>('empty');
  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const [createFromValue, setCreateFromValue] = useState<string>('emptyform');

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
      field: 'Template',
      headerName: 'Type',
      minWidth: 500,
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
                Type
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
    /* {
      field: 'Category',
      headerName: 'Type',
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
                Type
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{loading ? <Skeleton width={170} /> : params.value}</>,
    }, */
    {
      field: 'CreatedBy',
      headerName: 'Created By',
      minWidth: 200,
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
      minWidth: 200,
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

  const createFromOptions = [
    { value: 'createnew', label: 'Create New Form' },
    { value: 'basebandunit', label: 'Base Band Unit' },
    { value: 'rectifier', label: 'Rectifier' },
    { value: 'microwave', label: 'Microwave' },
  ];

  const rows = [
    {
      id: 0,
      Template: 'Router',
      Category: 'Asset Category',
      CreatedBy: 'David Taylor',
      LastUpdate: 'June 12, 2023 | 07:47 PM',
      status: 'Inactive',
    },
    {
      id: 1,
      Template: 'Base Band Unit',
      Category: 'Asset Category',
      CreatedBy: 'Olivia Thomas',
      LastUpdate: 'August 18, 2023 | 11:13 PM',
      status: 'Active',
    },
    {
      id: 2,
      Template: 'Rectifier',
      Category: 'Asset Movement',
      CreatedBy: 'Eva Wilson',
      LastUpdate: 'March 26, 2023 | 12:55 PM',
      status: 'Inactive',
    },
    {
      id: 3,
      Template: 'Microwave',
      Category: 'Asset Category',
      CreatedBy: 'David Taylor',
      LastUpdate: 'May 5, 2023 | 05:10 PM',
      status: 'Active',
    },
  ];

  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const showPagination = rows.length >= 100; // Determine if pagination should be shown
  const [mainGridSelectedRows, setMainGridSelectedRows] = React.useState<GridRowSelectionModel>([]);
  const tabs = [
    {
      label: 'Type',
      value: 'type',
      href: paths.dashboard.assetTypes.index,
    },
    {
      label: 'Workflow',
      value: 'workflow',
      href: paths.dashboard.assetTypes.workflow.index,
    },
  ];

  const [currentTab, setCurrentTab] = useState<string>('type');

  const handleTabsChange = useCallback((event: ChangeEvent<any>, value: string): void => {
    setCurrentTab(value);
  }, []);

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
      <Box
        sx={(theme) => ({
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          mb: 2,
        })}
      >
        <Tabs
          indicatorColor="primary"
          scrollButtons="auto"
          textColor="primary"
          value={currentTab}
          variant="scrollable"
          sx={{
            minHeight: '36px',
          }}
        >
          {tabs.map((tab) => (
            <Tab
              onClick={() => {
                router.push(tab.href);
              }}
              key={tab.value}
              label={tab.label}
              value={tab.value}
              sx={{
                minHeight: '36px',
                paddingTop: 0,
                paddingBottom: 1,
              }}
            />
          ))}
        </Tabs>
      </Box>
      <Card
        sx={{
          minHeight: 'calc(100vh - 138px)',
          position: 'relative',
        }}
      >
        <div style={{ height: 'calc(100vh - 132px)' }}>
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
        <MenuItem onClick={handleClose}>Inactive</MenuItem>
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
        title={'Assets'}
        subTitle={'Create Type'}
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
                showSnackbar('success', 'Asset has been Created!');
                /* if (formType === 'movement') {
                  router.push(paths.dashboard.templates.assetTypes.assetMovementFields.index);
                } else {
                  router.push(paths.dashboard.templates.assetTypes.assetField.index);
                } */
                router.push(paths.dashboard.assetTypes.assetField.index);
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
                      <Typography>Create From</Typography>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={createFromValue}
                        onChange={(e) => setCreateFromValue(e.target.value as string)}
                        fullWidth
                        sx={{
                          '&.Mui-disabled .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#E5E7EB',
                          },
                        }}
                      >
                        <MenuItem
                          value="emptyform"
                          disabled
                          sx={{
                            color: 'text.secondary',
                          }}
                        >
                          Select create from
                        </MenuItem>
                        {createFromOptions.map((type) => (
                          <MenuItem
                            key={type.value}
                            value={type.value}
                          >
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={1}
                            >
                              <Typography>{type.label}</Typography>
                            </Stack>
                          </MenuItem>
                        ))}
                      </Select>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <Typography>
                        Type <sup className="required-asterisk">*</sup>
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <TextField
                        type="text"
                        placeholder="Type Name"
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
                  {/* <TableRow>
                    <TableCell>
                      <Typography>Select Form Category</Typography>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={formType}
                        onChange={(e) => setFormType(e.target.value as string)}
                        fullWidth
                      >
                        <MenuItem
                          value="empty"
                          disabled
                          sx={{
                            color: 'text.secondary',
                          }}
                        >
                          Select form category
                        </MenuItem>
                        {formTypes.map((type) => (
                          <MenuItem
                            key={type.value}
                            value={type.value}
                          >
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={1}
                            >
                              <Typography>{type.label}</Typography>
                            </Stack>
                          </MenuItem>
                        ))}
                      </Select>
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
