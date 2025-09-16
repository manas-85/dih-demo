// 'use client';

// import {
//   Box,
//   Button,
//   ButtonBase,
//   Card,
//   IconButton,
//   InputAdornment,
//   Menu,
//   MenuItem,
//   OutlinedInput,
//   Stack,
//   SvgIcon,
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableRow,
//   Typography,
//   useTheme,
//   Avatar,
//   Skeleton,
//   Autocomplete,
//   TextField,
//   AvatarGroup,
//   Tooltip,
//   Select,
// } from '@mui/material';
// import NextLink from 'next/link';
// import Checkbox from '@mui/material/Checkbox';
// import StarIcon from '@mui/icons-material/Star';
// import StarBorderIcon from '@mui/icons-material/StarBorder';
// import { yellow } from '@mui/material/colors';
// import Grid from '@mui/material/Unstable_Grid2';
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
// import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon';
// import {
//   faEllipsisStrokeVertical,
//   faMagnifyingGlass,
//   faPlus,
//   faChevronDown,
//   faChevronUp,
//   faArrowUpArrowDown,
//   faTrash,
//   faListDropdown,
//   faTableColumns,
//   faXmark,
//   faChartSimpleHorizontal,
//   faObjectsColumn,
//   faCalendar,
// } from '@fortawesome/pro-light-svg-icons';
// import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
// import { Scrollbar } from 'src/components/scrollbar';
// import { SeverityPill } from 'src/components/severity-pill';
// import React, { useState, useEffect, ElementRef, useCallback } from 'react';
// import { useDialog } from 'src/hooks/use-dialog';
// import { TaskDetailsDrawer } from 'src/sections/dashboard/locations/task-details-drawer';
// import Breadcrumbs from '@mui/material/Breadcrumbs';
// import NavigateNextIcon from '@mui/icons-material/NavigateNext';
// import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
// import { useMounted } from 'src/hooks/use-mounted';
// import { useUI } from 'src/hooks/use-ui';
// import { UiContextType } from 'src/contexts/ui';
// import Link from '@mui/material/Link';
// import { paths } from 'src/paths';
// import { RouterLink } from 'src/components/router-link';
// import { useRouter } from 'src/hooks/use-router';
// import { GridColDef, GridDensity, GridColumnGroupingModel } from '@mui/x-data-grid-premium';
// import {
//   AvatarBackgroundColor,
//   getColorByIndex,
//   getLighterColorByIndex,
// } from 'src/custom-components/avatar-background-color/avatarBgColor';
// import {
//   CustomNoResultOverlay,
//   CustomNoRowsOverlay,
//   StyledDataGrid,
//   convertHexToRGBA,
//   stringAvatar,
//   formatCustomCompleteDate,
//   formatCustomTime,
// } from 'src/custom-components/reusable-functions/functions';
// import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
// import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
// import { rows } from 'src/app/dashboard/my-projects/table-data/project-tasks';
// import TaskCalendarView from 'src/sections/dashboard/locations/calendar/calendar-view';
// import TaskBoardView from 'src/sections/dashboard/locations/boardview/board-view';
// import { projectTaskRows } from 'src/app/dashboard/my-projects/table-data/projects-tasks-v2';

// const Page = () => {
//   const TaskDetailsDialog = useDialog();
//   const router = useRouter();
//   const theme = useTheme();
//   const loading = useLoadingDelay(1000);

//   const [Togglebar, setTogglebar] = React.useState<Array<number>>([1]);

//   const iconAnchorOptions = React.useRef<ElementRef<'button'>>(null);
//   const [openOptions, setOpenOptions] = React.useState(false);

//   const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
//   const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null

//   const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase(); // Default to 'standard' if null
//   const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);

//   const ToggleClicks = (id: number) => {
//     let newTogglebar = [...Togglebar];
//     if (newTogglebar.includes(id)) {
//       newTogglebar = newTogglebar.filter((item) => item !== id);
//     } else {
//       newTogglebar.push(id);
//     }
//     setTogglebar(newTogglebar);
//   };

//   const [anchorGroupBtn, setAnchorGroupBtn] = React.useState<null | HTMLElement>(null);
//   const openGroupBtn = Boolean(anchorGroupBtn);

//   const handleGroupBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
//     setAnchorGroupBtn(event.currentTarget);
//   };

//   const [anchorSortBtn, setAnchorSortBtn] = React.useState<null | HTMLElement>(null);
//   const openSortBtn = Boolean(anchorSortBtn);

//   const handleSortBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
//     setAnchorSortBtn(event.currentTarget);
//   };

//   const [anchorOptions, setAnchorOptions] = React.useState<null | HTMLElement>(null);
//   const isOpenOptions = Boolean(anchorOptions);

//   const handleOptionsBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
//     setAnchorOptions(event.currentTarget);
//   };

