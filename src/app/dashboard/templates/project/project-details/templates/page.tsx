'use client';

import React, { ElementRef, useEffect, useState } from 'react';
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
  OutlinedInput,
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
  Divider,
  Skeleton,
  Table,
  TableBody,
  TableRow,
  TableCell,
  Autocomplete,
  TextField,
  AvatarGroup,
  Tooltip,
  Stepper,
  Step,
  StepButton,
  Breadcrumbs,
} from '@mui/material';
import { Box, color, Stack } from '@mui/system';
import { useRouter } from 'src/lib/hooks/use-router';
import {
  GridColDef,
  GridToolbarColumnsButton,
  GridToolbarContainer,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarFilterButton,
  GridToolbarQuickFilter,
  gridClasses,
  DataGridPremiumProps,
  GRID_TREE_DATA_GROUPING_FIELD,
} from '@mui/x-data-grid-premium';
import Link from '@mui/material/Link';
import { Scrollbar } from 'src/components/scrollbar';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import NavInfo from 'src/sections/dashboard/templates/nav-info';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
  convertHexToRGBA,
  formatCustomCompleteDate,
  formatCustomTime,
  stringAvatar,
} from 'src/custom-components/reusable-functions/functions';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { BulkCreationDrawer } from '../../../../tickets/ticket-listings/listing/tickets-bulk-creation/customBulkCreation';
import { ProjectPlanBuilder } from '../../project-plan-builder/projectPlanBuilder';
import { TemplateType, templateData } from '../../../templates-tree-data/template-treeData';
import { CustomGridTreeDataGroupingCell } from 'src/custom-components/custom-grid-tree/customGridTreeDataGroupingCell';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { RouterLink } from 'src/components/router-link';
import { paths } from 'src/paths';

