import type { FC } from 'react';
import type { DropzoneOptions, FileWithPath } from 'react-dropzone';
import React, { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import Upload01Icon from '@untitled-ui/icons-react/build/esm/Upload01';
import XIcon from '@untitled-ui/icons-react/build/esm/X';
import Avatar from '@mui/material/Avatar';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

import { FileIcon } from 'src/components/file-icon';
import { bytesToSize } from 'src/lib/utils/bytes-to-size';
import { common } from '@mui/material/colors';
import { alpha } from '@mui/system/colorManipulator';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes, faTrash } from '@fortawesome/pro-light-svg-icons';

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
}

export const FileDropzone: FC<FileDropzoneProps> = (props) => {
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
    ...other
  } = props;
  const { getRootProps, getInputProps, isDragActive } = useDropzone(other);
  const [isRightPanelOpen, setRightPanelOpen] = React.useState<boolean>(false);

  const hasAnyFiles = files.length > 0;

  const [isErrorFile, setErrorFile] = React.useState<boolean>(false);

  useEffect(() => {
    const isError = files.some((item) => item.name.includes('error'));
    setErrorFile(isError);
  }, [files]);

  return (
    <div>
      <Box
        sx={{
          alignItems: 'center',
          border: 1,
          borderRadius: 1,
          borderStyle: 'solid',
          borderColor: 'divider',
          backgroundColor: alpha(common.black, 0.025),
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          outline: 'none',
          px: 6,
          py: 3,
          width: width,
          ...(isDragActive && {
            backgroundColor: 'action.active',
            opacity: 0.5,
          }),
          '&:hover': {
            backgroundColor: 'action.hover',
            cursor: 'pointer',
            opacity: 0.5,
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
        <Stack
          alignItems="center"
          direction="row"
          spacing={2}
        >
          <Avatar
            sx={{
              height: 56,
              width: 56,
            }}
          >
            <SvgIcon>
              <Upload01Icon />
            </SvgIcon>
          </Avatar>
          <Stack spacing={1}>
            <Typography
              sx={{
                '& span': {
                  textDecoration: 'underline',
                },
              }}
              variant="body1"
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
            {caption && (
              <Typography
                color="text.secondary"
                variant="caption"
              >
                {caption}
              </Typography>
            )}
          </Stack>
        </Stack>
      </Box>
      {hasAnyFiles && (
        <Box sx={{ mt: 2 }}>
          <List
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 1,
              margin: 0, // Remove default margin
              padding: 0,
            }}
          >
            {files.map((file) => {
              const extension = (file.name.split('.').pop() || '').toLowerCase();
              // Handle existing files that already have a URL
              const fileURL = (file as any).existingUrl || URL.createObjectURL(file);


              return (
                <React.Fragment key={itemKey}>
                  {!isErrorFile ? (
                    <ListItem
                      sx={{
                        width: 'auto',
                        padding: 0,
                        position: 'relative',
                        // height: '75px',
                      }}
                    >
                      {extension !== 'jpg' &&
                      extension !== 'png' &&
                      extension !== 'gif' &&
                      extension !== 'svg' ? (
                        <Box sx={{ p: 1, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <FileIcon extension={extension} />
                          <Typography variant="caption" sx={{fontWeight: 700 }}>
                            {extension.toUpperCase()}
                          </Typography>
                          <Tooltip title="Remove">
                            <IconButton
                              size="small"
                              onClick={() => onRemove?.(file)}
                              sx={{
                                position: 'absolute',
                                top: -8,
                                right: -8,
                                backgroundColor: 'background.paper',
                                border: '1px solid',
                                borderColor: 'divider',
                                padding: '4px',
                                '&:hover': {
                                  backgroundColor: 'background.paper',
                                },
                              }}
                            >
                              {uploadDone ? (
                                <SvgIcon
                                  color="error"
                                  sx={{
                                    fontSize: '16px',
                                    color: 'inherit',
                                  }}
                                >
                                  <FontAwesomeIcon icon={faTimes} />
                                </SvgIcon>
                              ) : (
                                <SvgIcon fontSize="small">
                                  <XIcon />
                                </SvgIcon>
                              )}
                            </IconButton>
                          </Tooltip>
                        </Box>
                      ) : (
                        <Box sx={{ position: 'relative' }}>
                          <img
                            src={fileURL}
                            style={{
                              objectFit: 'fill',
                              width: '80px',
                              height: '80px',
                              borderRadius: '8px',
                              // border: '1px solid #E5E7EB',
                            }}
                          />
                          <Tooltip title="Remove">
                            <IconButton
                              size="small"
                              onClick={() => onRemove?.(file)}
                              sx={{
                                position: 'absolute',
                                top: -8,
                                right: -8,
                                backgroundColor: 'background.paper',
                                border: '1px solid',
                                borderColor: 'divider',
                                padding: '4px',
                                '&:hover': {
                                  backgroundColor: 'background.paper',
                                },
                              }}
                            >
                              {uploadDone ? (
                                <SvgIcon
                                  color="error"
                                  sx={{
                                    fontSize: '16px',
                                    color: 'inherit', // or your error color
                                  }}
                                >
                                  <FontAwesomeIcon icon={faTimes} />
                                </SvgIcon>
                              ) : (
                                <SvgIcon fontSize="small">
                                  <XIcon />
                                </SvgIcon>
                              )}
                            </IconButton>
                          </Tooltip>
                        </Box>
                      )}
                    </ListItem>
                  ) : (
                    <>
                      <Alert
                        severity="error"
                        sx={{ flexGrow: 1 }}
                      >
                        File upload failed. Ensure the file is in the correct format and try again
                      </Alert>
                    </>
                  )}
                  {/* {!isErrorFile ? (
                    <ListItem
                      key={file.path}
                      sx={{
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 1,
                        '& + &': {
                          mt: 1,
                        },
                      }}
                    >
                      <ListItemIcon>
                        {extension !== 'jpg' &&
                        extension !== 'png' &&
                        extension !== 'gif' &&
                        extension !== 'svg' ? (
                          <FileIcon extension={extension} />
                        ) : (
                          <img
                            src={fileURL}
                            style={{
                              objectFit: 'fill',
                              width: '50px',
                              height: '50px',
                              borderRadius: '8px',
                              border: '1px solid #E5E7EB',
                            }}
                          />
                        )}
                      </ListItemIcon>
                      <ListItemText
                        primary={file.name}
                        primaryTypographyProps={{ variant: 'subtitle2' }}
                        secondary={bytesToSize(file.size)}
                      />
                      <Tooltip title="Remove">
                        <IconButton
                          edge="end"
                          onClick={() => onRemove?.(file)}
                        >
                          {uploadDone ? (
                            <SvgIcon
                              color="error"
                              sx={{ fontSize: '20px' }}
                            >
                              <FontAwesomeIcon icon={faTrash} />
                            </SvgIcon>
                          ) : (
                            <SvgIcon>
                              <XIcon />
                            </SvgIcon>
                          )}
                        </IconButton>
                      </Tooltip>
                    </ListItem>
                  ) : (
                    <>
                      <Alert
                        severity="error"
                        sx={{ flexGrow: 1 }}
                      >
                        File upload failed. Ensure the file is in the correct format and try again
                      </Alert>
                    </>
                  )} */}
                </React.Fragment>
              );
            })}
          </List>
          {/* <Stack
            alignItems="center"
            direction="row"
            justifyContent="flex-end"
            spacing={2}
            sx={{ mt: 2 }}
          >
            <Button
              color="inherit"
              onClick={onRemoveAll}
              size="small"
              type="button"
            >
              {removeAllText}
            </Button>
            {!isErrorFile && (
              <Button
                onClick={onUpload}
                size="small"
                type="button"
                variant="contained"
              >
                Upload
              </Button>
            )}
          </Stack> */}
        </Box>
      )}
    </div>
  );
};