//   const handleClose = () => {
//     setAnchorGroupBtn(null);
//     setAnchorSortBtn(null);
//     setAnchorOptions(null);
//     setAnchorProjectBtn(null);
//     const hoveredRow = document.querySelectorAll('.Mui-hovered');
//     hoveredRow.forEach((row) => {
//       row.classList.remove('Mui-hovered');
//     });
//   };

//   const [UpcomingItem, setUpcomingItem] = React.useState<Array<number>>([]);
//   const [listCheck, setlistCheck] = React.useState<boolean>(false);

//   const UpcomingClicks = (id: number) => {
//     let newUpcomingItems = [...UpcomingItem];
//     if (newUpcomingItems.includes(id)) {
//       newUpcomingItems = newUpcomingItems.filter((item) => item !== id);
//     } else {
//       newUpcomingItems.push(id);
//     }
//     setUpcomingItem(newUpcomingItems);
//     if (newUpcomingItems.length > 0) {
//       setlistCheck(true);
//     } else {
//       setlistCheck(false);
//     }
//   };

//   // Function to generate avatar initials
//   const generateAvatarInitials = (name: any) => {
//     if (name) {
//       const nameParts = name.split(' ');
//       return nameParts
//         .map((part: any) => {
//           if (part.trim()) {
//             return part[0].toUpperCase();
//           }
//           return '';
//         })
//         .join('');
//     }
//     return '';
//   };
//   const [ListView, setListView] = React.useState<boolean>(false);
//   const [StatusView, setStatusView] = React.useState<boolean>(false);
//   const [BoardView, setBoardView] = React.useState<boolean>(false);
//   const [CalenderView, setCalenderView] = React.useState<boolean>(false);

//   const [rowSelectionModel, setRowSelectionModel] = React.useState<boolean>(false);
//   const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
//   const openProjectBtn = Boolean(anchorProjectBtn);

//   const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
//     setAnchorProjectBtn(event.currentTarget);
//     const currentRow = document.querySelector('[data-id="' + rowId + '"]');
//     setTimeout(() => {
//       if (currentRow) {
//         currentRow.classList.add('Mui-hovered');
//       }
//     }, 0);
//   };
//   const [openSort, setOpenSort] = React.useState(false);
//   const [searchTerm, setSearchTerm] = useState('');

//   // this function handle search change
//   const handleSearchChange = (event: any) => {
//     setSearchTerm(event.target.value);
//   };

//   const renderOption = ({ key, ...props }: any, rows: any) => (
//     <li
//       key={key}
//       {...props}
//     >
//       <Stack
//         direction="row"
//         alignItems="center"
//         spacing={1}
//       >
//         <Avatar
//           sx={{
//             width: 24,
//             height: 24,
//             backgroundColor:
//               avatarBackgroundColors.find((color) => color.id === rows.id)?.color || '#FFFFFF',
//           }}
//         >
//           {generateAvatarInitials(rows.createdBy)}
//         </Avatar>
//         <Typography>{rows.createdBy}</Typography>
//       </Stack>
//     </li>
//   );