const projectsList = [
  { id: 0, label: '5G RAN Deployment' },
  { id: 1, label: 'Capacity Enhancement' },
  { id: 2, label: 'Asset Audit' },
  { id: 3, label: 'Fiber Deployment' },
  { id: 4, label: 'EV Charger Deployment' },
  { id: 5, label: 'Power System Upgrade' },
  { id: 6, label: 'Antenna Installation' },
];
// interface GridRow {
//   id: number;
//   duration?: string;
//   taskOwner?: string[];
//   dependencies?: string;
//   approval?: string;
//   fieldType?: string;
//   valueMandatory?: string;
//   serialId: string;
//   hierarchy: string[];
// }
const getTreeDataPath: DataGridPremiumProps['getTreeDataPath'] = (row) => row.hierarchy;
// Convert template data to grid rows
// const convertToGridRows = (data: TemplateType[]): GridRow[] => {
//   return data.map((item) => ({
//     id: item.id,
//     duration: item?.duration || '',
//     taskOwner: item?.taskOwner || [],
//     dependencies: item?.dependencies || '',
//     approval: item?.approval || '',
//     fieldType: item?.fieldType || '',
//     valueMandatory: item?.valueMandatory || '',
//     serialId: item.serialId,
//     hierarchy: item.hierarchy,
//   }));
// };

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const { showSnackbar } = useUI();
  const loading = useLoadingDelay(1000);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);

  const [isReset, setReset] = React.useState<boolean>(false);

  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = React.useState(true);
  const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);
  // ----------------------------------------- Create Drawer
  const [createDrawer, setCreateDrawer] = React.useState(false);
  const [selectedProject, setSelectedProject] = useState<string[]>([]);
  const [projectPlanName, setProjectPlanName] = useState<string>('');

  const [isUploadDone, setUploadDone] = useState<boolean>(false);
  const [isImportDone, setImportDone] = useState<boolean>(false);
  const [isValidateDone, setValidateDone] = useState<boolean>(false);
  const [isReviewDone, setReviewDone] = useState<boolean>(false);
  const [isImportSuccessful, setImportSuccessful] = useState<boolean>(false);

  // ----------------------------------------- Stepper

  const [activeStep, setActiveStep] = useState(0);
  const [steps1, setSteps1] = useState(['Select Method', 'Template', 'Project Plan Builder']);
  const [completed, setCompleted] = useState<{
    [k: number]: boolean;
  }>({});
  const [isStep, setStep] = useState<number>(0);

  // const row = convertToGridRows(templateData);

  const totalSteps = () => {
    return steps1.length;
  };

  const completedSteps = () => {
    return Object.keys(completed).length;
  };

  const handleStep = (step: number) => () => {
    setActiveStep(step);
  };

  const isLastStep = () => {
    return activeStep === totalSteps() - 1;
  };

  const allStepsCompleted = () => {
    return completedSteps() === totalSteps();
  };

  const handleNext = () => {
    const newActiveStep =
      isLastStep() && !allStepsCompleted()
        ? // It's the last step, but not all steps have been completed,
          // find the first step that has not been completed
          steps1.findIndex((step, i) => !(i in completed))
        : activeStep + 1;

    // Set the new active step and reset bulkFormReset
    setActiveStep(newActiveStep);
    resetTheForm(); // Ensure you reset bulkFormReset after setting the active step
  };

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
  const handleDialogClose = () => {
    setDialogOpen(false);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProjectPlanName(e.target.value);
  };

  const createDrawerClose = () => {
    setCreateDrawer(false);
  };

  const resetTheForm = () => {
    setSelectedProject([]);
    setProjectPlanName('');
  };

  // const groupingColDef: DataGridPremiumProps['groupingColDef'] = {
  //   headerName: 'Title',
  //   minWidth: 350,
  //   hideDescendantCount: true,
  //   // renderCell: (params) => (
  //   //   <CustomGridTreeDataGroupingCell
  //   //     {...params}
  //   //     isSimpleTree={true}
  //   //   />
  //   // ),
  // };
  const groupingColDef: DataGridPremiumProps['groupingColDef'] = {
    headerName: 'Title',
    minWidth: 320,
    hideDescendantCount: true,
    // renderCell: (params) => `${params.row.serialId} | ${params.value}`
  };
  
  // const columns: GridColDef[] = [
  //   {
  //     field: 'serialId',
  //     headerName: 'Serial Id',
  //     minWidth: 100,
  //     flex: 0.4,
  //     display: 'flex',
  //     renderHeader: () => {
  //       return (
  //         <>
  //           {loading ? (
  //             <Skeleton
  //               animation="wave"
  //               variant="rounded"
  //               width={200}
  //             />
  //           ) : (
  //             <Typography
  //               variant="subtitle2"
  //               fontWeight={600}
  //               sx={{ decoration: 'capitalize' }}
  //             >
  //               Serial Id
  //             </Typography>
  //           )}
  //         </>
  //       );
  //     },
  //     renderCell: (params: any) => {
  //       return (
  //         <>
  //           {loading ? (
  //             <Skeleton
  //               animation="wave"
  //               variant="rounded"
  //               width={120}
  //             />
  //           ) : (
  //             params.value
  //           )}
  //         </>
  //       );
  //     },
  //   },
  //   {
  //     field: 'duration',
  //     headerName: 'Duration',
  //     minWidth: 100,
  //     flex: 0.4,
  //     display: 'flex',
  //     renderHeader: () => {
  //       return (
  //         <>
  //           {loading ? (
  //             <Skeleton
  //               animation="wave"
  //               variant="rounded"
  //               width={200}
  //             />
  //           ) : (
  //             <Typography
  //               variant="subtitle2"
  //               fontWeight={600}
  //               sx={{ decoration: 'capitalize' }}
  //             >
  //               Duration
  //             </Typography>
  //           )}
  //         </>
  //       );
  //     },
  //     renderCell: (params: any) => {
  //       return (
  //         <>
  //           {loading ? (
  //             <Skeleton
  //               animation="wave"
  //               variant="rounded"
  //               width={120}
  //             />
  //           ) : (
  //             params.value
  //           )}
  //         </>
  //       );
  //     },
  //   },
  //   {
  //     field: 'taskOwner',
  //     headerName: 'Task Owner',
  //     minWidth: 150,
  //     flex: 0.4,
  //     display: 'flex',
  //     renderHeader: () => {
  //       return (
  //         <>
  //           {loading ? (
  //             <Skeleton
  //               animation="wave"
  //               variant="rounded"
  //               width={200}
  //             />
  //           ) : (
  //             <Typography
  //               variant="subtitle2"
  //               fontWeight={600}
  //               sx={{ decoration: 'capitalize' }}
  //             >
  //               Task Owner
  //             </Typography>
  //           )}
  //         </>
  //       );
  //     },
  //     renderCell: (params: any) => (
  //       <>
  //         {loading  ? (
  //           <Skeleton
  //             animation="wave"
  //             variant="rounded"
  //             width={130}
  //           />
  //         ) : (
  //           <>
  //             {Array.isArray(params.value) && params.value.length > 1 ? (
  //               <AvatarGroup
  //                 max={3}
  //                 sx={{
  //                   '& .MuiAvatarGroup-avatar': {
  //                     height: 25,
  //                     width: 25,
  //                   },
  //                 }}
  //               >
  //                 {params.value.map((user: any, index: number) => (
  //                   <Tooltip
  //                     key={index}
  //                     title={user}
  //                   >
  //                     <Avatar
  //                       sx={{
  //                         width: '25px',
  //                         height: '25px',
  //                         fontSize: '12px',
  //                         backgroundColor:
  //                           avatarBackgroundColors.find((color) => color.id === index)?.color ||
  //                           '#FFFFFF',
  //                       }}
  //                       {...stringAvatar(user)}
  //                     />
  //                   </Tooltip>
  //                 ))}
  //               </AvatarGroup>
  //             ) : (
  //               Array.isArray(params.value) &&
  //               params.value.map((user: any, index: number) => (
  //                 <Box key={index}>
  //                   <Stack
  //                     direction="row"
  //                     gap={1}
  //                     alignItems="center"
  //                   >
  //                     <Avatar
  //                       sx={{
  //                         width: '25px',
  //                         height: '25px',
  //                         fontSize: '12px',
  //                         backgroundColor:
  //                           avatarBackgroundColors.find((color) => color.id === params.row.id)
  //                             ?.color || '#FFFFFF',
  //                       }}
  //                       {...stringAvatar(user)}
  //                     />
  //                     {user}
  //                   </Stack>
  //                 </Box>
  //               ))
  //             )}
  //           </>
  //         )}
  //       </>
  //     ),
  //   },
  //   {
  //     field: 'dependencies',
  //     headerName: 'Dependencies',
  //     minWidth: 240,
  //     flex: 0.4,
  //     display: 'flex',
  //     renderHeader: () => {
  //       return (
  //         <>
  //           {loading ? (
  //             <Skeleton
  //               animation="wave"
  //               variant="rounded"
  //               width={200}
  //             />
  //           ) : (
  //             <Typography
  //               variant="subtitle2"
  //               fontWeight={600}
  //               sx={{ decoration: 'capitalize' }}
  //             >
  //               Dependencies
  //             </Typography>
  //           )}
  //         </>
  //       );
  //     },
  //     renderCell: (params: any) => {
  //       return (
  //         <>
  //           {loading ? (
  //             <Skeleton
  //               animation="wave"
  //               variant="rounded"
  //               width={120}
  //             />
  //           ) : (
  //             params.value
  //           )}
  //         </>
  //       );
  //     },
  //   },
  //   {
  //     field: 'approval',
  //     headerName: 'Approval',
  //     minWidth: 240,
  //     flex: 0.4,
  //     display: 'flex',
  //     renderHeader: () => {
  //       return (
  //         <>
  //           {loading ? (
  //             <Skeleton
  //               animation="wave"
  //               variant="rounded"
  //               width={200}
  //             />
  //           ) : (
  //             <Typography
  //               variant="subtitle2"
  //               fontWeight={600}
  //               sx={{ decoration: 'capitalize' }}
  //             >
  //               Approval
  //             </Typography>
  //           )}
  //         </>
  //       );
  //     },
  //     renderCell: (params: any) => {
  //       return (
  //         <>
  //           {loading ? (
  //             <Skeleton
  //               animation="wave"
  //               variant="rounded"
  //               width={120}
  //             />
  //           ) : (
  //             params.value
  //           )}
  //         </>
  //       );
  //     },
  //   },

  //   {
  //     field: 'Action',
  //     hideable: false,
  //     filterable: false,
  //     headerName: '',
  //     type: 'string',
  //     editable: false,
  //     disableColumnMenu: true,
  //     sortable: false,
  //     minWidth: 60,
  //     flex: 0.1,
  //     align: 'right',
  //     cellClassName: 'option-cell',
  //     display: 'flex',
  //     renderCell: (params: any) => (
  //       <>
  //         {loading ? (
  //           <Skeleton
  //             width={30}
  //             height={30}
  //             animation="wave"
  //             variant="rounded"
  //           />
  //         ) : (
  //           <IconButton
  //             aria-label="project-menu"
  //             sx={{ width: '34px' }}
  //             onClick={(e) => {
  //               handleProjectBtn(e, params.row.id);
  //             }}
  //           >
  //             <FontAwesomeIcon
  //               icon={faEllipsisStrokeVertical}
  //               fontSize="18px"
  //             />
  //           </IconButton>
  //         )}
  //       </>
  //     ),
  //   },
  // ];
  const columns: GridColDef[] = [
    {
      field: 'serialId',
      headerName: 'Serial No.',
      minWidth: 120,
      flex: 0.4,
      display: 'flex',
      renderCell: (params: any) => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={120}
              />
            ) : (
              params.value
            )}
          </>
        );
      },
    },
    {
      field: 'duration',
      headerName: 'Duration',
      minWidth: 120,
      flex: 0.4,
      display: 'flex',
      renderCell: (params: any) => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={120}
              />
            ) : (
              params.value
            )}
          </>
        );
      },
    },
    {
      field: 'taskOwner',
      headerName: 'Task Owner',
      minWidth: 130,
      flex: 0.4,
      display: 'flex',
      renderCell: (params: any) => (
        <>
          {loading ? (
            <Skeleton
              animation="wave"
              variant="rounded"
              width={130}
            />
          ) : (
            <>
              {Array.isArray(params.value) && params.value.length > 1 ? (
                <AvatarGroup
                  max={3}
                  sx={{
                    '& .MuiAvatarGroup-avatar': {
                      height: 25,
                      width: 25,
                    },
                  }}
                >
                  {params.value.map((user: any, index: number) => (
                    <Tooltip
                      key={index}
                      title={user}
                    >
                      <Avatar
                        sx={{
                          width: '25px',
                          height: '25px',
                          fontSize: '12px',
                          backgroundColor:
                            avatarBackgroundColors.find((color) => color.id === index)?.color ||
                            '#FFFFFF',
                        }}
                        {...stringAvatar(user)}
                      />
                    </Tooltip>
                  ))}
                </AvatarGroup>
              ) : (
                Array.isArray(params.value) &&
                params.value.map((user: any, index: number) => (
                  <Box key={index}>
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
                            avatarBackgroundColors.find((color) => color.id === params.row.id)
                              ?.color || '#FFFFFF',
                        }}
                        {...stringAvatar(user)}
                      />
                      {user}
                    </Stack>
                  </Box>
                ))
              )}
            </>
          )}
        </>
      ),
    },
    {
      field: 'dependencies',
      headerName: 'Dependencies',
      minWidth: 150,
      flex: 0.4,
      display: 'flex',
      renderCell: (params: any) => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={120}
              />
            ) : (
              params.value
            )}
          </>
        );
      },
    },
    {
      field: 'approval',
      headerName: 'Approval',
      minWidth: 150,
      flex: 0.4,
      display: 'flex',
      renderCell: (params: any) => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={120}
              />
            ) : (
              params.value
            )}
          </>
        );
      },
    },
    {
      field: 'fieldType',
      headerName: 'Field Type',
      minWidth: 130,
      flex: 0.4,
      display: 'flex',
      renderCell: (params: any) => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={120}
              />
            ) : (
              params.value
            )}
          </>
        );
      },
    },
    {
      field: 'valueMandatory',
      headerName: 'Field Priority',
      minWidth: 130,
      flex: 0.4,
      display: 'flex',
      renderCell: (params: any) => {
        return (
          <>
            {loading ? (
              <Skeleton
                animation="wave"
                variant="rounded"
                width={120}
              />
            ) : (
              params.value
            )}
          </>
        );
      },
    },
  ];

  const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
  const showPagination = templateData.length >= 100; // Determine if pagination should be shown

  useEffect(() => {
    const initialColors = templateData.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);

    if (isMounted()) {
      setComponent(
        <NavInfo
        title={
          <>
            <Stack
              direction="row"
              alignItems="center"
              gap={1}
            >
              <Breadcrumbs
                maxItems={2}
                separator={<NavigateNextIcon fontSize="small" />}
              >
                <Link
                  color="text.primary"
                  component={RouterLink}
                  href={paths.dashboard.templates.project.index}
                  variant="h2"
                >
                  Project Plan Templates
                </Link>
                <Link
                  color="text.primary"
                  variant="h2"
                  sx={{
                    textDecoration: 'none !important',
                    fontWeight: 'bold',
                  }}
                >
                   5G Deployement
                </Link>
              </Breadcrumbs>
              {/* <FavIcon /> */}
            </Stack>
          </>
        }
          showProjectInfo={false}
          subTitle="one line description to explain the Project Templates"
        />
      );
    }
  }, [isMounted, setComponent, selectedProject]);

  return (
    <>
      <Box
        sx={(theme) => ({
          marginTop: '8px',
        })}
      />
      <Card
        sx={{
          mt: 1,
        }}
      >
        <div style={{ height: 'calc(100vh - 100px)' }}>
          <StyledDataGrid
            treeData
            rows={templateData}
            // rows={row}
            columns={columns}
            getTreeDataPath={getTreeDataPath}
            groupingColDef={groupingColDef}
            density="standard"
            sx={dataGridStylesListView}
            pagination={showPagination}
            initialState={{
              pagination: {
                paginationModel: {
                  pageSize: 100, // Set the default page size
                },
              },
              pinnedColumns: {
                left: [GRID_TREE_DATA_GROUPING_FIELD,'serialId'],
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
                showCreateButton: false,
                buttonText: 'Create',
                singleButtonIcon: faPlus,
                onCreateButtonClick: () => {
                  setCreateDrawer(true);
                },
                RowSelectionModel: rowSelectionModel,
                showCustomMenuButton: false,
                showTrashButton: false,
                onTrashButtonClick: () => {
                  setDialogOpen(true);
                },
                showEllipsisButton: true,
                menuItems: [
                  {
                    text: 'Archive',
                    onClick: () => {
                      handleClose();
                    },
                  },
                  {
                    text: 'Unarchive',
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
                },
              },
            }}
            pageSizeOptions={[25, 50, 100]}
            //checkboxSelection
            disableRowSelectionOnClick
            disableAggregation
            disableRowGrouping
            disableVirtualization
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
        <MenuItem onClick={handleClose}>Archive</MenuItem>
        <MenuItem onClick={handleClose}>Unarchive</MenuItem>
      </Menu>



      
    </>
  );
};

