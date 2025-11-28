// import type { FC } from 'react';
// import type { DropzoneOptions, FileWithPath } from 'react-dropzone';
// import React, { useState, useCallback, useEffect } from 'react';
// import { useDropzone } from 'react-dropzone';
// import Upload01Icon from '@untitled-ui/icons-react/build/esm/Upload01';
// import XIcon from '@untitled-ui/icons-react/build/esm/X';
// import Avatar from '@mui/material/Avatar';
// import Alert from '@mui/material/Alert';
// import Box from '@mui/material/Box';
// import Button from '@mui/material/Button';
// import IconButton from '@mui/material/IconButton';
// import List from '@mui/material/List';
// import ListItem from '@mui/material/ListItem';
// import ListItemIcon from '@mui/material/ListItemIcon';
// import ListItemText from '@mui/material/ListItemText';
// import Stack from '@mui/material/Stack';
// import SvgIcon from '@mui/material/SvgIcon';
// import Tooltip from '@mui/material/Tooltip';
// import Typography from '@mui/material/Typography';
// import Modal from '@mui/material/Modal';
// import Paper from '@mui/material/Paper';
// import CircularProgress from '@mui/material/CircularProgress';

// import { FileIcon } from 'src/components/file-icon';
// import { bytesToSize } from 'src/utils/bytes-to-size';
// import { common } from '@mui/material/colors';
// import { alpha } from '@mui/system/colorManipulator';
// import { useTheme } from '@mui/material/styles';
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
// import { faTimes, faTrash } from '@fortawesome/pro-light-svg-icons';

// export type File = FileWithPath;

// interface FileDropzoneProps extends DropzoneOptions {
//   caption?: string;
//   removeAllText?: string;
//   uploadAreaClassName?: string;
//   files?: File[];
//   onRemove?: (file: File) => void;
//   onRemoveAll?: () => void;
//   onUpload?: () => void;
//   uploadDone?: boolean;
//   maxFiles?: number;
//   width?: number | string;
//   uploaderText?: string;
//   uploadProgress?: { [key: string]: number }; // Progress per file (0-100)
// }

// export const FileDropzone: FC<FileDropzoneProps> = (props) => {
//   const {
//     caption,
//     files = [],
//     uploadAreaClassName,
//     onRemove,
//     onRemoveAll,
//     removeAllText = 'Remove All',
//     onUpload,
//     uploadDone,
//     maxFiles,
//     width,
//     uploaderText = '',
//     uploadProgress = {},
//     ...other
//   } = props;
//   const theme = useTheme();
//   const { getRootProps, getInputProps, isDragActive } = useDropzone(other);
//   const [isRightPanelOpen, setRightPanelOpen] = React.useState<boolean>(false);
//   const [isDragOverPage, setIsDragOverPage] = React.useState<boolean>(false);

//   const hasAnyFiles = files.length > 0;

//   const [isErrorFile, setErrorFile] = React.useState<boolean>(false);

//   // Get icon color based on file extension
//   const getFileIconColor = (extension: string | undefined): string => {
//     if (!extension) return theme.palette.error.main;

//     const ext = extension.toLowerCase();

//     // Document types
//     if (['doc', 'docx'].includes(ext)) {
//       return '#2196F3'; // Blue
//     }
//     if (['xls', 'xlsx', 'csv'].includes(ext)) {
//       return '#4CAF50'; // Green
//     }
//     if (['ppt', 'pptx'].includes(ext)) {
//       return '#F44336'; // Red
//     }
//     if (['pdf'].includes(ext)) {
//       return theme.palette.error.main; // Red (existing)
//     }
//     if (['txt', 'text'].includes(ext)) {
//       return '#757575'; // Grey
//     }
//     if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) {
//       return '#FF9800'; // Orange
//     }
//     if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(ext)) {
//       return '#9C27B0'; // Purple
//     }
//     if (['mp4', 'avi', 'mov', 'wmv', 'flv'].includes(ext)) {
//       return '#E91E63'; // Pink
//     }
//     if (['mp3', 'wav', 'flac', 'aac'].includes(ext)) {
//       return '#00BCD4'; // Cyan
//     }

//     // Default color
//     return theme.palette.error.main;
//   };

//   useEffect(() => {
//     const isError = files.some((item) => item.name.includes('error'));
//     setErrorFile(isError);
//   }, [files]);

//   // Track drag events globally on the page
//   useEffect(() => {
//     let dragCounter = 0;