//   const setupBulkColumns: GridColDef[] = [
//     {
//       field: 'locationId',
//       headerName: 'Location ID',
//       minWidth: 140,
//       flex: 0.1,
//       display: 'flex',
//       renderHeader: () => {
//         return (
//           <>
//             {loading ? (
//               <Skeleton
//                 animation="wave"
//                 variant="rounded"
//                 width={150}
//               />
//             ) : (
//               <Typography
//                 variant="subtitle2"
//                 fontWeight={600}
//               >
//                 LOCATION ID
//               </Typography>
//             )}
//           </>
//         );
//       },
//       renderCell: (params: any) => (
//         <>
//           {loading ? (
//             <Skeleton width={130} />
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
//               <NextLink href="">{params.value}</NextLink>
//             </Box>
//           )}
//         </>
//       ),
//     },
//     {
//       field: 'verifiedRADCenter',
//       headerName: 'Verified RAD Center',
//       minWidth: 180,
//       flex: 0.1,
//       display: 'flex',
//       renderHeader: () => {
//         return (
//           <>
//             {loading ? (
//               <Skeleton
//                 animation="wave"
//                 variant="rounded"
//                 width={150}
//               />
//             ) : (
//               <Typography
//                 variant="subtitle2"
//                 fontWeight={600}
//               >
//                 Verified RAD Center
//               </Typography>
//             )}
//           </>
//         );
//       },
//       renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
//     },
//     {
//       field: 'structuralAnalysisReceived',
//       headerName: 'Structural Analysis Received',
//       minWidth: 280,
//       flex: 0.1,
//       editable: true,
//       display: 'flex',
//       renderHeader: () => {
//         return (
//           <>
//             {loading ? (
//               <Skeleton
//                 animation="wave"
//                 variant="rounded"
//                 width={150}
//               />
//             ) : (
//               <Typography
//                 variant="subtitle2"
//                 fontWeight={600}
//               >
//                 Structural Analysis Received
//               </Typography>
//             )}
//           </>
//         );
//       },
//       renderEditCell: (params) => (
//         <Select
//           value={params.value}
//           onChange={(e) =>
//             params.api.setEditCellValue({
//               id: params.id,
//               field: params.field,
//               value: e.target.value,
//             })
//           }
//           fullWidth
//         >
//           <MenuItem value="Yes">Yes</MenuItem>
//           <MenuItem value="No">No</MenuItem>
//         </Select>
//       ),
//       renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
//     },
//     {
//       field: 'utilityAppSubmitted',
//       headerName: 'Utility App Submitted',
//       minWidth: 160,
//       flex: 0.1,
//       display: 'flex',
//       renderHeader: () => {
//         return (
//           <>
//             {loading ? (
//               <Skeleton
//                 animation="wave"
//                 variant="rounded"
//                 width={150}
//               />
//             ) : (
//               <Typography
//                 variant="subtitle2"
//                 fontWeight={600}
//               >
//                 Utility App Submitted
//               </Typography>
//             )}
//           </>
//         );
//       },
//       renderEditCell: (params) => (
//         <Select
//           value={params.value}
//           onChange={(e) =>
//             params.api.setEditCellValue({
//               id: params.id,
//               field: params.field,
//               value: e.target.value,
//             })
//           }
//           fullWidth
//         >
//           <MenuItem value="Yes">Yes</MenuItem>
//           <MenuItem value="No">No</MenuItem>
//         </Select>
//       ),
//       renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
//     },
//     {
//       field: 'powerWalkRequired',
//       headerName: 'Power Walk Required',
//       minWidth: 160,
//       flex: 0.1,
//       display: 'flex',
//       renderHeader: () => {
//         return (
//           <>
//             {loading ? (
//               <Skeleton
//                 animation="wave"
//                 variant="rounded"
//                 width={150}
//               />
//             ) : (
//               <Typography
//                 variant="subtitle2"
//                 fontWeight={600}
//               >
//                 Power Walk Required
//               </Typography>
//             )}
//           </>
//         );
//       },
//       renderEditCell: (params) => (
//         <Select
//           value={params.value}
//           onChange={(e) =>
//             params.api.setEditCellValue({
//               id: params.id,
//               field: params.field,
//               value: e.target.value,
//             })
//           }
//           fullWidth
//         >
//           <MenuItem value="Yes">Yes</MenuItem>
//           <MenuItem value="No">No</MenuItem>
//         </Select>
//       ),
//       renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
//     },
//     {
//       field: 'leaseReviewed',
//       headerName: 'Lease Reviewed',
//       minWidth: 160,
//       flex: 0.1,
//       display: 'flex',
//       renderHeader: () => {
//         return (
//           <>
//             {loading ? (
//               <Skeleton
//                 animation="wave"
//                 variant="rounded"
//                 width={150}
//               />
//             ) : (
//               <Typography
//                 variant="subtitle2"
//                 fontWeight={600}
//               >
//                 Lease Reviewed
//               </Typography>
//             )}
//           </>
//         );
//       },
//       renderEditCell: (params) => (
//         <Select
//           value={params.value}
//           onChange={(e) =>
//             params.api.setEditCellValue({
//               id: params.id,
//               field: params.field,
//               value: e.target.value,
//             })
//           }
//           fullWidth
//         >
//           <MenuItem value="Yes">Yes</MenuItem>
//           <MenuItem value="No">No</MenuItem>
//         </Select>
//       ),
//       renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
//     },
//     {
//       field: 'routedforExecution',
//       headerName: 'Routed For Execution',
//       minWidth: 160,
//       flex: 0.1,
//       display: 'flex',
//       renderHeader: () => {
//         return (
//           <>
//             {loading ? (
//               <Skeleton
//                 animation="wave"
//                 variant="rounded"
//                 width={150}
//               />
//             ) : (
//               <Typography
//                 variant="subtitle2"
//                 fontWeight={600}
//               >
//                 Routed For Execution
//               </Typography>
//             )}
//           </>
//         );
//       },
//       renderEditCell: (params) => (
//         <Select
//           value={params.value}
//           onChange={(e) =>
//             params.api.setEditCellValue({
//               id: params.id,
//               field: params.field,
//               value: e.target.value,
//             })
//           }
//           fullWidth
//         >
//           <MenuItem value="Yes">Yes</MenuItem>
//           <MenuItem value="No">No</MenuItem>
//         </Select>
//       ),
//       renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
//     },
//     {
//       field: 'typeofZoning',
//       headerName: 'Type of Zoning',
//       minWidth: 160,
//       flex: 0.1,
//       display: 'flex',
//       renderHeader: () => {
//         return (
//           <>
//             {loading ? (
//               <Skeleton
//                 animation="wave"
//                 variant="rounded"
//                 width={150}
//               />
//             ) : (
//               <Typography
//                 variant="subtitle2"
//                 fontWeight={600}
//               >
//                 Type of Zoning
//               </Typography>
//             )}
//           </>
//         );
//       },
//       renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
//     },
//     {
//       field: 'zoningDuration',
//       headerName: 'Zoning Duration',
//       minWidth: 160,
//       flex: 0.1,
//       display: 'flex',
//       renderHeader: () => {
//         return (
//           <>
//             {loading ? (
//               <Skeleton
//                 animation="wave"
//                 variant="rounded"
//                 width={150}
//               />
//             ) : (
//               <Typography
//                 variant="subtitle2"
//                 fontWeight={600}
//               >
//                 Zoning Duration
//               </Typography>
//             )}
//           </>
//         );
//       },
//       renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
//     },
//     {
//       field: 'GCBidDate',
//       headerName: 'GC Bid Date',
//       editable: false,
//       minWidth: 150,
//       flex: 0.1,
//       display: 'flex',
//       renderHeader: () => {
//         return (
//           <>
//             {loading ? (
//               <Skeleton
//                 animation="wave"
//                 variant="rounded"
//                 width={150}
//               />
//             ) : (
//               <Typography
//                 variant="subtitle2"
//                 fontWeight={600}
//               >
//                 GC Bid Date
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
//               width={150}
//             />
//           ) : (
//             <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
//           )}
//         </>
//       ),
//     },
//     {
//       field: 'GC_WO_Issued',
//       headerName: 'GC WO Issued',
//       minWidth: 160,
//       flex: 0.1,
//       display: 'flex',
//       renderHeader: () => {
//         return (
//           <>
//             {loading ? (
//               <Skeleton
//                 animation="wave"
//                 variant="rounded"
//                 width={150}
//               />
//             ) : (
//               <Typography
//                 variant="subtitle2"
//                 fontWeight={600}
//               >
//                 GC WO Issued
//               </Typography>
//             )}
//           </>
//         );
//       },
//       renderEditCell: (params) => (
//         <Select
//           value={params.value}
//           onChange={(e) =>
//             params.api.setEditCellValue({
//               id: params.id,
//               field: params.field,
//               value: e.target.value,
//             })
//           }
//           fullWidth
//         >
//           <MenuItem value="Yes">Yes</MenuItem>
//           <MenuItem value="No">No</MenuItem>
//         </Select>
//       ),
//       renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
//     },
//     {
//       field: 'cost',
//       headerName: 'Labour Cost ($)',
//       minWidth: 160,
//       flex: 0.1,
//       display: 'flex',
//       renderHeader: () => {
//         return (
//           <>
//             {loading ? (
//               <Skeleton
//                 animation="wave"
//                 variant="rounded"
//                 width={150}
//               />
//             ) : (
//               <Typography
//                 variant="subtitle2"
//                 fontWeight={600}
//               >
//                 {'Labour Cost ($)'}
//               </Typography>
//             )}
//           </>
//         );
//       },
//       renderCell: (params: any) => <>{loading ? <Skeleton width={130} /> : params.value}</>,
//     },
//     // editable date field
//     // {
//     //   field: 'GCBidDate',
//     //   headerName: 'GC Bid Date',
//     //   type: 'date',
//     //   minWidth: 160,
//     //   flex: 0.5,
//     //   editable: true,
//     //   renderCell: (params: any) => new Date(params.row.date), // Convert string to Date object
//     //   renderEditCell: (params) => (
//     //     <TextField
//     //       type="date"
//     //       fullWidth
//     //       value={formatDateForInput(params.value)}
//     //       onChange={(e) => handleDateChange(e, params)}
//     //     />
//     //   ),
//     // },
//     // {
//     //   field: 'Actions',
//     //   hideable: false,
//     //   headerName: '',
//     //   type: 'string',
//     //   editable: false,
//     //   disableColumnMenu: true,
//     //   sortable: false,
//     //   minWidth: 60,
//     //   flex: 0.1,
//     //   align: 'center',
//     //   cellClassName: 'option-cell',
//     //   display: 'flex',
//     //   renderCell: (params: any) => (
//     //     <>
//     //       {loading ? (
//     //         <Skeleton
//     //           width={30}
//     //           height={30}
//     //         />
//     //       ) : (
//     //         <IconButton
//     //           aria-label="project-menu"
//     //           sx={{ width: '34px' }}
//     //           onClick={(e) => {
//     //             handleProjectBtn(e, params.row.id);
//     //           }}
//     //         >
//     //           <FontAwesomeIcon
//     //             icon={faEllipsisStrokeVertical}
//     //             fontSize="18px"
//     //           />
//     //         </IconButton>
//     //       )}
//     //     </>
//     //   ),
//     // },
//   ];

