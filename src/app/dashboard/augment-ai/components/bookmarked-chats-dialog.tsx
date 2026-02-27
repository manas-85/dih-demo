'use client';

import React from 'react';
import {
  Box,
  Stack,
  TextField,
  IconButton,
  SvgIcon,
  Typography,
  ListItem,
  ListItemIcon,
  CircularProgress,
  Tooltip,
  useMediaQuery,
  Theme,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark, faArrowUpRightFromSquare, faCalendarDay } from '@fortawesome/pro-regular-svg-icons';
import { faBookmark } from '@fortawesome/pro-light-svg-icons';
import { Scrollbar } from 'src/components/scrollbar';
import { useSystemScale } from 'src/lib/hooks/use-system-scale';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { TruncatedTypography } from './truncated-typography';
import { paths } from 'src/paths';

interface BookmarkedChat {
  chat_id: string;
  title: string;
  timestamp: string;
}

interface BookmarkedChatSection {
  period: string;
  chats: BookmarkedChat[];
}

interface BookmarkedChatsDialogProps {
  open: boolean;
  onClose: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isLoading: boolean;
  filteredBookmarkChatHistory: BookmarkedChatSection[];
  onChatClick: (chatId: string, title: string) => void;
  formatDate: (timestamp: string) => string;
  toggleOption: string;
}