//     const handleDragEnter = (e: DragEvent) => {
//       e.preventDefault();
//       e.stopPropagation();
//       dragCounter++;
//       if (e.dataTransfer?.types.includes('Files')) {
//         setIsDragOverPage(true);
//       }
//     };

//     const handleDragLeave = (e: DragEvent) => {
//       e.preventDefault();
//       e.stopPropagation();
//       dragCounter--;
//       if (dragCounter === 0) {
//         setIsDragOverPage(false);
//       }
//     };

//     const handleDragOver = (e: DragEvent) => {
//       e.preventDefault();
//       e.stopPropagation();
//       if (e.dataTransfer?.types.includes('Files')) {
//         setIsDragOverPage(true);
//       }
//     };

//     const handleDrop = (e: DragEvent) => {
//       e.preventDefault();
//       e.stopPropagation();
//       dragCounter = 0;
//       setIsDragOverPage(false);
//     };

//     // Add event listeners to document
//     document.addEventListener('dragenter', handleDragEnter);
//     document.addEventListener('dragleave', handleDragLeave);
//     document.addEventListener('dragover', handleDragOver);
//     document.addEventListener('drop', handleDrop);

//     return () => {
//       document.removeEventListener('dragenter', handleDragEnter);
//       document.removeEventListener('dragleave', handleDragLeave);
//       document.removeEventListener('dragover', handleDragOver);
//       document.removeEventListener('drop', handleDrop);
//     };
//   }, []);

//   return (
//     <div style={{ margin: 0, padding: 0 }}>
//       {/* Drag and Drop Overlay Modal */}
//       <Modal
//         open={isDragActive || isDragOverPage}
//         sx={{
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'center',
//           zIndex: 9999,
//         }}
//         disableAutoFocus
//         disableEnforceFocus
//         BackdropProps={{
//           sx: {
//             backgroundColor:
//               theme.palette.mode === 'dark' ? 'rgba(0, 0, 0, 0.75)' : 'rgba(0, 0, 0, 0.5)',
//           },
//         }}
//       >
//         <Paper
//           elevation={0}
//           sx={{
//             position: 'relative',
//             width: '90%',
//             p: 4,
//             backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : 'transparent',
//             outline: 'none',
//             boxShadow: 'none',
//           }}
//         >
//           <Stack
//             spacing={3}
//             alignItems="center"
//             justifyContent="center"
//           >
//             <Box
//               sx={{
//                 width: 80,
//                 height: 80,
//                 borderRadius: 2,
//                 backgroundColor: 'primary.dark',
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 border: `2px dashed ${theme.palette.common.white}`,
//               }}
//             >
//               <SvgIcon
//                 sx={{
//                   fontSize: 34,
//                   color: 'common.white',
//                 }}
//               >
//                 <Upload01Icon />
//               </SvgIcon>
//             </Box>
//             <Typography
//               variant="h5"
//               sx={{
//                 fontWeight: 600,
//                 color: 'common.white',
//               }}
//             >
//               Add anything
//             </Typography>
//             <Typography
//               variant="body1"
//               sx={{
//                 color: 'common.white',
//                 textAlign: 'center',
//               }}
//             >
//               Drop any file here to add it to the conversation
//             </Typography>
//           </Stack>
//         </Paper>
//       </Modal>

//       {/* Only show dropzone when there are no files */}
//       {!hasAnyFiles && (
//         <Box
//           sx={{
//             alignItems: 'center',
//             border: 'none',
//             borderRadius: '18px',
//             backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'transparent',
//             display: 'flex',
//             flexWrap: 'wrap',
//             justifyContent: 'center',
//             outline: 'none',
//             px: 4,
//             py: 2.5,
//             color: 'text.secondary',
//             fontSize: '16px',
//             width: width,
//             ...(isDragActive && {
//               backgroundColor: theme.palette.mode === 'dark' ? 'neutral.700' : 'action.hover',
//               opacity: 0.7,
//             }),
//             '&:hover': {
//               color: 'primary.main',
//               cursor: 'pointer',
//               opacity: 0.7,
//             },
//             '&.exceed-file-limit': {
//               pointerEvents: 'none',
//               backgroundColor: 'action.hover',
//               opacity: 0.5,
//             },
//           }}
//           {...getRootProps()}
//           className={files.length === maxFiles ? 'exceed-file-limit' : ''}
//         >
//           <input {...getInputProps()} />
//           <Stack
//             alignItems="center"
//             direction="row"
//             spacing={1.5}
//             className={uploadAreaClassName || 'file-dropzone-stack'}
//           >
//             <SvgIcon sx={{ fontSize: '20px' }}>
//               <Upload01Icon />
//             </SvgIcon>