//   const columnGroupingModel: GridColumnGroupingModel = [
//     {
//       groupId: 'group1',
//       headerName: 'RAD Center Information ',
//       description: '',
//       headerClassName: 'top-level-header',
//       children: [{ field: 'verifiedRADCenter' }],
//     },
//     {
//       groupId: 'group2',
//       headerName: 'Structural Analysis',
//       freeReordering: true,
//       headerClassName: 'top-level-header',
//       children: [{ field: 'structuralAnalysisReceived' }],
//     },
//     {
//       groupId: 'group3',
//       headerName: 'Power Design',
//       freeReordering: true,
//       headerClassName: 'top-level-header',
//       children: [{ field: 'utilityAppSubmitted' }],
//     },
//     {
//       groupId: 'group4',
//       headerName: 'Power Walk',
//       freeReordering: true,
//       headerClassName: 'top-level-header',
//       children: [{ field: 'powerWalkRequired' }],
//     },
//     {
//       groupId: 'group5',
//       headerName: 'Legal Review',
//       description: '',
//       headerClassName: 'top-level-header',
//       children: [{ field: 'leaseReviewed' }],
//     },
//     {
//       groupId: 'group6',
//       headerName: 'Lease Execution',
//       freeReordering: true,
//       headerClassName: 'top-level-header',
//       children: [{ field: 'routedforExecution' }],
//     },
//     {
//       groupId: 'group7',
//       headerName: 'Zoning Jurisdiction Requirements',
//       freeReordering: true,
//       headerClassName: 'top-level-header',
//       children: [{ field: 'typeofZoning' }, { field: 'zoningDuration' }],
//     },
//     {
//       groupId: 'group8',
//       headerName: 'Pre-Construction',
//       freeReordering: true,
//       headerClassName: 'top-level-header',
//       children: [{ field: 'GCBidDate' }, { field: 'GC_WO_Issued' }],
//     },
//     {
//       groupId: 'group9',
//       headerName: 'Cost Tracking',
//       description: '',
//       headerClassName: 'top-level-header last-element',
//       children: [{ field: 'cost' }],
//     },
//   ];