export default Page;

{
  /* <CustomDrawer
        isOpen={createDrawer}
        onClose={createDrawerClose}
        title={'Project Plan Builder'}
        subTitle={'Create New'}
        drawerWidth={'50vw'}
        actionButton={
          <>
            <Button
              onClick={createDrawerClose}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                createDrawerClose();
                resetTheForm();
                showSnackbar('success', 'The Project Plan Builder has been successfully created.');
              }}
              disabled={selectedProject.length === 0 || projectPlanName === ''}
              color="success"
              variant="contained"
            >
              Save
            </Button>
          </>
        }
        content={
          <Scrollbar sx={{ maxHeight: 'calc(100vh - 116px)' }}>
            <Stack>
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
                      Create From <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <Autocomplete
                        id="Create From"
                        className="no-label-autocomplete-field"
                        fullWidth
                        options={projectsList
                          .map((project) => project.label)
                          .concat(selectedProject)}
                        onChange={(_, newValue) => {
                          setSelectedProject([(newValue ?? '') as string]);
                        }}
                        // value={selectedTicketType[0]}
                        value={
                          selectedProject.length > 0 && selectedProject[0] !== ''
                            ? selectedProject[0]
                            : null
                        }
                        filterSelectedOptions
                        sx={{
                          '& .MuiFilledInput-root': {
                            pt: 1,
                            pb: 0,
                          },
                          '& .MuiInputBase-input': { marginTop: '8px' },
                        }}
                        ChipProps={{
                          size: 'small',
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            fullWidth
                            placeholder="Select Type"
                            required
                          />
                        )}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      Project Plan Name <sup className="required-asterisk">*</sup>
                    </TableCell>
                    <TableCell>
                      <TextField
                        placeholder="Project Plan Name"
                        fullWidth
                        value={projectPlanName}
                        onChange={handleInputChange}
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
                        }}
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Description</TableCell>
                    <TableCell>
                      <TextField
                        fullWidth
                        placeholder="Add Description"
                        className="no-label-textarea-field"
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
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Stack>
          </Scrollbar>
        }
      /> */
}
