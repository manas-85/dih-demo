'use client';

import React from 'react';
import { Box, Typography, alpha, type Theme } from '@mui/material';
import type { ExecutionMode } from '../../types/orchestrator';
import { FileIcon } from '@/components/file-icon';

const FILE_TYPE_META: Record<string, { color: string; label: string }> = {
  xlsx: { color: '#4CAF50', label: 'Spreadsheet' },
  xls: { color: '#4CAF50', label: 'Spreadsheet' },
  csv: { color: '#4CAF50', label: 'Spreadsheet' },
  docx: { color: '#2196F3', label: 'Document' },
  doc: { color: '#2196F3', label: 'Document' },
};

interface UserBubbleProps {
  content: string;
  theme: Theme;
  executionMode?: ExecutionMode;
  attachmentFilenames?: string[];
}

const UserBubble: React.FC<UserBubbleProps> = ({
  content,
  theme,
  executionMode,
  attachmentFilenames,
}) => {
  const palette =
    executionMode === 'copilot' ? theme.palette.info : theme.palette.primary;
  const hasAttachments = attachmentFilenames && attachmentFilenames.length > 0;

  return (
    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2.5 }}>
      <Box
        sx={{
          maxWidth: '70%',
          px: 2,
          py: 1.25,
          borderRadius: '16px 16px 4px 16px',
          background: palette.main,
          color: palette.contrastText,
          fontSize: 16,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          transition: 'background 0.2s ease',
        }}
      >
        {hasAttachments && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
            {attachmentFilenames.map((filename) => {
              const ext = filename.split('.').pop()?.toLowerCase() || '';
              const meta = FILE_TYPE_META[ext] || {
                color: theme.palette.grey[500],
                label: ext.toUpperCase() || 'File',
              };
              return (
                <Box
                  key={filename}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    px: 1.5,
                    py: 0.75,
                    borderRadius: 1.5,
                    backgroundColor: alpha(palette.contrastText, 0.15),
                    maxWidth: 240,
                  }}
                >
                  <Box
                    sx={{
                      width: 32,
                      height: 32,
                      borderRadius: 1,
                      backgroundColor: meta.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      '& img': {
                        width: 18,
                        height: 18,
                        filter: 'brightness(0) invert(1)',
                      },
                    }}
                  >
                    <FileIcon extension={ext} />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 600,
                        fontSize: 13,
                        color: palette.contrastText,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {filename}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        fontSize: 11,
                        color: alpha(palette.contrastText, 0.7),
                      }}
                    >
                      {meta.label}
                    </Typography>
                  </Box>
                </Box>
              );
            })}
          </Box>
        )}
        {content}
      </Box>
    </Box>
  );
};

export default React.memo(UserBubble);