//   // const columns: GridColDef[] = [
//   //   {
//   //     field: 'label',
//   //     headerName: 'Task',
//   //     minWidth: 150,
//   //     flex: 0.3,
//   //     display: 'flex',
//   //     renderHeader: () => {
//   //       return (
//   //         <>
//   //           {loading ? (
//   //             <Skeleton
//   //               animation="wave"
//   //               variant="rounded"
//   //               width={130}
//   //             />
//   //           ) : (
//   //             <Typography
//   //               variant="subtitle2"
//   //               fontWeight={600}
//   //             >
//   //               Task
//   //             </Typography>
//   //           )}
//   //         </>
//   //       );
//   //     },
//   //     renderCell: (params: any) => (
//   //       <>
//   //         {loading ? (
//   //           <Skeleton
//   //             animation="wave"
//   //             variant="rounded"
//   //             width={130}
//   //           />
//   //         ) : (
//   //           <Box
//   //             sx={{
//   //               '& a': {
//   //                 color: 'text.primary',
//   //                 textDecoration: 'none',
//   //                 fontWeight: '500',
//   //                 '&:hover': {
//   //                   textDecoration: 'underline',
//   //                   cursor: 'pointer',
//   //                 },
//   //               },
//   //             }}
//   //           >
//   //             <Link onClick={TaskDetailsDialog.handleOpen}>{params.value}</Link>
//   //           </Box>
//   //         )}
//   //       </>
//   //     ),
//   //   },
//   //   {
//   //     field: 'locationId',
//   //     headerName: 'Location ID',
//   //     editable: false,
//   //     minWidth: 150,
//   //     flex: 0.3,
//   //     display: 'flex',
//   //     renderHeader: () => {
//   //       return (
//   //         <>
//   //           {loading ? (
//   //             <Skeleton
//   //               animation="wave"
//   //               variant="rounded"
//   //               width={130}
//   //             />
//   //           ) : (
//   //             <Typography
//   //               variant="subtitle2"
//   //               fontWeight={600}
//   //             >
//   //               Location ID
//   //             </Typography>
//   //           )}
//   //         </>
//   //       );
//   //     },
//   //     renderCell: (params: any) => (
//   //       <>
//   //         {loading ? (
//   //           <Skeleton
//   //             animation="wave"
//   //             variant="rounded"
//   //             width={130}
//   //           />
//   //         ) : (
//   //           params.value
//   //         )}
//   //       </>
//   //     ),
//   //   },
//   //   {
//   //     field: 'createdBy',
//   //     headerName: 'Assignee(s)',
//   //     sortable: false,
//   //     minWidth: 90,
//   //     flex: 0.3,
//   //     editable: true,
//   //     display: 'flex',
//   //     renderHeader: () => {
//   //       return (
//   //         <>
//   //           {loading ? (
//   //             <Skeleton
//   //               animation="wave"
//   //               variant="rounded"
//   //               width={80}
//   //             />
//   //           ) : (
//   //             <Typography
//   //               variant="subtitle2"
//   //               fontWeight={600}
//   //             >
//   //               Assignee(s)
//   //             </Typography>
//   //           )}
//   //         </>
//   //       );
//   //     },
//   //     renderCell: (params: any) => (
//   //       <>
//   //         {loading ? (
//   //           <Skeleton
//   //             animation="wave"
//   //             variant="rounded"
//   //             width={80}
//   //           />
//   //         ) : (
//   //           <>
//   //             {loading ? (
//   //               <Skeleton
//   //                 animation="wave"
//   //                 variant="rounded"
//   //                 width={130}
//   //               />
//   //             ) : (
//   //               <>
//   //                 {params.value.length > 1 ? (
//   //                   <AvatarGroup
//   //                     max={3}
//   //                     sx={{
//   //                       '& .MuiAvatarGroup-avatar': {
//   //                         height: 25,
//   //                         width: 25,
//   //                       },
//   //                     }}
//   //                   >
//   //                     {params.value.map((user: any, index: number) => {
//   //                       return (
//   //                         <>
//   //                           <Tooltip title={user.name}>
//   //                             <Avatar
//   //                               sx={{
//   //                                 width: '25px',
//   //                                 height: '25px',
//   //                                 fontSize: '12px',
//   //                                 backgroundColor:
//   //                                   avatarBackgroundColors.find((color) => color.id === index)
//   //                                     ?.color || '#FFFFFF',
//   //                               }}
//   //                               {...stringAvatar(user.name)}
//   //                             />
//   //                           </Tooltip>
//   //                         </>
//   //                       );
//   //                     })}
//   //                   </AvatarGroup>
//   //                 ) : (
//   //                   params.value.map((user: any, index: number) => {
//   //                     return (
//   //                       <>
//   //                         <Box>
//   //                           <Stack
//   //                             direction="row"
//   //                             gap={1}
//   //                             alignItems="center"
//   //                           >
//   //                             <Avatar
//   //                               sx={{
//   //                                 width: '25px',
//   //                                 height: '25px',
//   //                                 fontSize: '12px',
//   //                                 backgroundColor:
//   //                                   avatarBackgroundColors.find(
//   //                                     (color) => color.id === params.row.id
//   //                                   )?.color || '#FFFFFF',
//   //                               }}
//   //                               {...stringAvatar(user.name)}
//   //                             />
//   //                             {user.name}
//   //                           </Stack>
//   //                         </Box>
//   //                       </>
//   //                     );
//   //                   })
//   //                 )}
//   //               </>
//   //             )}
//   //           </>
//   //         )}
//   //       </>
//   //     ),
//   //     /* renderEditCell: (params: any) => (
//   //       <Autocomplete
//   //         options={rows}
//   //         sx={{ width: '100%' }}
//   //         getOptionLabel={(item) => item.createdBy} // accessing createdBy property from each item
//   //         // defaultValue={assigneeItems[1]}
//   //         defaultValue={rows[1]}
//   //         isOptionEqualToValue={(option, value) => option.id === value.id}
//   //         renderOption={renderOption}
//   //         renderInput={(params) => (
//   //           <TextField
//   //             {...params}
//   //             // label="Collaborator"
//   //           />
//   //         )}
//   //         renderTags={(value, getTagProps) =>
//   //           value.map((item, index) => (
//   //             <div
//   //               key={index}
//   //               style={{ display: 'flex', alignItems: 'center' }}
//   //             >
//   //               <Avatar
//   //                 sx={{
//   //                   width: '25px',
//   //                   height: '25px',
//   //                   fontSize: '12px',
//   //                 }}
//   //               >
//   //                 {generateAvatarInitials(item.createdBy)}
//   //               </Avatar>
//   //               {params.value}
//   //             </div>
//   //           ))
//   //         }
//   //       />
//   //     ), */
//   //   },
//   //   {
//   //     field: 'task',
//   //     headerName: 'Predecessor Task(s)',
//   //     editable: false,
//   //     minWidth: 150,
//   //     flex: 0.3,
//   //     display: 'flex',
//   //     renderHeader: () => {
//   //       return (
//   //         <>
//   //           {loading ? (
//   //             <Skeleton
//   //               animation="wave"
//   //               variant="rounded"
//   //               width={130}
//   //             />
//   //           ) : (
//   //             <Typography
//   //               variant="subtitle2"
//   //               fontWeight={600}
//   //             >
//   //               Predecessor Task(s)
//   //             </Typography>
//   //           )}
//   //         </>
//   //       );
//   //     },
//   //     renderCell: (params: any) => (
//   //       <>
//   //         {loading ? (
//   //           <Skeleton
//   //             animation="wave"
//   //             variant="rounded"
//   //             width={130}
//   //           />
//   //         ) : (
//   //           params.value
//   //         )}
//   //       </>
//   //     ),
//   //   },
//   //   {
//   //     field: 'status',
//   //     headerName: 'Status',
//   //     type: 'string',
//   //     editable: false,
//   //     minWidth: 110,
//   //     flex: 0.3,
//   //     display: 'flex',
//   //     renderHeader: () => {
//   //       return (
//   //         <>
//   //           {loading ? (
//   //             <Skeleton
//   //               animation="wave"
//   //               variant="rounded"
//   //               width={90}
//   //             />
//   //           ) : (
//   //             <Typography
//   //               variant="subtitle2"
//   //               fontWeight={600}
//   //             >
//   //               Status
//   //             </Typography>
//   //           )}
//   //         </>
//   //       );
//   //     },
//   //     renderCell: (params: any) => {
//   //       let color: 'primary' | 'secondary' | 'error' | 'info' | 'warning' | 'success';
//   //       switch (params.value) {
//   //         case 'Completed':
//   //           color = 'success';
//   //           break;
//   //         case 'Approved':
//   //           color = 'info';
//   //           break;
//   //         case 'To Do':
//   //           color = 'primary';
//   //           break;
//   //         case 'Rejected':
//   //           color = 'error';
//   //           break;
//   //         case 'Pending Approval':
//   //           color = 'warning';
//   //           break;
//   //         default:
//   //           color = 'secondary';
//   //       }