//             <Stack spacing={1}>
//               <Typography
//                 sx={{
//                   '& span': {
//                     textDecoration: 'underline',
//                   },
//                 }}
//                 variant="body1"
//               >
//                 {uploaderText === '' ? (
//                   <>
//                     {' '}
//                     <span>Click to upload</span> or drag and drop
//                   </>
//                 ) : (
//                   <>{uploaderText}</>
//                 )}
//               </Typography>
//               {caption && (
//                 <Typography
//                   color="text.secondary"
//                   variant="caption"
//                 >
//                   {caption}
//                 </Typography>
//               )}
//               {/* <List
//                 component="ul"
//                 sx={{
//                   display: 'flex',
//                   flexDirection: 'column',
//                   gap: 1,
//                   padding: 0,
//                   margin: 0,
//                   listStyleType: 'disc',
//                   paddingLeft: '20px',
//                   '& li': {
//                     padding: 0,
//                     paddingLeft: '4px',
//                     display: 'list-item',
//                   },
//                 }}
//               >
//                 <ListItem>JPG or PNG</ListItem>
//                 <ListItem>Max 10 MB</ListItem>
//                 <ListItem>Full-frame shots deliver best accuracy</ListItem>
//               </List> */}
//             </Stack>
//           </Stack>
//         </Box>
//       )}
//       {hasAnyFiles && (
//         <Box sx={{ my: 1.5 }}>
//           <List
//             sx={{
//               display: 'flex',
//               flexWrap: 'nowrap',
//               gap: 0,
//               margin: 0, // Remove default margin
//               padding: 0,
//               overflowX: 'auto',
//               overflowY: 'hidden',
//               scrollbarWidth: 'none', // Hide scrollbar for Firefox
//               msOverflowStyle: 'none', // Hide scrollbar for IE and Edge
//               '&::-webkit-scrollbar': {
//                 display: 'none', // Hide scrollbar for Chrome, Safari, and Opera
//               },
//             }}
//           >
//             {files.map((file) => {
//               const extension = file.name.split('.').pop()?.toUpperCase();
//               const fileURL = URL.createObjectURL(file);
//               const isImage = ['jpg', 'jpeg', 'png', 'gif', 'svg'].includes(
//                 file.name.split('.').pop()?.toLowerCase() || ''
//               );

