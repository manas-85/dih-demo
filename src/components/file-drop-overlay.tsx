'use client';

import type { Accept, FileWithPath } from 'react-dropzone';
import React, { useEffect, useRef, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Box, Modal, Paper, Stack, SvgIcon, Typography, useTheme } from '@mui/material';
import Upload01Icon from '@untitled-ui/icons-react/build/esm/Upload01';
import XCircleIcon from '@untitled-ui/icons-react/build/esm/XCircle';

/**
 * FileDropOverlay — a page-wide drag-and-drop overlay extracted from
 * `app/dashboard/augment-ai/components/file-dropzone.tsx` so the same UX can
 * be used by the orchestrator and any other surface that wants
 * "drop a file anywhere on the screen."
 *
 * Behavior:
 * - Listens to document-level dragenter / dragleave / dragover / drop events.
 * - Opens a full-screen Modal with a blurred backdrop while a file is being
 *   dragged over the page.
 * - The Modal itself is the drop target — files dropped anywhere on the
 *   page during a drag are captured (an improvement over the AI-suites
 *   original, which lost drops once any files were present).
 * - Filters by ``accept`` and ``maxFiles`` before invoking the callback.
 *
 * Rendering cost when idle: a single ``useEffect`` registering four document
 * listeners. The Modal is unmounted when no drag is active.
 */
export interface FileDropOverlayProps {
  /** Callback fired with the accepted File list once a drop completes. */
  onFiles: (files: FileWithPath[]) => void;
  /** Optional accept map — same shape as react-dropzone's ``accept``. */
  accept?: Accept;
  /** Maximum number of files per drop. ``0`` (default) means no cap. */
  maxFiles?: number;
  /** When true, the overlay never opens and drops are ignored. */
  disabled?: boolean;
  /** Headline shown inside the overlay. */
  title?: string;
  /** Sub-headline shown below the headline. */
  subtitle?: string;
  /** When set, the overlay still appears on drag but shows this error and
   *  rejects the drop instead of accepting files. */
  rejectMessage?: string;
}

const FileDropOverlay: React.FC<FileDropOverlayProps> = ({
  onFiles,
  accept,
  maxFiles = 0,
  disabled = false,
  title = 'Add anything',
  subtitle = 'Drop any file here to add it to the conversation',
  rejectMessage,
}) => {
  const theme = useTheme();
  const [isDragOverPage, setIsDragOverPage] = useState(false);

  // react-dropzone wraps the Modal body so its onDrop callback runs when
  // files are released anywhere over the modal surface.
  const rejected = !!rejectMessage;
  const dropzoneOptions = {
    onDrop: (accepted: FileWithPath[]) => {
      setIsDragOverPage(false);
      if (disabled || rejected || accepted.length === 0) return;
      onFiles(accepted);
    },
    noClick: true,
    noKeyboard: true,
    ...(accept ? { accept } : {}),
    ...(maxFiles > 0 ? { maxFiles } : {}),
    disabled,
  };
  const { getRootProps, getInputProps, isDragActive } = useDropzone(dropzoneOptions);

  // Document-level drag tracking. A counter resists nested dragenter/leave
  // pairs (the browser fires them as the pointer crosses inner elements),
  // which would otherwise cause the overlay to flicker.
  const dragCounterRef = useRef(0);

  useEffect(() => {
    if (disabled) return;
    const counter = dragCounterRef;

    const handleDragEnter = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!e.dataTransfer?.types.includes('Files')) return;
      counter.current += 1;
      setIsDragOverPage(true);
    };
    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      counter.current = Math.max(0, counter.current - 1);
      if (counter.current === 0) setIsDragOverPage(false);
    };
    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };
    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      counter.current = 0;
      setIsDragOverPage(false);
    };

    document.addEventListener('dragenter', handleDragEnter);
    document.addEventListener('dragleave', handleDragLeave);
    document.addEventListener('dragover', handleDragOver);
    document.addEventListener('drop', handleDrop);

    return () => {
      document.removeEventListener('dragenter', handleDragEnter);
      document.removeEventListener('dragleave', handleDragLeave);
      document.removeEventListener('dragover', handleDragOver);
      document.removeEventListener('drop', handleDrop);
      counter.current = 0;
    };
  }, [disabled]);

  const open = !disabled && (isDragOverPage || isDragActive);

  return (
    <Modal
      open={open}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
      }}
      disableAutoFocus
      disableEnforceFocus
      BackdropProps={{
        sx: {
          backgroundColor:
            theme.palette.mode === 'dark'
              ? 'rgba(0, 0, 0, 0.75)'
              : 'rgba(0, 0, 0, 0.5)',
        },
      }}
    >
      <Paper
        elevation={0}
        sx={{
          position: 'relative',
          width: '90%',
          p: 4,
          backgroundColor: 'transparent',
          outline: 'none',
          boxShadow: 'none',
        }}
        {...getRootProps()}
      >
        <input {...getInputProps()} />
        <Stack spacing={3} alignItems="center" justifyContent="center">
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: 2,
              backgroundColor: rejected ? 'error.dark' : 'primary.dark',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: `2px dashed ${theme.palette.common.white}`,
            }}
          >
            <SvgIcon sx={{ fontSize: 34, color: 'common.white' }}>
              {rejected ? <XCircleIcon /> : <Upload01Icon />}
            </SvgIcon>
          </Box>
          <Typography variant="h5" sx={{ fontWeight: 600, color: 'common.white' }}>
            {rejected ? rejectMessage : title}
          </Typography>
          {!rejected && (
            <Typography variant="body1" sx={{ color: 'common.white', textAlign: 'center' }}>
              {subtitle}
            </Typography>
          )}
        </Stack>
      </Paper>
    </Modal>
  );
};

export default React.memo(FileDropOverlay);
