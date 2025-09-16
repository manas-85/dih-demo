// 'use client';

// import React, { ElementRef, useEffect, useState } from 'react';
// import {
//   faEllipsisStrokeVertical,
//   faFileExport,
//   faPlus,
//   faTableColumns,
//   faTrash,
// } from '@fortawesome/pro-light-svg-icons';
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
// import CloseIcon from '@mui/icons-material/Close';
// import {
//   Button,
//   Card,
//   DialogActions,
//   DialogContent,
//   DialogTitle,
//   Drawer,
//   Grid,
//   Menu,
//   MenuItem,
//   Typography,
//   OutlinedInput,
//   InputAdornment,
//   SvgIcon,
//   IconButton,
//   Avatar,
//   List,
//   ListItem,
//   ListItemAvatar,
//   ListItemText,
//   Checkbox,
//   Chip,
//   Divider,
//   Skeleton,
// } from '@mui/material';
// import { Box, Stack } from '@mui/system';
// import { useRouter } from 'src/lib/hooks/use-router';
// import {
//   DataGridPro,
//   GridColDef,
//   GridToolbarColumnsButton,
//   GridToolbarContainer,
//   GridToolbarDensitySelector,
//   GridToolbarExport,
//   GridToolbarFilterButton,
//   GridToolbarQuickFilter,
//   gridClasses,
// } from '@mui/x-data-grid-pro';
// import Link from 'next/link';
// import { Scrollbar } from 'src/components/scrollbar';
// import { UiContextType } from 'src/providers/ui';
// import { useMounted } from 'src/lib/hooks/use-mounted';
// import { useUI } from 'src/lib/hooks/use-ui';
// import NavInfo from 'src/sections/dashboard/templates/nav-info';
// import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
// import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
// import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
// import {
//   StyledDataGrid,
//   CustomNoRowsOverlay,
//   CustomNoResultOverlay,
// } from 'src/custom-components/reusable-functions/functions';
// import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';

// const Page = () => {
//   const isMounted = useMounted();
//   const { setComponent } = useUI<UiContextType>();
//   const { showSnackbar } = useUI();
//   const loading = useLoadingDelay(1000);
//   const [isDialogOpen, setDialogOpen] = React.useState(false);
//   const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
//   const openProjectBtn = Boolean(anchorProjectBtn);

//   const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
//   const [isFilterActive, setFilterActive] = React.useState(true);

//   const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);

//   const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
//     setAnchorProjectBtn(event.currentTarget);
//     const currentRow = document.querySelector('[data-id="' + rowId + '"]');
//     setTimeout(() => {
//       if (currentRow) {
//         currentRow.classList.add('Mui-hovered');
//       }
//     }, 0);
//   };

//   const handleClose = () => {
//     setAnchorProjectBtn(null);
//     const hoveredRow = document.querySelectorAll('.Mui-hovered');
//     hoveredRow.forEach((row) => {
//       row.classList.remove('Mui-hovered');
//     });
//   };
//   const handleDialogClose = () => {
//     setDialogOpen(false);
//   };
//   const columns: GridColDef[] = [
//     {
//       field: 'Template',
//       headerName: 'Template Name',
//       minWidth: 240,
//       flex: 0.4,
//       display: 'flex',
//       renderHeader: () => {
//         return (
//           <>
//             {loading ? (
//               <Skeleton
//                 animation="wave"
//                 variant="rounded"
//                 width={200}
//               />
//             ) : (
//               <Typography
//                 variant="subtitle2"
//                 fontWeight={600}
//               >
//                 TEMPLATE NAME
//               </Typography>
//             )}
//           </>
//         );
//       },
//       renderCell: (params: any) => (
//         <>
//           {loading ? (
//             <Skeleton
//               animation="wave"
//               variant="rounded"
//               width={200}
//             />
//           ) : (
//             <Box
//               sx={{
//                 '& a': {
//                   color: 'text.primary',
//                   textDecoration: 'none',
//                   fontWeight: '500',
//                   '&:hover': {
//                     textDecoration: 'underline',
//                   },
//                 },
//               }}
//             >
//               <Link href={''}>{params.value}</Link>
//               {params.row.status && (
//                 <Chip
//                   sx={{
//                     backgroundColor: 'primary.light',
//                     width: 'auto',
//                     ml: 1,
//                     height: '24px',
//                     color: 'primary.main',
//                   }}
//                   label={params.row.status}
//                 />
//               )}
//             </Box>
//           )}
//         </>
//       ),
//     },
//     {
//       field: 'Description',
//       headerName: 'Description',
//       minWidth: 360,
//       flex: 0.6,
//       display: 'flex',
//       renderHeader: () => {
//         return (
//           <>
//             {loading ? (
//               <Skeleton
//                 animation="wave"
//                 variant="rounded"
//                 width={200}
//               />
//             ) : (
//               <Typography
//                 variant="subtitle2"
//                 fontWeight={600}
//               >
//                 DESCRIPTION
//               </Typography>
//             )}
//           </>
//         );
//       },
//       renderCell: (params: any) => <>{loading ? <Skeleton width={170} /> : params.value}</>,
//     },
//     {
//       field: 'LastUpdate',
//       headerName: 'Last Update',
//       minWidth: 200,
//       flex: 0.4,
//       display: 'flex',
//       renderHeader: () => {
//         return (
//           <>
//             {loading ? (
//               <Skeleton
//                 animation="wave"
//                 variant="rounded"
//                 width={200}
//               />
//             ) : (
//               <Typography
//                 variant="subtitle2"
//                 fontWeight={600}
//               >
//                 LAST UPDATE
//               </Typography>
//             )}
//           </>
//         );
//       },
//       renderCell: (params: any) => <>{loading ? <Skeleton width={170} /> : params.value}</>,
//     },