//   //       return (
//   //         <>
//   //           {loading ? (
//   //             <Skeleton
//   //               animation="wave"
//   //               variant="rounded"
//   //               width={90}
//   //             />
//   //           ) : (
//   //             <SeverityPill
//   //               sx={(theme) => ({
//   //                 color: theme.palette[color].main,
//   //                 backgroundColor:
//   //                   theme.palette.mode === 'dark'
//   //                     ? 'transparent'
//   //                     : convertHexToRGBA(theme.palette[color].main, params.row.statusBgOpacity),
//   //                 borderColor: theme.palette[color].main,
//   //                 borderStyle: 'solid',
//   //                 borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
//   //               })}
//   //             >
//   //               {params.value}
//   //             </SeverityPill>
//   //           )}
//   //         </>
//   //       );
//   //     },
//   //   },
//   //   {
//   //     field: 'date',
//   //     headerName: 'Due Date',
//   //     editable: false,
//   //     minWidth: 150,
//   //     flex: 0.3,
//   //     display: 'flex',
//   //     renderHeader: () => {
//   //       return (
//   //         <>
//   //           {loading ? (
//   //             <Skeleton
//   //               animation="wave"
//   //               variant="rounded"
//   //               width={150}
//   //             />
//   //           ) : (
//   //             <Typography
//   //               variant="subtitle2"
//   //               fontWeight={600}
//   //             >
//   //               Due Date
//   //             </Typography>
//   //           )}
//   //         </>
//   //       );
//   //     },
//   //     renderCell: (params: any) => (
//   //       <>
//   //         {loading ? (
//   //           <Skeleton
//   //             animation="wave"
//   //             variant="rounded"
//   //             width={150}
//   //           />
//   //         ) : (
//   //           <Box>{formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
//   //         )}
//   //       </>
//   //     ),
//   //   },
//   // ];