//               return (
//                 <>
//                   {!isErrorFile ? (
//                     <ListItem
//                       key={file.path}
//                       sx={{
//                         width: 'auto',
//                         padding: 0,
//                         px: 1,
//                         position: 'relative',
//                       }}
//                     >
//                       {!isImage ? (
//                         // Non-image files: Display as chip/card style
//                         <Box
//                           sx={{
//                             display: 'flex',
//                             alignItems: 'center',
//                             gap: 1,
//                             px: 1,
//                             py: 1,
//                             borderRadius: 2,
//                             backgroundColor:
//                               theme.palette.mode === 'dark'
//                                 ? 'neutral.900'
//                                 : 'rgba(92, 92, 92, 0.08)',
//                             border: `1px solid ${
//                               theme.palette.mode === 'dark'
//                                 ? 'rgba(255, 255, 255, 0.1)'
//                                 : 'rgba(0, 0, 0, 0.1)'
//                             }`,
//                             width: 280,
//                             minWidth: 300,
//                             maxWidth: 280,
//                             position: 'relative',
//                             flexShrink: 0,
//                           }}
//                         >
//                           {/* File Icon */}
//                           <Box
//                             sx={{
//                               width: 40,
//                               height: 40,
//                               borderRadius: 1,
//                               backgroundColor: getFileIconColor(extension?.toLowerCase()),
//                               display: 'flex',
//                               alignItems: 'center',
//                               justifyContent: 'center',
//                               flexShrink: 0,
//                               position: 'relative',
//                               transition: 'all 0.3s ease',
//                               '& img': {
//                                 width: 24,
//                                 height: 24,
//                                 filter: 'brightness(0) invert(1)',
//                               },
//                             }}
//                           >
//                             <FileIcon extension={extension?.toLowerCase() || ''} />
//                             {/* Upload Progress Indicator - Circular Progress Ring */}
//                             {uploadProgress[file.path || file.name] !== undefined &&
//                               uploadProgress[file.path || file.name] < 100 && (
//                                 <Box
//                                   sx={{
//                                     position: 'absolute',
//                                     top: -2,
//                                     left: -2,
//                                     width: 40,
//                                     height: 40,
//                                   }}
//                                 >
//                                   <CircularProgress
//                                     size={44}
//                                     thickness={3}
//                                     variant="determinate"
//                                     value={uploadProgress[file.path || file.name]}
//                                     sx={{
//                                       position: 'absolute',
//                                       color: theme.palette.primary.main,
//                                       top: 0,
//                                       left: 0,
//                                       '& .MuiCircularProgress-circle': {
//                                         strokeLinecap: 'round',
//                                       },
//                                     }}
//                                   />
//                                 </Box>
//                               )}
//                             {/* Upload Complete - Green Circular Ring with Checkmark */}
//                             {uploadProgress[file.path || file.name] === 100 && (
//                               <>
//                                 {/* Green circular ring with glow effect */}
//                                 <Box
//                                   sx={{
//                                     position: 'absolute',
//                                     top: -2,
//                                     left: -2,
//                                     width: 40,
//                                     height: 40,
//                                     borderRadius: '50%',
//                                     border: `2px solid ${theme.palette.success.main}`,
//                                     boxShadow: `0 0 8px ${alpha(
//                                       theme.palette.success.main,
//                                       0.4
//                                     )}, 0 0 12px ${alpha(theme.palette.success.main, 0.2)}`,
//                                     display: 'flex',
//                                     alignItems: 'center',
//                                     justifyContent: 'center',
//                                     backgroundColor: 'transparent',
//                                   }}
//                                 >
//                                   {/* Checkmark icon */}
//                                   <Box
//                                     sx={{
//                                       width: 20,
//                                       height: 20,
//                                       borderRadius: '50%',
//                                       backgroundColor: theme.palette.success.main,
//                                       display: 'flex',
//                                       alignItems: 'center',
//                                       justifyContent: 'center',
//                                     }}
//                                   >
//                                     <Typography
//                                       sx={{
//                                         color: 'common.white',
//                                         fontSize: '12px',
//                                         lineHeight: 1,
//                                         fontWeight: 600,
//                                       }}
//                                     >
//                                       ✓
//                                     </Typography>
//                                   </Box>
//                                 </Box>
//                               </>
//                             )}
//                           </Box>

//                           {/* File Info */}
//                           <Box sx={{ flexGrow: 1, maxWidth: 216 }}>
//                             <Typography
//                               variant="body2"
//                               sx={{
//                                 fontWeight: 500,
//                                 color: theme.palette.text.primary,
//                                 overflow: 'hidden',
//                                 textOverflow: 'ellipsis',
//                                 whiteSpace: 'nowrap',
//                               }}
//                             >
//                               {file.name}
//                             </Typography>
//                             <Typography
//                               variant="caption"
//                               sx={{
//                                 color: theme.palette.text.secondary,
//                                 textTransform: 'uppercase',
//                               }}
//                             >
//                               {extension || 'FILE'}
//                             </Typography>
//                           </Box>

