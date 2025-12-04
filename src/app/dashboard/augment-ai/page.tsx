'use client';

import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import {
  Box,
  Typography,
  Stack,
  OutlinedInput,
  InputAdornment,
  Button,
  IconButton,
  Paper,
  Avatar,
  Badge,
  Tabs,
  Tab,
  Chip,
  Divider,
  Tooltip,
  TextField,
  ListItem,
  ListItemIcon,
  ListItemText,
  SvgIcon,
  Collapse,
  Menu,
  MenuItem,
  Slide,
  Grow,
  Switch,
  CircularProgress,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowUp,
  faBars,
  faCirclePlus,
  faBell,
  faInfoCircle,
  faMicrophone,
  faEllipsisVertical,
  faCopy,
  faPencil,
  faComment,
  faXmark,
  faPenToSquare,
  faGear,
  faStar,
  faMessage,
  faClock,
  faArrowUpRightFromSquare,
  faCalendarDay,
  faImage,
  faDatabase,
  faBrain,
  faHardHat,
  faSquare,
} from '@fortawesome/pro-regular-svg-icons';
import {
  faListCheck,
  faLocationDot,
  faFile,
  faFilter,
  faArrowRightToBracket,
  faWaveformLines,
  faChevronDown,
  faCircleNodes,
  faAnglesUpDown,
  faBookmark,
  faMicrochip,
  faGlobe,
  faBoxOpen,
  faGraduationCap,
  faFileInvoiceDollar,
  faTowerObservation,
  faBoxesStacked,
  faCubes,
  faBolt,
} from '@fortawesome/pro-light-svg-icons';
import { faMagnifyingGlass } from '@fortawesome/pro-regular-svg-icons';
import { useDropzone } from 'react-dropzone';
import { useTheme } from '@mui/material/styles';
import { FileDropzone, type File } from './components/file-dropzone';
import NavInfo from 'src/sections/dashboard/augment-ai/nav-info';
import Source from './components/source';
import Assistant from './components/assistant';
import Response from './components/response';
import AssetsResponse from './components/asset-response';
import SafetyResponse from './components/safety-response';
import DynamicGraphs from './components/dynamic-graphs';
import { Scrollbar } from 'src/components/scrollbar';
import { LiPanelLeft } from 'src/icons/li-icons';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { paths } from 'src/paths';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { augmentAiApi } from 'src/app/api/augment-ai';
import StaticGraphData from './Static-GraphData.json';
// Component to conditionally show tooltip only when text is truncated
const TruncatedTypography = ({ text, sx, ...props }: { text: string; sx?: any; [key: string]: any }) => {
  const [isTruncated, setIsTruncated] = useState(false);
  const textRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const checkTruncation = () => {
      if (textRef.current) {
        const element = textRef.current;
        // Check if text is truncated by comparing scrollHeight with clientHeight
        setIsTruncated(element.scrollHeight > element.clientHeight);
      }
    };

    // Use setTimeout to ensure DOM is rendered
    const timeoutId = setTimeout(checkTruncation, 0);
    
    // Recheck on window resize
    window.addEventListener('resize', checkTruncation);
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', checkTruncation);
    };
  }, [text]);

  const typography = (
    <Typography
      ref={textRef}
      {...props}
      sx={{
        ...sx,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        lineHeight: '1.4',
      }}
    >
      {text}
    </Typography>
  );

  if (isTruncated) {
    return (
      <Tooltip 
        title={text} 
        placement="right" 
        arrow
        componentsProps={{
          tooltip: {
            sx: {
              maxWidth: '400px',
              fontSize: '14px',
            },
          },
        }}
      >
        <Box component="span" sx={{ display: 'inline-block', width: '100%' }}>
          {typography}
        </Box>
      </Tooltip>
    );
  }

  return typography;
};

// Component for ListItemText with conditional tooltip
const TruncatedListItemText = ({ text, primaryTypographyProps, ...props }: { text: string; primaryTypographyProps?: any; [key: string]: any }) => {
  const [isTruncated, setIsTruncated] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkTruncation = () => {
      if (containerRef.current) {
        // Find the Typography element inside ListItemText
        const typographyElement = containerRef.current.querySelector('.MuiTypography-root') as HTMLElement;
        if (typographyElement) {
          // Check if text is truncated by comparing scrollHeight with clientHeight
          setIsTruncated(typographyElement.scrollHeight > typographyElement.clientHeight);
        }
      }
    };

    // Use setTimeout to ensure DOM is rendered
    const timeoutId = setTimeout(checkTruncation, 0);
    
    // Recheck on window resize
    window.addEventListener('resize', checkTruncation);
    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener('resize', checkTruncation);
    };
  }, [text]);

  const listItemText = (
    <Box ref={containerRef} sx={{ width: '100%' }}>
      <ListItemText
        {...props}
        primary={text}
        primaryTypographyProps={{
          ...primaryTypographyProps,
          sx: {
            ...primaryTypographyProps?.sx,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            lineHeight: '1.4',
          },
        }}
      />
    </Box>
  );

  if (isTruncated) {
    return (
      <Tooltip 
        title={text} 
        placement="right" 
        arrow
        componentsProps={{
          tooltip: {
            sx: {
              maxWidth: '400px',
              fontSize: '14px',
            },
          },
        }}
      >
        <Box component="span" sx={{ display: 'block', width: '100%' }}>
          {listItemText}
        </Box>
      </Tooltip>
    );
  }

  return listItemText;
};