//   const isMounted = useMounted();
//   const { setComponent } = useUI<UiContextType>();

//   function stringAvatar(name: string) {
//     return {
//       children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
//     };
//   }

//   const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);

//   useEffect(() => {
//     const initialColors = rows.map((row, index) => ({
//       id: row.id,
//       color: getColorByIndex(index),
//       lighterColor: getLighterColorByIndex(index),
//     }));
//     setAvatarBackgroundColors(initialColors);
//     if (isMounted()) {
//       setComponent(
//         <NavInfo
//           title={
//             <>
//               <Stack
//                 direction="row"
//                 gap={1}
//               >
//                 <Breadcrumbs
//                   maxItems={2}
//                   separator={<NavigateNextIcon fontSize="small" />}
//                 >
//                   <Link
//                     color="text.primary"
//                     component={RouterLink}
//                     href={paths.dashboard.myprojects.index}
//                     variant="h2"
//                   >
//                     Projects
//                   </Link>
//                   <Link
//                     color="text.primary"
//                     variant="h2"
//                     sx={{
//                       textDecoration: 'none !important',
//                       fontWeight: 'bold',
//                     }}
//                   >
//                     5G RAN Deployment
//                   </Link>
//                 </Breadcrumbs>
//                 <FavIcon />
//               </Stack>
//             </>
//           }
//           showProjectInfo={false}
//         />
//       );
//     }
//   }, [isMounted, setComponent]);

