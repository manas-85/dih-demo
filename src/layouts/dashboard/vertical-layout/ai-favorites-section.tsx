import { FC, useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import StarIcon from '@mui/icons-material/Star';
import { yellow } from '@mui/material/colors';
import { InputAdornment, List, ListItem, OutlinedInput, Typography, CircularProgress, Tooltip } from '@mui/material';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import { Scrollbar } from 'src/components/scrollbar';
import Link from 'next/link';
import { paths } from 'src/paths';
import { usePathname } from 'src/lib/hooks/use-pathname';

interface ChatHistoryItem {
  chat_id: string;
  title: string;
  timestamp: string;
  pinned: null | boolean;
}

interface AiFavoritesSectionProps {
  color?: string;
  openDrawer: boolean;
  hovered: boolean;
}

export const AiFavoritesSection: FC<AiFavoritesSectionProps> = ({ color, openDrawer, hovered }) => {
  const pathname = usePathname();
  const [chatHistory, setChatHistory] = useState<ChatHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [aiSearch, setAiSearch] = useState('');

  // Determine which model to fetch based on current page
  const getCurrentModel = (): string => {
    if (pathname?.includes('/augment-insight')) return 'Athena Insight';
    if (pathname?.includes('/augment-hub')) return 'Athenahub';
    if (pathname?.includes('/assets-detection')) return 'Vision';
    if (pathname?.includes('/safety-detection')) return 'Detection';
    return 'Athena Insight'; // fallback
  };

  const currentModel = getCurrentModel();

  // Fetch chat history from API
  const fetchChatHistory = async (model: string) => {
    setIsLoading(true);
    try {
      const response = await fetch('https://platform.augmentgroup.ai/chat-history', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          model: model,
          limit: 20,
          summary: true,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setChatHistory(data.chats || data || []);
      } else {
        console.error('Failed to fetch chat history');
        setChatHistory([]);
      }
    } catch (error) {
      console.error('Error fetching chat history:', error);
      setChatHistory([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch chat history when pathname changes
  useEffect(() => {
    fetchChatHistory(currentModel);
  }, [pathname]);

  // Handle AI search change
  const handleAiSearchChange = (event: any) => {
    setAiSearch(event.target.value);
  };

  // Filter chat history based on search
  const aiFilteredItems = chatHistory.filter(chat => chat.title.toLowerCase().includes(aiSearch.toLowerCase()));

  return (
    <>
      {openDrawer || hovered ? (
        <Box>
          <Stack flexDirection={'row'} gap={1}>
            <StarIcon
              sx={{
                color: yellow[800],
                '& .MuiSvgIcon-root': { fontSize: 24 },
              }}
            />
            <Typography variant='overline' color='var(--nav-section-title-color)'>
              Recent Chats
            </Typography>
          </Stack>
          <OutlinedInput
            sx={{
              my: 1,
              color: theme => (theme.palette.mode === 'light' && color === 'evident' ? 'common.white' : null),
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: theme => (theme.palette.mode === 'light' && color === 'evident' ? 'var(--nav-item-active-bg)' : null),
              },
            }}
            defaultValue=''
            fullWidth
            inputProps={{
              sx: { py: '8px', px: '12px', borderRadius: '12px' },
            }}
            placeholder='Search chats...'
            startAdornment={
              <InputAdornment position='start'>
                <SvgIcon>
                  <SearchMdIcon />
                </SvgIcon>
              </InputAdornment>
            }
            onChange={handleAiSearchChange}
            value={aiSearch}
          />
          <Scrollbar>
            {isLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                <CircularProgress size={24} sx={{ color: 'var(--nav-section-title-color)' }} />
              </Box>
            ) : (
              <List
                sx={{
                  '& .MuiListItem-root': { p: '4px' },
                  '& .MuiListItem-root a': {
                    color: 'var(--nav-section-title-color)',
                    fontSize: '13px',
                    textDecoration: 'none',
                    fontWeight: '500',
                    display: 'block',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  },
                  '& .MuiListItem-root a:hover': {
                    textDecoration: 'underline',
                  },
                }}
              >
                {aiFilteredItems.length > 0 ? (
                  aiFilteredItems.map(chat => (
                    <ListItem key={chat.chat_id}>
                      <Tooltip title={chat.title} placement='right' arrow>
                        <Link href={pathname || paths.dashboard.index}>{chat.title}</Link>
                      </Tooltip>
                    </ListItem>
                  ))
                ) : (
                  <Typography variant='body2' color='var(--nav-section-title-color)' sx={{ px: 1, py: 2, textAlign: 'center', fontSize: '12px' }}>
                    {aiSearch ? 'No chats found' : 'No chat history'}
                  </Typography>
                )}
              </List>
            )}
          </Scrollbar>
        </Box>
      ) : (
        <Box>
          <Stack flexDirection={'row'} gap={1} justifyContent={'center'}>
            <StarIcon
              sx={{
                color: yellow[800],
                '& .MuiSvgIcon-root': { fontSize: 24 },
              }}
            />
          </Stack>
        </Box>
      )}
    </>
  );
};