export default function BookmarkedChatsDialog({
  open,
  onClose,
  searchQuery,
  setSearchQuery,
  isLoading,
  filteredBookmarkChatHistory,
  onChatClick,
  formatDate,
  toggleOption,
}: BookmarkedChatsDialogProps) {
  const theme = useTheme();
  const systemScale = useSystemScale();
  const smallLaptop = useMediaQuery((theme: Theme) => theme.breakpoints.down(1370));

  const handleChatClick = (chat: BookmarkedChat) => {
    if (typeof window !== 'undefined') {
      const model = toggleOption === 'Insight' ? 'Athena Insight' : 'Athenahub';
      window.dispatchEvent(
        new CustomEvent('augmentAiLoadChatDetails', {
          detail: {
            chat_id: chat.chat_id,
            model: model,
            title: chat.title,
          },
        })
      );

      onChatClick(chat.chat_id, chat.title);
      onClose();
    }
  };

  const handleOpenInNewTab = (event: React.MouseEvent, chat: BookmarkedChat) => {
    event.stopPropagation();
    event.preventDefault();

    if (typeof window !== 'undefined' && chat.chat_id) {
      const moduleParam =
        toggleOption === 'Insight'
          ? 'Athena Insight'
          : toggleOption === 'Portfolio Compass'
            ? 'Portfolio Compass'
            : toggleOption === 'Resource Intelligence'
              ? 'Resource Intelligence'
              : toggleOption === 'Market Pulse'
                ? 'Market Pulse'
                : toggleOption === 'Mesec - CDD'
                  ? 'Mesec - CDD'
                  : toggleOption === 'Performance Inbox'
                    ? 'Performance Inbox'
                    : 'Athenahub';

      const baseUrl = `${window.location.origin}${paths.dashboard.augmentAi.index}`;
      const url = `${baseUrl}?chat_id=${encodeURIComponent(chat.chat_id)}&module=${encodeURIComponent(moduleParam)}`;

      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <CustomDialog
      isOpen={open}
      onClose={onClose}
      isAISearchDialog={true}
      title='Bookmarked Chats'
      content={
        <>
          <Stack
            spacing={1}
            direction='row'
            justifyContent='center'
            alignItems='center'
            gap={2}
            sx={{
              borderBottom: `1px solid ${theme.palette.grey[300]}`,
              width: '100%',
            }}
          >
            <TextField
              fullWidth
              autoFocus
              placeholder='Search Bookmarks...'
              onChange={e => setSearchQuery(e.target.value)}
              value={searchQuery}
              sx={{
                width: 'calc(100% - 90px)',
                '& .MuiInputBase-root': {
                  borderRadius: '0',
                  border: 'none',
                  '&:hover': {
                    border: 'none',
                    backgroundColor: 'transparent',
                  },
                  '&:focus': {
                    border: 'none',
                    boxShadow: 'none',
                  },
                  '&:active': {
                    border: 'none',
                  },
                  '&:focus-within': {
                    border: 'none',
                    boxShadow: 'none',
                  },
                },
                '& .MuiInputBase-input': {
                  pt: '30px',
                  pb: '24px',
                },
              }}
            />
            <IconButton
              onClick={() => {
                if (searchQuery.trim()) {
                  setSearchQuery('');
                } else {
                  onClose();
                }
              }}
            >
              <SvgIcon sx={{ fontSize: '18px', color: 'text.secondary' }}>
                <FontAwesomeIcon icon={faXmark} />
              </SvgIcon>
            </IconButton>
          </Stack>
          <Box
            sx={{
              backgroundColor: 'background.paper',
              borderRadius: 2,
              boxShadow: 1,
              height:
                systemScale >= 125 ? 'calc(100vh - 240px)' : smallLaptop ? 'calc(100vh - 312px)' : 'calc(100vh - 460px)',
              overflow: 'auto',
            }}
          >
            <Scrollbar>
              <Stack spacing={1} sx={{ p: 2 }}>
                {isLoading ? (
                  <Stack justifyContent='center' alignItems='center' sx={{ height: 'calc(60vh - 150px)' }}>
                    <CircularProgress />
                  </Stack>
                ) : filteredBookmarkChatHistory.length === 0 ? (
                  <Stack justifyContent='center' alignItems='center' sx={{ height: 'calc(60vh - 150px)' }}>
                    <Typography
                      variant='h6'
                      sx={{
                        color: 'text.secondary',
                        textAlign: 'center',
                        py: 4,
                        fontWeight: 500,
                        fontSize: '22px',
                      }}
                    >
                      No pinned chats found
                    </Typography>
                  </Stack>
                ) : (
                  filteredBookmarkChatHistory.map((section, sectionIndex) => (
                    <Box key={sectionIndex} sx={{ mb: '16px !important', mt: '0 !important' }}>
                      <Typography
                        variant='caption'
                        sx={{
                          color: 'text.secondary',
                          fontSize: '14px',
                          fontWeight: 500,
                          mb: 1,
                          display: 'block',
                        }}
                      >
                        {section.period}
                      </Typography>
                      {section.chats.map((chat, chatIndex: number) => (
                        <ListItem
                          key={chat.chat_id || chatIndex}
                          button
                          onClick={() => handleChatClick(chat)}
                          sx={{
                            px: 1,
                            py: 1.5,
                            borderRadius: 1,
                            mb: 0.5,
                            cursor: 'pointer',
                            '&:hover': {
                              backgroundColor: 'action.hover',
                            },
                          }}
                        >
                          <ListItemIcon sx={{ mr: 1.5, ml: 0.5, minWidth: 'auto' }}>
                            <SvgIcon sx={{ fontSize: '18px' }}>
                              <FontAwesomeIcon icon={faBookmark} />
                            </SvgIcon>
                          </ListItemIcon>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <TruncatedTypography
                              text={chat.title}
                              variant='body1'
                              sx={{
                                color: 'text.primary',
                                fontWeight: 600,
                                fontSize: '14px',
                              }}
                            />
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography
                              variant='caption'
                              sx={{
                                color: 'text.secondary',
                                fontSize: '14px',
                                ml: 1,
                                whiteSpace: 'nowrap',
                                flexShrink: 0,
                              }}
                            >
                              <SvgIcon
                                sx={{
                                  fontSize: '14px',
                                  marginRight: '4px',
                                  verticalAlign: 'text-top',
                                  marginTop: '2px',
                                }}
                              >
                                <FontAwesomeIcon icon={faCalendarDay} />
                              </SvgIcon>
                              {formatDate(chat.timestamp)}
                            </Typography>
                            <Tooltip title='Open in new tab'>
                              <IconButton onClick={event => handleOpenInNewTab(event, chat)}>
                                <SvgIcon sx={{ fontSize: '16px' }}>
                                  <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                                </SvgIcon>
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </ListItem>
                      ))}
                    </Box>
                  ))
                )}
              </Stack>
            </Scrollbar>
          </Box>
        </>
      }
      button1Text='Close'
      button2Text='Bookmark'
      Button1={onClose}
      Button2={() => console.log('Bookmark')}
    />
  );
}