//   return (
//     <>
//       <Stack>
//         <Box>
//           <Card>
//             <div style={{ height: 'calc(100vh - 127px)' }}>
//               <StyledDataGrid
//                 rows={projectTaskRows}
//                 columns={setupBulkColumns}
//                 columnGroupingModel={columnGroupingModel}
//                 density={density}
//                 onDensityChange={(newDensity) => setDensity(newDensity)}
//                 sx={dataGridStylesListView}
//                 pagination
//                 initialState={{
//                   pagination: {
//                     paginationModel: {
//                       pageSize: 100,
//                     },
//                   },
//                   sorting: { sortModel: [{ field: 'date', sort: 'desc' }] },
//                 }}
//                 disableVirtualization
//                 getRowClassName={(params) => `super-app-theme--${params.row.status}`}
//                 pageSizeOptions={[25, 50, 100]}
//                 checkboxSelection={true}
//                 disableRowSelectionOnClick
//                 disableAggregation
//                 disableRowGrouping
//                 slots={{
//                   toolbar: () => (
//                     <CustomToolbar
//                       loadingState={loading}
//                       showCustomMenuButton2={true}
//                       showEllipsisButton={true}
//                       showEllipsisMenuButton={false}
//                       menuItems={[
//                         {
//                           text: 'Change Status',
//                           onClick: () => {
//                             handleClose();
//                           },
//                         },
//                         {
//                           text: 'Change Due Date',
//                           onClick: () => {
//                             handleClose();
//                           },
//                         },
//                       ]}
//                       customMenuButtonProps2={{
//                         buttonColor: 'inherit',
//                         buttonText: (
//                           <>
//                             <Typography variant="body2">View by:&nbsp;</Typography>
//                             <Typography
//                               variant="body2"
//                               sx={{ fontWeight: 600 }}
//                             >
//                               List
//                             </Typography>
//                           </>
//                         ),
//                         buttonVariant: 'text',
//                         menuItems: [
//                           /* {
//                               icon: faListDropdown,
//                               title: 'Milestone',
//                               text: 'View Tasks in Milestone View',
//                               onClick: () => {
//                                 handleClose();
//                                 setListView(true);
//                                 setBoardView(false);
//                                 setCalenderView(false);
//                                 setStatusView(false);
//                               },
//                             },
//                             {
//                               icon: faChartSimpleHorizontal,
//                               title: 'Status',
//                               text: 'View Tasks by Status',
//                               onClick: () => {
//                                 handleClose();
//                                 setListView(false);
//                                 setBoardView(false);
//                                 setCalenderView(false);
//                                 setStatusView(true);
//                               },
//                             }, */
//                           {
//                             icon: faObjectsColumn,
//                             title: 'Board',
//                             text: 'View Tasks in Board View',
//                             onClick: () => {
//                               handleClose();
//                               setListView(false);
//                               setBoardView(true);
//                               setCalenderView(false);
//                               setStatusView(false);
//                             },
//                           },
//                           /* {
//                               icon: faCalendar,
//                               title: 'Calendar',
//                               text: 'View Tasks in Calendar',
//                               onClick: () => {
//                                 handleClose();
//                                 setListView(false);
//                                 setBoardView(false);
//                                 setCalenderView(true);
//                                 setStatusView(false);
//                               },
//                             }, */
//                         ],
//                       }}
//                       RowSelectionModel={rowSelectionModel}
//                       showCreateButton={false}
//                       showBulkUpdate={true}
//                       onBulkUpdateClick={() => {
//                         router.push(paths.dashboard.myprojects.taskBulkUpdate.index);
//                       }}
//                       showBatchUpdate={false}
//                       buttonText="Create"
//                       onCreateButtonClick={() => {
//                         /* router.push(paths.dashboard.locations.tasks.createTask.index); */
//                       }}
//                     />
//                   ),
//                   noRowsOverlay: CustomNoRowsOverlay,
//                   noResultsOverlay: CustomNoResultOverlay,
//                 }}
//                 slotProps={{
//                   columnsPanel: {
//                     sx: {
//                       [`& .MuiDataGrid-columnsManagement > label:first-child`]: {
//                         display: 'none',
//                       },
//                     },
//                   },
//                 }}
//                 onRowSelectionModelChange={(newRowSelectionModel) => {
//                   {
//                     newRowSelectionModel.length > 0
//                       ? setRowSelectionModel(true)
//                       : setRowSelectionModel(false);
//                   }
//                 }}
//               />
//             </div>
//           </Card>
//           <Menu
//             id="project-menu"
//             anchorEl={anchorProjectBtn}
//             open={openProjectBtn}
//             onClose={() => {
//               handleClose();
//             }}
//             MenuListProps={{
//               'aria-labelledby': 'project-menu',
//             }}
//           >
//             <MenuItem onClick={handleClose}>Edit</MenuItem>
//             <MenuItem onClick={handleClose}>Delete</MenuItem>
//           </Menu>
//         </Box>
//       </Stack>
//       <TaskDetailsDrawer
//         onClose={TaskDetailsDialog.handleClose}
//         open={TaskDetailsDialog.open}
//       />
//     </>
//   );
// };

// export default Page;