//                           {/* Remove Button */}
//                           <IconButton
//                             size="small"
//                             onClick={(e) => {
//                               e.stopPropagation();
//                               onRemove?.(file);
//                             }}
//                             sx={{
//                               position: 'absolute',
//                               top: 4,
//                               right: 4,
//                               width: 20,
//                               height: 20,
//                               backgroundColor:
//                                 theme.palette.mode === 'dark' ? 'neutral.700' : 'common.white',
//                               color: theme.palette.text.primary,
//                               '&:hover': {
//                                 backgroundColor:
//                                   theme.palette.mode === 'dark' ? 'neutral.600' : 'grey.300',
//                               },
//                               flexShrink: 0,
//                             }}
//                           >
//                             {uploadDone ? (
//                               <FontAwesomeIcon
//                                 icon={faTrash}
//                                 style={{ fontSize: '12px' }}
//                               />
//                             ) : (
//                               <FontAwesomeIcon
//                                 icon={faTimes}
//                                 style={{ fontSize: '14px' }}
//                               />
//                             )}
//                           </IconButton>
//                         </Box>
//                       ) : (
//                         <Box
//                           sx={{
//                             display: 'flex',
//                             alignItems: 'center',
//                             justifyContent: 'center',
//                             px: 1,
//                             py: 1,
//                             borderRadius: 2,
//                             backgroundColor:
//                               theme.palette.mode === 'dark'
//                                 ? 'neutral.900'
//                                 : 'rgba(92, 92, 92, 0.08)',
//                             border: `1px solid ${
//                               theme.palette.mode === 'dark'
//                                 ? 'rgba(255, 255, 255, 0.1)'
//                                 : 'rgba(0, 0, 0, 0.1)'
//                             }`,
//                             width: 64,
//                             height: 64,
//                             position: 'relative',
//                             flexShrink: 0,
//                           }}
//                         >
//                           <Box
//                             sx={{
//                               display: 'flex',
//                               alignItems: 'center',
//                               justifyContent: 'center',
//                               width: '100%',
//                               height: '100%',
//                             }}
//                           >
//                             <img
//                               src={fileURL}
//                               style={{
//                                 objectFit: 'contain',
//                                 width: '50px',
//                                 height: '50px',
//                                 borderRadius: '8px',
//                               }}
//                             />
//                           </Box>
//                           <Tooltip title="Remove">
//                             <IconButton
//                               size="small"
//                               onClick={(e) => {
//                                 e.stopPropagation();
//                                 onRemove?.(file);
//                               }}
//                               sx={{
//                                 position: 'absolute',
//                                 top: 4,
//                                 right: 4,
//                                 width: 20,
//                                 height: 20,
//                                 backgroundColor:
//                                   theme.palette.mode === 'dark' ? 'neutral.700' : 'common.white',
//                                 color: theme.palette.text.primary,
//                                 '&:hover': {
//                                   backgroundColor:
//                                     theme.palette.mode === 'dark' ? 'neutral.600' : 'grey.300',
//                                 },
//                               }}
//                             >
//                               {uploadDone ? (
//                                 <FontAwesomeIcon
//                                   icon={faTrash}
//                                   style={{ fontSize: '12px' }}
//                                 />
//                               ) : (
//                                 <FontAwesomeIcon
//                                   icon={faTimes}
//                                   style={{ fontSize: '14px' }}
//                                 />
//                               )}
//                             </IconButton>
//                           </Tooltip>
//                         </Box>
//                       )}
//                     </ListItem>
//                   ) : (
//                     <>
//                       <Alert
//                         severity="error"
//                         sx={{ flexGrow: 1 }}
//                       >
//                         File upload failed. Ensure the file is in the correct format and try again
//                       </Alert>
//                     </>
//                   )}
//                   {/* {!isErrorFile ? (
//                     <ListItem
//                       key={file.path}
//                       sx={{
//                         border: 1,
//                         borderColor: 'divider',
//                         borderRadius: 1,
//                         '& + &': {
//                           mt: 1,
//                         },
//                       }}
//                     >
//                       <ListItemIcon>
//                         {extension !== 'jpg' &&
//                         extension !== 'png' &&
//                         extension !== 'gif' &&
//                         extension !== 'svg' ? (
//                           <FileIcon extension={extension} />
//                         ) : (
//                           <img
//                             src={fileURL}
//                             style={{
//                               objectFit: 'fill',
//                               width: '50px',
//                               height: '50px',
//                               borderRadius: '8px',
//                               border: '1px solid #E5E7EB',
//                             }}
//                           />
//                         )}
//                       </ListItemIcon>
//                       <ListItemText
//                         primary={file.name}
//                         primaryTypographyProps={{ variant: 'subtitle2' }}
//                         secondary={bytesToSize(file.size)}
//                       />
//                       <Tooltip title="Remove">
//                         <IconButton
//                           edge="end"
//                           onClick={() => onRemove?.(file)}
//                         >
//                           {uploadDone ? (
//                             <SvgIcon
//                               color="error"
//                               sx={{ fontSize: '20px' }}
//                             >
//                               <FontAwesomeIcon icon={faTrash} />
//                             </SvgIcon>
//                           ) : (
//                             <SvgIcon>
//                               <XIcon />
//                             </SvgIcon>
//                           )}
//                         </IconButton>
//                       </Tooltip>
//                     </ListItem>
//                   ) : (
//                     <>
//                       <Alert
//                         severity="error"
//                         sx={{ flexGrow: 1 }}
//                       >
//                         File upload failed. Ensure the file is in the correct format and try again
//                       </Alert>
//                     </>
//                   )} */}
//                 </>
//               );
//             })}
//           </List>
//         </Box>
//       )}
//     </div>
//   );
// };
