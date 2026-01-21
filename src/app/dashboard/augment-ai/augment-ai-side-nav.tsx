import { FC, useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { augmentAiApi } from 'src/app/api/augment-ai';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MuiDrawer from '@mui/material/Drawer';
import Stack from '@mui/material/Stack';
import { Theme, useTheme, CSSObject, styled } from '@mui/material/styles';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPenToSquare,
  faBars,
  faMagnifyingGlass,
  faPlus,
  faEllipsisVertical,
  faGrid2,
  faTrash,
  faChartLine,
  faCopy,
} from '@fortawesome/pro-regular-svg-icons';
import { Scrollbar } from 'src/components/scrollbar';
import {
  IconButton,
  InputAdornment,
  OutlinedInput,
  Typography,
  Link,
  Avatar,
  SvgIcon,
  Menu,
  MenuItem,
  Snackbar,
  Alert,
  Collapse,
} from '@mui/material';
import { useUI } from 'src/lib/hooks/use-ui';
import { faMessageLines, faChevronDown, faChevronUp } from '@fortawesome/pro-light-svg-icons';
import { paths } from 'src/paths';
import { LiMessageCircleDashed } from 'src/icons/li-icons';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';

const SIDE_NAV_WIDTH = 280;
const SIDE_NAV_COLLAPSED_WIDTH = 0;

const openedMixin = (theme: Theme): CSSObject => ({
  width: SIDE_NAV_WIDTH,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: 'hidden',
});

const closedMixin = (theme: Theme): CSSObject => ({
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: 'hidden',
  width: SIDE_NAV_COLLAPSED_WIDTH,
});

interface AugmentAiSideNavProps {
  open: boolean;
  systemNavHovered?: boolean;
  isMobile?: boolean;
  onToggle: () => void;
}

// Separate styled components for mobile and desktop
const DesktopDrawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) =>
    prop !== 'open' && prop !== 'systemNavOpen' && prop !== 'systemNavHovered',
})<{ open: boolean; systemNavOpen?: boolean; systemNavHovered?: boolean }>(({
  theme,
  open,
  systemNavOpen,
  systemNavHovered,
}) => {
  // System nav is effectively open if openDrawer is true OR hovered is true
  const systemNavEffectiveOpen = systemNavOpen || systemNavHovered;

  // Desktop behavior
  return {
    width: SIDE_NAV_WIDTH,
    flexShrink: 0,
    whiteSpace: 'nowrap',
    boxSizing: 'border-box',
    position: 'absolute',
    left: systemNavEffectiveOpen ? '280px' : '0px',
    top: 0,
    height: '100vh',
    transition: 'left 0.3s ease-in-out',
    ...(open && {
      ...openedMixin(theme),
      '& .MuiDrawer-paper': openedMixin(theme),
    }),
    ...(!open && {
      ...closedMixin(theme),
      '& .MuiDrawer-paper': closedMixin(theme),
    }),
  };
});

