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
import LinearProgress from '@mui/material/LinearProgress';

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
  showUploadButton?: boolean;
  showRemoveAllButton?: boolean;
  uploadDone?: boolean;
  maxFiles?: number;
  width?: number | string;
  uploaderText?: string;
  showProcessingRules?: boolean;
  processingRules?: string[];
  showProgressBar?: boolean;
  renderFileList?: (
    files: File[],
    onRemove?: (file: File) => void,
    onRemoveAll?: () => void
  ) => React.ReactNode;
}

export const FileDropzone: FC<FileDropzoneProps> = (props) => {
  const {
    caption,
    files = [],
    onRemove,
    onRemoveAll,
    removeAllText = 'Remove All',
    onUpload,
    showUploadButton = true,
    showRemoveAllButton = true,
    uploadDone,
    maxFiles,
    width,
    uploaderText = '',
    showProcessingRules = false,
    processingRules = [
      'Single ZIP or PDF: Processed as one entity',
      'Multiple ZIPs: Each ZIP processed as a separate entity',
      'Maximum recommended size: 50MB per file',
    ],
    showProgressBar = false,
    renderFileList,
    disabled = false,
    ...other
  } = props;
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ ...other, disabled });

  const hasAnyFiles = files.length > 0;

  const [isErrorFile, setErrorFile] = React.useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  useEffect(() => {
    const isError = files.some((item) => item.name.includes('error'));
    setErrorFile(isError);
  }, [files]);

  // Simulate a quick upload progress when files are dropped/added
  useEffect(() => {
    if (hasAnyFiles && showProgressBar) {
      setIsUploading(true);
      setUploadProgress(10);
      const timer = setInterval(() => {
        setUploadProgress((prev) => {
          const next = prev + 15;
          if (next >= 100) {
            clearInterval(timer);
            setIsUploading(false);
            return 100;
          }
          return next;
        });
      }, 120);
      return () => clearInterval(timer);
    } else {
      setUploadProgress(0);
      setIsUploading(false);
    }
  }, [hasAnyFiles, showProgressBar]);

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
            cursor: disabled ? 'not-allowed' : 'pointer',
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

      {showProcessingRules && (
        <Stack spacing={0} sx={{ mt: 2 }}>
          <Typography variant="subtitle2" fontWeight={600}>
            Smart File Processing Rules
          </Typography>
          {processingRules.map((rule, idx) => (
            <Typography sx={{ fontSize: '14px' }} key={idx} variant="body2" color="text.secondary">
              • {rule}
            </Typography>
          ))}
        </Stack>
      )}

      {showProgressBar && hasAnyFiles && (
        <Box sx={{ mt: 2 }}>
          <LinearProgress
            variant="determinate"
            value={uploadProgress}
            sx={{ height: 6, borderRadius: 3 }}
          />
        </Box>
      )}

      {hasAnyFiles &&
        (renderFileList ? (
          renderFileList(files, onRemove, onRemoveAll)
        ) : (
          <Box sx={{ mt: 2 }}>
            {isErrorFile ? (
              <Alert
                severity="error"
                sx={{ flexGrow: 1, mb: 2 }}
              >
                File upload failed. Ensure the file is in the correct format and try again.
              </Alert>
            ) : null}

            <Box
              sx={{
                maxHeight: 220,
                overflowY: 'auto',
                borderRadius: 1,
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <List
                sx={{
                  margin: 0,
                  padding: 0,
                }}
              >
                {files.map((file) => {
                  const extension = file.name.split('.').pop() || '';
                  return (
                    <ListItem
                      key={file.path ?? file.name}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        px: 2,
                        py: 1,
                        '&:not(:last-of-type)': {
                          borderBottom: '1px solid',
                          borderColor: 'divider',
                        },
                      }}
                      secondaryAction={
                        <IconButton
                          edge="end"
                          size="small"
                          disabled={disabled}
                          onClick={() => onRemove?.(file)}
                        >
                          <SvgIcon
                            color="error"
                            sx={{ fontSize: '18px' }}
                          >
                            <FontAwesomeIcon icon={faTrash} />
                          </SvgIcon>
                        </IconButton>
                      }
                    >
                      <ListItemIcon sx={{ minWidth: 32 }}>
                        <FileIcon extension={extension} />
                      </ListItemIcon>
                      <ListItemText
                        primary={
                          <Typography
                            variant="body2"
                            sx={{
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                            title={file.name}
                          >
                            {file.name}
                          </Typography>
                        }
                        secondary={
                          <Typography
                            variant="caption"
                            color="text.secondary"
                          >
                            {bytesToSize(file.size)}
                          </Typography>
                        }
                      />
                    </ListItem>
                  );
                })}
              </List>
            </Box>

            <Stack
              alignItems="center"
              direction="row"
              justifyContent="flex-end"
              spacing={2}
              sx={{ mt: 2 }}
            >
              {showRemoveAllButton && (
                <Button
                  color="inherit"
                  onClick={onRemoveAll}
                  size="small"
                  type="button"
                  disabled={disabled}
                >
                  {removeAllText}
                </Button>
              )}
              {showUploadButton && !isErrorFile && (
                <Button
                  onClick={onUpload}
                  size="small"
                  type="button"
                  variant="contained"
                  disabled={disabled}
                >
                  Upload
                </Button>
              )}
            </Stack>
          </Box>
        ))}
    </div>
  );
};
