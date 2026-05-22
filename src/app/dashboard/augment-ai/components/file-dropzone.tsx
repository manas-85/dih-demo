import type { FC } from 'react';
import type { DropzoneOptions, FileWithPath } from 'react-dropzone';
import React, { useEffect, useMemo } from 'react';
import { useDropzone } from 'react-dropzone';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';

import { FileIcon } from 'src/components/file-icon';
import FileDropOverlay from 'src/components/file-drop-overlay';
import { alpha } from '@mui/system/colorManipulator';
import { useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes, faTrash } from '@fortawesome/pro-light-svg-icons';
import { LiImagePlus } from 'src/icons/li-icons';

export type File = FileWithPath;

interface FileDropzoneProps extends DropzoneOptions {
  caption?: string;
  removeAllText?: string;
  files?: File[];
  onRemove?: (file: File) => void;
  onRemoveAll?: () => void;
  onUpload?: () => void;
  uploadDone?: boolean;
  maxFiles?: number;
  width?: number | string;
  uploaderText?: string;
  uploadProgress?: { [key: string]: number }; // Progress per file (0-100)
}

export const FileDropzone: FC<FileDropzoneProps> = props => {
  const {
    caption,
    files = [],
    onRemove,
    onRemoveAll,
    removeAllText = 'Remove All',
    onUpload,
    uploadDone,
    maxFiles,
    width,
    uploaderText = '',
    uploadProgress = {},
    ...other
  } = props;
  const theme = useTheme();
  const { getRootProps, getInputProps, isDragActive } = useDropzone(other);

  const hasAnyFiles = files.length > 0;

  // Memoize object URLs to avoid creating new ones on every render
  const fileUrls = useMemo(() => {
    const map = new Map<string, string>();
    files.forEach(file => {
      map.set(file.name + file.size + file.lastModified, URL.createObjectURL(file));
    });
    return map;
  }, [files]);

  // Revoke object URLs when files change or component unmounts to prevent memory leaks
  useEffect(() => {
    return () => {
      fileUrls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [fileUrls]);

  const [isErrorFile, setErrorFile] = React.useState<boolean>(false);

  // Get icon color based on file extension
  const getFileIconColor = (extension: string | undefined): string => {
    if (!extension) return theme.palette.error.main;

    const ext = extension.toLowerCase();

    // Document types
    if (['doc', 'docx'].includes(ext)) {
      return '#2196F3'; // Blue
    }
    if (['xls', 'xlsx', 'csv'].includes(ext)) {
      return '#4CAF50'; // Green
    }
    if (['ppt', 'pptx'].includes(ext)) {
      return '#F44336'; // Red
    }
    if (['pdf'].includes(ext)) {
      return theme.palette.error.main; // Red (existing)
    }
    if (['txt', 'text'].includes(ext)) {
      return '#757575'; // Grey
    }
    if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) {
      return '#FF9800'; // Orange
    }
    if (['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(ext)) {
      return '#9C27B0'; // Purple
    }
    if (['mp4', 'avi', 'mov', 'wmv', 'flv'].includes(ext)) {
      return '#E91E63'; // Pink
    }
    if (['mp3', 'wav', 'flac', 'aac'].includes(ext)) {
      return '#00BCD4'; // Cyan
    }

    // Default color
    return theme.palette.error.main;
  };

  useEffect(() => {
    const isError = files.some(item => item.name.includes('error'));
    setErrorFile(isError);
  }, [files]);

  // Forward overlay drops to the same onDrop the inline dropzone uses. The
  // overlay is rendered unconditionally so files can be dropped anywhere
  // on the page — even after the inline dropzone is hidden by `hasAnyFiles`.
  // react-dropzone's onDrop signature includes a DropEvent for native event
  // access; consumers in this app only inspect the accepted-files arg, so a
  // synthetic Event is sufficient.
  const overlayOnFiles = (accepted: FileWithPath[]) => {
    other.onDrop?.(accepted, [], new Event('drop'));
  };

  return (
    <div style={{ margin: 0, padding: 0 }}>
      <FileDropOverlay
        onFiles={overlayOnFiles}
        accept={other.accept}
        maxFiles={maxFiles}
      />

      {/* Only show dropzone when there are no files */}
      {!hasAnyFiles && (
        <Box
          sx={{
            alignItems: 'center',
            border: 'none',
            borderRadius: '18px',
            backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'transparent',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            outline: 'none',
            px: 4,
            py: 2.5,
            color: 'text.secondary',
            fontSize: '16px',
            width: width,
            ...(isDragActive && {
              backgroundColor: theme.palette.mode === 'dark' ? 'neutral.700' : 'action.hover',
              opacity: 0.7,
            }),
            '&:hover': {
              color: 'primary.main',
              cursor: 'pointer',
              opacity: 0.7,
            },
            '&.exceed-file-limit': {
              pointerEvents: 'none',
              backgroundColor: 'action.hover',
              opacity: 0.5,
            },
          }}
          {...getRootProps()}
          className={files.length === maxFiles ? 'exceed-file-limit' : ''}
        >
          <input {...getInputProps()} />
          <Stack alignItems='center' direction='row' spacing={1.5}>
            <Stack direction='column' alignItems='center' spacing={1}>
              <Stack direction='row' spacing={1.5}>
                <LiImagePlus size={24} color='currentColor' />
                <Typography
                  sx={{
                    '& span': {
                      textDecoration: 'underline',
                    },
                  }}
                  variant='body1'
                >
                  {uploaderText === '' ? (
                    <>
                      {' '}
                      <span>Click to upload</span> or drag and drop
                    </>
                  ) : (
                    <>{uploaderText}</>
                  )}
                </Typography>
              </Stack>
              {caption && (
                <Typography color='text.secondary' variant='caption' sx={{ textAlign: 'center' }}>
                  {caption}
                </Typography>
              )}
            </Stack>
          </Stack>
        </Box>
      )}
      {hasAnyFiles && (
        <Box sx={{ my: 1.5 }}>
          <List
            sx={{
              display: 'flex',
              flexWrap: 'nowrap',
              gap: 0,
              margin: 0, // Remove default margin
              padding: 0,
              overflowX: 'auto',
              overflowY: 'hidden',
              scrollbarWidth: 'none', // Hide scrollbar for Firefox
              msOverflowStyle: 'none', // Hide scrollbar for IE and Edge
              '&::-webkit-scrollbar': {
                display: 'none', // Hide scrollbar for Chrome, Safari, and Opera
              },
            }}
          >
            {files.map(file => {
              const extension = file.name.split('.').pop()?.toUpperCase();
              const fileURL = fileUrls.get(file.name + file.size + file.lastModified);
              const isImage = ['jpg', 'jpeg', 'png', 'gif', 'svg'].includes(file.name.split('.').pop()?.toLowerCase() || '');

              return (
                <React.Fragment key={file.path || file.name}>
                  {!isErrorFile ? (
                    <ListItem
                      sx={{
                        width: 'auto',
                        padding: 0,
                        px: 1,
                        position: 'relative',
                      }}
                    >
                      {!isImage ? (
                        // Non-image files: Display as chip/card style
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            px: 1,
                            py: 1,
                            borderRadius: 2,
                            backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'rgba(92, 92, 92, 0.08)',
                            border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                            width: 280,
                            minWidth: 300,
                            maxWidth: 280,
                            position: 'relative',
                            flexShrink: 0,
                          }}
                        >
                          {/* File Icon */}
                          <Box
                            sx={{
                              width: 40,
                              height: 40,
                              borderRadius: 1,
                              backgroundColor: getFileIconColor(extension?.toLowerCase()),
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                              position: 'relative',
                              transition: 'all 0.3s ease',
                              '& img': {
                                width: 24,
                                height: 24,
                                filter: 'brightness(0) invert(1)',
                              },
                            }}
                          >
                            <FileIcon extension={extension?.toLowerCase() || ''} />
                            {/* Upload Progress Indicator - Circular Progress Ring */}
                            {uploadProgress[file.path || file.name] !== undefined && uploadProgress[file.path || file.name] < 100 && (
                              <Box
                                sx={{
                                  position: 'absolute',
                                  top: -2,
                                  left: -2,
                                  width: 40,
                                  height: 40,
                                }}
                              >
                                <CircularProgress
                                  size={44}
                                  thickness={3}
                                  variant='determinate'
                                  value={uploadProgress[file.path || file.name]}
                                  sx={{
                                    position: 'absolute',
                                    color: theme.palette.primary.main,
                                    top: 0,
                                    left: 0,
                                    '& .MuiCircularProgress-circle': {
                                      strokeLinecap: 'round',
                                    },
                                  }}
                                />
                              </Box>
                            )}
                            {/* Upload Complete - Green Circular Ring with Checkmark */}
                            {uploadProgress[file.path || file.name] === 100 && (
                              <>
                                {/* Green circular ring with glow effect */}
                                <Box
                                  sx={{
                                    position: 'absolute',
                                    top: -2,
                                    left: -2,
                                    width: 40,
                                    height: 40,
                                    borderRadius: '50%',
                                    border: `2px solid ${theme.palette.success.main}`,
                                    boxShadow: `0 0 8px ${alpha(theme.palette.success.main, 0.4)}, 0 0 12px ${alpha(theme.palette.success.main, 0.2)}`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    backgroundColor: 'transparent',
                                  }}
                                >
                                  {/* Checkmark icon */}
                                  <Box
                                    sx={{
                                      width: 20,
                                      height: 20,
                                      borderRadius: '50%',
                                      backgroundColor: theme.palette.success.main,
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                    }}
                                  >
                                    <Typography
                                      sx={{
                                        color: 'common.white',
                                        fontSize: '12px',
                                        lineHeight: 1,
                                        fontWeight: 600,
                                      }}
                                    >
                                      ✓
                                    </Typography>
                                  </Box>
                                </Box>
                              </>
                            )}
                          </Box>

                          {/* File Info */}
                          <Box sx={{ flexGrow: 1, maxWidth: 216 }}>
                            <Typography
                              variant='body2'
                              sx={{
                                fontWeight: 500,
                                color: theme.palette.text.primary,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {file.name}
                            </Typography>
                            <Typography
                              variant='caption'
                              sx={{
                                color: theme.palette.text.secondary,
                                textTransform: 'uppercase',
                              }}
                            >
                              {extension || 'FILE'}
                            </Typography>
                          </Box>

                          {/* Remove Button */}
                          <IconButton
                            size='small'
                            onClick={e => {
                              e.stopPropagation();
                              onRemove?.(file);
                            }}
                            sx={{
                              position: 'absolute',
                              top: 4,
                              right: 4,
                              width: 20,
                              height: 20,
                              backgroundColor: theme.palette.mode === 'dark' ? 'neutral.700' : 'common.white',
                              color: theme.palette.text.primary,
                              '&:hover': {
                                backgroundColor: theme.palette.mode === 'dark' ? 'neutral.600' : 'grey.300',
                              },
                              flexShrink: 0,
                            }}
                          >
                            {uploadDone ? (
                              <FontAwesomeIcon icon={faTrash} style={{ fontSize: '12px' }} />
                            ) : (
                              <FontAwesomeIcon icon={faTimes} style={{ fontSize: '14px' }} />
                            )}
                          </IconButton>
                        </Box>
                      ) : (
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            px: 1,
                            py: 1,
                            borderRadius: 2,
                            backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'rgba(92, 92, 92, 0.08)',
                            border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                            width: 64,
                            height: 64,
                            position: 'relative',
                            flexShrink: 0,
                          }}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: '100%',
                              height: '100%',
                            }}
                          >
                            <img
                              src={fileURL}
                              style={{
                                objectFit: 'contain',
                                width: '50px',
                                height: '50px',
                                borderRadius: '8px',
                              }}
                            />
                          </Box>
                          <Tooltip title='Remove'>
                            <IconButton
                              size='small'
                              onClick={e => {
                                e.stopPropagation();
                                onRemove?.(file);
                              }}
                              sx={{
                                position: 'absolute',
                                top: 4,
                                right: 4,
                                width: 20,
                                height: 20,
                                backgroundColor: theme.palette.mode === 'dark' ? 'neutral.700' : 'common.white',
                                color: theme.palette.text.primary,
                                '&:hover': {
                                  backgroundColor: theme.palette.mode === 'dark' ? 'neutral.600' : 'grey.300',
                                },
                              }}
                            >
                              {uploadDone ? (
                                <FontAwesomeIcon icon={faTrash} style={{ fontSize: '12px' }} />
                              ) : (
                                <FontAwesomeIcon icon={faTimes} style={{ fontSize: '14px' }} />
                              )}
                            </IconButton>
                          </Tooltip>
                        </Box>
                      )}
                    </ListItem>
                  ) : (
                    <>
                      <Alert severity='error' sx={{ flexGrow: 1 }}>
                        File upload failed. Ensure the file is in the correct format and try again
                      </Alert>
                    </>
                  )}
                </React.Fragment>
              );
            })}
          </List>
        </Box>
      )}
    </div>
  );
};