//     {
//       field: 'Action',
//       hideable: false,
//       filterable: false,
//       headerName: '',
//       type: 'string',
//       editable: false,
//       disableColumnMenu: true,
//       sortable: false,
//       minWidth: 60,
//       flex: 0.1,
//       align: 'right',
//       cellClassName: 'option-cell',
//       display: 'flex',
//       renderCell: (params: any) => (
//         <>
//           {loading ? (
//             <Skeleton
//               width={30}
//               height={30}
//               animation="wave"
//               variant="rounded"
//             />
//           ) : (
//             <IconButton
//               aria-label="project-menu"
//               sx={{ width: '34px' }}
//               onClick={(e) => {
//                 handleProjectBtn(e, params.row.id);
//               }}
//             >
//               <FontAwesomeIcon
//                 icon={faEllipsisStrokeVertical}
//                 fontSize="18px"
//               />
//             </IconButton>
//           )}
//         </>
//       ),
//     },
//   ];

//   const rows = [
//     {
//       id: 0,
//       Template: 'Project Template',
//       Description: 'This Project Template belong to team admin or supervisor',
//       LastUpdate: 'June 12, 2023 | 07:47 PM',
//       status: 'Default',
//     },
//     {
//       id: 1,
//       Template: 'Zain Project Template',
//       Description: 'This Project Template belong to team admin or supervisor',
//       LastUpdate: 'August 18, 2023 | 11:13 PM',
//       status: '',
//     },
//     {
//       id: 2,
//       Template: 'Support Team Template',
//       Description: 'This Project Template belong to team admin or supervisor',
//       LastUpdate: 'March 26, 2023 | 12:55 PM',
//       status: 'Default',
//     },
//     {
//       id: 3,
//       Template: 'Product Team Template',
//       Description: 'This Project Template belong to team admin or supervisor',
//       LastUpdate: 'May 5, 2023 | 05:10 PM',
//       status: '',
//     },
//   ];

//   const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
//   const showPagination = rows.length >= 100; // Determine if pagination should be shown

//   useEffect(() => {
//     if (isMounted()) {
//       setComponent(
//         <NavInfo
//           title="Project Templates"
//           showProjectInfo={true}
//           subTitle="one line description to explain the Project Templates"
//         />
//       );
//     }
//   }, [isMounted, setComponent]);