export const AugmentAiSideNav: FC<AugmentAiSideNavProps> = ({
  open,
  systemNavHovered,
  isMobile = false,
  onToggle,
}) => {
  const theme = useTheme();
  const router = useRouter();
  const { openDrawer } = useUI(); // System side-nav state
  const systemNavEffectiveOpen = openDrawer || systemNavHovered;
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [menuItemIndex, setMenuItemIndex] = useState<number | null>(null);
  const [chatHistory, setChatHistory] = useState<Array<{ chat_id: string; title: string; timestamp: string; pinned: string | null }>>([]);
  const [isLoadingChatHistory, setIsLoadingChatHistory] = useState<boolean>(true);
  const [currentToggleOption, setCurrentToggleOption] = useState<string>(() => {
    // Initialize from localStorage to match the main page
    if (typeof window !== 'undefined') {
      const savedToggleOption = localStorage.getItem('augmentAiToggleOption');
      return savedToggleOption || 'Insight'; // Default to Insight to match main page
    }
    return 'Insight';
  });
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<boolean>(false);
  const [chatToDelete, setChatToDelete] = useState<{ chat_id: string; model: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [isDeleteDashboardDialogOpen, setIsDeleteDashboardDialogOpen] = useState<boolean>(false);
  const [dashboardToDelete, setDashboardToDelete] = useState<{ dashboard_id: string; dashboard_name: string } | null>(null);
  const [isDeletingDashboard, setIsDeletingDashboard] = useState<boolean>(false);
  const [dashboardMenuAnchorEl, setDashboardMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [dashboardMenuItemIndex, setDashboardMenuItemIndex] = useState<number | null>(null);
  const [snackbarOpen, setSnackbarOpen] = useState<boolean>(false);
  const [snackbarMessage, setSnackbarMessage] = useState<string>('');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [selectedDashboardId, setSelectedDashboardId] = useState<string | null>(null);
  const isRefreshingRef = useRef<boolean>(false);
  const [isDashboardMode, setIsDashboardMode] = useState<boolean>(false);
  const [dashboards, setDashboards] = useState<Array<{ dashboard_id: string; dashboard_name: string; original_question: string; created_at: string; category?: string }>>([]);
  const [isLoadingDashboards, setIsLoadingDashboards] = useState<boolean>(false);
  const dashboardsRef = useRef<Array<{ dashboard_id: string; dashboard_name: string; original_question: string; created_at: string; category?: string }>>([]);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);

  // Keep ref in sync with state
  useEffect(() => {
    dashboardsRef.current = dashboards;
  }, [dashboards]);

  // Fetch chat history function
  const fetchChatHistory = async (modelName: string) => {
    try {
      setIsLoadingChatHistory(true);
      console.log(`📋 Side nav: Fetching chat history for model: ${modelName}`);

      const response = await augmentAiApi.getChatHistory({
        model: modelName,
        limit: 20,
        summary: true,
      });
      setChatHistory(response.chats || []);
      console.log(`✅ Side nav: Chat history loaded: ${response.chats?.length || 0} chats`);
    } catch (error) {
      console.error('❌ Side nav: Error fetching chat history:', error);
      setChatHistory([]);
    } finally {
      setIsLoadingChatHistory(false);
    }
  };

  // Listen for toggleOption changes from the page
  useEffect(() => {
    const handleToggleOptionChange = (event: Event) => {
      const customEvent = event as CustomEvent;
      const newToggleOption = customEvent.detail?.toggleOption || 'Hub';


      // Fetch chat history for Hub, Insight, and the three agents (not Vision, Safety, or Asset Detection)
      const modulesWithChatHistory = ['Hub', 'Insight', 'Portfolio Compass', 'Resource Intelligence', 'Market Pulse', 'Mesec - CDD'];
      if (modulesWithChatHistory.includes(newToggleOption)) {
        if (newToggleOption !== currentToggleOption) {
          setCurrentToggleOption(newToggleOption);
          // Determine model based on toggleOption
          const model = newToggleOption === 'Insight' ? 'Athena Insight'
            : newToggleOption === 'Portfolio Compass' ? 'Portfolio Compass'
              : newToggleOption === 'Resource Intelligence' ? 'Resource Intelligence'
                : newToggleOption === 'Market Pulse' ? 'Market Pulse'
                  : newToggleOption === 'Mesec - CDD' ? 'Mesec - CDD'
                    : 'Athenahub';
          console.log(`📋 Side nav: Fetching chat history for model: ${model}`);
          fetchChatHistory(model);
        }
      } else {
        console.log(`📋 Side nav: Skipping chat history fetch for: ${newToggleOption}`);
        // Clear chat history for Safety/Asset/Lease Detection
        if (newToggleOption === 'Safety' || newToggleOption === 'Asset' || newToggleOption === 'Lease') {
          setCurrentToggleOption(newToggleOption);
          setChatHistory([]);
        }
      }
    };

    if (typeof window !== 'undefined') {
      console.log('📋 Side nav: Setting up event listener');
      window.addEventListener('augmentAiToggleOptionChanged', handleToggleOptionChange);

      return () => {
        window.removeEventListener('augmentAiToggleOptionChanged', handleToggleOptionChange);
      };
    }
  }, [currentToggleOption]);

  // Listen for chat history refresh events
  useEffect(() => {
    const handleRefreshChatHistory = (event: Event) => {
      const customEvent = event as CustomEvent;
      const model = customEvent.detail?.model;

      // Map model names to toggle options
      const modelToToggleOption: { [key: string]: string } = {
        'Athenahub': 'Hub',
        'Athena Insight': 'Insight',
        'Portfolio Compass': 'Portfolio Compass',
        'Resource Intelligence': 'Resource Intelligence',
        'Market Pulse': 'Market Pulse',
        'Mesec - CDD': 'Mesec - CDD',
      };

      if (model && modelToToggleOption[model]) {
        // Determine expected toggle option based on model
        const expectedToggleOption = modelToToggleOption[model];

        // Only refresh if the model matches the current toggle option
        if (expectedToggleOption === currentToggleOption) {
          // Prevent duplicate calls
          if (isRefreshingRef.current) {
            console.log(`📋 Side nav: Already refreshing, skipping duplicate call`);
            return;
          }

          isRefreshingRef.current = true;
          console.log(`📋 Side nav: Refreshing chat history for model: ${model}`);
          fetchChatHistory(model).finally(() => {
            isRefreshingRef.current = false;
          });
        } else {
          console.log(`📋 Side nav: Refresh requested but model (${model}) doesn't match current toggle (${currentToggleOption}), skipping`);
        }
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('augmentAiRefreshChatHistory', handleRefreshChatHistory);

      return () => {
        window.removeEventListener('augmentAiRefreshChatHistory', handleRefreshChatHistory);
      };
    }
  }, [currentToggleOption]);

  // Listen for active chat changes
  useEffect(() => {
    const handleActiveChatChange = (event: Event) => {
      const customEvent = event as CustomEvent;
      const chat_id = customEvent.detail?.chat_id;
      console.log(`📋 Side nav: Active chat changed to: ${chat_id}`);
      setActiveChatId(chat_id || null);
      // Clear selected dashboard when a chat is activated
      if (chat_id) {
        setSelectedDashboardId(null);
      }
    };

    const handleNewChat = () => {
      console.log(`📋 Side nav: New chat started, clearing active chat`);
      setActiveChatId(null);
      setSelectedDashboardId(null);
      setIsDashboardMode(false);
      setDashboards([]);
      dashboardsRef.current = [];
    };

    const handleLoadDashboard = async (event: Event) => {
      const customEvent = event as CustomEvent;
      const dashboard_id = customEvent.detail?.dashboard_id;
      console.log(`📊 Side nav: Dashboard loaded: ${dashboard_id}`);

      // Set dashboard mode
      setIsDashboardMode(true);

      // Fetch dashboards to ensure list is available for highlighting
      if (dashboardsRef.current.length === 0) {
        await fetchDashboards();
      }

      setSelectedDashboardId(dashboard_id || null);
      setActiveChatId(null); // Clear active chat when dashboard is selected

      // Find the category of the selected dashboard and expand it
      if (dashboard_id) {
        // Use ref to get the latest dashboards list
        const dashboard = dashboardsRef.current.find(d => d.dashboard_id === dashboard_id);
        if (dashboard) {
          const category = dashboard.category || 'General';
          // Expand the category that contains this dashboard
          setExpandedCategories(prev => ({
            ...prev,
            [category]: true,
          }));
          // Also filter the main page to show this category
          setSelectedCategoryFilter(category);
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('augmentAiFilterCategory', {
              detail: { category: category }
            }));
          }
        }
      }
    };

    const handleClearSelectedDashboard = () => {
      console.log('📊 Side nav: Clearing selected dashboard');
      setSelectedDashboardId(null);
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('augmentAiActiveChatChanged', handleActiveChatChange);
      window.addEventListener('augmentAiNewChat', handleNewChat);
      window.addEventListener('augmentAiLoadDashboard', handleLoadDashboard);
      window.addEventListener('augmentAiClearSelectedDashboard', handleClearSelectedDashboard);

      return () => {
        window.removeEventListener('augmentAiActiveChatChanged', handleActiveChatChange);
        window.removeEventListener('augmentAiNewChat', handleNewChat);
        window.removeEventListener('augmentAiLoadDashboard', handleLoadDashboard);
        window.removeEventListener('augmentAiClearSelectedDashboard', handleClearSelectedDashboard);
      };
    }
  }, []);

  // Initial fetch on mount - use the toggle option from localStorage
  useEffect(() => {
    // Determine model based on currentToggleOption (which is initialized from localStorage)
    const initialModel = currentToggleOption === 'Insight' ? 'Athena Insight'
      : currentToggleOption === 'Portfolio Compass' ? 'Portfolio Compass'
        : currentToggleOption === 'Resource Intelligence' ? 'Resource Intelligence'
          : currentToggleOption === 'Market Pulse' ? 'Market Pulse'
            : currentToggleOption === 'Mesec - CDD' ? 'Mesec - CDD'
              : 'Athenahub'; // Default to Hub

    // Only fetch if it's a module with chat history
    const modulesWithChatHistory = ['Hub', 'Insight', 'Portfolio Compass', 'Resource Intelligence', 'Market Pulse', 'Mesec - CDD'];
    if (modulesWithChatHistory.includes(currentToggleOption)) {
      console.log(`📋 Side nav: Initial mount, fetching chat history for model: ${initialModel} (toggleOption: ${currentToggleOption})`);
      fetchChatHistory(initialModel);
    } else {
      console.log(`📋 Side nav: Initial mount, skipping chat history for: ${currentToggleOption}`);
      setChatHistory([]);
    }
  }, []); // Only on mount

  const handleNewChatClick = () => {
    // Reset dashboard mode
    setIsDashboardMode(false);
    setDashboards([]);
    dashboardsRef.current = [];

    // Navigate to the augment-ai page to reset to default view
    // Using replace to avoid adding to history, and adding a timestamp to force navigation
    router.replace(`${paths.dashboard.augmentAi.index}`);

    // Dispatch custom event to reset state immediately (in case we're already on the page)
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('augmentAiNewChat'));
    }
  };

  const fetchDashboards = async () => {
    try {
      setIsLoadingDashboards(true);
      console.log('📊 Side nav: Fetching dashboards');

      const response = await augmentAiApi.listDashboards();
      console.log('📊 Side nav: Dashboard API response:', response);
      console.log('📊 Side nav: Response type:', typeof response);
      console.log('📊 Side nav: Is array?', Array.isArray(response));

      // Handle response - it should be an array directly
      let dashboardArray: Array<{ dashboard_id: string; dashboard_name: string; original_question: string; created_at: string; category?: string | null }> = [];

      if (Array.isArray(response)) {
        dashboardArray = response;
      } else if (response && typeof response === 'object') {
        // If response is wrapped in an object, try to extract the array
        dashboardArray = (response as any).dashboards || (response as any).data || [];
      }

      console.log('📊 Side nav: Parsed dashboard array length:', dashboardArray.length);

      // Assign categories to dashboards - only use API category, default to "General" if not provided or null
      dashboardArray = dashboardArray.map((dashboard) => {
        // Use category from API if available and not null/empty, otherwise default to "General"
        const apiCategory = dashboard.category;
        return {
          ...dashboard,
          category: (apiCategory && apiCategory.trim() !== '') ? apiCategory : 'General', // Only use API category if valid, default to "General"
        };
      });

      console.log(`✅ Side nav: Dashboards loaded: ${dashboardArray.length} dashboards`);
      console.log('📊 Side nav: Dashboard array with categories:', dashboardArray);
      console.log('📊 Side nav: Categories found:', [...new Set(dashboardArray.map(d => d.category))]);
      setDashboards(dashboardArray);
      dashboardsRef.current = dashboardArray;

      // Initialize all categories as collapsed by default - include "General" if dashboards without categories exist
      const categories = [...new Set(dashboardArray.map(d => d.category || 'General'))];
      const initialExpanded: Record<string, boolean> = {};
      categories.forEach(category => {
        initialExpanded[category] = false;
      });
      setExpandedCategories(prev => ({ ...prev, ...initialExpanded }));
    } catch (error) {
      console.error('❌ Side nav: Error fetching dashboards:', error);
      setDashboards([]);
      dashboardsRef.current = [];
    } finally {
      setIsLoadingDashboards(false);
    }
  };

  const handleDashboardClick = () => {
    console.log('📊 Side nav: Dashboard button clicked, setting isDashboardMode to true');
    setIsDashboardMode(true);
    setSelectedCategoryFilter(null); // Clear category filter to show all categories
    setSelectedDashboardId(null); // Clear selected dashboard to remove highlighting
    // Collapse all categories when clicking Dashboards button
    setExpandedCategories({});
    fetchDashboards();

    // Dispatch event to show dashboard view in main page and clear category filter
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('augmentAiShowDashboard'));
      window.dispatchEvent(new CustomEvent('augmentAiFilterCategory', {
        detail: { category: null }
      }));
    }
  };

  // Debug: Log when dashboard mode changes
  useEffect(() => {
    console.log('📊 Side nav: State update:', {
      isDashboardMode,
      dashboardsLength: dashboards.length,
      currentToggleOption,
      open,
      dashboards: dashboards,
      isLoadingDashboards
    });

    // Check if dashboard list should render
    const shouldRender = open && ['Hub', 'Insight', 'Portfolio Compass', 'Resource Intelligence', 'Market Pulse', 'Mesec - CDD'].includes(currentToggleOption) && isDashboardMode;
    console.log('📊 Side nav: Should render dashboard list?', shouldRender);
  }, [isDashboardMode, dashboards, currentToggleOption, open, isLoadingDashboards]);

  // Filter recent items based on search query
  const filteredRecentItems = chatHistory.filter((item) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, index: number) => {
    event.stopPropagation();
    setMenuAnchorEl(event.currentTarget);
    setMenuItemIndex(index);
  };

  const handleMenuClose = () => {
    setMenuAnchorEl(null);
    setMenuItemIndex(null);
  };

  const handleDelete = (index: number) => {
    if (index !== null && filteredRecentItems[index]) {
      const chat = filteredRecentItems[index];
      // Determine model based on current toggle option
      const model = currentToggleOption === 'Insight' ? 'Athena Insight'
        : currentToggleOption === 'Portfolio Compass' ? 'Portfolio Compass'
          : currentToggleOption === 'Resource Intelligence' ? 'Resource Intelligence'
            : currentToggleOption === 'Market Pulse' ? 'Market Pulse'
              : currentToggleOption === 'Mesec - CDD' ? 'Mesec - CDD'
                : 'Athenahub';
      setChatToDelete({ chat_id: chat.chat_id, model: model });
      setIsDeleteDialogOpen(true);
    }
    handleMenuClose();
  };

  const handleDeleteConfirm = async () => {
    if (!chatToDelete) return;

    try {
      setIsDeleting(true);
      await augmentAiApi.deleteChat(chatToDelete);

      // Check if the deleted chat is the currently active chat
      const isActiveChat = activeChatId === chatToDelete.chat_id;

      // Dispatch event to refresh chat history (both side nav and search dialog will listen)
      // This prevents duplicate calls - the event listener will handle the refresh
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('augmentAiRefreshChatHistory', {
          detail: { model: chatToDelete.model }
        }));

        // If the deleted chat is the active chat, navigate to main screen
        if (isActiveChat) {
          // Clear active chat
          setActiveChatId(null);

          // Navigate to main screen (clear URL parameters)
          router.replace(paths.dashboard.augmentAi.index);

          // Dispatch event to reset to new chat view
          window.dispatchEvent(new CustomEvent('augmentAiNewChat'));
        }
      }

      setIsDeleteDialogOpen(false);
      setChatToDelete(null);
    } catch (error) {
      console.error('Error deleting chat:', error);
      // You might want to show an error snackbar here
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteDialogClose = () => {
    setIsDeleteDialogOpen(false);
    setChatToDelete(null);
  };

  const handleCopyChat = async (index: number) => {
    if (index !== null && filteredRecentItems[index]) {
      const chat = filteredRecentItems[index];
      const model = currentToggleOption === 'Insight' ? 'Athena Insight'
        : currentToggleOption === 'Portfolio Compass' ? 'Portfolio Compass'
          : currentToggleOption === 'Resource Intelligence' ? 'Resource Intelligence'
            : currentToggleOption === 'Market Pulse' ? 'Market Pulse'
              : currentToggleOption === 'Mesec - CDD' ? 'Mesec - CDD'
                : 'Athenahub';

      const moduleParam = currentToggleOption === 'Insight' ? 'Athena Insight'
        : currentToggleOption === 'Portfolio Compass' ? 'Portfolio Compass'
          : currentToggleOption === 'Resource Intelligence' ? 'Resource Intelligence'
            : currentToggleOption === 'Market Pulse' ? 'Market Pulse'
              : currentToggleOption === 'Mesec - CDD' ? 'Mesec - CDD'
                : 'Athenahub';

      const chatUrl = `${window.location.origin}${paths.dashboard.augmentAi.index}?chat_id=${encodeURIComponent(chat.chat_id)}&module=${encodeURIComponent(moduleParam)}`;

      try {
        await navigator.clipboard.writeText(chatUrl);
        setSnackbarMessage('Chat link copied to clipboard');
        setSnackbarOpen(true);
      } catch (error) {
        console.error('Error copying chat URL:', error);
        setSnackbarMessage('Failed to copy chat link');
        setSnackbarOpen(true);
      }
    }
    handleMenuClose();
  };

  const handleDashboardMenuOpen = (event: React.MouseEvent<HTMLElement>, index: number) => {
    event.stopPropagation();
    setDashboardMenuAnchorEl(event.currentTarget);
    setDashboardMenuItemIndex(index);
  };

  const handleDashboardMenuClose = () => {
    setDashboardMenuAnchorEl(null);
    setDashboardMenuItemIndex(null);
  };

  const handleDashboardDelete = (index: number) => {
    if (index !== null && dashboards[index]) {
      const dashboard = dashboards[index];
      setDashboardToDelete({ dashboard_id: dashboard.dashboard_id, dashboard_name: dashboard.dashboard_name });
      setIsDeleteDashboardDialogOpen(true);
    }
    handleDashboardMenuClose();
  };

  const handleDashboardDeleteConfirm = async () => {
    if (!dashboardToDelete) return;

    try {
      setIsDeletingDashboard(true);
      await augmentAiApi.deleteDashboard(dashboardToDelete.dashboard_id);

      // Check if the deleted dashboard is the currently selected dashboard
      const isSelectedDashboard = selectedDashboardId === dashboardToDelete.dashboard_id;

      // Refresh dashboard list
      await fetchDashboards();

      // If the deleted dashboard is the selected dashboard, navigate to main screen
      if (isSelectedDashboard) {
        setSelectedDashboardId(null);

        // Dispatch event to clear dashboard view in main page
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('augmentAiNewChat'));
        }
      }

      setIsDeleteDashboardDialogOpen(false);
      setDashboardToDelete(null);

      // Show success snackbar
      setSnackbarMessage('Dashboard deleted successfully');
      setSnackbarOpen(true);
    } catch (error) {
      console.error('Error deleting dashboard:', error);
      // Show error snackbar
      setSnackbarMessage('Failed to delete dashboard');
      setSnackbarOpen(true);
    } finally {
      setIsDeletingDashboard(false);
    }
  };

  const handleDashboardDeleteDialogClose = () => {
    setIsDeleteDashboardDialogOpen(false);
    setDashboardToDelete(null);
  };

  const handleCopyDashboard = async (index: number) => {
    if (index !== null && dashboards[index]) {
      const dashboard = dashboards[index];
      const dashboardUrl = `${window.location.origin}${paths.dashboard.augmentAi.index}?dashboard_id=${encodeURIComponent(dashboard.dashboard_id)}`;

      try {
        await navigator.clipboard.writeText(dashboardUrl);
        setSnackbarMessage('Dashboard link copied to clipboard');
        setSnackbarOpen(true);
      } catch (error) {
        console.error('Error copying dashboard URL:', error);
        setSnackbarMessage('Failed to copy dashboard link');
        setSnackbarOpen(true);
      }
    }
    handleDashboardMenuClose();
  };

  // Render drawer content (shared between mobile and desktop)
  const drawerContent = (
    <Stack
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        p: 2,
      }}
    >
      {/* New Chat Button */}
      {open && (
        <Button
          variant="text"
          color="inherit"
          onClick={handleNewChatClick}
          startIcon={<FontAwesomeIcon icon={faPenToSquare} />}
          endIcon={
            <Box
              component="span"
              sx={{
                width: 36,
                height: 36,
                borderRadius: '10px',
                color: theme.palette.grey[500],
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <LiMessageCircleDashed
                color={theme.palette.grey[500]}
                width={24}
                height={24}
              />
            </Box>
          }
          sx={{
            textTransform: 'none',
            fontSize: '16px',
            width: '100%',
            justifyContent: 'flex-start',
            pr: 1,
            '.MuiButton-endIcon': {
              marginLeft: 'auto',
              marginRight: 0,
            },
            '&:hover': {
              backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'rgba(0, 0, 0, 0.1)',
            },
          }}
        >
          New Chat
        </Button>
      )}

      {/* Search Bar */}
      {open && (
        <>
          <Button
            variant="text"
            color="inherit"
            sx={{
              fontSize: '16px',
              justifyContent: 'flex-start',
              '&:hover': {
                backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'rgba(0, 0, 0, 0.1)',
              },
            }}
            startIcon={<FontAwesomeIcon icon={faGrid2} />}
          >
            Agents
          </Button>
          {/* Hide Search Chats, Recent, and Chat History for Safety and Asset Detection */}
          {['Hub', 'Insight', 'Portfolio Compass', 'Resource Intelligence', 'Market Pulse', 'Mesec - CDD'].includes(currentToggleOption) && (
            <>
              <Button
                variant="text"
                color="inherit"
                onClick={handleDashboardClick}
                sx={{
                  fontSize: '16px',
                  justifyContent: 'flex-start',
                  mb: 0,
                  backgroundColor: isDashboardMode
                    ? (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)')
                    : 'transparent',
                  '&:hover': {
                    backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'rgba(0, 0, 0, 0.1)',
                  },
                }}
                startIcon={<FontAwesomeIcon icon={faChartLine} />}
              >
                Dashboards
              </Button>
              <Button
                variant="text"
                color="inherit"
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    window.dispatchEvent(new CustomEvent('augmentAiSearchDialog'));
                  }
                }}
                sx={{
                  fontSize: '16px',
                  justifyContent: 'flex-start',
                  '&:hover': {
                    backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'rgba(0, 0, 0, 0.1)',
                  },
                }}
                startIcon={<FontAwesomeIcon icon={faMagnifyingGlass} />}
              >
                Search
              </Button>
              {/* New Dashboard Button - Show when there are dashboards */}
              {/* {isDashboardMode && dashboards.length > 0 && (
                <Button
                  variant="text"
                  color="inherit"
                  onClick={() => {
                    if (typeof window !== 'undefined') {
                      window.dispatchEvent(new CustomEvent('augmentAiSaveDashboard', {
                        detail: { category: null } // No category - will show category input
                      }));
                    }
                  }}
                  sx={{
                    fontSize: '16px',
                    justifyContent: 'flex-start',
                    mb: 3,
                    mt: 1,
                    '&:hover': {
                      backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'rgba(0, 0, 0, 0.1)',
                    },
                  }}
                  startIcon={<FontAwesomeIcon icon={faPlus} />}
                >
                  New Dashboard
                </Button>
              )} */}
            </>
          )}
        </>
      )}

      {/* Recent Section and Chat History - Hide for Safety and Asset Detection */}
      {open && ['Hub', 'Insight', 'Portfolio Compass', 'Resource Intelligence', 'Market Pulse', 'Mesec - CDD'].includes(currentToggleOption) && !isDashboardMode && (
        <>
          <Typography
            variant="subtitle2"
            sx={{
              color: theme.palette.mode === 'dark' ? 'text.secondary' : 'text.secondary',
              mb: 1.5,
              mt: 1.5,
              textTransform: 'uppercase',
              fontSize: '14px',
              fontWeight: 600,
              ml: '12px',
            }}
          >
            RECENT
          </Typography>

          <Scrollbar
            sx={{
              flex: 1,
              maxHeight: 'calc(100vh - 284px)',
              overflowY: 'auto',
              overflowX: 'hidden',
            }}
          >
            <Stack gap={0}>
              {isLoadingChatHistory ? (
                <Typography
                  variant="body2"
                  sx={{
                    color: theme.palette.mode === 'dark' ? 'text.secondary' : 'text.secondary',
                    fontSize: '14px',
                    textAlign: 'center',
                    py: 2,
                  }}
                >
                  Loading...
                </Typography>
              ) : filteredRecentItems.length > 0 ? (
                filteredRecentItems.map((item, index) => {
                  const isActive = activeChatId === item.chat_id;
                  return (
                    <Link
                      key={item.chat_id}
                      onClick={() => {
                        // Reset dashboard mode when clicking a chat
                        setIsDashboardMode(false);
                        setSelectedDashboardId(null); // Clear selected dashboard when clicking a chat
                        // Dispatch event to load chat details
                        if (typeof window !== 'undefined') {
                          // Determine model based on current toggle option
                          const model = currentToggleOption === 'Insight' ? 'Athena Insight'
                            : currentToggleOption === 'Portfolio Compass' ? 'Portfolio Compass'
                              : currentToggleOption === 'Resource Intelligence' ? 'Resource Intelligence'
                                : currentToggleOption === 'Market Pulse' ? 'Market Pulse'
                                  : currentToggleOption === 'Mesec - CDD' ? 'Mesec - CDD'
                                    : 'Athenahub';
                          window.dispatchEvent(
                            new CustomEvent('augmentAiLoadChatDetails', {
                              detail: {
                                chat_id: item.chat_id,
                                model: model,
                                title: item.title,
                              },
                            })
                          );
                          // Set active chat immediately
                          setActiveChatId(item.chat_id);
                        }
                      }}
                      sx={{
                        cursor: 'pointer',
                        display: 'inline-flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        color: theme.palette.mode === 'dark' ? 'common.white' : 'inherit',
                        textDecoration: 'none',
                        padding: '4px 12px',
                        borderRadius: '12px',
                        transition: 'background-color 0.3s ease',
                        backgroundColor: isActive
                          ? (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)')
                          : 'transparent',
                        '& .MuiIconButton-root': {
                          opacity: isActive ? 1 : 0,
                          transition: 'all 0.3s ease',
                        },
                        '&:hover': {
                          backgroundColor: theme.palette.mode === 'dark'
                            ? (isActive ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.08)')
                            : (isActive ? 'rgba(0, 0, 0, 0.12)' : 'rgba(0, 0, 0, 0.04)'),
                          textDecoration: 'none',
                          '& .MuiIconButton-root': {
                            opacity: 1,
                          },
                        },
                      }}
                    >
                      <Typography
                        variant="body2"
                        sx={{
                          color: theme.palette.mode === 'dark' ? 'common.white' : 'inherit',
                          fontSize: '16px',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          width: '100%',
                        }}
                      >
                        {item.title}
                      </Typography>
                      <IconButton
                        onClick={(e) => handleMenuOpen(e, index)}
                        aria-label="more options"
                      >
                        <SvgIcon sx={{ fontSize: '16px' }}>
                          <FontAwesomeIcon icon={faEllipsisVertical} />
                        </SvgIcon>
                      </IconButton>
                    </Link>
                  );
                })
              ) : (
                <Typography
                  variant="body2"
                  sx={{
                    color: theme.palette.mode === 'dark' ? 'text.secondary' : 'text.secondary',
                    fontSize: '14px',
                    textAlign: 'center',
                    py: 2,
                  }}
                >
                  {searchQuery ? 'No results found' : 'No chat history'}
                </Typography>
              )}
            </Stack>
          </Scrollbar>
        </>
      )}

      {/* Dashboard List - Show when dashboard mode is active */}
      {open && ['Hub', 'Insight', 'Portfolio Compass', 'Resource Intelligence', 'Market Pulse', 'Mesec - CDD'].includes(currentToggleOption) && isDashboardMode && (
        <>
          <Scrollbar
            sx={{
              flex: 1,
              maxHeight: 'calc(100vh - 238px)',
              overflowY: 'auto',
              overflowX: 'hidden',
            }}
          >
            <Stack gap={0}>
              {isLoadingDashboards ? (
                <Typography
                  variant="body2"
                  sx={{
                    color: theme.palette.mode === 'dark' ? 'text.secondary' : 'text.secondary',
                    fontSize: '14px',
                    textAlign: 'center',
                    py: 2,
                  }}
                >
                  Loading...
                </Typography>
              ) : dashboards.length > 0 ? (
                (() => {
                  // Group dashboards by category - dashboards without category go to "General"
                  const groupedDashboards = dashboards.reduce((acc, dashboard) => {
                    // Ensure category is always set (should already be set in fetchDashboards, but double-check)
                    const category = (dashboard.category && dashboard.category.trim() !== '') ? dashboard.category : 'General';
                    if (!acc[category]) {
                      acc[category] = [];
                    }
                    acc[category].push(dashboard);
                    return acc;
                  }, {} as Record<string, typeof dashboards>);

                  // Sort categories alphabetically, but put "General" first if it exists
                  const sortedCategories = Object.keys(groupedDashboards).sort((a, b) => {
                    if (a === 'General') return -1;
                    if (b === 'General') return 1;
                    return a.localeCompare(b);
                  });

                  return (
                    <>
                      {sortedCategories.map((category) => {
                        const isExpanded = expandedCategories[category] === true; // Default to collapsed (false if not set)
                        return (
                          <Box key={category}>
                            <Box
                              onClick={(e) => {
                                e.stopPropagation();
                                // Toggle expand/collapse
                                const newExpandedState = !isExpanded;
                                setExpandedCategories(prev => ({
                                  ...prev,
                                  [category]: newExpandedState,
                                }));
                                // Filter dashboards by category on main page only when expanding
                                // When collapsing, clear the filter to show all categories
                                if (newExpandedState) {
                                  setSelectedCategoryFilter(category);
                                  if (typeof window !== 'undefined') {
                                    window.dispatchEvent(new CustomEvent('augmentAiFilterCategory', {
                                      detail: { category: category }
                                    }));
                                  }
                                } else {
                                  // Clear filter when collapsing to show all categories
                                  setSelectedCategoryFilter(null);
                                  if (typeof window !== 'undefined') {
                                    window.dispatchEvent(new CustomEvent('augmentAiFilterCategory', {
                                      detail: { category: null }
                                    }));
                                  }
                                }
                              }}
                              sx={{
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                // mb: 1.5,
                                mt: sortedCategories.indexOf(category) === 0 ? 1.5 : 1.5,
                                // ml: '12px',
                                // mr: '12px',
                                padding: '4px 8px',
                                borderRadius: '6px',
                                transition: 'background-color 0.2s ease',
                                backgroundColor: selectedCategoryFilter === category && isExpanded
                                  ? (theme.palette.mode === 'dark'
                                    ? 'rgba(255, 255, 255, 0.1)'
                                    : 'rgba(0, 0, 0, 0.08)')
                                  : 'transparent',
                                '&:hover': {
                                  backgroundColor: theme.palette.mode === 'dark'
                                    ? 'rgba(255, 255, 255, 0.05)'
                                    : 'rgba(0, 0, 0, 0.03)',
                                },
                              }}
                            >
                              <Typography
                                variant="subtitle2"
                                sx={{
                                  color: selectedCategoryFilter === category && isExpanded
                                    ? (theme.palette.mode === 'dark' ? 'text.primary' : 'text.primary')
                                    : (theme.palette.mode === 'dark' ? 'text.secondary' : 'text.secondary'),
                                  textTransform: 'uppercase',
                                  fontSize: '14px',
                                  fontWeight: 600,
                                }}
                              >
                                {category}
                              </Typography>
                              <SvgIcon
                                sx={{
                                  fontSize: '14px',
                                  color: theme.palette.mode === 'dark' ? 'text.secondary' : 'text.secondary',
                                  transition: 'transform 0.2s ease',
                                  transform: isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)',
                                }}
                              >
                                <FontAwesomeIcon icon={faChevronDown} />
                              </SvgIcon>
                            </Box>
                            <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                              <Stack gap={0}>
                                {groupedDashboards[category].map((dashboard, index) => {
                                  const isActive = selectedDashboardId === dashboard.dashboard_id;
                                  const globalIndex = dashboards.findIndex(d => d.dashboard_id === dashboard.dashboard_id);
                                  return (
                                    <Box
                                      key={dashboard.dashboard_id}
                                      onClick={() => {
                                        // Dispatch event to load dashboard
                                        if (typeof window !== 'undefined') {
                                          window.dispatchEvent(
                                            new CustomEvent('augmentAiLoadDashboard', {
                                              detail: {
                                                dashboard_id: dashboard.dashboard_id,
                                                dashboard_name: dashboard.dashboard_name,
                                              },
                                            })
                                          );
                                          // Set selected dashboard immediately
                                          setSelectedDashboardId(dashboard.dashboard_id);
                                        }
                                      }}
                                      sx={{
                                        cursor: 'pointer',
                                        display: 'flex',
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        color: theme.palette.mode === 'dark' ? 'common.white' : 'inherit',
                                        padding: '6px 12px',
                                        transition: 'background-color 0.2s ease',
                                        backgroundColor: isActive
                                          ? (theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.08)')
                                          : 'transparent',
                                        '&:hover': {
                                          backgroundColor: theme.palette.mode === 'dark'
                                            ? (isActive ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.05)')
                                            : (isActive ? 'rgba(0, 0, 0, 0.12)' : 'rgba(0, 0, 0, 0.03)'),
                                          '& .MuiIconButton-root': {
                                            opacity: 1,
                                          },
                                        },
                                      }}
                                    >
                                      <Typography
                                        variant="body2"
                                        sx={{
                                          color: theme.palette.mode === 'dark' ? 'common.white' : 'inherit',
                                          fontSize: '14px',
                                          whiteSpace: 'nowrap',
                                          overflow: 'hidden',
                                          textOverflow: 'ellipsis',
                                          flex: 1,
                                          minWidth: 0,
                                          lineHeight: 1.5,
                                        }}
                                      >
                                        {dashboard.dashboard_name}
                                      </Typography>
                                      <IconButton
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleDashboardMenuOpen(e, globalIndex);
                                        }}
                                        aria-label="more options"
                                        size="small"
                                        sx={{
                                          opacity: 0,
                                          transition: 'opacity 0.2s ease',
                                          padding: '4px',
                                          marginLeft: '8px',
                                          '&:hover': {
                                            backgroundColor: 'transparent',
                                          },
                                        }}
                                      >
                                        <SvgIcon sx={{ fontSize: '16px' }}>
                                          <FontAwesomeIcon icon={faEllipsisVertical} />
                                        </SvgIcon>
                                      </IconButton>
                                    </Box>
                                  );
                                })}
                              </Stack>
                            </Collapse>
                          </Box>
                        );
                      })}
                    </>
                  );
                })()
              ) : (
                <Typography
                  variant="body2"
                  sx={{
                    color: theme.palette.mode === 'dark' ? 'text.secondary' : 'text.secondary',
                    fontSize: '14px',
                    textAlign: 'center',
                    py: 2,
                  }}
                >
                  No dashboards found
                </Typography>
              )}
            </Stack>
          </Scrollbar>
        </>
      )}
    </Stack>
  );

  // Use different drawer components for mobile vs desktop
  if (isMobile) {
    return (
      <>
        <MuiDrawer
          variant="temporary"
          open={open}
          onClose={onToggle}
          ModalProps={{
            keepMounted: true,
          }}
          PaperProps={{
            sx: {
              width: SIDE_NAV_WIDTH,
              backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white',
              borderRight: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(136, 136, 136, 0.2)'
                }`,
              overflow: 'hidden',
              margin: 0,
              padding: 0,
            },
          }}
          sx={{
            zIndex: 1300,
          }}
        >
          {drawerContent}
        </MuiDrawer>
        <Menu
          anchorEl={menuAnchorEl}
          open={Boolean(menuAnchorEl)}
          onClose={handleMenuClose}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
        >
          <MenuItem
            onClick={() => {
              if (menuItemIndex !== null) {
                handleCopyChat(menuItemIndex);
              }
            }}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              py: 1.5,
              px: 2,
              '&:hover': {
                backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
              },
            }}
          >
            <FontAwesomeIcon
              icon={faCopy}
              style={{
                fontSize: '14px',
                color: theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.text.primary,
              }}
            />
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              Copy Link
            </Typography>
          </MenuItem>
          <MenuItem
            onClick={() => {
              if (menuItemIndex !== null) {
                handleDelete(menuItemIndex);
              }
            }}
            sx={{
              color: 'error.main',
              py: 1.5,
              px: 2,
              '&:hover': {
                backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
              },
            }}
          >
            Delete
          </MenuItem>
        </Menu>

        {/* Dashboard Menu */}
        <Menu
          anchorEl={dashboardMenuAnchorEl}
          open={Boolean(dashboardMenuAnchorEl)}
          onClose={handleDashboardMenuClose}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'right',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
        >
          <MenuItem
            onClick={() => {
              if (dashboardMenuItemIndex !== null) {
                handleCopyDashboard(dashboardMenuItemIndex);
              }
            }}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              py: 1.5,
              px: 2,
              '&:hover': {
                backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
              },
            }}
          >
            <FontAwesomeIcon
              icon={faCopy}
              style={{
                fontSize: '14px',
                color: theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.text.primary,
              }}
            />
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              Copy Link
            </Typography>
          </MenuItem>
          <MenuItem
            onClick={() => {
              if (dashboardMenuItemIndex !== null) {
                handleDashboardDelete(dashboardMenuItemIndex);
              }
            }}
            sx={{
              color: 'error.main',
              py: 1.5,
              px: 2,
              '&:hover': {
                backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
              },
            }}
          >
            Delete
          </MenuItem>
        </Menu>

        {/* Delete Chat Dialog */}
        <CustomDialog
          isOpen={isDeleteDialogOpen}
          onClose={handleDeleteDialogClose}
          icon={faTrash}
          iconBackgroundColor='#ff1100'
          title='Delete Chat'
          content='Are you sure you want to delete this chat? This action cannot be undone.'
          button1Text='Cancel'
          button2Text='Delete'
          Button1={handleDeleteDialogClose}
          Button2={handleDeleteConfirm}
          button2Disabled={isDeleting}
        />

        {/* Delete Dashboard Dialog */}
        <CustomDialog
          isOpen={isDeleteDashboardDialogOpen}
          onClose={handleDashboardDeleteDialogClose}
          icon={faTrash}
          iconBackgroundColor='#ff1100'
          title='Delete Dashboard'
          content='Are you sure you want to delete this dashboard? This action cannot be undone.'
          button1Text='Cancel'
          button2Text='Delete'
          Button1={handleDashboardDeleteDialogClose}
          Button2={handleDashboardDeleteConfirm}
          button2Disabled={isDeletingDashboard}
        />

        {/* Snackbar for success/error messages */}
        <Snackbar
          open={snackbarOpen}
          autoHideDuration={3000}
          onClose={() => setSnackbarOpen(false)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            onClose={() => setSnackbarOpen(false)}
            severity={snackbarMessage.includes('successfully') || snackbarMessage.includes('copied to clipboard') ? 'success' : 'error'}
            sx={{
              width: '100%',
              backgroundColor: (snackbarMessage.includes('successfully') || snackbarMessage.includes('copied to clipboard')) ? '#4caf50' : undefined,
              color: (snackbarMessage.includes('successfully') || snackbarMessage.includes('copied to clipboard')) ? '#ffffff' : undefined,
              '& .MuiAlert-icon': {
                color: (snackbarMessage.includes('successfully') || snackbarMessage.includes('copied to clipboard')) ? '#ffffff' : undefined,
              },
            }}
          >
            {snackbarMessage}
          </Alert>
        </Snackbar>
      </>
    );
  }

  return (
    <DesktopDrawer
      open={open}
      systemNavOpen={openDrawer}
      systemNavHovered={systemNavHovered}
      variant="permanent"
      PaperProps={{
        sx: {
          left: systemNavEffectiveOpen ? '280px' : '64px',
          top: 0,
          transition: 'left 0.3s ease-in-out',
          backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white',
          borderRight: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(136, 136, 136, 0.2)'
            }`,
          borderLeft: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(136, 136, 136, 0.1)'
            }`,
          overflow: 'hidden',
          margin: 0,
          padding: 0,
        },
      }}
    >
      {drawerContent}
      <Menu
        anchorEl={menuAnchorEl}
        open={Boolean(menuAnchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuItem
          onClick={() => {
            if (menuItemIndex !== null) {
              handleCopyChat(menuItemIndex);
            }
          }}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            py: 1.5,
            px: 2,
            '&:hover': {
              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
            },
          }}
        >
          <FontAwesomeIcon
            icon={faCopy}
            style={{
              fontSize: '14px',
              color: theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.text.primary,
            }}
          />
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            Copy Link
          </Typography>
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (menuItemIndex !== null) {
              handleDelete(menuItemIndex);
            }
          }}
          sx={{
            color: 'error.main',
            py: 1.5,
            px: 2,
            '&:hover': {
              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
            },
          }}
        >
          Delete
        </MenuItem>
      </Menu>

      {/* Dashboard Menu */}
      <Menu
        anchorEl={dashboardMenuAnchorEl}
        open={Boolean(dashboardMenuAnchorEl)}
        onClose={handleDashboardMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuItem
          onClick={() => {
            if (dashboardMenuItemIndex !== null) {
              handleCopyDashboard(dashboardMenuItemIndex);
            }
          }}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            py: 1.5,
            px: 2,
            '&:hover': {
              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
            },
          }}
        >
          <FontAwesomeIcon
            icon={faCopy}
            style={{
              fontSize: '14px',
              color: theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.text.primary,
            }}
          />
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            Copy Link
          </Typography>
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (dashboardMenuItemIndex !== null) {
              handleDashboardDelete(dashboardMenuItemIndex);
            }
          }}
          sx={{
            color: 'error.main',
            py: 1.5,
            px: 2,
            '&:hover': {
              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
            },
          }}
        >
          Delete
        </MenuItem>
      </Menu>

      {/* Delete Chat Dialog */}
      <CustomDialog
        isOpen={isDeleteDialogOpen}
        onClose={handleDeleteDialogClose}
        icon={faTrash}
        iconBackgroundColor='#ff1100'
        title='Delete Chat'
        content='Are you sure you want to delete this chat? This action cannot be undone.'
        button1Text='Cancel'
        button2Text='Delete'
        Button1={handleDeleteDialogClose}
        Button2={handleDeleteConfirm}
        button2Disabled={isDeleting}
      />

      {/* Delete Dashboard Dialog */}
      <CustomDialog
        isOpen={isDeleteDashboardDialogOpen}
        onClose={handleDashboardDeleteDialogClose}
        icon={faTrash}
        iconBackgroundColor='#ff1100'
        title='Delete Dashboard'
        content='Are you sure you want to delete this dashboard? This action cannot be undone.'
        button1Text='Cancel'
        button2Text='Delete'
        Button1={handleDashboardDeleteDialogClose}
        Button2={handleDashboardDeleteConfirm}
        button2Disabled={isDeletingDashboard}
      />

      {/* Snackbar for success/error messages */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={3000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarMessage.includes('successfully') || snackbarMessage.includes('copied to clipboard') ? 'success' : 'error'}
          sx={{
            width: '100%',
            backgroundColor: (snackbarMessage.includes('successfully') || snackbarMessage.includes('copied to clipboard')) ? '#4caf50' : undefined,
            color: (snackbarMessage.includes('successfully') || snackbarMessage.includes('copied to clipboard')) ? '#ffffff' : undefined,
            '& .MuiAlert-icon': {
              color: (snackbarMessage.includes('successfully') || snackbarMessage.includes('copied to clipboard')) ? '#ffffff' : undefined,
            },
          }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </DesktopDrawer>
  );
};
