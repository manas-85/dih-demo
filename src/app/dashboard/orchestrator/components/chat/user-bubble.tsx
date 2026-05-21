'use client';

import React from 'react';
import { Box, Typography, alpha, type Theme } from '@mui/material';
import type { ChatMessageAttachment, ExecutionMode } from '../../types/orchestrator';
import { FileIcon } from '@/components/file-icon';

const DOC_TYPE_COLOR: Record<string, string> = {
  Spreadsheet: '#4CAF50',
  PDF: '#F44336',
  Document: '#2196F3',
  Presentation: '#FF9800',
  Text: '#78909C',
  Data: '#7C4DFF',
  File: '#9E9E9E',
};

interface UserBubbleProps {
  content: string;
  theme: Theme;
  executionMode?: ExecutionMode;
  attachments?: ChatMessageAttachment[];
}

const UserBubble: React.FC<UserBubbleProps> = ({
  content,
  theme,
  executionMode,
  attachments,
}) => {
  const palette =
    executionMode === 'copilot' ? theme.palette.info : theme.palette.primary;
  const hasAttachments = attachments && attachments.length > 0;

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
            {attachments.map((att) => {
              const ext = att.filename.split('.').pop()?.toLowerCase() || '';
              const color = DOC_TYPE_COLOR[att.doc_type] ?? DOC_TYPE_COLOR.File;
              return (
                <Box
                  key={att.filename}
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
                      backgroundColor: color,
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
                      {att.filename}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        fontSize: 11,
                        color: alpha(palette.contrastText, 0.7),
                      }}
                    >
                      {att.doc_type}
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