//   return (
//     <>
//       <Box
//         sx={(theme) => ({
//           borderBottom: '1px solid',
//           borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
//           marginTop: '8px',
//         })}
//       ></Box>
//       <Card
//         sx={{
//           mt: 2,
//         }}
//       >
//         <div style={{ height: 'calc(100vh - 118px)' }}>
//           <StyledDataGrid
//             rows={rows}
//             columns={columns}
//             density="standard"
//             sx={dataGridStylesListView}
//             pagination={showPagination}
//             initialState={{
//               pagination: {
//                 paginationModel: {
//                   pageSize: 100,
//                 },
//               },
//             }}
//             slots={{
//               toolbar: CustomToolbar,
//               // noRowsOverlay: CustomNoRowsOverlay,
//               // noResultsOverlay: CustomNoResultOverlay,
//             }}
//             slotProps={{
//               panel: {
//                 anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
//                 ...(isFilterActive === false && {
//                   placement: 'bottom-end',
//                 }),
//               },
//               toolbar: {
//                 setFilterButtonEl,
//                 setColumnsButtonEl,
//                 setFilterActive,
//                 loadingState: loading,
//                 showCreateButton: true,
//                 buttonText: "Add Template",
//                 singleButtonIcon: faPlus,
//                 onCreateButtonClick: () => {
//                   console.log('Add Template');
//                 },
//                 RowSelectionModel: rowSelectionModel,
//                 showCustomMenuButton: false,
//                 onTrashButtonClick: () => {
//                   setDialogOpen(true);
//                 },
//                 showEllipsisButton: true,
//                 menuItems: [
//                   {
//                     text: 'Change Description',
//                     onClick: () => {
//                       handleClose();
//                     },
//                   },
//                 ],
//                 showEllipsisMenuButton: false,
//               },
//               columnsPanel: {
//                 sx: {
//                   [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
//                     {
//                       display: 'none',
//                     },
//                 },
//               },
//             }}
//             // slots={{
//             //   toolbar: () => (
//             //     <CustomToolbar
//             //       loadingState={loading}
//             //       showCreateButton={true}
//             //       buttonText="Add Template"
//             //       singleButtonIcon={faPlus}
//             //       onCreateButtonClick={() => {
//             //         console.log('Add Template');
//             //       }}
//             //       RowSelectionModel={rowSelectionModel}
//             //       showCustomMenuButton={false}
//             //       onTrashButtonClick={() => {
//             //         setDialogOpen(true);
//             //       }}
//             //       showEllipsisButton={true}
//             //       menuItems={[
//             //         {
//             //           text: 'Change Description',
//             //           onClick: () => {
//             //             handleClose();
//             //           },
//             //         },
//             //       ]}
//             //       showEllipsisMenuButton={false}
//             //     />
//             //   ),
//             // }}
//             // slotProps={{
//             //   columnsPanel: {
//             //     sx: {
//             //       [`& .MuiDataGrid-columnsManagement > label:first-child, & .MuiDataGrid-columnsManagement > label:last-child`]:
//             //         {
//             //           display: 'none',
//             //         },
//             //     },
//             //   },
//             // }}
//             pageSizeOptions={[25, 50, 100]}
//             checkboxSelection
//             disableRowSelectionOnClick
//             disableAggregation
//             disableRowGrouping
//             disableVirtualization
//             onRowSelectionModelChange={(newRowSelectionModel) => {
//               {
//                 newRowSelectionModel.length > 0
//                   ? setRowSelectionModel(true)
//                   : setRowSelectionModel(false);
//               }
//             }}
//           />
//         </div>
//       </Card>
//       <Menu
//         id="project-menu"
//         anchorEl={anchorProjectBtn}
//         open={openProjectBtn}
//         onClose={() => {
//           handleClose();
//         }}
//         MenuListProps={{
//           'aria-labelledby': 'project-menu',
//         }}
//       >
//         <MenuItem onClick={handleClose}>Inactive</MenuItem>
//         <MenuItem onClick={handleClose}>Delete</MenuItem>
//       </Menu>
//       <CustomDialog
//         isOpen={isDialogOpen}
//         onClose={handleDialogClose}
//         icon={faTrash}
//         iconBackgroundColor="#FF1100"
//         title={'Delete Project Template ?'}
//         content={'Are you sure you want to delete this Project Template?'}
//         button1Text={'No'}
//         button2Text={'Yes'}
//         Button1={() => {
//           setDialogOpen(false);
//         }}
//         Button2={() => {
//           showSnackbar('error', 'Project Template has been Deleted!');
//           setDialogOpen(false);
//         }}
//       />
//     </>
//   );
// };

// export default Page;