const Page = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isMounted = useMounted();
  const { setComponent, clearComponent } = useUI<UiContextType>();
  const theme = useTheme();
  
  // Helper function to check if toggleOption is a module with API (Hub, Insight, or Agents)
  const isModuleWithAPI = (option: string): boolean => {
    return option === 'Hub' || option === 'Insight' || 
           option === 'Portfolio Compass' || option === 'Resource Intelligence' || option === 'Market Pulse';
  };
  const [searchInput, setSearchInput] = useState<string>('');
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [bannerVisible, setBannerVisible] = useState(true);
  const [files, setFiles] = useState<File[]>([]);
  const [isAuthenticating, setIsAuthenticating] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const quickActions = [
    { key: 'tasks', label: 'My Tasks', icon: faListCheck },
    { key: 'locations', label: 'Open Locations', icon: faLocationDot },
    { key: 'overdue', label: 'Overdue', icon: faFile },
    { key: 'tickets', label: 'Tickets Status', icon: faFilter },
  ] as const;

  // const carouselTexts = ['Your Intelligence', 'Your Advantage', 'Your Enterprise'];
  const carouselTexts = ['intelligence', 'advantage', 'enterprise'];

  const aiAgents = [
    {
      name: 'Portfolio Compass',
      icon: faGear,
      avatar: '/assets/ai-images/agent-1.png',
      iconColor: theme.palette.mode === 'dark' ? '#ffffff' : '#1a1a1a',
      iconBgColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#f5f5f5',
    },
    {
      name: 'Resource Intelligence',
      icon: faCircleNodes,
      avatar: '/assets/ai-images/agent-2.png',
      iconColor: '#3b82f6',
      iconBgColor: theme.palette.mode === 'dark' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.1)',
    },
    {
      name: 'Market Pulse',
      icon: faStar,
      avatar: '/assets/ai-images/agent-3.png',
      iconColor: theme.palette.mode === 'dark' ? '#ffffff' : '#1a1a1a',
      iconBgColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#f5f5f5',
    },
    // {
    //   name: 'Bot GPT 5.0',
    //   icon: faMessage,
    //   avatar: '/assets/ai-images/agent-4.png',
    //   iconColor: '#3b82f6',
    //   iconBgColor: theme.palette.mode === 'dark' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(59, 130, 246, 0.1)',
    // },
  ];
  const [viewMode, setViewMode] = useState<'prompt' | 'results'>('prompt');
  const [activeTab, setActiveTab] = useState<'response' | 'sources' | 'steps'>('response');
  const [submittedQuery, setSubmittedQuery] = useState<string>('');
  const [fullResponse, setFullResponse] = useState<string>('');
  const [shouldStartStreaming, setShouldStartStreaming] = useState<boolean>(false);
  const [conversationHistory, setConversationHistory] = useState<
    Array<{
      id: string;
      query: string;
      response: string;
      activeTab: 'response' | 'sources' | 'steps';
      shouldStart: boolean;
      assistantStepsExpanded?: boolean;
      thinkingContent?: string; // Store thinking content for Hub/Insight modules
      visualData?: any; // Store visual data for Insight modules
      questionExpanded?: boolean;
      showQuestionMore?: boolean;
    }>
  >([]);
  const [hideHistory, setHideHistory] = useState<boolean>(false);
  const [bottomInput, setBottomInput] = useState<string>('');
  const conversationRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const historyQuestionTextRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const firstResponseRef = useRef<HTMLDivElement | null>(null);
  const progressBarStartTimeRef = useRef<number | null>(null);
  const conversationHistoryRef = useRef(conversationHistory);
  const shouldStartStreamingRef = useRef(shouldStartStreaming);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const questionHeadingRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const [searchDialogOpen, setSearchDialogOpen] = useState<boolean>(false);
  const bottomInputBoxRef = useRef<HTMLDivElement | null>(null);
  const [bottomInputBoxHeight, setBottomInputBoxHeight] = useState<number>(88);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const bottomInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const inputContainerRef = useRef<HTMLDivElement | null>(null);
  const [assistantStepsDone, setAssistantStepsDone] = useState<boolean>(false);
  const [assistantStepsExpanded, setAssistantStepsExpanded] = useState<boolean>(false);
  const [assistantStepsDelayComplete, setAssistantStepsDelayComplete] = useState<boolean>(false);
  const [loadingProgress, setLoadingProgress] = useState<number>(0);
  const [questionExpanded, setQuestionExpanded] = useState<boolean>(false);
  const [pendingHubQuestion, setPendingHubQuestion] = useState<string | null>(null);
  const [showQuestionMore, setShowQuestionMore] = useState<boolean>(false);
  const [questionHasMultipleLines, setQuestionHasMultipleLines] = useState<boolean>(false);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [conversationContext, setConversationContext] = useState<any[]>([]);
  const [hubInsightResponse, setHubInsightResponse] = useState<string>(''); // Track response for Hub/Insight modules
  const [isViewingLoadedHistory, setIsViewingLoadedHistory] = useState<boolean>(false); // Track if viewing loaded chat history
  const [hubInsightThinking, setHubInsightThinking] = useState<string>(''); // Track thinking content for Hub/Insight modules
  const [hubInsightVisualData, setHubInsightVisualData] = useState<any>(null); // Track visual data for Insight modules
  const [isLoadingChatDetails, setIsLoadingChatDetails] = useState<boolean>(false); // Track loading state for chat details
  const [safetyResults, setSafetyResults] = useState<any>(null); // Safety Detection API results
  const [safetyImagePreview, setSafetyImagePreview] = useState<string | null>(null); // Safety uploaded image preview
  const [safetyAnalyzedImage, setSafetyAnalyzedImage] = useState<string | null>(null); // Safety analyzed image
  const [safetyFilename, setSafetyFilename] = useState<string>(''); // Safety filename from API
  const [isProcessingSafety, setIsProcessingSafety] = useState<boolean>(false); // Safety processing state
  const [assetResults, setAssetResults] = useState<any>(null); // Asset Detection API results (extracted_data)
  const [assetImagePreview, setAssetImagePreview] = useState<string | null>(null); // Asset uploaded image preview
  const [assetAnalyzedImage, setAssetAnalyzedImage] = useState<string | null>(null); // Asset analyzed image
  const [assetFilename, setAssetFilename] = useState<string>(''); // Asset filename from API
  const [isProcessingAsset, setIsProcessingAsset] = useState<boolean>(false); // Asset processing state
  const [isStreaming, setIsStreaming] = useState<boolean>(false); // Track streaming state for stop button
  const stopHandlerRef = useRef<(() => void) | null>(null); // Ref to stop handler from Response component
  const questionTextRef = useRef<HTMLDivElement | null>(null);
  
  // Listen for API call start event from Response component
  useEffect(() => {
    const handleApiCallStarted = () => {
      console.log('🛑 API call started - showing stop button');
      setIsStreaming(true);
    };
    
    window.addEventListener('augmentAiApiCallStarted', handleApiCallStarted);
    return () => {
      window.removeEventListener('augmentAiApiCallStarted', handleApiCallStarted);
    };
  }, []);
  const carouselTrackRef = useRef<HTMLDivElement | null>(null);
  const [carouselIndex, setCarouselIndex] = useState<number>(0);
  const [toggleOption, setToggleOption] = useState<string>('Hub'); // Default to Hub (completed module)

  // Helper function to change toggle option and dispatch event immediately
  const handleToggleOptionChange = (newOption: string) => {
    console.log(`📋 Page: Changing toggle option from ${toggleOption} to ${newOption}`);
    
    // Clear Safety data when switching away from Safety
    if (toggleOption === 'Safety' && newOption !== 'Safety') {
      console.log('🧹 Clearing Safety data');
      setSafetyResults(null);
      setSafetyImagePreview(null);
      setSafetyAnalyzedImage(null);
      setSafetyFilename('');
      setIsProcessingSafety(false);
    }
    
    // Clear Asset data when switching away from Asset
    if (toggleOption === 'Asset' && newOption !== 'Asset') {
      console.log('🧹 Clearing Asset data');
      setAssetResults(null);
      setAssetImagePreview(null);
      setAssetAnalyzedImage(null);
      setAssetFilename('');
      setIsProcessingAsset(false);
    }
    
    // Clear all conversation data when switching modules (to prevent showing previous module's data)
    console.log('🧹 Clearing conversation data for module switch');
    setSubmittedQuery('');
    setFullResponse('');
    setConversationContext([]);
    setCurrentChatId(null);
    setPendingHubQuestion(null);
    setHubInsightResponse('');
    setHubInsightThinking('');
    setHubInsightVisualData(null);
    setConversationHistory([]);
    setShouldStartStreaming(false);
    setQuestionExpanded(false);
    setShowQuestionMore(false);
    
    // Reset to prompt view when switching modules (unless switching to Safety/Asset)
    if (newOption !== 'Safety' && newOption !== 'Asset') {
      setViewMode('prompt');
    }
    
    setToggleOption(newOption);

    // Clear input and suggestions when switching to Safety or Asset
    if (newOption === 'Safety' || newOption === 'Asset') {
      setSearchInput('');
      setShowSuggestions(false);
    }

    // Only hide history for Safety or Asset Detection, show for all other modules
    setHideHistory(newOption === 'Safety' || newOption === 'Asset');

    // Reset assistant steps and progress bar states when switching modules
    // This ensures progress bar shows correctly when asking a question in the new module
    setAssistantStepsDone(false);
    setAssistantStepsExpanded(false);
    setAssistantStepsDelayComplete(false);
    setLoadingProgress(0);
    progressBarStartTimeRef.current = null;

    // Update selectedAugmentOption to match the format shown in NavInfo
    const optionMap: { [key: string]: string } = {
      'Insight': 'Augment: Insight',
      'Hub': 'Augment: Hub',
      'Safety': 'Safety',
      'Asset': 'Assets',
      'Portfolio Compass': 'Portfolio Compass',
      'Resource Intelligence': 'Resource Intelligence',
      'Market Pulse': 'Market Pulse',
    };
    setSelectedAugmentOption(optionMap[newOption] || `Augment: ${newOption}`);

    // Dispatch event immediately
    if (typeof window !== 'undefined') {
      console.log(`📋 Page: Dispatching toggle option change event: ${newOption}`);
      window.dispatchEvent(
        new CustomEvent('augmentAiToggleOptionChanged', {
          detail: { toggleOption: newOption },
        })
      );
      console.log(`✅ Page: Event dispatched for: ${newOption}`);
    }
  };

  // Also dispatch on mount (for initial state)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      console.log(`📋 Page: Initial mount, dispatching toggle option: ${toggleOption}`);
      window.dispatchEvent(
        new CustomEvent('augmentAiToggleOptionChanged', {
          detail: { toggleOption },
        })
      );
      // Set initial selectedAugmentOption based on default toggleOption
      const optionMap: { [key: string]: string } = {
        'Insight': 'Augment: Insight',
        'Hub': 'Augment: Hub',
        'Safety': 'Safety',
        'Asset': 'Assets',
      };
      setSelectedAugmentOption(optionMap[toggleOption] || `Augment: ${toggleOption}`);
    }
  }, []); // Only on mount

  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const menuOpen = Boolean(menuAnchorEl);
  const [augmentMenuAnchorEl, setAugmentMenuAnchorEl] = useState<null | HTMLElement>(null);
  const augmentMenuOpen = Boolean(augmentMenuAnchorEl);
  const [selectedAugmentOption, setSelectedAugmentOption] = useState<string>('Augment: Hub'); // Match default toggleOption

  /* Start Search Dialog */
  const [searchQuery, setSearchQuery] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{ chat_id: string; title: string; timestamp: string; pinned: string | null }>>([]);
  const [isLoadingChatHistory, setIsLoadingChatHistory] = useState<boolean>(false);
  const [isBottomInputMultiLine, setIsBottomInputMultiLine] = useState<boolean>(false);

  // Fetch chat history function (reusable for search dialog)
  const fetchChatHistoryForSearch = async (model?: string) => {
    try {
      setIsLoadingChatHistory(true);
      // Use provided model or determine based on toggleOption
      const modelToUse = model || (
        toggleOption === 'Insight' ? 'Athena Insight' 
        : toggleOption === 'Portfolio Compass' ? 'Portfolio Compass'
        : toggleOption === 'Resource Intelligence' ? 'Resource Intelligence'
        : toggleOption === 'Market Pulse' ? 'Market Pulse'
        : 'Athenahub'
      );
      console.log(`📋 Search dialog: Fetching chat history for model: ${modelToUse}`);

      const response = await augmentAiApi.getChatHistory({
        model: modelToUse,
        limit: 20,
        summary: true,
      });
      setChatHistory(response.chats || []);
      console.log(`✅ Search dialog: Chat history loaded: ${response.chats?.length || 0} chats`);
    } catch (error) {
      console.error('Error fetching chat history:', error);
      setChatHistory([]);
    } finally {
      setIsLoadingChatHistory(false);
    }
  };

  // Fetch chat history when search dialog opens or toggleOption changes
  useEffect(() => {
    if (searchDialogOpen) {
      fetchChatHistoryForSearch();
    }
  }, [searchDialogOpen, toggleOption]); // Refetch when toggleOption changes

  // Handle new chat created - refresh chat history
  const handleNewChatCreated = useCallback((model: string) => {
    console.log(`📋 New chat created for model: ${model}, refreshing chat history...`);
    
    // Determine expected toggle option based on model
    const expectedToggleOption = model === 'Athena Insight' ? 'Insight' 
      : model === 'Portfolio Compass' ? 'Portfolio Compass'
      : model === 'Resource Intelligence' ? 'Resource Intelligence'
      : model === 'Market Pulse' ? 'Market Pulse'
      : 'Hub';
    
    // Only refresh if the model matches the current toggle option
    if (expectedToggleOption === toggleOption) {
      // Refresh search dialog chat history
      fetchChatHistoryForSearch(model);
      
      // Dispatch event to refresh side nav chat history
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('augmentAiRefreshChatHistory', {
            detail: { model },
          })
        );
      }
    } else {
      console.log(`📋 New chat created but model (${model}) doesn't match current toggle (${toggleOption}), skipping refresh`);
    }
  }, [toggleOption]);

  // Format date to "DD MMM" format (e.g., "30 Oct")
  const formatDate = (timestamp: string): string => {
    const date = new Date(timestamp);
    const day = date.getDate();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = monthNames[date.getMonth()];
    return `${day} ${month}`;
  };

  // Group chats by date periods (matching original design structure)
  const groupChatsByPeriod = (chats: Array<{ chat_id: string; title: string; timestamp: string; pinned: string | null }>) => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const sections: Array<{ period: string; chats: Array<{ chat_id: string; title: string; timestamp: string; pinned: string | null }> }> = [];

    const previous30Days: Array<{ chat_id: string; title: string; timestamp: string; pinned: string | null }> = [];
    const byMonth: { [key: string]: { monthName: string; chats: Array<{ chat_id: string; title: string; timestamp: string; pinned: string | null }> } } = {};

    chats.forEach(chat => {
      const chatDate = new Date(chat.timestamp);

      if (chatDate >= thirtyDaysAgo) {
        previous30Days.push(chat);
      } else {
        const monthKey = `${chatDate.getFullYear()}-${chatDate.getMonth()}`;
        const monthName = chatDate.toLocaleString('default', { month: 'long' });

        if (!byMonth[monthKey]) {
          byMonth[monthKey] = { monthName, chats: [] };
        }
        byMonth[monthKey].chats.push(chat);
      }
    });

    // Add Previous 30 Days section if there are chats
    if (previous30Days.length > 0) {
      sections.push({
        period: 'Previous 30 Days',
        chats: previous30Days,
      });
    }

    // Add monthly sections sorted by date (newest first)
    const sortedMonths = Object.keys(byMonth).sort((a, b) => b.localeCompare(a));
    sortedMonths.forEach(monthKey => {
      const monthData = byMonth[monthKey];
      if (monthData.chats.length > 0) {
        sections.push({
          period: monthData.monthName,
          chats: monthData.chats,
        });
      }
    });

    return sections;
  };

  // Group and filter chat history based on search query
  const groupedChatHistory = groupChatsByPeriod(chatHistory);
  const filteredChatHistory = searchQuery.trim()
    ? groupedChatHistory
        .map(section => {
          const filteredChats = section.chats.filter(chat => chat.title.toLowerCase().includes(searchQuery.toLowerCase()));
          return {
            ...section,
            chats: filteredChats,
          };
        })
        .filter(section => section.chats.length > 0)
    : groupedChatHistory;

  const handleNewChatClick = () => {
    // Navigate to the augment-ai page to reset to default view
    // Using replace to avoid adding to history, and adding a timestamp to force navigation
    router.replace(`${paths.dashboard.augmentAi.index}?new=${Date.now()}`);

    // Dispatch custom event to reset state immediately (in case we're already on the page)
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('augmentAiNewChat'));
    }
  };

  // Handle agent card click - switch to New Chat view with selected agent
  const handleAgentCardClick = (agentName: string) => {
    // Set the selected agent in the top nav
    setSelectedAugmentOption(agentName);
    // Update toggleOption to match the agent
    handleToggleOptionChange(agentName);
    // Reset to empty results view with bottom input visible (New Chat view)
    setViewMode('results');
    setSearchInput('');
    setBottomInput('');
    setFiles([]);
    setSubmittedQuery('');
    setFullResponse('');
    setShouldStartStreaming(false);
    setActiveTab('response');
    setBannerVisible(false);
    setConversationHistory([]);
    // Only hide history for Safety or Asset Detection, not for API modules (Hub, Insight, or the three agents)
    setHideHistory(agentName === 'Safety' || agentName === 'Asset');
    setAssistantStepsDone(false);
    setAssistantStepsExpanded(false);
    setAssistantStepsDelayComplete(false);
    setLoadingProgress(0);
    setQuestionExpanded(false);
    setShowQuestionMore(false);
    setEditingQuestionId(null);
    // Reset chat context for new agent
    setCurrentChatId(null);
    setConversationContext([]);
    setHubInsightResponse('');
    setHubInsightThinking('');
    setHubInsightVisualData(null);
  };

  /* End Search Dialog */

  // Helper function to clean thinking content (same as Response component)
  const getCleanThinkingText = (thinkingContent: string): string => {
    if (!thinkingContent) return '';
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = thinkingContent;
    const textContent = tempDiv.textContent || tempDiv.innerText || '';
    // Remove "View Thinking Process" and arrow symbols
    return textContent.replace(/View Thinking Process/g, '').replace(/▶/g, '').replace(/►/g, '').trim();
  };

  /* Start Bookmark Dialog */
  const [bookmarkDialogOpen, setBookmarkDialogOpen] = useState<boolean>(false);
  const [bookmarkSearchQuery, setBookmarkSearchQuery] = useState<string>('');
  const [bookmarkChatHistory, setBookmarkChatHistory] = useState<Array<{ chat_id: string; title: string; timestamp: string; pinned: boolean | string | null }>>([]);
  const [isLoadingBookmarkHistory, setIsLoadingBookmarkHistory] = useState<boolean>(false);

  // Fetch pinned chat history when bookmark dialog opens
  useEffect(() => {
    if (bookmarkDialogOpen) {
      const fetchPinnedChatHistory = async () => {
        try {
          setIsLoadingBookmarkHistory(true);
          // Determine model based on toggleOption
          const model = toggleOption === 'Insight' ? 'Athena Insight' 
            : toggleOption === 'Portfolio Compass' ? 'Portfolio Compass'
            : toggleOption === 'Resource Intelligence' ? 'Resource Intelligence'
            : toggleOption === 'Market Pulse' ? 'Market Pulse'
            : 'Athenahub';
          console.log(`📋 Bookmark dialog: Fetching pinned chat history for model: ${model}`);

          const response = await augmentAiApi.getChatHistory({
            model: model,
            limit: 100, // Get more chats to find all pinned ones
            summary: true,
          });
          
          // Filter only pinned chats and sort by date (newest first)
          const pinnedChats = (response.chats || [])
            .filter(chat => {
              const pinned = chat.pinned as any; // API can return boolean or string
              return pinned === true;
            })
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
          
          setBookmarkChatHistory(pinnedChats);
          console.log(`✅ Bookmark dialog: Pinned chat history loaded: ${pinnedChats.length} pinned chats`);
        } catch (error) {
          console.error('❌ Bookmark dialog: Error fetching pinned chat history:', error);
          setBookmarkChatHistory([]);
        } finally {
          setIsLoadingBookmarkHistory(false);
        }
      };

      fetchPinnedChatHistory();
    }
  }, [bookmarkDialogOpen, toggleOption]);

  // Group pinned chats by date periods
  const groupedBookmarkChatHistory = useMemo(() => {
    // Convert pinned type to match groupChatsByPeriod signature
    const chatsWithStringPinned = bookmarkChatHistory.map(chat => ({
      ...chat,
      pinned: chat.pinned === true ? 'true' : (chat.pinned || null),
    }));
    return groupChatsByPeriod(chatsWithStringPinned);
  }, [bookmarkChatHistory]);

  // Filter bookmark chat history by search query
  const filteredBookmarkChatHistory = useMemo(() => {
    if (!bookmarkSearchQuery.trim()) {
      return groupedBookmarkChatHistory;
    }

    const query = bookmarkSearchQuery.toLowerCase();
    return groupedBookmarkChatHistory
      .map((section) => ({
        period: section.period,
        chats: section.chats.filter(
          (chat) => chat.title.toLowerCase().includes(query)
        ),
      }))
      .filter((section) => section.chats.length > 0);
  }, [bookmarkSearchQuery, groupedBookmarkChatHistory]);

  /* End Bookmark Dialog */

  // Check if this is the first question (no conversation history)
  const isFirstQuestion = conversationHistory.length === 0 && submittedQuery !== '';

  // Get the active question text
  const getActiveQuestionText = (): string => {
    // If no active question detected, default to first question if available
    const questionId = activeQuestionId || (submittedQuery ? 'first' : null);

    if (!questionId) return '';
    if (questionId === 'first') {
      return submittedQuery || '';
    }
    const activeItem = conversationHistory.find(item => item.id === questionId);
    return activeItem?.query || submittedQuery || '';
  };

  // Helper function to find the scrollable element
  const getScrollableElement = (): HTMLElement | null => {
    // Try to find the scrollable container from the first response element
    if (firstResponseRef.current) {
      const scrollElement = firstResponseRef.current.closest('.simplebar-content-wrapper') as HTMLElement;
      if (scrollElement) return scrollElement;
    }
    // Fallback: find any scrollable container in the results view
    const scrollElement = document.querySelector('.simplebar-content-wrapper') as HTMLElement;
    return scrollElement;
  };

  // Dynamic suggestions based on selected module (Hub or Insight)
  const allSuggestions = useMemo(
    () =>
      toggleOption === 'Hub'
        ? [
            'How do I configure asset categories within the platform?',
            'How do I add part definitions to asset records?',
            'What are the steps to manage and configure asset statuses, including transitions and access permissions?',
            'How can I create and assign tasks in the Task Management system?',
            'How do I track task statuses, approvals, and manage task details and comments?',
            'What are the steps to create a new work order in the Work Order Listing Page?',
          ]
        : [
            'Which assets are likely to fail in the next six months?',
            'Generate a comprehensive performance report for each installation vendor by year.',
            'Provide comprehensive report on assets for year 2022-2023.',
            'Which teams have installed assets with the highest installer experience across all regions?',
            'Which assets require our attention based on their status and fault date?',
            'Identify installers with the highest number of asset failures',
            'How many assets are currently marked as Inventory, Faulty, RMA, In Transit, Scrap, Consumable?',
          ],
    [toggleOption]
  );

  // Filter suggestions based on input value - only show matching suggestions
  const filteredSuggestions = useMemo(() => {
    if (!searchInput.trim()) {
      return [];
    }
    const query = searchInput.toLowerCase().trim();
    return allSuggestions.filter(suggestion =>
      suggestion.toLowerCase().includes(query)
    );
  }, [searchInput, allSuggestions]);

  // Use filtered suggestions for display
  const suggestions = filteredSuggestions;
  const fullDemoResponse =
    'Fault Forecast by Asset Category\n' +
    'Based on the provided data, we can forecast the following trends for asset faults in the upcoming months:\n' +
    '• Rectifiers are likely to experience the highest number of faults, with a significant lead of 1,122 recorded faults.\n' +
    '• Remote Radio Heads (RRH) are the second most prone to faults, with 127 incidents.\n' +
    '• Baseband Unit Processors show a moderate fault rate with 34 occurrences.\n' +
    '• Routers and NCUs tie for the lowest fault rate among the top 5, each with 11 faults.\n\n' +
    'Given the substantial difference in fault counts, we can predict with high confidence that Rectifiers will continue to be the asset category most likely to experience faults in the upcoming months.\n\n' +
    'Predictive Equation\n' +
    'While a more complex predictive model would require additional data points over time, we can provide a simple ranking equation based on the current data:\n' +
    'Fault Likelihood Score = (Fault Count / Total Faults) * 100\n\n' +
    'Using this equation, Rectifiers have a Fault Likelihood Score of approximately 86%, indicating they are significantly more likely to experience faults compared to other asset categories.';

  // Get sidebar state from localStorage
  const [sidebarExpanded, setSidebarExpanded] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('augmentAiSidebarExpanded');
      return stored ? JSON.parse(stored) : true;
    }
    return true;
  });

  // Module handlers are now integrated into Response component (unified)

  // Check and establish session on page load
  useEffect(() => {
    const checkAndEstablishSession = async () => {
      try {
        const authStore = localStorage.getItem('auth-store');
        const jwtToken = JSON.parse(authStore || '{}').state?.token;

        if (jwtToken) {
          console.log('🔑 JWT token preview:', jwtToken.substring(0, 50) + '...');
        }

        // Step 1: Check if session exists
        let sessionData: any = { authenticated: false };
        try {
          sessionData = await augmentAiApi.checkSession();
          console.log('📊 Session data received:', sessionData);
        } catch (sessionError) {}

        // Step 2: If no session or not authenticated, establish one
        if (!sessionData || !sessionData.authenticated) {
          if (!jwtToken) {
            throw new Error('No authentication token found. Please log in again.');
          }

          const oauthResponse = await augmentAiApi.authTokenLogin({ token: jwtToken });
        }

        setIsAuthenticating(false);
        setAuthError(null);
      } catch (error) {
        setAuthError(error instanceof Error ? error.message : 'Authentication failed');
        setIsAuthenticating(false);
      }
    };

    checkAndEstablishSession();
  }, []); // Run once on mount

  // Listen for sidebar state changes from layout
  useEffect(() => {
    const handleSidebarChange = (event: Event) => {
      const customEvent = event as CustomEvent<{ expanded: boolean }>;
      setSidebarExpanded(customEvent.detail.expanded);
    };
    window.addEventListener('augmentAiSidebarToggle', handleSidebarChange);
    return () => {
      window.removeEventListener('augmentAiSidebarToggle', handleSidebarChange);
    };
  }, []);

  // Update refs when state changes
  useEffect(() => {
    conversationHistoryRef.current = conversationHistory;
  }, [conversationHistory]);

  useEffect(() => {
    shouldStartStreamingRef.current = shouldStartStreaming;
  }, [shouldStartStreaming]);

  // Handle clicks outside input container to close suggestions
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (inputContainerRef.current && !inputContainerRef.current.contains(event.target as Node) && showSuggestions) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSuggestions]);

  // Text carousel animation
  useEffect(() => {
    const holdTime = 3000; // 3 seconds
    const animationDuration = 800; // 0.8 seconds

    const moveCarousel = () => {
      if (!carouselTrackRef.current) return;

      setCarouselIndex((prevIndex) => {
        const nextIndex = prevIndex + 1;

        // Loop seamlessly: when we reach the duplicate items, instantly reset to start
        if (nextIndex >= carouselTexts.length) {
          // Show the duplicate item first (index 3, which is same as index 0)
          // Then after animation completes, instantly jump back to start without transition
          setTimeout(() => {
            if (carouselTrackRef.current) {
              // Disable transition for instant reset
              carouselTrackRef.current.style.transition = 'none';
              carouselTrackRef.current.style.transform = 'translateY(0)';

              // Re-enable transition after reset
              setTimeout(() => {
                if (carouselTrackRef.current) {
                  carouselTrackRef.current.style.transition = `transform ${animationDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
                }
                // Reset state after DOM manipulation
                setCarouselIndex(0);
              }, 50);
            }
          }, animationDuration);
          // Return the duplicate index to continue the animation seamlessly
          return carouselTexts.length;
        }

        return nextIndex;
      });
    };

    const interval = setInterval(moveCarousel, holdTime);
    return () => clearInterval(interval);
  }, [carouselTexts.length]);

  // Update carousel transform when index changes
  useEffect(() => {
    if (!carouselTrackRef.current) return;
    const itemHeight = 60; // Height of each text item (matches Box height)
    const animationDuration = 600; // 0.6 seconds

    // Ensure transition is set
    if (!carouselTrackRef.current.style.transition || carouselTrackRef.current.style.transition === 'none') {
      carouselTrackRef.current.style.transition = `transform ${animationDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
    }

    carouselTrackRef.current.style.transform = `translateY(-${carouselIndex * itemHeight}px)`;
  }, [carouselIndex]);

  // Measure bottom input box height
  useEffect(() => {
    if (!bottomInputBoxRef.current) return;

    const resizeObserver = new ResizeObserver(entries => {
      for (const entry of entries) {
        setBottomInputBoxHeight(entry.contentRect.height);
      }
    });

    resizeObserver.observe(bottomInputBoxRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, [bottomInput]);

  // Auto-scroll to new conversation items - continuously while typing
  // Track only typing state, not UI state changes like assistantStepsExpanded
  const typingItemsString = useMemo(
    () => JSON.stringify(conversationHistory.filter(item => item.shouldStart).map(item => ({ id: item.id, shouldStart: item.shouldStart }))),
    [
      // Only recalculate when conversationHistory length or typing state changes
      conversationHistory.map(item => `${item.id}:${item.shouldStart}`).join(','),
    ]
  );

  useEffect(() => {
    let scrollInterval: NodeJS.Timeout | null = null;
    let targetRef: HTMLDivElement | null = null;
    let estimatedDuration = 0;
    let startTime = 0;
    let targetId: string | null = null;

    // Priority: Check conversation history items first (most recent), then first response
    // Use ref to get current value to avoid dependency on full conversationHistory
    const typingItems = conversationHistoryRef.current.filter(item => item.shouldStart);

    if (typingItems.length > 0) {
      // Scroll to the last (most recent) typing item
      const lastTypingItem = typingItems[typingItems.length - 1];
      targetRef = conversationRefs.current[lastTypingItem.id];
      targetId = lastTypingItem.id;

      if (targetRef) {
        estimatedDuration = (lastTypingItem.response.length / 2) * 12;
        startTime = Date.now();

        // Initial scroll
        setTimeout(() => {
          if (targetRef) {
            targetRef.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 100);

        // Continuous scrolling while typing
        scrollInterval = setInterval(() => {
          const elapsed = Date.now() - startTime;

          // Stop scrolling if estimated typing time has passed
          if (elapsed >= estimatedDuration) {
            if (scrollInterval) {
              clearInterval(scrollInterval);
              scrollInterval = null;
            }
            // Scroll to the end of the page when typing stops
            setTimeout(() => {
              const scrollElement = getScrollableElement();
              if (scrollElement) {
                scrollElement.scrollTo({
                  top: scrollElement.scrollHeight,
                  behavior: 'smooth',
                });
              }
            }, 100);
            return;
          }

          // Check if item is still in conversation history and shouldStart is still true
          // Use ref to get current value
          const currentItem = conversationHistoryRef.current.find(item => item.id === targetId);
          if (!currentItem || !currentItem.shouldStart || !targetRef) {
            if (scrollInterval) {
              clearInterval(scrollInterval);
              scrollInterval = null;
            }
            // Scroll to the end of the page when typing stops
            setTimeout(() => {
              const scrollElement = getScrollableElement();
              if (scrollElement) {
                scrollElement.scrollTo({
                  top: scrollElement.scrollHeight,
                  behavior: 'smooth',
                });
              }
            }, 100);
            return;
          }

          // Continuously scroll to keep up with typing
          if (targetRef) {
            targetRef.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 100); // Scroll every 100ms while typing
      }
    } else if (shouldStartStreaming && fullResponse && firstResponseRef.current) {
      // Fallback to first response if no conversation items are typing
      targetRef = firstResponseRef.current;
      estimatedDuration = (fullResponse.length / 2) * 12;
      startTime = Date.now();

      // Initial scroll
      setTimeout(() => {
        if (targetRef) {
          targetRef.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);

      // Continuous scrolling while typing
      scrollInterval = setInterval(() => {
        const elapsed = Date.now() - startTime;

        // Stop scrolling if estimated typing time has passed
        if (elapsed >= estimatedDuration) {
          if (scrollInterval) {
            clearInterval(scrollInterval);
            scrollInterval = null;
          }
          // Scroll to the end of the page when typing stops
          setTimeout(() => {
            const scrollElement = getScrollableElement();
            if (scrollElement) {
              scrollElement.scrollTo({
                top: scrollElement.scrollHeight,
                behavior: 'smooth',
              });
            }
          }, 100);
          return;
        }

        // Check if first response is still typing - use ref to get current value
        if (!shouldStartStreamingRef.current || !targetRef) {
          if (scrollInterval) {
            clearInterval(scrollInterval);
            scrollInterval = null;
          }
          // Scroll to the end of the page when typing stops
          setTimeout(() => {
            const scrollElement = getScrollableElement();
            if (scrollElement) {
              scrollElement.scrollTo({
                top: scrollElement.scrollHeight,
                behavior: 'smooth',
              });
            }
          }, 100);
          return;
        }

        // Continuously scroll to keep up with typing
        if (targetRef) {
          targetRef.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100); // Scroll every 100ms while typing
    }

    return () => {
      if (scrollInterval) {
        clearInterval(scrollInterval);
      }
    };
  }, [typingItemsString, submittedQuery, shouldStartStreaming, fullResponse]);

  // Check if question text exceeds 3 lines and has multiple lines
  useEffect(() => {
    if (questionTextRef.current && submittedQuery) {
      // Use setTimeout to ensure the element is rendered
      const timeoutId = setTimeout(() => {
        const element = questionTextRef.current;
        if (!element) return;

        // Create a temporary clone to measure full height
        const clone = element.cloneNode(true) as HTMLElement;
        clone.style.position = 'absolute';
        clone.style.visibility = 'hidden';
        clone.style.height = 'auto';
        clone.style.width = element.offsetWidth + 'px';
        clone.style.webkitLineClamp = 'unset';
        clone.style.overflow = 'visible';
        clone.style.display = '-webkit-box';
        clone.style.webkitBoxOrient = 'vertical';
        clone.style.whiteSpace = 'normal';
        document.body.appendChild(clone);

        const fullHeight = clone.scrollHeight;

        // Measure single line height
        clone.style.webkitLineClamp = '1';
        clone.style.overflow = 'hidden';
        const singleLineHeight = clone.scrollHeight;

        // Measure clamped height (3 lines)
        clone.style.webkitLineClamp = '3';
        const clampedHeight = clone.scrollHeight;

        document.body.removeChild(clone);

        // Check if text has more than 1 line
        setQuestionHasMultipleLines(fullHeight > singleLineHeight + 2);

        // Show "show more" if full height is greater than clamped height (with small threshold)
        if (!questionExpanded) {
          setShowQuestionMore(fullHeight > clampedHeight + 2);
        }
      }, 100);

      return () => clearTimeout(timeoutId);
    } else if (!submittedQuery) {
      setShowQuestionMore(false);
      setQuestionHasMultipleLines(false);
    }
  }, [submittedQuery, questionExpanded]);

  // Start loading bar when any question is submitted
  useEffect(() => {
    if (!assistantStepsDelayComplete && submittedQuery) {
      console.log('⏳ Starting progress bar - submittedQuery:', submittedQuery, 'toggleOption:', toggleOption);
      // Start 1-second delay with loading bar
      const delayDuration = 1000; // 1 second
      const intervalDuration = 50; // Update every 50ms for smooth animation
      const totalSteps = delayDuration / intervalDuration;
      let currentStep = 0;

      // Reset progress and track start time
      setLoadingProgress(0);
      progressBarStartTimeRef.current = Date.now();

      const progressInterval = setInterval(() => {
        currentStep++;
        const progress = (currentStep / totalSteps) * 100;
        setLoadingProgress(Math.min(progress, 100));

        if (currentStep >= totalSteps) {
          clearInterval(progressInterval);
          console.log('✅ Progress bar complete - setting assistantStepsDelayComplete to true');
          setAssistantStepsDelayComplete(true);
          setLoadingProgress(100);
          progressBarStartTimeRef.current = null;
        }
      }, intervalDuration);

      return () => {
        clearInterval(progressInterval);
      };
    }
  }, [submittedQuery, assistantStepsDelayComplete]);

  // Trigger Safety API call after progress bar completes
  useEffect(() => {
    if (assistantStepsDelayComplete && toggleOption === 'Safety' && files.length > 0 && !safetyResults && !isProcessingSafety) {
      const file = files[0];
      console.log('🚀 Progress bar complete - triggering Safety API call');
      console.log('📤 File:', file.name, file.type);
      
      setIsProcessingSafety(true);
      
      (async () => {
        try {
          console.log('📤 ====== CALLING augmentAiApi.uploadSafety ======');
          const result = await augmentAiApi.uploadSafety(file);
          
          console.log('📥 ====== Safety API RESPONSE RECEIVED ======');
          console.log('📥 Full API Response:', JSON.stringify(result, null, 2));
          
          if (result.results && result.results.length > 0) {
            const reportData = result.results[0].report;
            const fileName = result.results[0].filename;
            
            console.log('✅ Setting safety results:', reportData);
            setSafetyResults(reportData);
            setSafetyFilename(fileName);
            
            // Construct full URL for analyzed image with base URL
            const baseUrl = augmentAiApi.getBaseUrl();
            const imagePath = `/UI/static/results/results_${fileName}`;
            const fullImageUrl = `${baseUrl}${imagePath}`;
            console.log('✅ Setting analyzed image URL:', fullImageUrl);
            setSafetyAnalyzedImage(fullImageUrl);
            
            // Create image preview
            const reader = new FileReader();
            reader.onload = (e) => {
              setSafetyImagePreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);
          } else {
            console.warn('⚠️ No results in Safety API response');
          }
        } catch (err: any) {
          console.error('❌ Safety API Error:', err);
        } finally {
          setIsProcessingSafety(false);
        }
      })();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assistantStepsDelayComplete, toggleOption, files]);

  // Trigger Asset API call after progress bar completes
  useEffect(() => {
    if (assistantStepsDelayComplete && toggleOption === 'Asset' && files.length > 0 && !assetResults && !isProcessingAsset) {
      const file = files[0];
      console.log('🚀 Progress bar complete - triggering Asset API call');
      console.log('📤 File:', file.name, file.type);
      
      setIsProcessingAsset(true);
      
      (async () => {
        try {
          console.log('📤 ====== CALLING augmentAiApi.uploadAssets ======');
          const result = await augmentAiApi.uploadAssets(file);
          
          console.log('📥 ====== Asset API RESPONSE RECEIVED ======');
          console.log('📥 Full API Response:', JSON.stringify(result, null, 2));
          
          if (result.results && result.results.length > 0) {
            const extractedData = result.results[0].extracted_data;
            const fileName = result.results[0].filename;
            const resultImagePath = result.results[0].result_image_path;
            
            console.log('✅ Setting asset results:', extractedData);
            console.log('✅ Setting filename:', fileName);
            console.log('✅ Setting result_image_path:', resultImagePath);
            
            setAssetResults(extractedData);
            setAssetFilename(fileName);
            
            // Construct full URL for analyzed image from result_image_path
            // Extract filename from path (handle both Windows and Unix paths)
            const processedImage = resultImagePath.split(/[\\/]/).pop() || '';
            const baseUrl = augmentAiApi.getBaseUrl();
            const imagePath = `/UI/static/results/${processedImage}`;
            const fullImageUrl = `${baseUrl}${imagePath}`;
            console.log('✅ Setting analyzed image URL:', fullImageUrl);
            setAssetAnalyzedImage(fullImageUrl);
            
            // Create image preview
            const reader = new FileReader();
            reader.onload = (e) => {
              setAssetImagePreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);
          } else {
            console.warn('⚠️ No results in Asset API response');
          }
        } catch (err: any) {
          console.error('❌ Asset API Error:', err);
        } finally {
          setIsProcessingAsset(false);
        }
      })();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assistantStepsDelayComplete, toggleOption, files]);

  // Listen for new chat event to reset to default prompt view
  useEffect(() => {
    const handleNewChat = () => {
      // Reset to default prompt view
      setViewMode('prompt');
      setSearchInput('');
      setBottomInput('');
      setFiles([]);
      setSubmittedQuery('');
      setFullResponse('');
      setShouldStartStreaming(false);
      setActiveTab('response');
      setBannerVisible(true);
      setConversationHistory([]);
      setHideHistory(false);
      setShowSuggestions(false); // Close suggestions box

      // Reset assistant steps and progress bar states
      setAssistantStepsDone(false);
      setAssistantStepsExpanded(false);
      setAssistantStepsDelayComplete(false);
      setLoadingProgress(0);
      progressBarStartTimeRef.current = null;

      // Reset chat_id and conversation context for new conversation
      setCurrentChatId(null);
      setConversationContext([]);
      setIsViewingLoadedHistory(false); // Reset flag when starting new chat
      console.log('🆕 New Chat: Reset chat_id and conversation context');
    };
    window.addEventListener('augmentAiNewChat', handleNewChat);
    return () => {
      window.removeEventListener('augmentAiNewChat', handleNewChat);
    };
  }, []);

  // Listen for search dialog event to open the dialog (only for Hub and Insight)
  useEffect(() => {
    const handleSearchDialog = () => {
      // Only open search dialog for Hub, Insight, and Agents, not for Safety or Asset Detection
      if (isModuleWithAPI(toggleOption)) {
        setSearchDialogOpen(true);
      }
    };
    window.addEventListener('augmentAiSearchDialog', handleSearchDialog);
    return () => {
      window.removeEventListener('augmentAiSearchDialog', handleSearchDialog);
    };
  }, [toggleOption]);

  // Listen for chat details load event
  useEffect(() => {
    const handleLoadChatDetails = async (event: Event) => {
      const customEvent = event as CustomEvent<{
        chat_id: string;
        model: string;
        title: string;
      }>;
      const { chat_id, model, title } = customEvent.detail;

      try {
        console.log('📋 Loading chat details:', { chat_id, model, title });
        
        // Show loader
        setIsLoadingChatDetails(true);
        
        // Reset current state
        setViewMode('results');
        setSearchInput('');
        setBottomInput('');
        setFiles([]);
        setSubmittedQuery('');
        setFullResponse('');
        setShouldStartStreaming(false);
        setActiveTab('response');
        setBannerVisible(false);
        setConversationHistory([]);
        setHideHistory(false);
        setAssistantStepsDone(true);
        setAssistantStepsExpanded(false);
        setAssistantStepsDelayComplete(true);
        setLoadingProgress(0);
        setQuestionExpanded(false);
        setShowQuestionMore(false);
        setEditingQuestionId(null);
        setIsViewingLoadedHistory(true); // Mark that we're viewing loaded history
        
        // Fetch chat details
        const chatDetails = await augmentAiApi.getChatDetails({
          chat_id,
          model,
        });

        console.log('✅ Chat details loaded:', chatDetails);

        // Set chat_id and determine module type
        const isInsight = model === 'Athena Insight';
        const isPortfolioCompass = model === 'Portfolio Compass';
        const isResourceIntelligence = model === 'Resource Intelligence';
        const isMarketPulse = model === 'Market Pulse';
        setCurrentChatId(chat_id);
        
        // Determine the toggle option based on model
        let newToggleOption = 'Hub';
        if (isInsight) {
          newToggleOption = 'Insight';
        } else if (isPortfolioCompass) {
          newToggleOption = 'Portfolio Compass';
        } else if (isResourceIntelligence) {
          newToggleOption = 'Resource Intelligence';
        } else if (isMarketPulse) {
          newToggleOption = 'Market Pulse';
        }
        
        // Update toggle option without clearing conversation data (we already set it above)
        // Just update the toggle option and selected option
        setToggleOption(newToggleOption);
        const optionMap: { [key: string]: string } = {
          'Insight': 'Augment: Insight',
          'Hub': 'Augment: Hub',
          'Safety': 'Safety',
          'Asset': 'Assets',
          'Portfolio Compass': 'Portfolio Compass',
          'Resource Intelligence': 'Resource Intelligence',
          'Market Pulse': 'Market Pulse',
        };
        setSelectedAugmentOption(optionMap[newToggleOption] || `Augment: ${newToggleOption}`);
        
        // Dispatch event for toggle option change (for side nav)
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('augmentAiToggleOptionChanged', {
              detail: { toggleOption: newToggleOption },
            })
          );
        }
        
        // Ensure viewMode stays as 'results' for displaying chat details
        setViewMode('results');

        // Update URL to reflect the loaded chat
        const moduleParam = newToggleOption === 'Insight' ? 'Athena Insight' 
          : newToggleOption === 'Portfolio Compass' ? 'Portfolio Compass'
          : newToggleOption === 'Resource Intelligence' ? 'Resource Intelligence'
          : newToggleOption === 'Market Pulse' ? 'Market Pulse'
          : 'Athenahub';
        const newUrl = `${paths.dashboard.augmentAi.index}?chat_id=${encodeURIComponent(chat_id)}&module=${encodeURIComponent(moduleParam)}`;
        router.replace(newUrl, { scroll: false });

        // Dispatch event to notify sidebar of active chat
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('augmentAiActiveChatChanged', {
              detail: { chat_id },
            })
          );
        }

        // Parse messages and convert to conversation history format
        if (chatDetails.messages && Array.isArray(chatDetails.messages)) {
          const parsedHistory = chatDetails.messages.map((msg: any, index: number) => {
            // Extract visual data from script tags in response
            let visualData = null;
            let cleanResponse = msg.response || '';
            
            if (cleanResponse.includes('<script')) {
              try {
                const scriptRegex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
                let match;
                while ((match = scriptRegex.exec(cleanResponse)) !== null) {
                  const scriptContent = match[1].trim();
                  try {
                    visualData = JSON.parse(scriptContent);
                    console.log('📊 Extracted visual data:', visualData);
                  } catch (e) {
                    console.error('Error parsing visual data:', e);
                  }
                }
                // Remove script tags from response
                cleanResponse = cleanResponse.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
              } catch (error) {
                console.error('Error extracting visual data:', error);
              }
            }

            return {
              id: `chat-${chat_id}-${index}`,
              query: msg.question || '',
              response: cleanResponse,
              activeTab: 'response' as const,
              shouldStart: false,
              assistantStepsExpanded: false,
              questionExpanded: false,
              showQuestionMore: false,
              thinkingContent: undefined, // Chat details API doesn't provide thinking content
              visualData: visualData, // Store visual data for Insight
            };
          });

          setConversationHistory(parsedHistory);
          console.log('✅ Conversation history set:', parsedHistory.length, 'messages');
          
          // Build conversation context from loaded messages for follow-up questions
          const contextMessages = parsedHistory.flatMap((item: any) => [
            { role: 'user', content: item.query },
            { role: 'assistant', content: item.response },
          ]);
          setConversationContext(contextMessages);
          console.log('✅ Conversation context set:', contextMessages.length, 'messages');
        }
      } catch (error) {
        console.error('❌ Error loading chat details:', error);
      } finally {
        // Hide loader
        setIsLoadingChatDetails(false);
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('augmentAiLoadChatDetails', handleLoadChatDetails);
      return () => {
        window.removeEventListener('augmentAiLoadChatDetails', handleLoadChatDetails);
      };
    }
  }, []);

  // Load chat from URL on mount/refresh
  useEffect(() => {
    // Only run on initial mount or when URL changes, not on every render
    const chatId = searchParams.get('chat_id');
    const moduleParam = searchParams.get('module');
    
    if (!chatId || !moduleParam) {
      return;
    }
    
    // Don't load if already loading or if this is already the current chat
    if (isLoadingChatDetails || chatId === currentChatId) {
      return;
    }
    
    // Map module parameter to model name
    const modelMap: { [key: string]: string } = {
      'Athena Insight': 'Athena Insight',
      'Athenahub': 'Athenahub',
      'Portfolio Compass': 'Portfolio Compass',
      'Resource Intelligence': 'Resource Intelligence',
      'Market Pulse': 'Market Pulse',
    };
    const model = modelMap[moduleParam] || moduleParam;
    
    // Dispatch event to load chat details
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('augmentAiLoadChatDetails', {
          detail: {
            chat_id: chatId,
            model: model,
            title: '',
          },
        })
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]); // Only depend on searchParams string representation

  // Toggle sidebar function
  const handleSidebarToggle = () => {
    const newState = !sidebarExpanded;
    setSidebarExpanded(newState);
    localStorage.setItem('augmentAiSidebarExpanded', JSON.stringify(newState));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('augmentAiSidebarToggle', {
          detail: { expanded: newState },
        })
      );
    }
  };

  // Menu handlers
  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchorEl(null);
  };

  const handleMenuItemClick = (option: string) => {
    handleMenuClose();
    // Handle menu item selection here
    console.log('Selected:', option);
  };

  // Augment menu handlers
  const handleAugmentMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    console.log('Augment menu button clicked', event.currentTarget);
    setAugmentMenuAnchorEl(event.currentTarget);
  };

  const handleAugmentMenuClose = () => {
    console.log('Closing augment menu');
    setAugmentMenuAnchorEl(null);
  };

  const handleAugmentMenuItemClick = (option: string) => {
    setSelectedAugmentOption(option);
    handleAugmentMenuClose();
    
    // Clear input boxes when selecting any option
    setSearchInput('');
    setBottomInput('');
    
    // Map menu option to toggleOption
    const menuToToggleMap: { [key: string]: string } = {
      'Augment: Hub': 'Hub',
      'Augment: Insight': 'Insight',
      'Safety': 'Safety',
      'Assets': 'Asset',
      'Portfolio Compass': 'Portfolio Compass',
      'Resource Intelligence': 'Resource Intelligence',
      'Market Pulse': 'Market Pulse',
    };
    const toggleValue = menuToToggleMap[option] || option.replace('Augment: ', '');
    handleToggleOptionChange(toggleValue);
    
    // Return to main page (prompt view) when clicking any module option in results view
    const moduleOptions = ['Augment: Hub', 'Augment: Insight', 'Safety', 'Asset', 'Portfolio Compass', 'Resource Intelligence', 'Market Pulse'];
    if (viewMode === 'results' && moduleOptions.includes(option)) {
      setViewMode('prompt');
    }
    
    // Handle menu item selection here
    console.log('Selected:', option);
  };

  // Define the onDrop handler function separately so it can be reused
  const handleFileDrop = (acceptedFiles: File[]) => {
    console.log('📁 File dropped/uploaded:', acceptedFiles.length, 'files');
    setFiles(acceptedFiles);
    // If Safety or Asset is selected and files are uploaded, show response screen
    if (
      (toggleOption === 'Safety' || toggleOption === 'Asset') &&
      acceptedFiles.length > 0
    ) {
      // Move current question to history if it exists
      if (submittedQuery && fullResponse) {
        const newId = `conv-${Date.now()}-${Math.random()}`;
        setConversationHistory(prev => [
          {
            id: newId,
            query: submittedQuery,
            response: fullResponse,
            activeTab: activeTab,
            shouldStart: false,
            assistantStepsExpanded: false,
            questionExpanded: false,
            showQuestionMore: false,
          },
          ...prev,
        ]);
      }
      // Hide history and reset streaming state
      setHideHistory(true);
      setShouldStartStreaming(false);
      setFullResponse('');
      setAssistantStepsDone(false);
      setAssistantStepsExpanded(true);
      setAssistantStepsDelayComplete(false);
      setLoadingProgress(0);
      setQuestionExpanded(false);
      progressBarStartTimeRef.current = null;
      
        // Reset Safety results when new file is uploaded (clear previous response completely)
        if (toggleOption === 'Safety') {
          console.log('🧹 Clearing previous Safety data for new upload');
          setSafetyResults(null);
          setSafetyImagePreview(null);
          setSafetyAnalyzedImage(null);
          setSafetyFilename('');
          setIsProcessingSafety(false);
        }
        
        // Reset Asset results when new file is uploaded (clear previous response completely)
        if (toggleOption === 'Asset') {
          console.log('🧹 Clearing previous Asset data for new upload');
          setAssetResults(null);
          setAssetImagePreview(null);
          setAssetAnalyzedImage(null);
          setAssetFilename('');
          setIsProcessingAsset(false);
        }
      
      // Reset state first, then set new question
      setTimeout(() => {
        console.log('🔍 File uploaded - toggleOption:', toggleOption);
        setSelectedAugmentOption(toggleOption);
        const query = toggleOption === 'Safety'
          ? 'Safety Equipment Detection'
          : toggleOption === 'Asset'
          ? 'Intelligent Asset Analysis'
          : `File upload: ${acceptedFiles.map((f) => f.name).join(', ')}`;
        console.log('🔍 Setting submittedQuery:', query);
        setSubmittedQuery(query);
        setViewMode('results');
        setActiveTab('response');
        console.log('🔍 View mode set to results, assistantStepsDelayComplete:', false);
        // Scroll to top
        setTimeout(() => {
          const scrollElement = getScrollableElement();
          if (scrollElement) {
            scrollElement.scrollTo({
              top: 0,
              behavior: 'smooth',
            });
          }
        }, 50);
      }, 50);
    }
  };

  const { getRootProps, getInputProps } = useDropzone({
    onDrop: handleFileDrop,
    noClick: true,
    noKeyboard: true,
  });

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <Stack direction='row' alignItems='center' gap={1} justifyContent='space-between'>
              <IconButton
                onClick={handleSidebarToggle}
                sx={{
                  color: theme.palette.mode === 'dark' ? 'common.white' : theme.palette.grey[400],
                  // transform: sidebarExpanded ? 'rotate(0deg)' : 'rotate(180deg)',
                }}
                size='small'
              >
                <LiPanelLeft color={theme.palette.mode === 'dark' ? '#FFFFFF' : theme.palette.grey[400]} width={24} height={24} />
              </IconButton>
              {viewMode === 'results' && (
                <>
                  <Button
                    type='button'
                    onClick={handleAugmentMenuClick}
                    endIcon={
                      <SvgIcon sx={{ fontSize: '14px !important', color: 'text.secondary' }}>
                        <FontAwesomeIcon icon={faAnglesUpDown} />
                      </SvgIcon>
                    }
                    variant='text'
                    color='inherit'
                    sx={{
                      fontSize: '16px',
                      fontWeight: 400,
                      padding: '4px 8px',
                      color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                    }}
                  >
                    {selectedAugmentOption}
                  </Button>
                  <Menu
                    anchorEl={augmentMenuAnchorEl}
                    open={augmentMenuOpen}
                    onClose={handleAugmentMenuClose}
                    anchorOrigin={{
                      vertical: 'bottom',
                      horizontal: 'left',
                    }}
                    transformOrigin={{
                      vertical: 'top',
                      horizontal: 'left',
                    }}
                    PaperProps={{
                      sx: {
                        borderRadius: '10px',
                        maxWidth: '300px',
                        width:'260px',
                        mt: 0.5,
                      },
                    }}
                  >
                    {/* Insight Menu Item */}
                    <MenuItem
                      onClick={() => handleAugmentMenuItemClick('Augment: Insight')}
                      sx={{
                        px: 2,
                        py: 1.5,
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1.5}
                        alignItems="center"
                      >
                        <SvgIcon
                          sx={{
                            fontSize: '18px',
                            color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                          }}
                        >
                          <FontAwesomeIcon icon={faDatabase} />
                        </SvgIcon>
                        <Typography
                          variant="body2"
                          sx={{
                            fontSize: '16px',
                            color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                          }}
                        >
                          Insight
                        </Typography>
                      </Stack>
                    </MenuItem>

                    {/* Hub Menu Item */}
                    <MenuItem
                      onClick={() => handleAugmentMenuItemClick('Augment: Hub')}
                      sx={{
                        px: 2,
                        py: 1.5,
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1.5}
                        alignItems="center"
                      >
                        <SvgIcon
                          sx={{
                            fontSize: '18px',
                            color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                          }}
                        >
                          <FontAwesomeIcon icon={faBrain} />
                        </SvgIcon>
                        <Typography
                          variant="body2"
                          sx={{
                            fontSize: '16px',
                            color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                          }}
                        >
                          Hub
                        </Typography>
                      </Stack>
                    </MenuItem>

                    <Divider
                      sx={{
                        borderColor:
                          theme.palette.mode === 'dark'
                            ? 'rgba(255, 255, 255, 0.1)'
                            : 'rgba(0, 0, 0, 0.1)',
                      }}
                    />

                    {/* AUGMENT VISION Separator */}
                    <Box
                      sx={{
                        px: 2,
                        py: 1,
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          color:
                            theme.palette.mode === 'dark'
                              ? 'rgba(255, 255, 255, 0.6)'
                              : 'rgba(0, 0, 0, 0.6)',
                          fontWeight: 500,
                          fontSize: '14px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                        }}
                      >
                        VISION
                      </Typography>
                    </Box>

                    {/* Safety Detection Menu Item */}
                    <MenuItem
                      onClick={() => handleAugmentMenuItemClick('Safety')}
                      sx={{
                        px: 2,
                        py: 1.5,
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1.5}
                        alignItems="center"
                      >
                        <SvgIcon
                          sx={{
                            fontSize: '18px',
                            color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                          }}
                        >
                          <FontAwesomeIcon icon={faHardHat} />
                        </SvgIcon>
                        <Typography
                          variant="body2"
                          sx={{
                            color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                            fontSize: '16px',
                          }}
                        >
                          Safety
                        </Typography>
                      </Stack>
                    </MenuItem>

                    {/* Asset Detection Menu Item */}
                    <MenuItem
                      onClick={() => handleAugmentMenuItemClick('Asset')}
                      sx={{
                        px: 2,
                        py: 1.5,
                      }}
                    >
                      <Stack
                        direction="row"
                        spacing={1.5}
                        alignItems="center"
                      >
                        <SvgIcon
                          sx={{
                            fontSize: '18px',
                            color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                          }}
                        >
                          <FontAwesomeIcon icon={faBoxOpen} />
                        </SvgIcon>
                        <Typography
                          variant="body2"
                          sx={{
                            color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                            fontSize: '16px',
                          }}
                        >
                          Asset
                        </Typography>
                      </Stack>
                    </MenuItem>

                    <Divider
                      sx={{
                        borderColor:
                          theme.palette.mode === 'dark'
                            ? 'rgba(255, 255, 255, 0.1)'
                            : 'rgba(0, 0, 0, 0.1)',
                      }}
                    />

                    {/* AUGMENT Agents Separator */}
                    <Box
                      sx={{
                        px: 2,
                        py: 1,
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          color:
                            theme.palette.mode === 'dark'
                              ? 'rgba(255, 255, 255, 0.6)'
                              : 'rgba(0, 0, 0, 0.6)',
                          fontWeight: 500,
                          fontSize: '14px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                        }}
                      >
                        Agents
                      </Typography>
                    </Box>

                    {/* AI Agents Menu Items */}
                    {aiAgents.map((agent, index) => (
                      <MenuItem
                        key={agent.name}
                        onClick={() => handleAugmentMenuItemClick(agent.name)}
                        sx={{
                          px: 2,
                          py: 1.5,
                        }}
                      >
                        <Stack
                          direction="row"
                          spacing={1.5}
                          alignItems="center"
                        >
                          <Avatar
                            sx={{
                              width: 20,
                              height: 20,
                              minHeight: 'auto',
                              minWidth: 'auto',
                            }}
                            src={agent.avatar}
                            alt={agent.name}
                          />
                          <Typography
                            variant="body2"
                            sx={{
                              color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                              fontSize: '16px',
                            }}
                          >
                            {agent.name}
                          </Typography>
                        </Stack>
                      </MenuItem>
                    ))}
                  </Menu>
                </>
              )}
              {/* {viewMode !== 'results' && bannerVisible && (
                <Paper
                  sx={{
                    position: 'absolute',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                    borderRadius: '8px',
                    px: 2,
                    py: 1,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    maxWidth: '600px',
                  }}
                >
                  <Stack direction='row' alignItems='center' spacing={2}>
                    <Chip
                      label='NEW'
                      size='small'
                      sx={{
                        height: '22px',
                        fontSize: '14px',
                        fontWeight: 400,
                        backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'transparent',
                        color: theme.palette.mode === 'dark' ? 'common.white' : '#3490DC',
                        border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#3490DC'}`,
                        borderRadius: '6px',
                      }}
                    />
                    <Typography
                      variant='body2'
                      sx={{
                        color: theme.palette.mode === 'dark' ? 'info.light' : '#4664F0',
                        fontSize: '16px',
                      }}
                    >
                      Generate Video Explanations. Click to learn more.
                    </Typography>
                  </Stack>
                  <IconButton size='small' onClick={() => setBannerVisible(false)} sx={{ ml: 'auto' }}>
                    <FontAwesomeIcon
                      icon={faXmark}
                      style={{
                        fontSize: '14px',
                        color: theme.palette.mode === 'dark' ? theme.palette.info.light : theme.palette.grey[600],
                      }}
                    />
                  </IconButton>
                </Paper>
              )} */}

              <IconButton
                onClick={() => setBookmarkDialogOpen(true)}
                sx={{
                  color: theme.palette.mode === 'dark' ? 'common.white' : theme.palette.grey[600],
                  position: 'absolute',
                  left: 'calc(100% - 328px)',
                }}
              >
                <SvgIcon sx={{ fontSize: '22px !important' }}>
                  <FontAwesomeIcon icon={faBookmark} />
                </SvgIcon>
              </IconButton>
            </Stack>
          }
          showProjectInfo={false}
        />
      );
    }
    
    // Cleanup: Clear component when navigating away
    return () => {
      clearComponent();
    };
  }, [isMounted, setComponent, clearComponent, sidebarExpanded, theme, bannerVisible, viewMode, augmentMenuAnchorEl, selectedAugmentOption, bookmarkDialogOpen]);

  // Show loading state while authenticating
  if (isAuthenticating) {
    return (
      <Box
        component='main'
        sx={{
          flexGrow: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 'calc(100vh - 100px)',
          background: 'linear-gradient(to bottom, rgba(130, 2, 99, 0.02) 0%, rgba(130, 2, 99, 0.05) 100%)',
        }}
      >
        <Stack spacing={3} alignItems='center'>
          <Box
            sx={{
              width: 64,
              height: 64,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #820263 0%, #a8035e 100%)',
              boxShadow: '0 10px 40px rgba(130, 2, 99, 0.3)',
            }}
          >
            <CircularProgress size={32} sx={{ color: 'white' }} />
          </Box>
          <Typography variant='h6' sx={{ color: '#820263', fontWeight: 600 }}>
            🔐 Authenticating...
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            Establishing secure session
          </Typography>
        </Stack>
      </Box>
    );
  }

  // Show error state if authentication failed
  if (authError) {
    return (
      <Box
        component='main'
        sx={{
          flexGrow: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 'calc(100vh - 100px)',
          background: 'linear-gradient(to bottom, rgba(130, 2, 99, 0.02) 0%, rgba(130, 2, 99, 0.05) 100%)',
        }}
      >
        <Stack spacing={3} alignItems='center' sx={{ maxWidth: 500, textAlign: 'center', px: 3 }}>
          <Box
            sx={{
              width: 64,
              height: 64,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              boxShadow: '0 10px 40px rgba(239, 68, 68, 0.3)',
            }}
          >
            <Typography variant='h4'>❌</Typography>
          </Box>
          <Typography variant='h6' sx={{ color: '#ef4444', fontWeight: 600 }}>
            Authentication Failed
          </Typography>
          <Typography variant='body2' color='text.secondary'>
            {authError}
          </Typography>
          <Typography variant='body2' color='text.secondary' sx={{ mt: 2 }}>
            Please try refreshing the page or contact support if the issue persists.
          </Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <>
      <Box
        component='main'
        sx={{
          flexGrow: 1,
          height: 'calc(100vh - 180px)',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : '',
          overflow: 'auto',
          minWidth: 0,
        }}
      >
        {/* Main Content */}
        <Stack
          flexGrow={1}
          sx={{
            backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'grey.100',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: viewMode === 'results' ? 'flex-start' : 'center',
            gap: 3,
            px: 0,
            py: 0,
          }}
          {...getRootProps()}
        >
          <input {...getInputProps()} />

          {viewMode === 'prompt' ? (
            <>
              {/* Main Prompt */}
              <Stack direction='row' justifyContent='center' alignItems='center' gap={1}>
                <Box>
                  <img
                    src="/assets/augment-logo/Vector-black.svg"
                    alt="Augment Logo"
                    style={{
                      height: '36px',
                      width: 'auto',
                      filter: theme.palette.mode === 'dark' ? 'brightness(0) invert(1)' : 'none',
                    }}
                  />
                </Box>
                <Box>
                  <Typography
                    variant="h6"
                    sx={{
                      marginTop: '-18px',
                      fontWeight: 700,
                      color: theme.palette.mode === 'dark' ? 'text.primary' : '#0D121C',
                      fontSize: '37px',
                      letterSpacing: '-2px',
                      fontFamily: '"Manrope", sans-serif',
                    }}
                  >
                    your
                  </Typography>
                </Box>
                <Box
                  sx={{
                    height: '60px',
                    overflow: 'hidden',
                    position: 'relative',
                    mb: 1.5,
                  }}
                >
                  <Box
                    ref={carouselTrackRef}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                  >
                    {/* Render items twice for seamless looping */}
                    {[...carouselTexts, ...carouselTexts].map((text, index) => (
                      <Box
                        key={index}
                        sx={{
                          height: '60px',
                          display: 'flex',
                          alignItems: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Typography
                          variant="h6"
                          sx={{
                            marginTop: '-6px',
                            color: theme.palette.mode === 'dark' ? 'text.primary' : '#0D121C',
                            fontWeight: 700,
                            fontSize: '37px',
                            letterSpacing: '-2px',
                            fontFamily: '"Manrope", sans-serif',
                          }}
                        >
                          {text}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Box>
              </Stack>

              {/* Toggle Buttons */}
              <Stack
                direction="row"
                justifyContent="flex-start"
                alignItems="center"
                gap={2}
                // sx={{ mb: 2 }}
              >
                <Button
                  onClick={() => handleToggleOptionChange('Insight')}
                  aria-label="insight"
                  startIcon={<FontAwesomeIcon icon={faDatabase} />}
                  sx={{
                    fontSize: '16px',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                    border: '1px solid',
                    borderColor:
                      toggleOption === 'Insight'
                        ? '#ec4899'
                        : theme.palette.mode === 'dark'
                        ? 'rgba(255, 255, 255, 0.23)'
                        : '#e0e0e0',
                    borderRadius: '10px',
                    px: 3,
                    textTransform: 'none',
                    fontWeight: 500,
                    backgroundColor:
                      toggleOption === 'Insight'
                        ? 'primary.main'
                        : theme.palette.mode === 'dark'
                        ? 'rgba(255, 255, 255, 0.05)'
                        : '#ffffff',
                    color:
                      toggleOption === 'Insight'
                        ? '#ffffff'
                        : theme.palette.mode === 'dark'
                        ? 'rgba(255, 255, 255, 0.7)'
                        : '#666666',
                    '&:hover': {
                      backgroundColor:
                        toggleOption === 'Insight'
                          ? 'primary.main'
                          : theme.palette.mode === 'dark'
                          ? 'neutral.800'
                          : 'common.white',
                      borderColor: toggleOption === 'Insight' ? 'transparent' : 'primary.main',
                      color: toggleOption === 'Insight' ? '#ffffff' : 'primary.main',
                    },
                  }}
                >
                  Insight
                </Button>
                <Button
                  onClick={() => handleToggleOptionChange('Hub')}
                  aria-label="hub"
                  startIcon={<FontAwesomeIcon icon={faBrain} />}
                  sx={{
                    fontSize: '16px',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                    border: '1px solid',
                    borderRadius: '10px',
                    borderColor:
                      toggleOption === 'Hub'
                        ? '#ec4899'
                        : theme.palette.mode === 'dark'
                        ? 'rgba(255, 255, 255, 0.23)'
                        : '#e0e0e0',
                    px: 3,
                    textTransform: 'none',
                    fontWeight: 500,
                    backgroundColor:
                      toggleOption === 'Hub'
                        ? 'primary.main'
                        : theme.palette.mode === 'dark'
                        ? 'rgba(255, 255, 255, 0.05)'
                        : '#ffffff',
                    color:
                      toggleOption === 'Hub'
                        ? '#ffffff'
                        : theme.palette.mode === 'dark'
                        ? 'rgba(255, 255, 255, 0.7)'
                        : '#666666',
                    '&:hover': {
                      backgroundColor:
                        toggleOption === 'Hub'
                          ? 'primary.main'
                          : theme.palette.mode === 'dark'
                          ? 'neutral.800'
                          : 'common.white',
                      borderColor: toggleOption === 'Hub' ? 'transparent' : 'primary.main',
                      color: toggleOption === 'Hub' ? '#ffffff' : 'primary.main',
                    },
                  }}
                >
                  Hub
                </Button>
                <Button
                  onClick={() => handleToggleOptionChange('Safety')}
                  aria-label="safety detection"
                  startIcon={<FontAwesomeIcon icon={faHardHat} />}
                  sx={{
                    fontSize: '16px',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                    border: '1px solid',
                    borderColor:
                      toggleOption === 'Safety'
                        ? '#ec4899'
                        : theme.palette.mode === 'dark'
                        ? 'rgba(255, 255, 255, 0.23)'
                        : '#e0e0e0',
                    borderRadius: '10px',
                    px: 3,
                    py: 1,
                    textTransform: 'none',
                    fontWeight: 500,
                    backgroundColor:
                      toggleOption === 'Safety'
                        ? 'primary.main'
                        : theme.palette.mode === 'dark'
                        ? 'rgba(255, 255, 255, 0.05)'
                        : '#ffffff',
                    color:
                      toggleOption === 'Safety'
                        ? '#ffffff'
                        : theme.palette.mode === 'dark'
                        ? 'rgba(255, 255, 255, 0.7)'
                        : '#666666',
                    '&:hover': {
                      backgroundColor:
                        toggleOption === 'Safety'
                          ? 'primary.main'
                          : theme.palette.mode === 'dark'
                          ? 'neutral.800'
                          : 'common.white',
                      borderColor:
                        toggleOption === 'Safety' ? 'transparent' : 'primary.main',
                      color: toggleOption === 'Safety' ? '#ffffff' : 'primary.main',
                    },
                  }}
                >
                  Safety
                </Button>
                <Button
                  onClick={() => handleToggleOptionChange('Asset')}
                  aria-label="asset detection"
                  startIcon={<FontAwesomeIcon icon={faBoxOpen} />}
                  sx={{
                    fontSize: '16px',
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                    border: '1px solid',
                    borderColor:
                      toggleOption === 'Asset'
                        ? '#ec4899'
                        : theme.palette.mode === 'dark'
                        ? 'rgba(255, 255, 255, 0.23)'
                        : '#e0e0e0',
                    borderRadius: '10px',
                    px: 3,
                    py: 1,
                    textTransform: 'none',
                    fontWeight: 500,
                    backgroundColor:
                      toggleOption === 'Asset'
                        ? 'primary.main'
                        : theme.palette.mode === 'dark'
                        ? 'rgba(255, 255, 255, 0.05)'
                        : '#ffffff',
                    color:
                      toggleOption === 'Asset'
                        ? '#ffffff'
                        : theme.palette.mode === 'dark'
                        ? 'rgba(255, 255, 255, 0.7)'
                        : '#666666',
                    '&:hover': {
                      backgroundColor:
                        toggleOption === 'Asset'
                          ? 'primary.main'
                          : theme.palette.mode === 'dark'
                          ? 'neutral.800'
                          : 'common.white',
                      borderColor:
                        toggleOption === 'Asset' ? 'transparent' : 'primary.main',
                      color: toggleOption === 'Asset' ? '#ffffff' : 'primary.main',
                    },
                  }}
                >
                  Asset
                </Button>
              </Stack>

              {/* Large Input Box */}
              <Box
                ref={inputContainerRef}
                sx={{
                  width: '100%',
                  maxWidth: '800px',
                  position: 'relative',
                }}
              >
                <Box
                  sx={{
                    zIndex: 1001,
                    width: '100%',
                    backgroundColor: theme.palette.mode === 'dark' 
                      ? ((toggleOption === 'Safety' || toggleOption === 'Asset') ? 'neutral.900' : 'neutral.800')
                      : 'neutral.100',
                    borderRadius: (toggleOption === 'Safety' || toggleOption === 'Asset') 
                      ? '18px' 
                      : (showSuggestions ? '18px 18px 0px 0px' : '18px'),
                    border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0'}`,
                    overflow: (toggleOption === 'Safety' || toggleOption === 'Asset') 
                      ? 'hidden' 
                      : (showSuggestions ? 'visible' : 'hidden'),
                    position: 'relative',
                    minHeight: searchInput.trim() ? 'auto' : 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: searchInput.trim() ? 'flex-start' : 'space-between',
                    boxShadow: theme.shadows[2],
                  }}
                >
                  {/* FileDropzone - only for Safety and Asset */}
                  {(toggleOption === 'Safety' || toggleOption === 'Asset') && (
                    <Box
                      sx={{
                        minHeight: (toggleOption === 'Safety' || toggleOption === 'Asset') ? '120px' : 'auto',
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        backgroundColor: (toggleOption === 'Safety' || toggleOption === 'Asset')
                          ? (theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white')
                          : 'transparent',
                        '& > *': {
                          width: '100%',
                        },
                      }}
                    >
                      <FileDropzone
                        files={files}
                        onDrop={(accepted: File[]) => {
                          setFiles(accepted);
                          // If Safety or Asset is selected and files are uploaded, show response screen
                          if (
                            (toggleOption === 'Safety' || toggleOption === 'Asset') &&
                            accepted.length > 0
                          ) {
                            // Move current question to history if it exists
                            if (submittedQuery && fullResponse) {
                              const newId = `conv-${Date.now()}-${Math.random()}`;
                              setConversationHistory(prev => [
                                {
                                  id: newId,
                                  query: submittedQuery,
                                  response: fullResponse,
                                  activeTab: activeTab,
                                  shouldStart: false,
                                  assistantStepsExpanded: false,
                                  questionExpanded: false,
                                  showQuestionMore: false,
                                },
                                ...prev,
                              ]);
                            }
                            // Hide history and reset streaming state
                            setHideHistory(true);
                            setShouldStartStreaming(false);
                            setFullResponse('');
                            setAssistantStepsDone(false);
                            setAssistantStepsExpanded(true);
                            setAssistantStepsDelayComplete(false);
                            setLoadingProgress(0);
                            setQuestionExpanded(false);
                            progressBarStartTimeRef.current = null;
                            // Reset state first, then set new question
                            setTimeout(() => {
                              console.log('🔍 File uploaded - toggleOption:', toggleOption);
                              setSelectedAugmentOption(toggleOption);
                              const query = toggleOption === 'Safety'
                                ? 'Safety Equipment Detection'
                                : toggleOption === 'Asset'
                                ? 'Intelligent Asset Analysis'
                                : `File upload: ${accepted.map((f) => f.name).join(', ')}`;
                              console.log('🔍 Setting submittedQuery:', query);
                              setSubmittedQuery(query);
                              setViewMode('results');
                              setActiveTab('response');
                              console.log('🔍 View mode set to results, assistantStepsDelayComplete:', false);
                              // Scroll to top
                              setTimeout(() => {
                                const scrollElement = getScrollableElement();
                                if (scrollElement) {
                                  scrollElement.scrollTo({
                                    top: 0,
                                    behavior: 'smooth',
                                  });
                                }
                              }, 50);
                            }, 50);
                          }
                        }}
                        onRemove={(fileToRemove) => {
                          setFiles((prevFiles) => {
                            // Use a more reliable comparison method
                            return prevFiles.filter((file) => {
                              // Compare by path if available, otherwise by name + size + lastModified
                              if (file.path && fileToRemove.path) {
                                return file.path !== fileToRemove.path;
                              }
                              return (
                                file.name !== fileToRemove.name ||
                                file.size !== fileToRemove.size ||
                                file.lastModified !== fileToRemove.lastModified
                              );
                            });
                          });
                        }}
                        maxFiles={toggleOption === 'Safety' || toggleOption === 'Asset' ? 1 : 10}
                        width='100%'
                        uploaderText={toggleOption === 'Safety' ? 'Upload an Image to Detect Safety with Augment' : 'Upload an Image to Detect Assets with Augment'}
                        accept={{
                          'image/*': [],
                          'application/pdf': ['.pdf'],
                        }}
                      />
                    </Box>
                  )}

                  {/* Ask Anything Input - hidden for Safety and Asset */}
                  {(toggleOption !== 'Safety' && toggleOption !== 'Asset') && (
                  <Box
                    sx={{
                      position: 'relative',
                      width: '100%',
                      minHeight: '120px',
                      display: 'flex',
                      flexDirection: 'column',
                      backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                      borderRadius: '18px 18px 0 0',
                    }}
                  >
                    <OutlinedInput
                      placeholder='Ask anything'
                      value={searchInput}
                      onChange={e => {
                        const value = e.target.value;
                        setSearchInput(value);
                        // Only show suggestions if there are matching filtered suggestions
                        const query = value.toLowerCase().trim();
                        const hasMatches = query.length > 0 && allSuggestions.some(suggestion =>
                          suggestion.toLowerCase().includes(query)
                        );
                        setShowSuggestions(hasMatches);
                      }}
                      onFocus={() => {
                        // Only show suggestions on focus if there are matching filtered suggestions
                        const query = searchInput.toLowerCase().trim();
                        const hasMatches = query.length > 0 && allSuggestions.some(suggestion =>
                          suggestion.toLowerCase().includes(query)
                        );
                        setShowSuggestions(hasMatches);
                      }}
                      onKeyDown={e => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          const q = searchInput.trim();
                          if (!q) return;
                          // Move current question to history if it exists
                          if (submittedQuery && fullResponse) {
                            const newId = `conv-${Date.now()}-${Math.random()}`;
                            setConversationHistory(prev => [
                              ...prev,
                              {
                                id: newId,
                                query: submittedQuery,
                                response: fullResponse,
                                activeTab: activeTab,
                                shouldStart: false,
                                assistantStepsExpanded: false,
                              },
                            ]);
                          }
                          // Hide history and reset streaming state
                          setHideHistory(true);
                          setShouldStartStreaming(false);
                          setFullResponse('');
                          setAssistantStepsDone(false);
                          setAssistantStepsExpanded(true); // Show expanded by default for first question
                          setAssistantStepsDelayComplete(false);
                          setLoadingProgress(0);
                          setQuestionExpanded(false);
                          setIsViewingLoadedHistory(false); // Reset flag when asking new question
                          // Reset state first, then set new question
                          setTimeout(() => {
                            setSubmittedQuery(q);
                            setViewMode('results');
                            setActiveTab('response');

                            // Store question for API call after assistant steps (both Hub and Insight)
                            setPendingHubQuestion(q); // Will be called after assistant steps complete

                            // Scroll to top
                            setTimeout(() => {
                              const scrollElement = getScrollableElement();
                              if (scrollElement) {
                                scrollElement.scrollTo({
                                  top: 0,
                                  behavior: 'smooth',
                                });
                              }
                            }, 50);
                          }, 50);
                        }
                      }}
                      fullWidth
                      multiline
                      minRows={1}
                      maxRows={9}
                      sx={{
                        fontSize: '16px',
                        backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                        borderRadius: '18px 18px 0 0',
                        py: 2,
                        pb: 8,
                        px: 3,
                        pr: searchInput.trim() ? '50px' : '50px',
                        alignItems: 'flex-start',
                        '& .MuiOutlinedInput-input': {
                          padding: 0,
                          alignSelf: 'flex-start',
                          fontSize: '16px',
                        },
                        '& .MuiOutlinedInput-notchedOutline': {
                          border: 'none',
                        },
                        '&:hover': {
                          backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                        },
                        '&.Mui-focused': {
                          backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                        },
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                          border: 'none',
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          border: 'none',
                        },
                      }}
                    />
                    {searchInput.trim() && (
                      <IconButton
                        size='small'
                        onClick={() => {
                          const q = searchInput.trim();
                          if (!q) return;
                          // Move current question to history if it exists
                          if (submittedQuery && fullResponse) {
                            const newId = `conv-${Date.now()}-${Math.random()}`;
                            setConversationHistory(prev => [
                              ...prev,
                              {
                                id: newId,
                                query: submittedQuery,
                                response: fullResponse,
                                activeTab: activeTab,
                                shouldStart: false,
                              },
                            ]);
                          }
                          // Hide history and reset streaming state
                          setHideHistory(true);
                          setShouldStartStreaming(false);
                          setFullResponse('');
                          setIsViewingLoadedHistory(false); // Reset flag when asking new question
                          // Reset state first, then set new question
                          setTimeout(() => {
                            setSubmittedQuery(q);
                            setViewMode('results');
                            setActiveTab('response');

                            // Store question for API call after assistant steps (both Hub and Insight)
                            setPendingHubQuestion(q); // Will be called after assistant steps complete
                            // Scroll to top
                            setTimeout(() => {
                              const scrollElement = getScrollableElement();
                              if (scrollElement) {
                                scrollElement.scrollTo({
                                  top: 0,
                                  behavior: 'smooth',
                                });
                              }
                            }, 50);
                          }, 50);
                        }}
                        sx={{
                          position: 'absolute',
                          bottom: 16,
                          right: 16,
                          backgroundColor: theme.palette.primary.main,
                          color: theme.palette.common.white,
                          borderRadius: '8px',
                          width: 36,
                          height: 36,
                          '&:hover': {
                            backgroundColor: theme.palette.primary.dark,
                          },
                        }}
                      >
                        <FontAwesomeIcon
                          icon={faArrowUp}
                          style={{
                            fontSize: '16px',
                          }}
                        />
                      </IconButton>
                    )}
                  </Box>
                  )}

                  {/* Suggestions - expand with drawer-like transition and overlay content - hidden for Safety and Asset */}
                  {(toggleOption !== 'Safety' && toggleOption !== 'Asset') && (
                  <Box
                    sx={{
                      position: 'absolute',
                      top: '100%',
                      left: -1, // Account for parent border
                      right: -1, // Account for parent border
                      width: 'calc(100% + 2px)', // Account for borders on both sides
                      zIndex: 1002,
                      overflow: 'hidden',
                    }}
                  >
                    <Collapse
                      in={showSuggestions && filteredSuggestions.length > 0}
                      timeout={300}
                    >
                      <Box
                        sx={{
                          fontSize: '16px',
                          width: '100%',
                          backgroundColor:
                            theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                          borderRadius: '0 0 18px 18px',
                          border: `1px solid ${
                            theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0'
                          }`,
                          borderTop: 'none',
                          boxShadow: theme.shadows[2],
                          overflow: 'hidden',
                          transform: showSuggestions ? 'translateY(0)' : 'translateY(-10px)',
                          opacity: showSuggestions ? 1 : 0,
                          transition:
                            'transform 300ms cubic-bezier(0.4, 0, 0.2, 1), opacity 300ms cubic-bezier(0.4, 0, 0.2, 1)',
                        }}
                      >
                        {/* Divider */}
                        <Divider
                          sx={{
                            borderColor:
                              theme.palette.mode === 'dark'
                                ? 'rgba(255, 255, 255, 0.1)'
                                : '#E0E0E0',
                          }}
                        />

                        {/* Suggestions */}
                        <Box
                          sx={{
                            px: 1,
                            py: 1,
                            backgroundColor:
                              theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                            maxHeight: '200px', // Approximately 5 items (40px per item + padding)
                            overflowY: 'auto',
                            overflowX: 'hidden',
                          }}
                        >
                          <Stack spacing={1}>
                            {suggestions.map((suggestion, index) => (
                              <Box
                                key={index}
                                onClick={() => {
                                  setSearchInput(suggestion);
                                  setShowSuggestions(false);
                                }}
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 1,
                                  p: 1,
                                  cursor: 'pointer',
                                  backgroundColor:
                                    theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                                  '&:hover': {
                                    backgroundColor:
                                      theme.palette.mode === 'dark' ? 'neutral.700' : 'grey.200',
                                  },
                                }}
                              >
                                <FontAwesomeIcon
                                  icon={faMagnifyingGlass}
                                  style={{
                                    fontSize: '18px',
                                    color:
                                      theme.palette.mode === 'dark'
                                        ? 'rgba(255, 255, 255, 0.7)'
                                        : '#9E9E9E',
                                  }}
                                />

                                <Typography
                                  variant="body1"
                                  sx={{
                                    color: theme.palette.mode === 'dark' ? 'text.primary' : '#333',
                                    fontSize: '16px',
                                    flex: 1,
                                    lineHeight: 1,
                                  }}
                                >
                                  {suggestion}
                                </Typography>
                              </Box>
                            ))}
                          </Stack>
                        </Box>
                      </Box>
                    </Collapse>
                  </Box>
                  )}
                </Box>
              </Box>

              {/* AI Agents Section */}
              <Stack
                direction='column'
                gap={3}
                sx={{
                  mt: 4,
                  mb: 4,
                  width: '100%',
                  maxWidth: '1200px',
                  mx: 'auto',
                }}
              >
                {/* Heading */}
                <Stack direction='column' alignItems='center' gap={1}>
                  <Typography
                    variant='body2'
                    sx={{
                      fontWeight: 600,
                      fontSize: '16px',
                      color: theme.palette.mode === 'dark' ? 'text.primary' : '#1a1a1a',
                      textAlign: 'center',
                    }}
                  >
                    AI Agents: Purpose-Built for Performance
                  </Typography>
                  <Typography
                    variant='body1'
                    sx={{
                      color: theme.palette.mode === 'dark' ? 'text.secondary' : '#666666',
                      textAlign: 'center',
                      fontSize: '16px',
                      maxWidth: '600px',
                    }}
                  >
                    Meet a suite of specialized AI Agents built to simplify complex operations.
                  </Typography>
                </Stack>

                {/* AI Agent Cards */}
                <Stack
                  direction='row'
                  gap={2}
                  flexWrap='wrap'
                  justifyContent='center'
                  sx={{
                    mt: 2,
                  }}
                >
                  {aiAgents.map((agent, index) => {
                    const isSelected = toggleOption === agent.name;
                    return (
                    <Paper
                      key={agent.name}
                      elevation={0}
                      onClick={() => handleAgentCardClick(agent.name)}
                      sx={{
                        px: 2,
                        py: 1.5,
                        borderRadius: '20px',
                        border: isSelected ? '2px solid' : '1px solid',
                        borderColor: isSelected
                          ? theme.palette.primary.main
                          : theme.palette.mode === 'dark'
                            ? 'rgba(255, 255, 255, 0.1)'
                            : '#e0e0e0',
                        backgroundColor: isSelected
                          ? theme.palette.mode === 'dark'
                            ? theme.palette.common.white
                            : theme.palette.common.white
                          : theme.palette.mode === 'dark'
                            ? 'rgba(255, 255, 255, 0.05)'
                            : '#ffffff',
                        flex: '1 1 200px',
                        minWidth: '180px',
                        maxWidth: '200px',
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 2,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        boxShadow: isSelected ? theme.shadows[4] : 'none',
                        '&:hover': {
                          boxShadow: theme.shadows[4],
                          transform: 'translateY(-2px)',
                          borderColor: theme.palette.primary.main,
                          backgroundColor:
                            theme.palette.mode === 'dark' ? theme.palette.common.white : '#ffffff',
                          '& .MuiTypography-root': {
                            color: theme.palette.primary.main,
                          },
                        },
                      }}
                    >
                      <Box
                        sx={{
                          width: '34px',
                          height: '34px',
                          borderRadius: '12px',
                          backgroundColor: agent.iconBgColor,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Avatar
                          src={agent.avatar}
                          alt={agent.name}
                          sx={{
                            width: '34px',
                            height: '34px',
                          }}
                        />
                      </Box>
                      <Typography
                        variant='body1'
                        sx={{
                          fontWeight: 500,
                          fontSize: '16px',
                        color: isSelected
                          ? theme.palette.primary.main
                          : theme.palette.mode === 'dark'
                            ? theme.palette.text.primary
                            : '#1a1a1a',
                        }}
                      >
                        {agent.name}
                      </Typography>
                    </Paper>
                    );
                  })}
                </Stack>
              </Stack>
            </>
          ) : (
            <>
              <Stack direction='column' justifyContent='space-between' flexGrow={1} height='100%' width='100%'>
                <Box
                  sx={{
                    width: '100%',
                    maxWidth: '100%',
                    px: 2,
                  }}
                >
                  {/* Heading */}
                  {/* <Stack
                    direction="row"
                    display="flex"
                    alignItems="center"
                    gap={2}
                  // mb={1}
                  >
                    <Typography
                      ref={(el) => {
                        questionHeadingRefs.current['first'] = el as HTMLDivElement | null;
                      }}
                      variant="h5"
                      sx={{
                        fontWeight: 600,
                        color: theme.palette.text.primary,
                        borderLeft:
                          activeQuestionId === 'first'
                            ? `3px solid ${theme.palette.primary.main}`
                            : '3px solid transparent',
                        pl: activeQuestionId === 'first' ? 2 : 0,
                        transition: 'all 0.2s ease',
                      }}
                    >
                      {getActiveQuestionText()}
                    </Typography>
                    <Box
                      sx={{
                        display: 'flex',
                        borderRadius: '8px',
                        border: `1px solid ${theme.palette.mode === 'dark'
                            ? 'rgba(255, 255, 255, 0.1)'
                            : 'rgba(0, 0, 0, 0.1)'
                          }`,
                        backgroundColor:
                          theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                        overflow: 'hidden',
                      }}
                    >
                      <IconButton
                        onClick={() => {
                          // Copy functionality
                          const textToCopy = getActiveQuestionText();
                          navigator.clipboard.writeText(textToCopy);
                        }}
                        size="small"
                        sx={{
                          borderRadius: 0,
                          borderRight: `1px solid ${theme.palette.mode === 'dark'
                              ? 'rgba(255, 255, 255, 0.1)'
                              : 'rgba(0, 0, 0, 0.1)'
                            }`,
                          backgroundColor: 'transparent',
                          color: theme.palette.text.secondary,
                          '&:hover': {
                            backgroundColor:
                              theme.palette.mode === 'dark' ? 'neutral.700' : 'grey.200',
                          },
                          px: 1.5,
                          py: 1,
                        }}
                      >
                        <FontAwesomeIcon
                          icon={faCopy}
                          style={{ fontSize: '14px' }}
                        />
                      </IconButton>
                      <IconButton
                        onClick={() => {
                          // Edit functionality
                          // TODO: Implement edit functionality
                          console.log('Edit clicked');
                        }}
                        size="small"
                        sx={{
                          borderRadius: 0,
                          backgroundColor: 'transparent',
                          color: theme.palette.text.secondary,
                          '&:hover': {
                            backgroundColor:
                              theme.palette.mode === 'dark' ? 'neutral.700' : 'grey.200',
                          },
                          px: 1.5,
                          py: 1,
                        }}
                      >
                        <FontAwesomeIcon
                          icon={faPencil}
                          style={{ fontSize: '14px' }}
                        />
                      </IconButton>
                    </Box>
                  </Stack> */}

                  {/* Tabs */}
                  {/* <Tabs
                    value={(() => {
                      // Show the active question's tab state
                      if (activeQuestionId === 'first') {
                        return activeTab;
                      }
                      const activeItem = conversationHistory.find(
                        (item) => item.id === activeQuestionId
                      );
                      return activeItem?.activeTab || activeTab;
                    })()}
                    onChange={(_, newValue) => {
                      const newTab = newValue as 'response' | 'sources' | 'steps';
                      // Only update the active question's tab
                      if (activeQuestionId === 'first') {
                        setActiveTab(newTab);
                      } else if (activeQuestionId) {
                        setConversationHistory((prev) =>
                          prev.map((item) =>
                            item.id === activeQuestionId ? { ...item, activeTab: newTab } : item
                          )
                        );
                      }
                    }}
                    sx={{
                      mb: 2,
                      borderBottom: '1px solid #e6e6e6',
                      '& .MuiTabs-indicator': {
                        backgroundColor: theme.palette.primary.main,
                        height: 2,
                      },
                    }}
                  >
                    <Tab
                      label="Response"
                      value="response"
                      sx={{
                        textTransform: 'none',
                        fontWeight: (() => {
                          const currentTab =
                            activeQuestionId === 'first'
                              ? activeTab
                              : conversationHistory.find((item) => item.id === activeQuestionId)
                                ?.activeTab || activeTab;
                          return currentTab === 'response' ? 600 : 400;
                        })(),
                        color: (() => {
                          const currentTab =
                            activeQuestionId === 'first'
                              ? activeTab
                              : conversationHistory.find((item) => item.id === activeQuestionId)
                                ?.activeTab || activeTab;
                          return currentTab === 'response'
                            ? theme.palette.text.primary
                            : theme.palette.text.secondary;
                        })(),
                        minWidth: 'auto',
                      }}
                    />
                    <Tab
                      label={
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={1}
                        >
                          <Typography component="span">Sources</Typography>
                          <Chip
                            label="10"
                            size="small"
                            sx={{
                              height: '20px',
                              fontSize: '11px',
                              fontWeight: 500,
                              backgroundColor: theme.palette.info.main,
                              color: theme.palette.common.white,
                            }}
                          />
                        </Stack>
                      }
                      value="sources"
                      sx={{
                        mx: 3,
                        px: 1,
                        textTransform: 'none',
                        fontWeight: (() => {
                          const currentTab =
                            activeQuestionId === 'first'
                              ? activeTab
                              : conversationHistory.find((item) => item.id === activeQuestionId)
                                ?.activeTab || activeTab;
                          return currentTab === 'sources' ? 600 : 400;
                        })(),
                        color: (() => {
                          const currentTab =
                            activeQuestionId === 'first'
                              ? activeTab
                              : conversationHistory.find((item) => item.id === activeQuestionId)
                                ?.activeTab || activeTab;
                          return currentTab === 'sources'
                            ? theme.palette.text.primary
                            : theme.palette.text.secondary;
                        })(),
                        minWidth: 'auto',
                      }}
                    />
                    <Tab
                      label="Assistant steps"
                      value="steps"
                      sx={{
                        textTransform: 'none',
                        fontWeight: (() => {
                          const currentTab =
                            activeQuestionId === 'first'
                              ? activeTab
                              : conversationHistory.find((item) => item.id === activeQuestionId)
                                ?.activeTab || activeTab;
                          return currentTab === 'steps' ? 600 : 400;
                        })(),
                        color: (() => {
                          const currentTab =
                            activeQuestionId === 'first'
                              ? activeTab
                              : conversationHistory.find((item) => item.id === activeQuestionId)
                                ?.activeTab || activeTab;
                          return currentTab === 'steps'
                            ? theme.palette.text.primary
                            : theme.palette.text.secondary;
                        })(),
                        minWidth: 'auto',
                      }}
                    />
                  </Tabs> */}

                  {/* Tab Content */}
                  <Box px={4}>
                    {/* Show loader when loading chat details */}
                    {isLoadingChatDetails && (
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'center',
                          alignItems: 'center',
                          minHeight: '400px',
                        }}
                      >
                        <CircularProgress size={40} />
                      </Box>
                    )}
                    
                    {/* Show history above new question when not hidden */}
                    {!isLoadingChatDetails && !hideHistory &&
                      conversationHistory.map(item => (
                        <Box
                          key={item.id}
                          ref={el => {
                            conversationRefs.current[item.id] = el as HTMLDivElement | null;
                          }}
                          sx={{ mb: 4 }}
                        >
                          {/* <Divider sx={{ mb: 4, borderColor: 'neutral.300' }} /> */}

                          {/* Heading */}
                          <Box
                            sx={{
                              pt: 1,
                              '&:hover .action-buttons': {
                                opacity: 1,
                              },
                            }}
                          >
                            <Stack direction='row' display='flex' alignItems='center' gap={2}>
                              <Box sx={{ width: '93%' }}>
                                <Typography
                                  variant='h5'
                                  sx={{
                                    fontWeight: 600,
                                    color: theme.palette.text.primary,
                                  }}
                                >
                                  {item.query}
                                </Typography>
                              </Box>
                              <Box
                                className='action-buttons'
                                sx={{
                                  display: 'flex',
                                  borderRadius: '8px',
                                  border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                                  backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                                  overflow: 'hidden',
                                  opacity: 0,
                                  transition: 'opacity 0.2s ease',
                                }}
                              >
                                <Tooltip title='Edit' arrow>
                                  <IconButton
                                    onClick={() => {
                                      setEditingQuestionId(item.id);
                                      setBottomInput(item.query);
                                      // Focus the bottom input after state update
                                      setTimeout(() => {
                                        if (bottomInputRef.current) {
                                          bottomInputRef.current.focus();
                                        }
                                      }, 100);
                                    }}
                                    size='small'
                                    sx={{
                                      borderRadius: 0,
                                      backgroundColor: 'transparent',
                                      color: theme.palette.text.secondary,
                                      '&:hover': {
                                        backgroundColor: theme.palette.mode === 'dark' ? 'neutral.700' : 'grey.200',
                                      },
                                      px: 1.5,
                                      py: 1,
                                    }}
                                  >
                                    <FontAwesomeIcon icon={faPencil} style={{ fontSize: '14px' }} />
                                  </IconButton>
                                </Tooltip>
                                <Tooltip title='Copy' arrow>
                                  <IconButton
                                    onClick={() => {
                                      navigator.clipboard.writeText(item.query);
                                    }}
                                    size='small'
                                    sx={{
                                      borderRadius: 0,
                                      borderRight: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                                      backgroundColor: 'transparent',
                                      color: theme.palette.text.secondary,
                                      '&:hover': {
                                        backgroundColor: theme.palette.mode === 'dark' ? 'neutral.700' : 'grey.200',
                                      },
                                      px: 1.5,
                                      py: 1,
                                    }}
                                  >
                                    <FontAwesomeIcon icon={faCopy} style={{ fontSize: '14px' }} />
                                  </IconButton>
                                </Tooltip>
                              </Box>
                            </Stack>
                          </Box>

                          {/* Tabs - Commented out to render all questions the same way */}
                          {/* <Tabs
                              value={item.activeTab}
                              onChange={(_, newValue) => {
                                setConversationHistory((prev) =>
                                  prev.map((prevItem) =>
                                    prevItem.id === item.id
                                      ? {
                                          ...prevItem,
                                          activeTab: newValue as 'response' | 'sources' | 'steps',
                                        }
                                      : prevItem
                                  )
                                );
                              }}
                              sx={{
                                mb: 2,
                                borderBottom: '1px solid #e6e6e6',
                                '& .MuiTabs-indicator': {
                                  backgroundColor: theme.palette.primary.main,
                                  height: 2,
                                },
                              }}
                            >
                              <Tab
                                label="Response"
                                value="response"
                                sx={{
                                  textTransform: 'none',
                                  fontWeight: item.activeTab === 'response' ? 600 : 400,
                                  color:
                                    item.activeTab === 'response'
                                      ? theme.palette.text.primary
                                      : theme.palette.text.secondary,
                                  minWidth: 'auto',
                                }}
                              />
                              <Tab
                                label={
                                  <Stack
                                    direction="row"
                                    alignItems="center"
                                    spacing={1}
                                  >
                                    <Typography component="span">Sources</Typography>
                                    <Chip
                                      label="10"
                                      size="small"
                                      sx={{
                                        height: '20px',
                                        fontSize: '11px',
                                        fontWeight: 500,
                                        backgroundColor: theme.palette.info.main,
                                        color: theme.palette.common.white,
                                      }}
                                    />
                                  </Stack>
                                }
                                value="sources"
                                sx={{
                                  mx: 3,
                                  px: 1,
                                  textTransform: 'none',
                                  fontWeight: item.activeTab === 'sources' ? 600 : 400,
                                  color:
                                    item.activeTab === 'sources'
                                      ? theme.palette.text.primary
                                      : theme.palette.text.secondary,
                                  minWidth: 'auto',
                                }}
                              />
                              <Tab
                                label="Assistant steps"
                                value="steps"
                                sx={{
                                  textTransform: 'none',
                                  fontWeight: item.activeTab === 'steps' ? 600 : 400,
                                  color:
                                    item.activeTab === 'steps'
                                      ? theme.palette.text.primary
                                      : theme.palette.text.secondary,
                                  minWidth: 'auto',
                                }}
                              />
                            </Tabs> */}

                          {/* Render response directly like first question */}
                          <Divider sx={{ pb: 1, mb: 1, borderColor: theme.palette.grey[300] }} />
                          {/* Show Assistant Steps button for history items - Hide when viewing loaded history */}
                          {!isViewingLoadedHistory && (
                            <>
                              <Box
                                onClick={() => {
                                  // Toggle assistant steps for this history item
                                  setConversationHistory(prev =>
                                    prev.map(prevItem =>
                                      prevItem.id === item.id
                                        ? {
                                            ...prevItem,
                                            assistantStepsExpanded: !(prevItem.assistantStepsExpanded ?? false),
                                          }
                                        : prevItem
                                    )
                                  );
                                }}
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  cursor: 'pointer',
                                  my: 1,
                                  '&:hover': {
                                    opacity: 0.8,
                                    '& .assistant-steps-text': {
                                      textDecoration: 'underline',
                                    },
                                  },
                                }}
                              >
                                <Typography
                                  variant='body1'
                                  className='assistant-steps-text'
                                  sx={{
                                    fontSize: '16px',
                                    fontWeight: 500,
                                    color: theme.palette.text.secondary,
                                    mr: 1,
                                  }}
                                >
                                  Assistant steps
                                </Typography>
                                <FontAwesomeIcon
                                  icon={faChevronDown}
                                  style={{
                                    fontSize: '16px',
                                    transform: (item.assistantStepsExpanded ?? false) ? 'rotate(180deg)' : 'rotate(0deg)',
                                    transition: 'transform 0.2s ease',
                                  }}
                                />
                              </Box>
                              <Divider sx={{ mb: 2, borderColor: theme.palette.grey[300] }} />
                            </>
                          )}
                            {(item.assistantStepsExpanded ?? false) && (
                              <Box sx={{ mb: 2 }}>
                                {/* Show stored thinking content for Hub/Insight, otherwise static Assistant */}
                                {item.thinkingContent ? (() => {
                                  // Clean thinking content - same as Response component
                                  const cleanText = getCleanThinkingText(item.thinkingContent);
                                  
                                  console.log('📝 History: Checking thinking content for item', {
                                    itemId: item.id,
                                    hasThinkingContent: !!item.thinkingContent,
                                    thinkingLength: item.thinkingContent?.length || 0,
                                    cleanTextLength: cleanText?.length || 0,
                                    cleanText: cleanText?.substring(0, 100),
                                  });
                                  
                                  if (!cleanText || cleanText.length < 5) {
                                    console.log('⚠️ History: Thinking content too short or empty, showing static Assistant');
                                    return null;
                                  }
                                  
                                  return (
                                    <Stack
                                      sx={{ pl: 2.5, py: 0.5, borderLeft: '1px solid #9AA4B2' }}
                                      spacing={2}
                                    >
                                      <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{
                                          whiteSpace: 'pre-wrap',
                                          lineHeight: 1.7,
                                        }}
                                      >
                                        {cleanText}
                                      </Typography>
                                    </Stack>
                                  );
                                })() : (
                                  <Assistant skipAnimation={true} />
                                )}
                              </Box>
                            )}
                          {toggleOption !== 'Safety' && toggleOption !== 'Asset' && (
                            <Response
                              fullResponse={item.response}
                              shouldStart={item.shouldStart}
                              title={item.query}
                              onRelatedClick={query => {
                                // Move current question to history if it exists
                                if (submittedQuery && fullResponse) {
                                  const newId = `conv-${Date.now()}-${Math.random()}`;
                                  setConversationHistory(prev => [
                                    ...prev,
                                    {
                                      id: newId,
                                      query: submittedQuery,
                                      response: fullResponse,
                                      activeTab: activeTab,
                                      shouldStart: false,
                                    },
                                  ]);
                                }
                                // Hide history and reset streaming state
                                setHideHistory(true);
                                setShouldStartStreaming(false);
                                setFullResponse('');
                                setAssistantStepsDone(false);
                                setAssistantStepsExpanded(true);
                                setAssistantStepsDelayComplete(false);
                                setLoadingProgress(0);
                                setQuestionExpanded(false);
                                // Reset state first, then set new question
                                setTimeout(() => {
                                  setSubmittedQuery(query);
                                  // Store question for Hub API call after assistant steps
                                  if (toggleOption === 'Hub') {
                                    setPendingHubQuestion(query);
                                  } else {
                                    // For Insight, you can add API call here or leave empty
                                    setFullResponse(''); // Clear for now
                                  }
                                  setActiveTab('response');
                                  // Scroll to top
                                  setTimeout(() => {
                                    const scrollElement = getScrollableElement();
                                    if (scrollElement) {
                                      scrollElement.scrollTo({
                                        top: 0,
                                        behavior: 'smooth',
                                      });
                                    }
                                  }, 50);
                                }, 50);
                              }}
                              onStreamingComplete={() => {
                                // Show history when streaming completes
                                setHideHistory(false);
                              }}
                              onStreamingStopped={(wasInAssistantSteps) => {
                                // Show history when streaming is stopped (for follow-up questions)
                                setHideHistory(false);
                                
                                // If stopped during assistant steps (before response), clear the question
                                if (wasInAssistantSteps) {
                                  console.log('🛑 Stopped during assistant steps - clearing question');
                                  setSubmittedQuery('');
                                  setFullResponse('');
                                  setHubInsightResponse('');
                                  setHubInsightThinking('');
                                  setHubInsightVisualData(null);
                                  setAssistantStepsDone(false);
                                  setAssistantStepsExpanded(false);
                                  setAssistantStepsDelayComplete(false);
                                  setLoadingProgress(0);
                                  // Don't change tab - just clear the question
                                }
                              }}
                            />
                          )}
                          {toggleOption === 'Safety' && (
                            <SafetyResponse 
                              results={safetyResults}
                              imagePreview={safetyImagePreview}
                              analyzedImage={safetyAnalyzedImage}
                              filename={safetyFilename}
                              isProcessing={isProcessingSafety}
                            />
                          )}
                          {toggleOption === 'Asset' && (
                            <AssetsResponse 
                              extractedData={assetResults}
                              imagePreview={assetImagePreview}
                              analyzedImage={assetAnalyzedImage}
                              filename={assetFilename}
                              isProcessing={isProcessingAsset}
                            />
                          )}

                          {/* Graph Things Start */}
                          {/* Display visual data for Insight history items */}
                          {item.visualData && toggleOption === 'Insight' && (
                            <Box sx={{ mt: 3, width: '100%' }}>
                              <DynamicGraphs visualData={item.visualData} />
                            </Box>
                          )}
                          {/* <DynamicGraphs visualData={StaticGraphData} /> */}
                          {/* Tab Content - Commented out */}
                          {/* {item.activeTab === 'response' && (
                              <Response
                                fullResponse={item.response}
                                shouldStart={item.shouldStart}
                                title={item.query}
                                onRelatedClick={(query) => {
                                  // Move current question to history if it exists
                                  if (submittedQuery && fullResponse) {
                                    const newId = `conv-${Date.now()}-${Math.random()}`;
                                    setConversationHistory((prev) => [
                                      ...prev,
                                      {
                                        id: newId,
                                        query: submittedQuery,
                                        response: fullResponse,
                                        activeTab: activeTab,
                                        shouldStart: false,
                                      },
                                    ]);
                                  }
                                  // Hide history and reset streaming state
                                  setHideHistory(true);
                                  setShouldStartStreaming(false);
                                  setFullResponse('');
                                  // Reset state first, then set new question
                                  setTimeout(() => {
                                    setSubmittedQuery(query);
                                  // Store question for API call after assistant steps
                                  setPendingHubQuestion(query);
                                    setActiveTab('response');
                                    // Scroll to top
                                    setTimeout(() => {
                                      const scrollElement = getScrollableElement();
                                      if (scrollElement) {
                                        scrollElement.scrollTo({
                                          top: 0,
                                          behavior: 'smooth',
                                        });
                                      }
                                    }, 50);
                                  }, 50);
                                }}
                              />
                            )}
                            {item.activeTab === 'sources' && <Source />}
                            {item.activeTab === 'steps' && <Assistant />} */}
                        </Box>
                      ))}

                    {/* First response - has its own heading and tabs */}
                    {submittedQuery && (
                      <Box
                        ref={el => {
                          firstResponseRef.current = el as HTMLDivElement | null;
                        }}
                      >
                        {(() => {
                          console.log('📋 First response section rendering - submittedQuery:', submittedQuery, 'toggleOption:', toggleOption, 'assistantStepsDelayComplete:', assistantStepsDelayComplete);
                          return null;
                        })()}
                        {/* Heading */}
                        <Box
                          sx={{
                            pt: 1,
                            position: 'relative',
                            '&:hover .action-buttons': {
                              opacity: 1,
                            },
                          }}
                        >
                          <Stack direction='row' display='flex' alignItems='center' gap={2}>
                            <Box sx={{ width: '93%' }}>
                              <Typography
                                ref={questionTextRef}
                                variant='h5'
                                sx={{
                                  fontWeight: 600,
                                  color: theme.palette.text.primary,
                                  display: '-webkit-box',
                                  WebkitLineClamp: questionExpanded ? 'unset' : 3,
                                  WebkitBoxOrient: 'vertical',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}
                              >
                                {submittedQuery}
                              </Typography>
                              {(showQuestionMore || (submittedQuery && submittedQuery.length > 150)) && (
                                <Typography
                                  onClick={() => setQuestionExpanded(!questionExpanded)}
                                  sx={{
                                    mt: 0.5,
                                    cursor: 'pointer',
                                    color: theme.palette.primary.main,
                                    fontSize: '0.875rem',
                                    fontWeight: 500,
                                    '&:hover': {
                                      textDecoration: 'underline',
                                    },
                                  }}
                                >
                                  {questionExpanded ? 'Show less' : 'Show more'}
                                </Typography>
                              )}
                            </Box>
                            <Box
                              className='action-buttons'
                              sx={{
                                ...(questionHasMultipleLines && {
                                  position: 'absolute',
                                  right: 0,
                                  top: 0,
                                }),
                                display: 'flex',
                                borderRadius: '8px',
                                border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                                backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                                overflow: 'hidden',
                                opacity: 0,
                                transition: 'opacity 0.2s ease',
                              }}
                            >
                              <Tooltip title='Edit' arrow>
                                <IconButton
                                  onClick={() => {
                                    setEditingQuestionId('first');
                                    setBottomInput(submittedQuery);
                                    // Focus the bottom input after state update
                                    setTimeout(() => {
                                      if (bottomInputRef.current) {
                                        bottomInputRef.current.focus();
                                      }
                                    }, 100);
                                  }}
                                  size='small'
                                  sx={{
                                    borderRadius: 0,
                                    backgroundColor: 'transparent',
                                    color: theme.palette.text.secondary,
                                    '&:hover': {
                                      backgroundColor: theme.palette.mode === 'dark' ? 'neutral.700' : 'grey.200',
                                    },
                                    px: 1.5,
                                    py: 1,
                                  }}
                                >
                                  <FontAwesomeIcon icon={faPencil} style={{ fontSize: '14px' }} />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title='Copy' arrow>
                                <IconButton
                                  onClick={() => {
                                    navigator.clipboard.writeText(submittedQuery);
                                  }}
                                  size='small'
                                  sx={{
                                    borderRadius: 0,
                                    borderRight: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                                    backgroundColor: 'transparent',
                                    color: theme.palette.text.secondary,
                                    '&:hover': {
                                      backgroundColor: theme.palette.mode === 'dark' ? 'neutral.700' : 'grey.200',
                                    },
                                    px: 1.5,
                                    py: 1,
                                  }}
                                >
                                  <FontAwesomeIcon icon={faCopy} style={{ fontSize: '14px' }} />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </Stack>
                        </Box>

                        {/* Show divider and assistant steps for all questions - Hide when loading chat details */}
                        {!isLoadingChatDetails && (
                        <>
                          <Divider sx={{ pb: 1, mb: 1, borderColor: theme.palette.grey[300] }} />
                          {!assistantStepsDelayComplete ? (
                            // Show loading bar during 2-second delay
                            <Box sx={{ mb: 2, position: 'relative', mt: -1 }}>
                              <Box
                                sx={{
                                  height: '2px',
                                  width: '100%',
                                  backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                                  borderRadius: '2px',
                                  overflow: 'hidden',
                                }}
                              >
                                <Box
                                  sx={{
                                    height: '100%',
                                    width: `${loadingProgress}%`,
                                    backgroundColor: theme.palette.primary.main,
                                    transition: 'width 0.05s linear',
                                    minWidth: loadingProgress > 0 ? '2px' : '0px',
                                  }}
                                />
                              </Box>
                            </Box>
                          ) : (
                            <>
                              {/* For Safety/Asset: Show response directly when file is uploaded */}
                              {(() => {
                                console.log('🎯 Rendering after progress bar - toggleOption:', toggleOption, 'submittedQuery:', submittedQuery);
                                return null;
                              })()}
                              {toggleOption === 'Safety' || toggleOption === 'Asset' ? (
                                <>
                                  {(() => {
                                    console.log('✅ Rendering Safety/Asset response for:', toggleOption);
                                    return null;
                                  })()}
                                  {toggleOption === 'Safety' && (
                                    <SafetyResponse 
                                      results={safetyResults}
                                      imagePreview={safetyImagePreview}
                                      analyzedImage={safetyAnalyzedImage}
                                      filename={safetyFilename}
                                      isProcessing={isProcessingSafety}
                                    />
                                  )}
                                  {toggleOption === 'Asset' && (
                            <AssetsResponse 
                              extractedData={assetResults}
                              imagePreview={assetImagePreview}
                              analyzedImage={assetAnalyzedImage}
                              filename={assetFilename}
                              isProcessing={isProcessingAsset}
                            />
                          )}
                                </>
                              ) : isModuleWithAPI(toggleOption) ? (
                                // For Hub, Insight, and Agents: Thinking comes from API, no static Assistant needed
                                <>
                                  {/* Assistant steps with arrow - collapsible - Hide when viewing loaded history */}
                                  {!isViewingLoadedHistory && (
                                    <>
                                      <Box
                                        onClick={() => setAssistantStepsExpanded(!assistantStepsExpanded)}
                                        sx={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          cursor: 'pointer',
                                          my: 1,
                                          '&:hover': {
                                            opacity: 0.8,
                                            '& .assistant-steps-text': {
                                              textDecoration: 'underline',
                                            },
                                          },
                                        }}
                                      >
                                        <Typography
                                          variant='body1'
                                          className='assistant-steps-text'
                                          sx={{
                                            fontSize: '16px',
                                            fontWeight: 500,
                                            color: theme.palette.text.secondary,
                                            mr: 1,
                                          }}
                                        >
                                          Assistant steps
                                        </Typography>
                                        <FontAwesomeIcon
                                          icon={faChevronDown}
                                          style={{
                                            fontSize: '16px',
                                            transform: assistantStepsExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                                            transition: 'transform 0.2s ease',
                                          }}
                                        />
                                      </Box>
                                      <Divider sx={{ mb: 2, borderColor: theme.palette.grey[300] }} />
                                    </>
                                  )}
                                  <Response
                                    moduleType={toggleOption as 'Hub' | 'Insight' | 'Portfolio Compass' | 'Resource Intelligence' | 'Market Pulse'}
                                    submittedQuery={submittedQuery}
                                    currentChatId={currentChatId}
                                    conversationHistory={conversationHistory}
                                    conversationContext={conversationContext}
                                    pendingQuestion={pendingHubQuestion}
                                    assistantStepsDone={assistantStepsDone}
                                    assistantStepsExpanded={assistantStepsExpanded}
                                    onChatIdUpdate={setCurrentChatId}
                                    onContextUpdate={setConversationContext}
                                    onResponseUpdate={(response) => {
                                      // Track response for Hub/Insight modules
                                      setHubInsightResponse(response);
                                    }}
                                    onThinkingUpdate={(thinking) => {
                                      // Track thinking content for Hub/Insight modules
                                      setHubInsightThinking(thinking);
                                    }}
                                    onVisualDataUpdate={(visualData) => {
                                      // Track visual data for Insight modules
                                      console.log(' Grpah Things Received *****', visualData);
                                      setHubInsightVisualData(visualData);
                                    }}
                                    onThinkingStart={() => {
                                      // Stop loader when thinking starts, but ensure progress bar showed for minimum time (500ms)
                                      const minDisplayTime = 500; // Minimum time to show progress bar
                                      const elapsed = progressBarStartTimeRef.current 
                                        ? Date.now() - progressBarStartTimeRef.current 
                                        : minDisplayTime;
                                      const remainingTime = Math.max(0, minDisplayTime - elapsed);
                                      
                                      setTimeout(() => {
                                        setAssistantStepsDelayComplete(true);
                                        setLoadingProgress(100);
                                        progressBarStartTimeRef.current = null;
                                      }, remainingTime);
                                      // Auto-expand when thinking starts
                                      setAssistantStepsExpanded(true);
                                      // Start streaming state - show stop button
                                      setIsStreaming(true);
                                    }}
                                    onAssistantComplete={() => {
                                      setAssistantStepsDone(true);
                                      // Auto-collapse when thinking completes
                                      setAssistantStepsExpanded(false);
                                      console.log(`${toggleOption} assistant complete`);
                                    }}
                                    onNewChatCreated={handleNewChatCreated}
                                    onStreamingComplete={() => {
                                      // Show history when streaming completes (so both questions are visible together)
                                      setHideHistory(false);
                                      setIsStreaming(false); // Stop streaming state
                                    }}
                                    onStreamingStopped={(wasInAssistantSteps) => {
                                      // Show history when streaming is stopped (for follow-up questions)
                                      setHideHistory(false);
                                      
                                      // If stopped during assistant steps (before response), clear the question
                                      if (wasInAssistantSteps) {
                                        console.log('🛑 Stopped during assistant steps - clearing question');
                                        setSubmittedQuery('');
                                        setFullResponse('');
                                        setHubInsightResponse('');
                                        setHubInsightThinking('');
                                        setHubInsightVisualData(null);
                                        setAssistantStepsDone(false);
                                        setAssistantStepsExpanded(false);
                                        setAssistantStepsDelayComplete(false);
                                        setLoadingProgress(0);
                                        // Don't change tab - just clear the question
                                      }
                                    }}
                                    onPendingQuestionClear={() => setPendingHubQuestion(null)}
                                    showLikeDislike={true}
                                    onStopHandlerReady={(handler) => {
                                      stopHandlerRef.current = handler;
                                    }}
                                  />
                                </>
                              ) : (
                                <>
                                  {/* For other modules: Keep static Assistant */}
                                  {!assistantStepsDone ? (
                                        // Show assistant steps directly while typing (no button)
                                        <Box sx={{ mb: 2 }}>
                                          <Assistant
                                            onTypingComplete={() => {
                                              setAssistantStepsDone(true);
                                              setAssistantStepsExpanded(false); // Collapse by default when response starts
                                            }}
                                          />
                                        </Box>
                                      ) : (
                                        // After assistant steps are done, show button before response
                                        <>
                                          <Box
                                            onClick={() => setAssistantStepsExpanded(!assistantStepsExpanded)}
                                            sx={{
                                              display: 'flex',
                                              alignItems: 'center',
                                              cursor: 'pointer',
                                              my: 1,
                                              '&:hover': {
                                                opacity: 0.8,
                                                '& .assistant-steps-text': {
                                                  textDecoration: 'underline',
                                                },
                                              },
                                            }}
                                          >
                                            <Typography
                                              variant='body1'
                                              className='assistant-steps-text'
                                              sx={{
                                                fontSize: '16px',
                                                fontWeight: 500,
                                                color: theme.palette.text.secondary,
                                                mr: 1,
                                              }}
                                            >
                                              Assistant steps
                                            </Typography>
                                            <FontAwesomeIcon
                                              icon={faChevronDown}
                                              style={{
                                                fontSize: '16px',
                                                transform: assistantStepsExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                                                transition: 'transform 0.2s ease',
                                              }}
                                            />
                                          </Box>
                                          <Divider sx={{ mb: 2, borderColor: theme.palette.grey[300] }} />
                                          {assistantStepsExpanded && (
                                            <Box sx={{ mb: 2 }}>
                                              <Assistant skipAnimation={true} />
                                            </Box>
                                          )}

                                          <Response fullResponse={fullResponse} shouldStart={shouldStartStreaming} title={submittedQuery} showLikeDislike={true} />
                                        </>
                                      )}
                                    </>
                                  )}
                            </>
                          )}
                        </>
                        )}
                      </Box>
                    )}
                  </Box>
                </Box>

                {/* Bottom input - sticky - Hide when loading chat details */}
                {!isLoadingChatDetails && (
                <Box
                  ref={bottomInputBoxRef}
                  sx={{
                    px: 5,
                    position: 'sticky',
                    bottom: 0,
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'center',
                    pb: 0,
                    zIndex: 10,
                  }}
                >
                  <Box
                    sx={{
                      width: '100%',
                      position: 'relative',
                      bottom: 0,
                      backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : '#f5f5f5',
                    }}
                  >
                    {toggleOption === 'Safety' || toggleOption === 'Asset' ? (
                      <Box
                      sx={{
                        fontSize: '16px',
                        backgroundColor:
                          theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                        borderRadius: '16px',
                        border: `1px solid ${
                          theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0'
                        }`,
                        '& .MuiBox-root': {
                          py: 2,
                        },
                      }}
                    >
                      <FileDropzone
                        onDrop={handleFileDrop}
                        files={files}
                        onUpload={() => {}}
                        onRemove={(file) => {
                          setFiles(files.filter(f => f !== file));
                        }}
                        maxFiles={10}
                        width="100%"
                        uploaderText={toggleOption === 'Safety' ? "Drag Image or Upload Image to Detect Safety" : "Drag Image or Upload Image to Detect Assets"}
                        noClick={false}
                      />
                    </Box>
                    ) : (
                      <>
                    <OutlinedInput
                      inputRef={bottomInputRef}
                      placeholder={isStreaming ? 'Response is being generated...' : 'Ask anything'}
                      value={bottomInput}
                      multiline
                      minRows={1}
                      maxRows={10}
                      disabled={isStreaming}
                      onChange={e => {
                        if (isStreaming) {
                          e.preventDefault();
                          return; // Prevent changes during streaming
                        }
                        const value = e.target.value;
                        setBottomInput(value);
                        // Check if text exceeds one line
                        const textarea = e.target as HTMLTextAreaElement;
                        if (textarea) {
                          // Use a small delay to ensure scrollHeight is updated
                          setTimeout(() => {
                            const isMultiLine = textarea.scrollHeight > textarea.clientHeight || value.includes('\n');
                            setIsBottomInputMultiLine(isMultiLine);
                          }, 0);
                        } else {
                          setIsBottomInputMultiLine(false);
                        }
                      }}
                      onKeyDown={e => {
                        if (isStreaming) {
                          e.preventDefault();
                          return; // Prevent Enter key during streaming
                        }
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          const q = bottomInput.trim();
                          if (!q) return;

                          // Check if we're editing an existing question
                          if (editingQuestionId) {
                            if (editingQuestionId === 'first') {
                              // Update first question
                              setShouldStartStreaming(false);
                              setFullResponse('');
                              setTimeout(() => {
                                setSelectedAugmentOption(toggleOption);
                                setSubmittedQuery(q);
                                setFullResponse(fullDemoResponse);
                                setShouldStartStreaming(true);
                                setEditingQuestionId(null);
                                setBottomInput('');
                              }, 50);
                            } else {
                              // Update conversation history item
                              setConversationHistory(prev =>
                                prev.map(prevItem =>
                                  prevItem.id === editingQuestionId
                                    ? {
                                        ...prevItem,
                                        query: q,
                                        response: fullDemoResponse,
                                        shouldStart: true,
                                      }
                                    : prevItem
                                )
                              );
                              setEditingQuestionId(null);
                              setBottomInput('');
                              setIsBottomInputMultiLine(false);
                            }
                            return;
                          }

                          // Check if this is a follow-up question (for Hub/Insight/Agents modules)
                          const isFollowUp = isModuleWithAPI(toggleOption) &&
                            currentChatId !== null && 
                            conversationHistory.length > 0;

                          if (isFollowUp) {
                            // For follow-ups: Store previous question in history BEFORE clearing
                            const previousResponse = isModuleWithAPI(toggleOption)
                              ? hubInsightResponse 
                              : fullResponse;
                            const previousThinking = isModuleWithAPI(toggleOption)
                              ? hubInsightThinking 
                              : undefined;
                            
                            console.log('🔄 Follow-up: Storing previous question in history', {
                              query: submittedQuery,
                              hasResponse: !!previousResponse,
                              hasThinking: !!previousThinking,
                              thinkingLength: previousThinking?.length || 0,
                              hasVisualData: !!(toggleOption === 'Insight' && hubInsightVisualData),
                            });
                            
                            if (submittedQuery && previousResponse) {
                              const newId = `conv-${Date.now()}-${Math.random()}`;
                              setConversationHistory(prev => [
                                ...prev,
                                {
                                  id: newId,
                                  query: submittedQuery,
                                  response: previousResponse,
                                  activeTab: activeTab,
                                  shouldStart: false,
                                  assistantStepsExpanded: false,
                                  questionExpanded: false,
                                  showQuestionMore: false,
                                  thinkingContent: previousThinking, // Store complete thinking content BEFORE clearing
                                  visualData: (toggleOption === 'Insight') ? hubInsightVisualData : undefined, // Store visual data for Insight
                                },
                              ]);
                            }
                            
                            // Follow-up question: Skip assistant steps, directly call API
                            setBottomInput('');
                            setIsBottomInputMultiLine(false);
                            setSelectedAugmentOption(toggleOption);
                            setSubmittedQuery(q);
                            setActiveTab('response');
                            
                            // Hide history initially - will be shown when response completes
                            setHideHistory(true);
                            
                            // Ensure assistant steps are done for follow-ups (skip animation)
                            setAssistantStepsDone(true);
                            setAssistantStepsExpanded(false); // Don't expand
                            
                            // Reset progress bar for Hub/Insight follow-up questions
                            if (toggleOption === 'Hub' || toggleOption === 'Insight') {
                              setAssistantStepsDelayComplete(false);
                              setLoadingProgress(0);
                            }
                            
                            // Clear current response to show new one (AFTER storing in history)
                            setFullResponse('');
                            setHubInsightResponse('');
                            setHubInsightThinking('');
                            setHubInsightVisualData(null); // Clear visual data
                            setShouldStartStreaming(false);
                            
                            // IMPORTANT: Set pending question AFTER state updates to ensure it triggers useEffect
                            // Use flushSync or setTimeout to ensure state is updated before setting pendingQuestion
                            setTimeout(() => {
                              // Set pending question - this will trigger API call in Response component
                              if (isModuleWithAPI(toggleOption)) {
                                console.log('🔄 Setting pendingHubQuestion for follow-up:', q);
                                // Set isStreaming IMMEDIATELY when pendingQuestion is set (before API call starts)
                                // This ensures stop button shows right away for follow-ups
                                setIsStreaming(true);
                                setPendingHubQuestion(q);
                                // The event from handleAgentQuery will also fire, but this ensures button shows immediately
                              }
                            }, 0);
                            
                            // Scroll to show new question
                            setTimeout(() => {
                              const scrollElement = getScrollableElement();
                              if (scrollElement) {
                                scrollElement.scrollTo({
                                  top: 0,
                                  behavior: 'smooth',
                                });
                              }
                            }, 50);
                          } else {
                            // New question: Show assistant steps (original behavior)
                            // New question - move current question to history if it exists
                            // For Hub/Insight/Agents, use hubInsightResponse; for others, use fullResponse
                            const currentResponse = isModuleWithAPI(toggleOption)
                              ? hubInsightResponse 
                              : fullResponse;
                            
                            if (submittedQuery && currentResponse) {
                              const newId = `conv-${Date.now()}-${Math.random()}`;
                              setConversationHistory(prev => [
                                ...prev,
                                {
                                  id: newId,
                                  query: submittedQuery,
                                  response: currentResponse,
                                  activeTab: activeTab,
                                  shouldStart: false,
                                  assistantStepsExpanded: false,
                                  questionExpanded: false,
                                  showQuestionMore: false,
                                  thinkingContent: isModuleWithAPI(toggleOption)
                                    ? hubInsightThinking 
                                    : undefined, // Store thinking content for Hub/Insight/Agents
                                  visualData: (toggleOption === 'Insight') ? hubInsightVisualData : undefined, // Store visual data for Insight
                                },
                              ]);
                            }

                            // Hide history and reset streaming state
                            setHideHistory(true);
                            setShouldStartStreaming(false);
                            setFullResponse('');
                            setHubInsightResponse(''); // Clear Hub/Insight/Agents response
                            setHubInsightThinking(''); // Clear Hub/Insight/Agents thinking
                            setHubInsightVisualData(null); // Clear visual data
                            setBottomInput('');
                            setIsBottomInputMultiLine(false);
                            setAssistantStepsDone(false);
                            setAssistantStepsExpanded(true); // Show expanded by default for first question
                            setAssistantStepsDelayComplete(false);
                            setLoadingProgress(0);
                            setQuestionExpanded(false);
                            // Reset state first, then set new question
                            setTimeout(() => {
                              setSelectedAugmentOption(toggleOption);
                              setSubmittedQuery(q);
                              setFullResponse(fullDemoResponse);
                              // Don't start streaming yet - wait for assistant steps to complete
                              // setShouldStartStreaming(true);
                              setActiveTab('response');

                              // Store question for API call after assistant steps (Hub, Insight, and Agents)
                              if (isModuleWithAPI(toggleOption)) {
                                setPendingHubQuestion(q); // Will be called after assistant steps complete
                              }

                              // Scroll to top
                              setTimeout(() => {
                                const scrollElement = getScrollableElement();
                                if (scrollElement) {
                                  scrollElement.scrollTo({
                                    top: 0,
                                    behavior: 'smooth',
                                  });
                                }
                              }, 50);
                            }, 50);
                          }
                        }
                      }}
                      fullWidth
                      sx={{
                        fontSize: '16px',
                        pl: 2,
                        pb: isBottomInputMultiLine ? 7 : 2,
                        backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                        borderRadius: '16px',
                        border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0'}`,
                        '& .MuiOutlinedInput-input': {
                          padding: 0,
                          alignSelf: 'flex-start',
                          fontSize: '16px',
                        },
                        '& .MuiOutlinedInput-notchedOutline': {
                          border: 'none',
                        },
                        '&:hover': {
                          backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                        },
                        '&.Mui-focused': {
                          fontSize: '16px',
                          backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                        },
                      }}
                    />
                    </>
                    )}
                    {(bottomInput.trim() || isStreaming) && (
                      <IconButton
                        size='small'
                        onClick={async () => {
                          // If streaming, stop the request
                          if (isStreaming && stopHandlerRef.current) {
                            stopHandlerRef.current();
                            // Hide stop button and enable input field immediately
                            setIsStreaming(false);
                            return;
                          }
                          
                          const q = bottomInput.trim();
                          if (!q) return;
                          
                          // IMMEDIATELY show stop button when query is submitted
                          setIsStreaming(true);

                          // Check if we're editing an existing question
                          if (editingQuestionId) {
                            if (editingQuestionId === 'first') {
                              // Update first question
                              setShouldStartStreaming(false);
                              setFullResponse('');
                              setTimeout(() => {
                                setSelectedAugmentOption(toggleOption);
                                setSubmittedQuery(q);
                                setFullResponse(fullDemoResponse);
                                setShouldStartStreaming(true);
                                setEditingQuestionId(null);
                                setBottomInput('');
                                setIsBottomInputMultiLine(false);
                              }, 50);
                            } else {
                              // Update conversation history item
                              setConversationHistory(prev =>
                                prev.map(prevItem =>
                                  prevItem.id === editingQuestionId
                                    ? {
                                        ...prevItem,
                                        query: q,
                                        response: fullDemoResponse,
                                        shouldStart: true,
                                      }
                                    : prevItem
                                )
                              );
                              setEditingQuestionId(null);
                              setBottomInput('');
                              setIsBottomInputMultiLine(false);
                            }
                            return;
                          }

                          // Check if this is a follow-up question (for Hub/Insight/Agents modules)
                          const isFollowUp = isModuleWithAPI(toggleOption) &&
                            currentChatId !== null && 
                            conversationHistory.length > 0;

                          if (isFollowUp) {
                            // For follow-ups: Store previous question in history BEFORE clearing
                            const previousResponse = isModuleWithAPI(toggleOption)
                              ? hubInsightResponse 
                              : fullResponse;
                            const previousThinking = isModuleWithAPI(toggleOption)
                              ? hubInsightThinking 
                              : undefined;
                            
                            console.log('🔄 Follow-up (Send button): Storing previous question in history', {
                              query: submittedQuery,
                              hasResponse: !!previousResponse,
                              hasThinking: !!previousThinking,
                              thinkingLength: previousThinking?.length || 0,
                              hasVisualData: !!(toggleOption === 'Insight' && hubInsightVisualData),
                            });
                            
                            if (submittedQuery && previousResponse) {
                              const newId = `conv-${Date.now()}-${Math.random()}`;
                              setConversationHistory(prev => [
                                ...prev,
                                {
                                  id: newId,
                                  query: submittedQuery,
                                  response: previousResponse,
                                  activeTab: activeTab,
                                  shouldStart: false,
                                  assistantStepsExpanded: false,
                                  questionExpanded: false,
                                  showQuestionMore: false,
                                  thinkingContent: previousThinking, // Store complete thinking content BEFORE clearing
                                  visualData: (toggleOption === 'Insight') ? hubInsightVisualData : undefined, // Store visual data for Insight
                                },
                              ]);
                            }
                            
                            // Follow-up question: Skip assistant steps, directly call API
                            setBottomInput('');
                            setIsBottomInputMultiLine(false);
                            setSelectedAugmentOption(toggleOption);
                            setSubmittedQuery(q);
                            setActiveTab('response');
                            
                            // Hide history initially - will be shown when response completes
                            setHideHistory(true);
                            
                            // Ensure assistant steps are done for follow-ups (skip animation)
                            setAssistantStepsDone(true);
                            setAssistantStepsExpanded(false); // Don't expand
                            
                            // Reset progress bar for Hub/Insight follow-up questions
                            if (toggleOption === 'Hub' || toggleOption === 'Insight') {
                              setAssistantStepsDelayComplete(false);
                              setLoadingProgress(0);
                            }
                            
                              // Clear current response to show new one (AFTER storing in history)
                              setFullResponse('');
                              setHubInsightResponse('');
                              setHubInsightThinking('');
                              setHubInsightVisualData(null); // Clear visual data
                              setShouldStartStreaming(false);
                            
                            // IMPORTANT: Set pending question AFTER state updates to ensure it triggers useEffect
                            // Use setTimeout to ensure state is updated before setting pendingQuestion
                            setTimeout(() => {
                              // Set pending question - this will trigger API call in Response component
                              if (toggleOption === 'Hub' || toggleOption === 'Insight') {
                                console.log('🔄 Setting pendingHubQuestion for follow-up:', q);
                                setPendingHubQuestion(q);
                              }
                            }, 0);
                            
                            // Scroll to show new question
                            setTimeout(() => {
                              const scrollElement = getScrollableElement();
                              if (scrollElement) {
                                scrollElement.scrollTo({
                                  top: 0,
                                  behavior: 'smooth',
                                });
                              }
                            }, 50);
                          } else {
                            // New question: Show assistant steps (original behavior)
                            // New question - move current question to history if it exists
                            // For Hub/Insight/Agents, use hubInsightResponse; for others, use fullResponse
                            const currentResponse = isModuleWithAPI(toggleOption)
                              ? hubInsightResponse 
                              : fullResponse;
                            
                            if (submittedQuery && currentResponse) {
                              const newId = `conv-${Date.now()}-${Math.random()}`;
                              setConversationHistory(prev => [
                                ...prev,
                                {
                                  id: newId,
                                  query: submittedQuery,
                                  response: currentResponse,
                                  activeTab: activeTab,
                                  shouldStart: false,
                                  assistantStepsExpanded: false,
                                  questionExpanded: false,
                                  showQuestionMore: false,
                                  thinkingContent: isModuleWithAPI(toggleOption)
                                    ? hubInsightThinking 
                                    : undefined, // Store thinking content for Hub/Insight/Agents
                                  visualData: (toggleOption === 'Insight') ? hubInsightVisualData : undefined, // Store visual data for Insight
                                },
                              ]);
                            }

                            // Hide history and reset streaming state
                            setHideHistory(true);
                            setShouldStartStreaming(false);
                            setFullResponse('');
                            setHubInsightResponse(''); // Clear Hub/Insight/Agents response
                            setHubInsightThinking(''); // Clear Hub/Insight/Agents thinking
                            setHubInsightVisualData(null); // Clear visual data
                            setBottomInput('');
                            setIsBottomInputMultiLine(false);
                            setAssistantStepsDone(false);
                            setAssistantStepsExpanded(true); // Show expanded by default for first question
                            setAssistantStepsDelayComplete(false);
                            setLoadingProgress(0);
                            setQuestionExpanded(false);
                            // Reset state first, then set new question
                            setTimeout(() => {
                              setSelectedAugmentOption(toggleOption);
                              setSubmittedQuery(q);
                              setFullResponse(fullDemoResponse);
                              // Don't start streaming yet - wait for assistant steps to complete
                              // setShouldStartStreaming(true);
                              setActiveTab('response');

                              // Store question for API call after assistant steps (Hub, Insight, and Agents)
                              if (isModuleWithAPI(toggleOption)) {
                                setPendingHubQuestion(q); // Will be called after assistant steps complete
                              }

                              // Scroll to top
                              setTimeout(() => {
                                const scrollElement = getScrollableElement();
                                if (scrollElement) {
                                  scrollElement.scrollTo({
                                    top: 0,
                                    behavior: 'smooth',
                                  });
                                }
                              }, 50);
                            }, 50);
                          }
                        }}
                        sx={{
                          position: 'absolute',
                          bottom: 38,
                          right: 16,
                          backgroundColor: isStreaming ? '#000000' : theme.palette.primary.main,
                          color: theme.palette.common.white,
                          borderRadius: '25px',
                          width: 36,
                          height: 36,
                          '&:hover': {
                            backgroundColor: isStreaming ? '#333333' : theme.palette.primary.dark,
                          },
                        }}
                      >
                        <FontAwesomeIcon
                          icon={isStreaming ? faSquare : faArrowUp}
                          style={{
                            fontSize: '16px',
                          }}
                        />
                      </IconButton>
                    )}
                    <Stack direction='row' justifyContent='center' alignItems='center'>
                      <Typography
                        variant='caption'
                        sx={{
                          fontSize: '12px',
                          mt: 1,
                          textAlign: 'center',
                          color: theme.palette.text.secondary,
                        }}
                      >
                        augment can make mistakes. Check important info.
                      </Typography>
                    </Stack>
                  </Box>
                </Box>
                )}
              </Stack>
            </>
          )}
        </Stack>
      </Box>

      {/* Hide Search Dialog for Safety and Asset Detection */}
      {toggleOption !== 'Safety' && toggleOption !== 'Asset' && (
        <CustomDialog
          isOpen={searchDialogOpen}
          onClose={() => setSearchDialogOpen(false)}
          isAISearchDialog={true}
          title='Search Chats'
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
                    setSearchDialogOpen(false);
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
                height: '60vh',
                overflow: 'auto',
              }}
            >
              <Stack direction='column' justifyContent='center' alignItems='center' gap={2} sx={{ p: 2, pb: 0 }}>
                <ListItem
                  button
                  onClick={() => {
                    handleNewChatClick();
                    setSearchDialogOpen(false);
                  }}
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
                  {isLoadingChatHistory ? (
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
                        {section.chats.map((chat, chatIndex) => (
                          <ListItem
                            key={chat.chat_id}
                            button
                            onClick={() => {
                              // Dispatch event to load chat details
                              if (typeof window !== 'undefined') {
                                const model = toggleOption === 'Insight' ? 'Athena Insight' 
                                  : toggleOption === 'Portfolio Compass' ? 'Portfolio Compass'
                                  : toggleOption === 'Resource Intelligence' ? 'Resource Intelligence'
                                  : toggleOption === 'Market Pulse' ? 'Market Pulse'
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
                                // Close the search dialog
                                setSearchDialogOpen(false);
                              }
                            }}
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
        Button1={() => setSearchDialogOpen(false)}
        Button2={() => console.log('Search')}
        />
      )}

      <CustomDialog
        isOpen={bookmarkDialogOpen}
        onClose={() => setBookmarkDialogOpen(false)}
        isAISearchDialog={true}
        title="Bookmarked Chats"
        content={
          <>
            <Stack
              spacing={1}
              direction="row"
              justifyContent="center"
              alignItems="center"
              gap={2}
              sx={{
                borderBottom: `1px solid ${theme.palette.grey[300]}`,
                width: '100%',
              }}
            >
              <TextField
                fullWidth
                placeholder="Search Bookmarks..."
                onChange={(e) => setBookmarkSearchQuery(e.target.value)}
                value={bookmarkSearchQuery}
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
                  if (bookmarkSearchQuery.trim()) {
                    setBookmarkSearchQuery('');
                  } else {
                    setBookmarkDialogOpen(false);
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
                height: '60vh',
                overflow: 'auto',
              }}
            >
              <Scrollbar>
                <Stack
                  spacing={1}
                  sx={{ p: 2 }}
                >
                  {isLoadingBookmarkHistory ? (
                    <Stack
                      justifyContent="center"
                      alignItems="center"
                      sx={{ height: 'calc(60vh - 150px)' }}
                    >
                      <CircularProgress />
                    </Stack>
                  ) : filteredBookmarkChatHistory.length === 0 ? (
                    <Stack
                      justifyContent="center"
                      alignItems="center"
                      sx={{ height: 'calc(60vh - 150px)' }}
                    >
                      <Typography
                        variant="h6"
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
                      <Box
                        key={sectionIndex}
                        sx={{ mb: '16px !important', mt: '0 !important' }}
                      >
                        <Typography
                          variant="caption"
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
                            onClick={() => {
                              // Dispatch event to load chat details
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
                                // Close the bookmark dialog
                                setBookmarkDialogOpen(false);
                              }
                            }}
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
                              <Typography
                                variant="body1"
                                sx={{
                                  color: 'text.primary',
                                  fontWeight: 600,
                                  fontSize: '14px',
                                }}
                              >
                                {chat.title}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography
                                variant="caption"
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
                              <Tooltip title="Open in new tab">
                                <IconButton
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    event.preventDefault();
                                    
                                     if (typeof window !== 'undefined' && chat.chat_id) {
                                       // Map current toggle option to module name used in URL
                                       const moduleParam =
                                         toggleOption === 'Insight' ? 'Athena Insight'
                                         : toggleOption === 'Portfolio Compass' ? 'Portfolio Compass'
                                         : toggleOption === 'Resource Intelligence' ? 'Resource Intelligence'
                                         : toggleOption === 'Market Pulse' ? 'Market Pulse'
                                         : 'Athenahub';

                                       const baseUrl = `${window.location.origin}${paths.dashboard.augmentAi.index}`;
                                       const url = `${baseUrl}?chat_id=${encodeURIComponent(
                                         chat.chat_id
                                       )}&module=${encodeURIComponent(moduleParam)}`;

                                       window.open(url, '_blank', 'noopener,noreferrer');
                                     }
                                  }}
                                >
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
        button1Text="Close"
        button2Text="Bookmark"
        Button1={() => setBookmarkDialogOpen(false)}
        Button2={() => console.log('Bookmark')}
      />
    </>
  );
};

export default Page;
