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
  ListItemText,
  useMediaQuery,
  Theme,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark, faPenToSquare, faComment } from '@fortawesome/pro-regular-svg-icons';
import { Scrollbar } from 'src/components/scrollbar';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { useSystemScale } from 'src/lib/hooks/use-system-scale';
import { TruncatedTypography } from './truncated-typography';
import { TruncatedListItemText } from './truncated-list-item-text';

interface Chat {
  chat_id: string;
  title: string;
  timestamp: string;
}

interface ChatSection {
  period: string;
  chats: Chat[];
}

interface SearchChatsDialogProps {
  open: boolean;
  onClose: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isLoading: boolean;
  filteredChatHistory: ChatSection[];
  onNewChat: () => void;
  onChatClick: (chatId: string, title: string) => void;
  formatDate: (timestamp: string) => string;
  toggleOption: string;
}

export default function SearchChatsDialog({
  open,
  onClose,
  searchQuery,
  setSearchQuery,
  isLoading,
  filteredChatHistory,
  onNewChat,
  onChatClick,
  formatDate,
  toggleOption,
}: SearchChatsDialogProps) {
  const theme = useTheme();
  const systemScale = useSystemScale();
  const smallLaptop = useMediaQuery((theme: Theme) => theme.breakpoints.down(1370));

  const handleChatClick = (chat: Chat) => {
    if (typeof window !== 'undefined') {
      const model =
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

  const handleNewChat = () => {
    onNewChat();
    onClose();
  };

  return (
    <CustomDialog
      isOpen={open}
      onClose={onClose}
      isAISearchDialog={true}
      title='Search Chats'
      content={
        <>
          <Stack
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
              placeholder='Search Chats...'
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
            <Stack direction='column' justifyContent='center' alignItems='center' gap={2} sx={{ p: 2, pb: 0 }}>
              <ListItem
                button
                onClick={handleNewChat}
                sx={{
                  px: 1,
                  py: 0.5,
                  borderRadius: 1,
                  '&:hover': {
                    backgroundColor: 'action.hover',
                  },
                }}
              >
                <ListItemIcon sx={{ mr: 1 }}>
                  <SvgIcon sx={{ fontSize: '18px' }}>
                    <FontAwesomeIcon icon={faPenToSquare} />
                  </SvgIcon>
                </ListItemIcon>
                <ListItemText
                  primary='New chat'
                  primaryTypographyProps={{
                    variant: 'body1',
                    sx: {
                      color: 'text.primary',
                      fontWeight: 400,
                    },
                  }}
                />
              </ListItem>
            </Stack>
            <Scrollbar>
              <Stack spacing={1} sx={{ p: 2 }}>
                {isLoading ? (
                  <Stack justifyContent='center' alignItems='center' sx={{ height: 'calc(60vh - 150px)' }}>
                    <Typography
                      variant='body2'
                      sx={{
                        color: 'text.secondary',
                        textAlign: 'center',
                        py: 4,
                      }}
                    >
                      Loading...
                    </Typography>
                  </Stack>
                ) : filteredChatHistory.length === 0 ? (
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
                      {searchQuery ? 'No result found' : 'No chat history'}
                    </Typography>
                  </Stack>
                ) : (
                  filteredChatHistory.map((section, sectionIndex) => (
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
                      {section.chats.map((chat) => (
                        <ListItem
                          key={chat.chat_id}
                          button
                          onClick={() => handleChatClick(chat)}
                          sx={{
                            px: 1,
                            py: searchQuery.trim() ? 1.5 : 0.5,
                            borderRadius: 1,
                            mb: 0.5,
                            cursor: 'pointer',
                            '&:hover': {
                              backgroundColor: 'action.hover',
                            },
                          }}
                        >
                          <ListItemIcon sx={{ mr: 1, minWidth: 'auto' }}>
                            <SvgIcon sx={{ fontSize: '18px' }}>
                              <FontAwesomeIcon icon={faComment} />
                            </SvgIcon>
                          </ListItemIcon>
                          {searchQuery.trim() ? (
                            <>
                              <Box sx={{ flex: 1, minWidth: 0 }}>
                                <TruncatedTypography
                                  text={chat.title}
                                  variant='body1'
                                  sx={{
                                    color: 'text.primary',
                                    fontWeight: 600,
                                    mb: 0.5,
                                    fontSize: '14px',
                                  }}
                                />
                              </Box>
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
                                {formatDate(chat.timestamp)}
                              </Typography>
                            </>
                          ) : (
                            <TruncatedListItemText
                              text={chat.title}
                              primaryTypographyProps={{
                                variant: 'body1',
                                sx: {
                                  color: 'text.primary',
                                  fontWeight: 400,
                                },
                              }}
                            />
                          )}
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
      button2Text='Search'
      Button1={onClose}
      Button2={() => console.log('Search')}
    />
  );
}

