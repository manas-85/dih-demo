'use client';

import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import {
  Box,
  useMediaQuery,
  Typography,
  Stack,
  OutlinedInput,
  Button,
  IconButton,
  Paper,
  Avatar,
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
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  FormControl,
  InputLabel,
  Link,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowUp,
  faCopy,
  faPencil,
  faComment,
  faXmark,
  faPenToSquare,
  faGear,
  faStar,
  faArrowUpRightFromSquare,
  faCalendarDay,
  faDatabase,
  faBrain,
  faHardHat,
  faSquare,
  faChartLine,
  faSave,
  faPlus,
} from '@fortawesome/pro-regular-svg-icons';
import {
  faListCheck,
  faLocationDot,
  faFile,
  faFilter,
  faChevronDown,
  faCircleNodes,
  faAnglesUpDown,
  faBookmark,
  faBoxOpen,
  faRefresh,
  faArrowDown,
  faChevronUp,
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
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import { LiPanelLeft } from 'src/icons/li-icons';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { paths } from 'src/paths';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { augmentAiApi } from 'src/app/api/augment-ai';
import StaticGraphData from './Static-GraphData.json';
import { useAuthStore } from 'src/lib/stores/auth-store';
const TruncatedTypography = ({ text, sx, ...props }: { text: string; sx?: any; [key: string]: any }) => {
  const [isTruncated, setIsTruncated] = useState(false);
  const textRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const checkTruncation = () => {
      if (textRef.current) {
        const element = textRef.current;
        setIsTruncated(element.scrollHeight > element.clientHeight);
      }
    };

    const timeoutId = setTimeout(checkTruncation, 0);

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
        placement='right'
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
        <Box component='span' sx={{ display: 'inline-block', width: '100%' }}>
          {typography}
        </Box>
      </Tooltip>
    );
  }

  return typography;
};

const TruncatedListItemText = ({ text, primaryTypographyProps, ...props }: { text: string; primaryTypographyProps?: any; [key: string]: any }) => {
  const [isTruncated, setIsTruncated] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkTruncation = () => {
      if (containerRef.current) {
        const typographyElement = containerRef.current.querySelector('.MuiTypography-root') as HTMLElement;
        if (typographyElement) {
          setIsTruncated(typographyElement.scrollHeight > typographyElement.clientHeight);
        }
      }
    };

    const timeoutId = setTimeout(checkTruncation, 0);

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
        placement='right'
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
        <Box component='span' sx={{ display: 'block', width: '100%' }}>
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
  const { setComponent, clearComponent, showSnackbar } = useUI<UiContextType>();
  const theme = useTheme();
  const user = useAuthStore(state => state.user);

  // Allowed emails for AI Agents section
  const allowedEmails = [
    'shaukat@getfieldforce.com',
    'shaukat@augmentgroup.ai',
    'basit@getfieldforce.com',
    'basit@augmentgroup.ai',
    'demo@augmentgroup.ai',
    'jahanzaib.abdullah@getfieldforce.com',
    'farman.hasnain@getfieldforce.com',
  ];
  const shouldShowAIAgents = user?.email && allowedEmails.includes(user.email);

  const isModuleWithAPI = (option: string): boolean => {
    return (
      option === 'Hub' ||
      option === 'Insight' ||
      option === 'Portfolio Compass' ||
      option === 'Resource Intelligence' ||
      option === 'Market Pulse' ||
      option === 'Mesec - CDD'
    );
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

  const carouselTexts = ['intelligence', 'advantage', 'enterprise'];
  const dashboardCarouselTexts = ['dashboards', 'insights', 'analytics', 'decisions'];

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
    {
      name: 'Mesec - CDD',
      icon: faDatabase,
      avatar: '/assets/ai-images/agent-4.png',
      iconColor: '#10b981',
      iconBgColor: theme.palette.mode === 'dark' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(16, 185, 129, 0.1)',
    },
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
  const isInitialMountRef = useRef(true);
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
  const assistantCompletedRef = useRef<boolean>(false); // Track if onAssistantComplete has been called (prevents auto-expand after collapse)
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
  const [isDashboardMode, setIsDashboardMode] = useState<boolean>(false);
  const [selectedDashboard, setSelectedDashboard] = useState<{ dashboard_id: string; dashboard_name: string } | null>(null);
  const [dashboardState, setDashboardState] = useState<any>(null);
  const [isLoadingDashboardState, setIsLoadingDashboardState] = useState<boolean>(false);
  const [dashboardUpdatedAt, setDashboardUpdatedAt] = useState<string | null>(null);
  const [dashboards, setDashboards] = useState<
    Array<{ dashboard_id: string; dashboard_name: string; original_question: string; created_at: string; category?: string }>
  >([]);
  const [isLoadingDashboards, setIsLoadingDashboards] = useState<boolean>(false);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);
  const [showNewDashboardCategoryDialog, setShowNewDashboardCategoryDialog] = useState<boolean>(false);
  const [newDashboardCategoryName, setNewDashboardCategoryName] = useState<string>('');
  const [autoSaveCategory, setAutoSaveCategory] = useState<string | null>(null);

  // Handler for confirming new dashboard category
  const handleConfirmNewDashboardCategory = () => {
    if (!newDashboardCategoryName.trim()) {
      alert('Please enter a category name.');
      return;
    }

    const category = newDashboardCategoryName.trim();
    setAutoSaveCategory(category);
    setShowNewDashboardCategoryDialog(false);
    setNewDashboardCategoryName('');

    // Navigate to dashboard view with this category selected
    setIsDashboardMode(true);
    setViewMode('prompt');
    setBannerVisible(false);
    setSelectedCategoryFilter(category);

    // Dispatch event to filter by category in side nav
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('augmentAiFilterCategory', {
          detail: { category: category },
        })
      );
    }
  };

  // Edit Query Modal State
  const [showEditQueriesModal, setShowEditQueriesModal] = useState<boolean>(false);
  const [editQueriesText, setEditQueriesText] = useState<string>('');
  const [isLoadingQueries, setIsLoadingQueries] = useState<boolean>(false);
  const [isSavingQueries, setIsSavingQueries] = useState<boolean>(false);
  const [showRestoreConfirmModal, setShowRestoreConfirmModal] = useState<boolean>(false);
  const [isRestoringDashboard, setIsRestoringDashboard] = useState<boolean>(false);

  // Edit Mappings Modal State
  const [showEditMappingsModal, setShowEditMappingsModal] = useState<boolean>(false);
  const [editMappingsText, setEditMappingsText] = useState<string>('');
  const [editMappingsStructure, setEditMappingsStructure] = useState<{ kpis: any[]; charts: any[]; column_mappings?: any }>({ kpis: [], charts: [] });
  const [originalMappingsStructure, setOriginalMappingsStructure] = useState<{ kpis: any[]; charts: any[]; column_mappings?: any }>({ kpis: [], charts: [] });
  const [isLoadingMappings, setIsLoadingMappings] = useState<boolean>(false);
  const [isSavingMappings, setIsSavingMappings] = useState<boolean>(false);
  const [showViewJsonModal, setShowViewJsonModal] = useState<boolean>(false);
  const [jsonEditorExpanded, setJsonEditorExpanded] = useState<boolean>(false);
  const [columnMappingsExpanded, setColumnMappingsExpanded] = useState<boolean>(true);
  const [columnMappings, setColumnMappings] = useState<{ suffixes?: string[]; prefixes?: string[]; keyword_mappings?: any }>({});

  // Refresh Dashboard State
  const [isRefreshingDashboard, setIsRefreshingDashboard] = useState<boolean>(false);

  // Save Dashboard State
  const [showSaveDashboardModal, setShowSaveDashboardModal] = useState<boolean>(false);
  const [dashboardName, setDashboardName] = useState<string>('');
  const [categoryName, setCategoryName] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>('General');
  const [isNewCategoryMode, setIsNewCategoryMode] = useState<boolean>(false);
  const [isSavingDashboard, setIsSavingDashboard] = useState<boolean>(false);
  const [currentVisualsStructure, setCurrentVisualsStructure] = useState<{ kpis: any[]; charts: any[] } | null>(null);

  // Derived list of unique dashboard categories (matches side nav logic)
  const categoryMenuItems = useMemo(() => {
    const categories = Array.from(
      new Set(
        dashboards.map(d => {
          const apiCategory = d.category;
          return apiCategory && apiCategory.trim() !== '' ? apiCategory : 'General';
        })
      )
    ).sort((a, b) => {
      if (a === 'General') return -1;
      if (b === 'General') return 1;
      return a.localeCompare(b);
    });

    return categories.map(category => ({
      title: category,
      onClick: () => {
        setIsNewCategoryMode(false);
        setSelectedCategory(category);
        setCategoryName('');
      },
    }));
  }, [dashboards]);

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
  const dashboardCarouselTrackRef = useRef<HTMLDivElement | null>(null);
  const [dashboardCarouselIndex, setDashboardCarouselIndex] = useState<number>(0);

  const [toggleOption, setToggleOption] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const savedToggleOption = localStorage.getItem('augmentAiToggleOption');
      return savedToggleOption || 'Insight';
    }
    return 'Insight';
  });

  const handleToggleOptionChange = (newOption: string) => {
    console.log(`📋 Page: Changing toggle option from ${toggleOption} to ${newOption}`);

    if (toggleOption === 'Safety' && newOption !== 'Safety') {
      console.log('🧹 Clearing Safety data');
      setSafetyResults(null);
      setSafetyImagePreview(null);
      setSafetyAnalyzedImage(null);
      setSafetyFilename('');
      setIsProcessingSafety(false);
    }

    if (toggleOption === 'Asset' && newOption !== 'Asset') {
      console.log('🧹 Clearing Asset data');
      setAssetResults(null);
      setAssetImagePreview(null);
      setAssetAnalyzedImage(null);
      setAssetFilename('');
      setIsProcessingAsset(false);
    }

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
    setIsDashboardMode(false);
    setSelectedDashboard(null);
    setDashboardState(null);
    setIsLoadingDashboardState(false);

    if (newOption !== 'Safety' && newOption !== 'Asset') {
      setViewMode('prompt');
    }

    setToggleOption(newOption);

    // Save to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('augmentAiToggleOption', newOption);
      console.log(`💾 Saved toggle option to localStorage: ${newOption}`);
    }

    if (newOption === 'Safety' || newOption === 'Asset') {
      setSearchInput('');
      setShowSuggestions(false);
    }

    setHideHistory(newOption === 'Safety' || newOption === 'Asset');

    setAssistantStepsDone(false);
    setAssistantStepsExpanded(false);
    setAssistantStepsDelayComplete(false);
    setLoadingProgress(0);
    progressBarStartTimeRef.current = null;
    assistantCompletedRef.current = false; // Reset when new question is asked

    const optionMap: { [key: string]: string } = {
      Insight: 'Augment: Insight',
      Hub: 'Augment: Hub',
      Safety: 'Safety',
      Asset: 'Assets',
      'Portfolio Compass': 'Portfolio Compass',
      'Resource Intelligence': 'Resource Intelligence',
      'Market Pulse': 'Market Pulse',
      'Mesec - CDD': 'Mesec - CDD',
    };
    setSelectedAugmentOption(optionMap[newOption] || `Augment: ${newOption}`);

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

  useEffect(() => {
    if (typeof window !== 'undefined') {
      console.log(`📋 Page: Initial mount, dispatching toggle option: ${toggleOption}`);
      window.dispatchEvent(
        new CustomEvent('augmentAiToggleOptionChanged', {
          detail: { toggleOption },
        })
      );
      const optionMap: { [key: string]: string } = {
        Insight: 'Augment: Insight',
        Hub: 'Augment: Hub',
        Safety: 'Safety',
        Asset: 'Assets',
      };
      setSelectedAugmentOption(optionMap[toggleOption] || `Augment: ${toggleOption}`);
    }
  }, []);

  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const menuOpen = Boolean(menuAnchorEl);
  const [augmentMenuAnchorEl, setAugmentMenuAnchorEl] = useState<null | HTMLElement>(null);
  const augmentMenuOpen = Boolean(augmentMenuAnchorEl);
  const [selectedAugmentOption, setSelectedAugmentOption] = useState<string>('Augment: Insight');

  const [searchQuery, setSearchQuery] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{ chat_id: string; title: string; timestamp: string; pinned: string | null }>>([]);
  const [isLoadingChatHistory, setIsLoadingChatHistory] = useState<boolean>(false);
  const [isBottomInputMultiLine, setIsBottomInputMultiLine] = useState<boolean>(false);

  const fetchChatHistoryForSearch = async (model?: string) => {
    try {
      setIsLoadingChatHistory(true);
      const modelToUse =
        model ||
        (toggleOption === 'Insight'
          ? 'Athena Insight'
          : toggleOption === 'Portfolio Compass'
            ? 'Portfolio Compass'
            : toggleOption === 'Resource Intelligence'
              ? 'Resource Intelligence'
              : toggleOption === 'Market Pulse'
                ? 'Market Pulse'
                : toggleOption === 'Mesec - CDD'
                  ? 'Mesec - CDD'
                  : 'Athenahub');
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

  useEffect(() => {
    if (searchDialogOpen) {
      fetchChatHistoryForSearch();
    }
  }, [searchDialogOpen, toggleOption]);

  const handleNewChatCreated = useCallback(
    (model: string) => {
      console.log(`📋 New chat created for model: ${model}, refreshing chat history...`);

      const expectedToggleOption =
        model === 'Athena Insight'
          ? 'Insight'
          : model === 'Portfolio Compass'
            ? 'Portfolio Compass'
            : model === 'Resource Intelligence'
              ? 'Resource Intelligence'
              : model === 'Market Pulse'
                ? 'Market Pulse'
                : model === 'Mesec - CDD'
                  ? 'Mesec - CDD'
                  : 'Hub';

      if (expectedToggleOption === toggleOption) {
        fetchChatHistoryForSearch(model);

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
    },
    [toggleOption]
  );

  const formatDate = (timestamp: string): string => {
    const date = new Date(timestamp);
    const day = date.getDate();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = monthNames[date.getMonth()];
    return `${day} ${month}`;
  };

  const formatLastRefreshed = (timestamp: string | null): string => {
    if (!timestamp) return '';
    try {
      // Parse the timestamp as UTC (backend sends UTC time without Z suffix)
      // Append 'Z' to ensure it's parsed as UTC, then convert to local time
      const utcTimestamp = timestamp.endsWith('Z') ? timestamp : timestamp + 'Z';
      const date = new Date(utcTimestamp);

      // Use local time methods to get the time in user's timezone
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const year = date.getFullYear();
      let hours = date.getHours();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12; // the hour '0' should be '12'
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      return `${month}/${day}/${year}, ${String(hours).padStart(2, '0')}:${minutes}:${seconds} ${ampm}`;
    } catch (e) {
      return '';
    }
  };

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

    if (previous30Days.length > 0) {
      sections.push({
        period: 'Previous 30 Days',
        chats: previous30Days,
      });
    }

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
    // Clear URL completely first
    router.replace(paths.dashboard.augmentAi.index);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('augmentAiNewChat'));
    }
  };

  const handleAgentCardClick = (agentName: string) => {
    setSelectedAugmentOption(agentName);
    handleToggleOptionChange(agentName);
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
    setHideHistory(agentName === 'Safety' || agentName === 'Asset');
    setAssistantStepsDone(false);
    setAssistantStepsExpanded(false);
    setAssistantStepsDelayComplete(false);
    setLoadingProgress(0);
    setQuestionExpanded(false);
    setShowQuestionMore(false);
    setEditingQuestionId(null);
    setCurrentChatId(null);
    setConversationContext([]);
    setHubInsightResponse('');
    setHubInsightThinking('');
    setHubInsightVisualData(null);
  };

  const openEditQueriesModal = async () => {
    if (!selectedDashboard?.dashboard_id) return;

    setIsLoadingQueries(true);
    try {
      const response = await augmentAiApi.getDashboard(selectedDashboard.dashboard_id);

      if (response && response.dashboard) {
        const queries = response.dashboard.queries || [];
        // Join queries with the marker separator
        const marker = '\n\n# ---- NEXT QUERY ----\n\n';
        const text = queries.join(marker);
        setEditQueriesText(text);
        setShowEditQueriesModal(true);
      } else {
        console.error('Failed to load dashboard queries:', response);
      }
    } catch (error) {
      console.error('Error loading dashboard queries:', error);
    } finally {
      setIsLoadingQueries(false);
    }
  };

  const openEditMappingsModal = async () => {
    if (!selectedDashboard?.dashboard_id) return;

    setIsLoadingMappings(true);
    try {
      const response = await augmentAiApi.getDashboard(selectedDashboard.dashboard_id);

      if (response && response.dashboard) {
        const structure = response.dashboard.structure || { kpis: [], charts: [] };

        // Store the original structure to preserve all fields (including column_mappings)
        const originalStructure = {
          kpis: structure.kpis || [],
          charts: structure.charts || [],
          column_mappings: structure.column_mappings || {},
        };

        // Create a copy for editing (preserve all original fields)
        const editableStructure = {
          kpis: (structure.kpis || []).map((kpi: any) => ({ ...kpi })),
          charts: (structure.charts || []).map((chart: any) => ({ ...chart })),
          column_mappings: structure.column_mappings ? { ...structure.column_mappings } : {},
        };

        // Set column mappings separately for easier editing
        setColumnMappings(editableStructure.column_mappings || {});

        const text = JSON.stringify(editableStructure, null, 2);
        setEditMappingsText(text);
        setEditMappingsStructure(editableStructure);
        setOriginalMappingsStructure(originalStructure);
        setShowEditMappingsModal(true);
      } else {
        console.error('Failed to load dashboard mappings:', response);
      }
    } catch (error) {
      console.error('Error loading dashboard mappings:', error);
    } finally {
      setIsLoadingMappings(false);
    }
  };

  // Helper function to update both structure and JSON text when fields are edited
  const updateMappingsStructure = (newStructure: { kpis: any[]; charts: any[]; column_mappings?: any }) => {
    // Preserve all original fields and only update the editable ones
    const updatedStructure = {
      kpis: (newStructure.kpis || []).map((kpi: any, idx: number) => {
        const originalKpi = originalMappingsStructure.kpis[idx] || {};
        return {
          ...originalKpi, // Preserve all original fields
          ...kpi, // Override with edited values
        };
      }),
      charts: (newStructure.charts || []).map((chart: any, idx: number) => {
        const originalChart = originalMappingsStructure.charts[idx] || {};
        return {
          ...originalChart, // Preserve all original fields (type, data, x_axis, y_axis, query_indices, etc.)
          ...chart, // Override with edited values
        };
      }),
      column_mappings: newStructure.column_mappings || columnMappings || {},
    };
    // Update both state variables
    setEditMappingsStructure(updatedStructure);
    setEditMappingsText(JSON.stringify(updatedStructure, null, 2));
  };

  // Swap functions for reordering KPIs and Charts
  const swapKpiUp = (idx: number) => {
    if (idx === 0) return;
    const newStructure = { ...editMappingsStructure };
    const kpis = [...newStructure.kpis];
    [kpis[idx - 1], kpis[idx]] = [kpis[idx], kpis[idx - 1]];
    newStructure.kpis = kpis;
    updateMappingsStructure(newStructure);
  };

  const swapKpiDown = (idx: number) => {
    const newStructure = { ...editMappingsStructure };
    const kpis = [...editMappingsStructure.kpis];
    if (idx >= kpis.length - 1) return;
    [kpis[idx], kpis[idx + 1]] = [kpis[idx + 1], kpis[idx]];
    newStructure.kpis = kpis;
    updateMappingsStructure(newStructure);
  };

  const swapChartUp = (idx: number) => {
    if (idx === 0) return;
    const newStructure = { ...editMappingsStructure };
    const charts = [...newStructure.charts];
    [charts[idx - 1], charts[idx]] = [charts[idx], charts[idx - 1]];
    newStructure.charts = charts;
    updateMappingsStructure(newStructure);
  };

  const swapChartDown = (idx: number) => {
    const newStructure = { ...editMappingsStructure };
    const charts = [...editMappingsStructure.charts];
    if (idx >= charts.length - 1) return;
    [charts[idx], charts[idx + 1]] = [charts[idx + 1], charts[idx]];
    newStructure.charts = charts;
    updateMappingsStructure(newStructure);
  };

  const saveEditedMappings = async () => {
    if (!selectedDashboard?.dashboard_id) return;

    setIsSavingMappings(true);
    try {
      // Use the structure object directly (from form edits) or parse JSON if user edited raw JSON
      let structure = editMappingsStructure;
      if (editMappingsText && editMappingsText.trim()) {
        try {
          const parsed = JSON.parse(editMappingsText);
          // Merge parsed structure with original to preserve all fields
          structure = {
            kpis: (parsed.kpis || []).map((kpi: any, idx: number) => {
              const originalKpi = originalMappingsStructure.kpis[idx] || {};
              return {
                ...originalKpi, // Preserve all original fields
                ...kpi, // Override with parsed values
              };
            }),
            charts: (parsed.charts || []).map((chart: any, idx: number) => {
              const originalChart = originalMappingsStructure.charts[idx] || {};
              return {
                ...originalChart, // Preserve all original fields (type, data, x_axis, y_axis, query_indices, etc.)
                ...chart, // Override with parsed values
              };
            }),
          };
        } catch (e) {
          // If JSON is invalid but structure object exists, use that
          if (!structure || !structure.kpis || !structure.charts) {
            alert('Invalid JSON format. Please check your mappings.');
            setIsSavingMappings(false);
            return;
          }
        }
      } else {
        // If using structure object, merge with original to ensure all fields are preserved
        structure = {
          kpis: (structure.kpis || []).map((kpi: any, idx: number) => {
            const originalKpi = originalMappingsStructure.kpis[idx] || {};
            return {
              ...originalKpi, // Preserve all original fields
              ...kpi, // Override with edited values
            };
          }),
          charts: (structure.charts || []).map((chart: any, idx: number) => {
            const originalChart = originalMappingsStructure.charts[idx] || {};
            return {
              ...originalChart, // Preserve all original fields
              ...chart, // Override with edited values
            };
          }),
        };
      }

      // Include column_mappings in the structure
      const finalStructure = {
        ...structure,
        column_mappings: columnMappings || structure.column_mappings || {},
      };

      const response = await augmentAiApi.updateDashboardMappings({
        dashboard_id: selectedDashboard.dashboard_id,
        structure: finalStructure,
      });

      // Close modal and clear data
      setShowEditMappingsModal(false);
      setEditMappingsText('');
      setEditMappingsStructure({ kpis: [], charts: [] });
      setOriginalMappingsStructure({ kpis: [], charts: [] });
      setColumnMappings({});
      setJsonEditorExpanded(false);
      setColumnMappingsExpanded(true);

      // Reload dashboard state to show updated mappings (same pattern as saveEditedQueries)
      if (response && response.success) {
        console.log('✅ Mappings updated successfully, reloading dashboard...');
        setIsLoadingDashboardState(true);

        try {
          const state = await augmentAiApi.getDashboardState(selectedDashboard.dashboard_id);
          console.log('📊 Dashboard state reloaded:', state);

          const visualsData = state?.state?.visuals_json || state?.dashboard?.structure || { kpis: [], charts: [] };
          setDashboardState(visualsData);
          setDashboardUpdatedAt(state?.state?.updated_at || null);
        } catch (error) {
          console.error('❌ Error reloading dashboard state:', error);
        } finally {
          setIsLoadingDashboardState(false);
        }
      } else {
        alert(response?.message || 'Failed to save mappings.');
      }
    } catch (error) {
      console.error('Error saving dashboard mappings:', error);
      alert(error instanceof Error ? error.message : 'Failed to save mappings. Please try again.');
    } finally {
      setIsSavingMappings(false);
    }
  };

  const handleRefreshDashboard = async () => {
    if (!selectedDashboard?.dashboard_id) return;

    setIsRefreshingDashboard(true);
    try {
      const response = await augmentAiApi.executeDashboard(selectedDashboard.dashboard_id);

      if (response && response.success) {
        console.log('✅ Dashboard refreshed successfully');

        // Update dashboard state with the new visuals_json from response
        if (response.dashboard && response.dashboard.visuals_json) {
          setDashboardState(response.dashboard.visuals_json);
          // Update timestamp if available in response
          if (response.dashboard.updated_at) {
            setDashboardUpdatedAt(response.dashboard.updated_at);
          } else {
            // Fallback: reload to get updated_at
            try {
              const state = await augmentAiApi.getDashboardState(selectedDashboard.dashboard_id);
              setDashboardUpdatedAt(state?.state?.updated_at || null);
            } catch (error) {
              console.error('❌ Error getting updated_at:', error);
            }
          }
        } else {
          // Fallback: reload dashboard state
          try {
            const state = await augmentAiApi.getDashboardState(selectedDashboard.dashboard_id);
            const visualsData = state?.state?.visuals_json || state?.dashboard?.structure || { kpis: [], charts: [] };
            setDashboardState(visualsData);
            setDashboardUpdatedAt(state?.state?.updated_at || null);
          } catch (error) {
            console.error('❌ Error reloading dashboard state:', error);
          }
        }
      } else {
        alert(response?.message || 'Failed to refresh dashboard.');
      }
    } catch (error) {
      console.error('Error refreshing dashboard:', error);
      alert(error instanceof Error ? error.message : 'Failed to refresh dashboard. Please try again.');
    } finally {
      setIsRefreshingDashboard(false);
    }
  };

  const saveEditedQueries = async () => {
    if (!selectedDashboard?.dashboard_id) return;

    setIsSavingQueries(true);
    try {
      // Split by the marker regex pattern (same as reference code)
      const markerRegex = /\n\s*# ---- NEXT QUERY ----\s*\n/g;
      const parts = editQueriesText
        .split(markerRegex)
        .map(p => p.trim())
        .filter(p => p.length > 0);

      const response = await augmentAiApi.updateDashboardQueries({
        dashboard_id: selectedDashboard.dashboard_id,
        queries: parts,
      });

      // Close modal and clear text
      setShowEditQueriesModal(false);
      setEditQueriesText('');

      // Reload dashboard state to show updated data
      if (response && response.success) {
        setIsLoadingDashboardState(true);

        try {
          const state = await augmentAiApi.getDashboardState(selectedDashboard.dashboard_id);

          const visualsData = state?.state?.visuals_json || state?.dashboard?.structure || { kpis: [], charts: [] };
          setDashboardState(visualsData);
          setDashboardUpdatedAt(state?.state?.updated_at || null);
        } catch (error) {
          console.error('❌ Error reloading dashboard state:', error);
        } finally {
          setIsLoadingDashboardState(false);
        }
      }
    } catch (error) {
      console.error('Error saving dashboard queries:', error);
      // Show error message to the user
      alert(error instanceof Error ? error.message : 'Failed to save queries. Please try again.');
    } finally {
      setIsSavingQueries(false);
    }
  };

  const handleRestoreClick = () => {
    setShowRestoreConfirmModal(true);
  };

  const restoreDashboard = async () => {
    if (!selectedDashboard?.dashboard_id) return;

    setShowRestoreConfirmModal(false);
    setIsRestoringDashboard(true);

    try {
      const response = await augmentAiApi.restoreDashboardState(selectedDashboard.dashboard_id);

      if (response && response.success) {
        showSnackbar('success', response.message || 'Dashboard restored to ground truth state successfully!');

        // Reload dashboard to show restored state
        setIsLoadingDashboardState(true);
        try {
          const state = await augmentAiApi.getDashboardState(selectedDashboard.dashboard_id);
          const visualsData = state?.state?.visuals_json || state?.dashboard?.structure || { kpis: [], charts: [] };
          setDashboardState(visualsData);
          setDashboardUpdatedAt(state?.state?.updated_at || null);
        } catch (error) {
          console.error('❌ Error reloading dashboard state:', error);
        } finally {
          setIsLoadingDashboardState(false);
        }
      } else {
        showSnackbar('error', response?.message || 'Failed to restore dashboard. Please try again.');
      }
    } catch (error) {
      console.error('Error restoring dashboard:', error);
      showSnackbar('error', error instanceof Error ? error.message : 'Error restoring dashboard. Please try again.');
    } finally {
      setIsRestoringDashboard(false);
    }
  };

  const getCleanThinkingText = (thinkingContent: string): string => {
    if (!thinkingContent) return '';
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = thinkingContent;
    const textContent = tempDiv.textContent || tempDiv.innerText || '';
    return textContent
      .replace(/View Thinking Process/g, '')
      .replace(/▶/g, '')
      .replace(/►/g, '')
      .trim();
  };

  // Extract visuals structure from visualData (same as reference code)
  const extractVisualsStructure = (visualData: any): { kpis: any[]; charts: any[] } => {
    // Extract structure without numeric values while preserving the exact shape.
    // Dashboards are always reloaded in Pro+ mode (direct visualization),
    // but the structure (keys, nesting, layout, legend, etc.) must remain identical.
    if (!visualData) {
      return { kpis: [], charts: [] };
    }

    // Deep clone so we never mutate the live visuals object
    const structure = JSON.parse(JSON.stringify(visualData));

    // For KPIs: keep the entire KPI object as-is (including value).
    // The remapping agent will overwrite the value at execution time.
    if (structure.kpis) {
      structure.kpis = structure.kpis.map((kpi: any) => ({ ...(kpi || {}) }));
    }

    // For charts: keep the full chart object, but clear primary data arrays if present.
    // We do NOT change titles, types, axes, layout, legend, or any extra fields.
    if (structure.charts) {
      structure.charts = structure.charts.map((chart: any) => {
        if (!chart || !chart.data) return chart;

        const cloned = { ...chart };
        const data = { ...cloned.data };

        // Common case: { data: { x: [...], y: [...] } }
        if (Array.isArray(data.x) && Array.isArray(data.y)) {
          data.x = [];
          data.y = [];
        }

        cloned.data = data;
        return cloned;
      });
    }

    return structure;
  };

  // Handle Save Dashboard button click
  const handleSaveDashboard = async (category?: string) => {
    // Extract structure from current visuals
    if (!hubInsightVisualData) {
      alert('No visualizations available to save.');
      return;
    }

    try {
      // 1) Always refresh dashboards from backend so we have up-to-date categories
      try {
        const response = await augmentAiApi.listDashboards();

        let dashboardArray: Array<{
          dashboard_id: string;
          dashboard_name: string;
          original_question: string;
          created_at: string;
          category?: string;
        }> = [];

        if (Array.isArray(response)) {
          dashboardArray = response;
        } else if (response && typeof response === 'object') {
          dashboardArray = (response as any).dashboards || (response as any).data || [];
        }

        // Normalize categories: match side-nav logic (use API category or default "General")
        dashboardArray = dashboardArray.map(d => ({
          ...d,
          category: d.category && d.category.trim() !== '' ? d.category : 'General',
        }));

        setDashboards(dashboardArray);
      } catch (fetchError) {
        console.error('Error fetching dashboards for categories:', fetchError);
        // Continue; we can still allow saving even if categories fail to load
      }

      // 2) Prepare current visuals structure for saving
      const structure = extractVisualsStructure(hubInsightVisualData);
      setCurrentVisualsStructure(structure);

      // 3) Decide initial category selection for the modal
      if (category) {
        // Category explicitly provided (e.g., from side nav or menu)
        setSelectedCategory(category);
        setCategoryName('');
        setIsNewCategoryMode(false);
      } else {
        // No category provided - derive from dashboards list we just fetched
        const categories = Array.from(
          new Set(
            dashboards.map(d => {
              const apiCategory = d.category;
              return apiCategory && apiCategory.trim() !== '' ? apiCategory : 'General';
            })
          )
        );

        if (categories.includes('General')) {
          setSelectedCategory('General');
          setCategoryName('');
          setIsNewCategoryMode(false);
        } else if (categories.length > 0) {
          const sorted = [...categories].sort((a, b) => a.localeCompare(b));
          setSelectedCategory(sorted[0]);
          setCategoryName('');
          setIsNewCategoryMode(false);
        } else {
          // No existing categories – fall back to "New Category" mode
          setSelectedCategory(null);
          setCategoryName('');
          setIsNewCategoryMode(true);
        }
      }

      setDashboardName('');
      setShowSaveDashboardModal(true);
    } catch (error) {
      console.error('Error preparing dashboard for save:', error);
      alert('Error preparing dashboard for save. Please try again.');
    }
  };

  // Confirm Save Dashboard
  const confirmSaveDashboard = async () => {
    if (!dashboardName.trim()) {
      alert('Please enter a dashboard name.');
      return;
    }

    // Require either selected category or new category name
    if (!selectedCategory && !categoryName.trim()) {
      alert('Please select or create a category.');
      return;
    }

    if (!currentChatId) {
      alert('No active chat found. Please start a conversation first.');
      return;
    }

    if (!hubInsightVisualData) {
      alert('No visualizations available to save.');
      return;
    }

    setIsSavingDashboard(true);

    try {
      const structure = currentVisualsStructure || extractVisualsStructure(hubInsightVisualData);

      // Determine the category to use
      // If in new category mode, use the categoryName value; otherwise use selectedCategory
      const finalCategory = isNewCategoryMode ? categoryName.trim() : selectedCategory || categoryName.trim();

      const response = await augmentAiApi.saveDashboard({
        dashboard_name: dashboardName,
        category: finalCategory || null,
        chat_id: currentChatId,
        original_question: submittedQuery || 'Dashboard',
        structure: structure,
        visuals_json: hubInsightVisualData, // Send full visuals for initial state
        queries: null, // Optional: backend will use in-memory session queries if not provided
      });

      if (response && response.success) {
        showSnackbar('success', 'Dashboard saved successfully!');
        setShowSaveDashboardModal(false);
        // Reset form back to default state
        setDashboardName('');
        setCategoryName('');
        setSelectedCategory(null);
        setIsNewCategoryMode(false);
        setCurrentVisualsStructure(null);

        // Refresh dashboards if in dashboard mode
        if (isDashboardMode) {
          const fetchDashboards = async () => {
            try {
              const dashResponse = await augmentAiApi.listDashboards();
              let dashboardArray: Array<{ dashboard_id: string; dashboard_name: string; original_question: string; created_at: string; category?: string }> =
                [];

              if (Array.isArray(dashResponse)) {
                dashboardArray = dashResponse;
              } else if (dashResponse && typeof dashResponse === 'object') {
                dashboardArray = (dashResponse as any).dashboards || (dashResponse as any).data || [];
              }

              dashboardArray = dashboardArray.map(dashboard => {
                // Only use category from API, default to "General" if not provided
                return {
                  ...dashboard,
                  category: dashboard.category || 'General', // Only use API category, default to "General" if not provided
                };
              });

              setDashboards(dashboardArray);
            } catch (error) {
              console.error('Error refreshing dashboards:', error);
            }
          };
          fetchDashboards();
        }
      } else {
        alert(response?.message || 'Failed to save dashboard.');
      }
    } catch (error) {
      console.error('Error saving dashboard:', error);
      alert(error instanceof Error ? error.message : 'Error saving dashboard. Please try again.');
    } finally {
      setIsSavingDashboard(false);
    }
  };

  const isMobileScreen = useMediaQuery('(max-width: 600px)');
  const [bookmarkDialogOpen, setBookmarkDialogOpen] = useState<boolean>(false);
  const [bookmarkSearchQuery, setBookmarkSearchQuery] = useState<string>('');
  const [bookmarkChatHistory, setBookmarkChatHistory] = useState<Array<{ chat_id: string; title: string; timestamp: string; pinned: boolean | string | null }>>(
    []
  );
  const [isLoadingBookmarkHistory, setIsLoadingBookmarkHistory] = useState<boolean>(false);

  useEffect(() => {
    if (bookmarkDialogOpen) {
      const fetchPinnedChatHistory = async () => {
        try {
          setIsLoadingBookmarkHistory(true);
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
                      : 'Athenahub';
          console.log(`📋 Bookmark dialog: Fetching pinned chat history for model: ${model}`);

          const response = await augmentAiApi.getChatHistory({
            model: model,
            limit: 100,
            summary: true,
          });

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

  const groupedBookmarkChatHistory = useMemo(() => {
    const chatsWithStringPinned = bookmarkChatHistory.map(chat => ({
      ...chat,
      pinned: chat.pinned === true ? 'true' : chat.pinned || null,
    }));
    return groupChatsByPeriod(chatsWithStringPinned);
  }, [bookmarkChatHistory]);

  const filteredBookmarkChatHistory = useMemo(() => {
    if (!bookmarkSearchQuery.trim()) {
      return groupedBookmarkChatHistory;
    }

    const query = bookmarkSearchQuery.toLowerCase();
    return groupedBookmarkChatHistory
      .map(section => ({
        period: section.period,
        chats: section.chats.filter(chat => chat.title.toLowerCase().includes(query)),
      }))
      .filter(section => section.chats.length > 0);
  }, [bookmarkSearchQuery, groupedBookmarkChatHistory]);

  const isFirstQuestion = conversationHistory.length === 0 && submittedQuery !== '';

  const getActiveQuestionText = (): string => {
    const questionId = activeQuestionId || (submittedQuery ? 'first' : null);

    if (!questionId) return '';
    if (questionId === 'first') {
      return submittedQuery || '';
    }
    const activeItem = conversationHistory.find(item => item.id === questionId);
    return activeItem?.query || submittedQuery || '';
  };

  const getScrollableElement = (): HTMLElement | null => {
    if (firstResponseRef.current) {
      const scrollElement = firstResponseRef.current.closest('.simplebar-content-wrapper') as HTMLElement;
      if (scrollElement) return scrollElement;
    }
    const scrollElement = document.querySelector('.simplebar-content-wrapper') as HTMLElement;
    return scrollElement;
  };

  const allSuggestions = useMemo(() => {
    if (toggleOption === 'Hub') {
      return [
        'How do I configure asset categories within the platform?',
        'How do I add part definitions to asset records?',
        'What are the steps to manage and configure asset statuses, including transitions and access permissions?',
        'How can I create and assign tasks in the Task Management system?',
        'How do I track task statuses, approvals, and manage task details and comments?',
        'What are the steps to create a new work order in the Work Order Listing Page?',
      ];
    } else if (toggleOption === 'Resource Intelligence') {
      return [
        "What are INA's main business segments and their performance?",
        'How is INA addressing environmental challenges in its operations?',
        "How did INA's E&P, Refining & Marketing, and Retail segments perform from 2022–2024, and which is most vulnerable to margin erosion vs best positioned for EBITDA growth in the next two years?",
        "Which of INA's major CAPEX projects (Rijeka upgrade, solar, geothermal, hydrogen, biomethane) are likely to become cash-positive within five years, and which are strategic but lower-return?",
        'How have EU regulations (windfall tax, carbon costs, CSRD, fuel caps) affected INA since 2022, and which risk-mitigation strategies would best protect profitability under different regulatory scenarios?',
      ];
    } else if (toggleOption === 'Market Pulse') {
      return [
        'What are our major credit and market risk exposures?',
        'How effective have our hedging strategies been in mitigating financial risks?',
        'What market share trends can we observe from our financial data?',
        'How has our net income margin evolved over the past three years?',
        'Which Podravka segment has led profitability in the past 2–3 years, and which offers the most margin-upside ahead?',
        "Which packaging and raw materials have driven Podravka's gross-margin pressure over the last eight quarters, and how can costs be stabilized next year?",
      ];
    } else if (toggleOption === 'Mesec - CDD') {
      return [
        'What are the key compliance requirements for customer due diligence?',
        'How can we improve our KYC processes?',
        'What are the latest regulatory updates affecting our CDD procedures?',
        'Which customer segments require enhanced due diligence?',
        'What are the common red flags in customer transactions?',
        'How can we streamline our customer onboarding while maintaining compliance?',
      ];
    } else if (toggleOption === 'Portfolio Compass') {
      return [
        'How sustainable is the dividend policy of €1.20 per share given the financial performance?',
        'How concerning is the increase in net debt from €150.7 million to €193.4 million?',
        "How does the current ratio decline from 1.4 to 1.2 impact the company's liquidity position?",
        'How have rising coffee and cocoa prices affected our gross margins and which product lines were hit hardest over the past two years?',
        'What strategies (hedging, reformulation, pricing) could best offset rising coffee and cocoa costs based on our financial data?',
        'How does our exposure to coffee and cocoa price volatility compare with industry peers, and what do our financials reveal about relative impact?',
        'If coffee and cocoa prices rise another 15% next year, how would this affect profitability and which business units need contingency plans?',
      ];
    } else {
      // Default to Insight questions
      return [
        'Which assets are likely to fail in the next six months?',
        'Generate a comprehensive performance report for each installation vendor by year.',
        'Provide comprehensive report on assets for year 2022-2023.',
        'Which teams have installed assets with the highest installer experience across all regions?',
        'Which assets require our attention based on their status and fault date?',
        'Identify installers with the highest number of asset failures',
        'How many assets are currently marked as Inventory, Faulty, RMA, In Transit, Scrap, Consumable?',
      ];
    }
  }, [toggleOption]);

  const filteredSuggestions = useMemo(() => {
    if (!searchInput.trim()) {
      return [];
    }
    const query = searchInput.toLowerCase().trim();
    return allSuggestions.filter(suggestion => suggestion.toLowerCase().includes(query));
  }, [searchInput, allSuggestions]);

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

  const [sidebarExpanded, setSidebarExpanded] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('augmentAiSidebarExpanded');
      return stored ? JSON.parse(stored) : true;
    }
    return true;
  });

  useEffect(() => {
    const checkAndEstablishSession = async () => {
      try {
        const authStore = localStorage.getItem('auth-store');
        const jwtToken = JSON.parse(authStore || '{}').state?.token;

        if (jwtToken) {
          console.log('🔑 JWT token preview:', jwtToken.substring(0, 50) + '...');
        }

        let sessionData: any = { authenticated: false };
        try {
          sessionData = await augmentAiApi.checkSession();
          console.log('📊 Session data received:', sessionData);
        } catch (sessionError) {}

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
  }, []);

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

  useEffect(() => {
    conversationHistoryRef.current = conversationHistory;
  }, [conversationHistory]);

  useEffect(() => {
    shouldStartStreamingRef.current = shouldStartStreaming;
  }, [shouldStartStreaming]);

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

  useEffect(() => {
    const holdTime = 3000;
    const animationDuration = 800;

    const moveCarousel = () => {
      if (!carouselTrackRef.current) return;

      setCarouselIndex(prevIndex => {
        const nextIndex = prevIndex + 1;

        if (nextIndex >= carouselTexts.length) {
          setTimeout(() => {
            if (carouselTrackRef.current) {
              carouselTrackRef.current.style.transition = 'none';
              carouselTrackRef.current.style.transform = 'translateY(0)';

              setTimeout(() => {
                if (carouselTrackRef.current) {
                  carouselTrackRef.current.style.transition = `transform ${animationDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
                }
                setCarouselIndex(0);
              }, 50);
            }
          }, animationDuration);
          return carouselTexts.length;
        }

        return nextIndex;
      });
    };

    const interval = setInterval(moveCarousel, holdTime);
    return () => clearInterval(interval);
  }, [carouselTexts.length]);

  useEffect(() => {
    if (!carouselTrackRef.current) return;
    const itemHeight = 60;
    const animationDuration = 600;

    if (!carouselTrackRef.current.style.transition || carouselTrackRef.current.style.transition === 'none') {
      carouselTrackRef.current.style.transition = `transform ${animationDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
    }

    carouselTrackRef.current.style.transform = `translateY(-${carouselIndex * itemHeight}px)`;
  }, [carouselIndex]);

  // Dashboard carousel animation
  useEffect(() => {
    const holdTime = 3000;
    const animationDuration = 800;

    const moveCarousel = () => {
      if (!dashboardCarouselTrackRef.current) return;

      setDashboardCarouselIndex(prevIndex => {
        const nextIndex = prevIndex + 1;

        if (nextIndex >= dashboardCarouselTexts.length) {
          setTimeout(() => {
            if (dashboardCarouselTrackRef.current) {
              dashboardCarouselTrackRef.current.style.transition = 'none';
              dashboardCarouselTrackRef.current.style.transform = 'translateY(0)';

              setTimeout(() => {
                if (dashboardCarouselTrackRef.current) {
                  dashboardCarouselTrackRef.current.style.transition = `transform ${animationDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
                }
                setDashboardCarouselIndex(0);
              }, 50);
            }
          }, animationDuration);
          return dashboardCarouselTexts.length;
        }

        return nextIndex;
      });
    };

    const interval = setInterval(moveCarousel, holdTime);
    return () => clearInterval(interval);
  }, [dashboardCarouselTexts.length]);

  useEffect(() => {
    if (!dashboardCarouselTrackRef.current) return;
    const itemHeight = 60;
    const animationDuration = 600;

    if (!dashboardCarouselTrackRef.current.style.transition || dashboardCarouselTrackRef.current.style.transition === 'none') {
      dashboardCarouselTrackRef.current.style.transition = `transform ${animationDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`;
    }

    dashboardCarouselTrackRef.current.style.transform = `translateY(-${dashboardCarouselIndex * itemHeight}px)`;
  }, [dashboardCarouselIndex]);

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

  const typingItemsString = useMemo(
    () => JSON.stringify(conversationHistory.filter(item => item.shouldStart).map(item => ({ id: item.id, shouldStart: item.shouldStart }))),
    [conversationHistory.map(item => `${item.id}:${item.shouldStart}`).join(',')]
  );

  useEffect(() => {
    let scrollInterval: NodeJS.Timeout | null = null;
    let targetRef: HTMLDivElement | null = null;
    let estimatedDuration = 0;
    let startTime = 0;
    let targetId: string | null = null;

    const typingItems = conversationHistoryRef.current.filter(item => item.shouldStart);

    if (typingItems.length > 0) {
      const lastTypingItem = typingItems[typingItems.length - 1];
      targetRef = conversationRefs.current[lastTypingItem.id];
      targetId = lastTypingItem.id;

      if (targetRef) {
        estimatedDuration = (lastTypingItem.response.length / 2) * 12;
        startTime = Date.now();

        setTimeout(() => {
          if (targetRef) {
            targetRef.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 100);

        scrollInterval = setInterval(() => {
          const elapsed = Date.now() - startTime;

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

          const currentItem = conversationHistoryRef.current.find(item => item.id === targetId);
          if (!currentItem || !currentItem.shouldStart || !targetRef) {
            if (scrollInterval) {
              clearInterval(scrollInterval);
              scrollInterval = null;
            }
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

          if (targetRef) {
            targetRef.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 100);
      }
    } else if (shouldStartStreaming && fullResponse && firstResponseRef.current) {
      targetRef = firstResponseRef.current;
      estimatedDuration = (fullResponse.length / 2) * 12;
      startTime = Date.now();

      setTimeout(() => {
        if (targetRef) {
          targetRef.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);

      scrollInterval = setInterval(() => {
        const elapsed = Date.now() - startTime;

        if (elapsed >= estimatedDuration) {
          if (scrollInterval) {
            clearInterval(scrollInterval);
            scrollInterval = null;
          }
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

        if (!shouldStartStreamingRef.current || !targetRef) {
          if (scrollInterval) {
            clearInterval(scrollInterval);
            scrollInterval = null;
          }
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

        if (targetRef) {
          targetRef.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 100);
    }

    return () => {
      if (scrollInterval) {
        clearInterval(scrollInterval);
      }
    };
  }, [typingItemsString, submittedQuery, shouldStartStreaming, fullResponse]);

  useEffect(() => {
    if (questionTextRef.current && submittedQuery) {
      const timeoutId = setTimeout(() => {
        const element = questionTextRef.current;
        if (!element) return;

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

        clone.style.webkitLineClamp = '1';
        clone.style.overflow = 'hidden';
        const singleLineHeight = clone.scrollHeight;

        clone.style.webkitLineClamp = '2';
        const clampedHeight = clone.scrollHeight;

        document.body.removeChild(clone);

        setQuestionHasMultipleLines(fullHeight > singleLineHeight + 2);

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

  // Check truncation for history items
  useEffect(() => {
    const timeoutIds: NodeJS.Timeout[] = [];

    conversationHistory.forEach(item => {
      const element = historyQuestionTextRefs.current[item.id];
      if (element && item.query) {
        const timeoutId = setTimeout(() => {
          const currentElement = historyQuestionTextRefs.current[item.id];
          if (!currentElement) return;

          const clone = currentElement.cloneNode(true) as HTMLElement;
          clone.style.position = 'absolute';
          clone.style.visibility = 'hidden';
          clone.style.height = 'auto';
          clone.style.width = currentElement.offsetWidth + 'px';
          clone.style.webkitLineClamp = 'unset';
          clone.style.overflow = 'visible';
          clone.style.display = '-webkit-box';
          clone.style.webkitBoxOrient = 'vertical';
          clone.style.whiteSpace = 'normal';
          document.body.appendChild(clone);

          const fullHeight = clone.scrollHeight;

          clone.style.webkitLineClamp = '2';
          clone.style.overflow = 'hidden';
          const clampedHeight = clone.scrollHeight;

          document.body.removeChild(clone);

          const needsTruncation = fullHeight > clampedHeight + 2;

          setConversationHistory(prev =>
            prev.map(prevItem =>
              prevItem.id === item.id
                ? {
                    ...prevItem,
                    showQuestionMore: needsTruncation && !(prevItem.questionExpanded ?? false),
                  }
                : prevItem
            )
          );
        }, 100);

        timeoutIds.push(timeoutId);
      }
    });

    return () => {
      timeoutIds.forEach(id => clearTimeout(id));
    };
  }, [conversationHistory.map(item => `${item.id}:${item.query}`).join(',')]);

  useEffect(() => {
    if (!assistantStepsDelayComplete && submittedQuery) {
      console.log('⏳ Starting progress bar - submittedQuery:', submittedQuery, 'toggleOption:', toggleOption);
      const delayDuration = 1000;
      const intervalDuration = 50;
      const totalSteps = delayDuration / intervalDuration;
      let currentStep = 0;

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

            const baseUrl = augmentAiApi.getBaseUrl();
            const imagePath = `/UI/static/results/results_${fileName}`;
            const fullImageUrl = `${baseUrl}${imagePath}`;
            console.log('✅ Setting analyzed image URL:', fullImageUrl);
            setSafetyAnalyzedImage(fullImageUrl);

            const reader = new FileReader();
            reader.onload = e => {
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
  }, [assistantStepsDelayComplete, toggleOption, files]);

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

            const processedImage = resultImagePath.split(/[\\/]/).pop() || '';
            const baseUrl = augmentAiApi.getBaseUrl();
            const imagePath = `/UI/static/results/${processedImage}`;
            const fullImageUrl = `${baseUrl}${imagePath}`;
            console.log('✅ Setting analyzed image URL:', fullImageUrl);
            setAssetAnalyzedImage(fullImageUrl);

            const reader = new FileReader();
            reader.onload = e => {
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
  }, [assistantStepsDelayComplete, toggleOption, files]);

  useEffect(() => {
    const handleNewChat = () => {
      // Clear all state completely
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
      setShowSuggestions(false);

      setAssistantStepsDone(false);
      setAssistantStepsExpanded(false);
      setAssistantStepsDelayComplete(false);
      setLoadingProgress(0);
      progressBarStartTimeRef.current = null;

      setCurrentChatId(null);
      setConversationContext([]);
      setIsViewingLoadedHistory(false);
      setIsDashboardMode(false);
      setSelectedDashboard(null);
      setDashboardState(null);
      setIsLoadingDashboardState(false);

      // Close any open menus
      setAugmentMenuAnchorEl(null);

      // Clear URL to ensure clean state
      router.replace(paths.dashboard.augmentAi.index);

      console.log('🆕 New Chat: Reset all state and cleared URL');
    };
    window.addEventListener('augmentAiNewChat', handleNewChat);
    return () => {
      window.removeEventListener('augmentAiNewChat', handleNewChat);
    };
  }, []);

  useEffect(() => {
    const handleSearchDialog = () => {
      if (isModuleWithAPI(toggleOption)) {
        setSearchDialogOpen(true);
      }
    };
    window.addEventListener('augmentAiSearchDialog', handleSearchDialog);
    return () => {
      window.removeEventListener('augmentAiSearchDialog', handleSearchDialog);
    };
  }, [toggleOption]);

  useEffect(() => {
    const handleBookmarkDialog = () => {
      setBookmarkDialogOpen(true);
    };
    window.addEventListener('augmentAiOpenBookmarkDialog', handleBookmarkDialog);
    return () => {
      window.removeEventListener('augmentAiOpenBookmarkDialog', handleBookmarkDialog);
    };
  }, []);

  useEffect(() => {
    const handleShowDashboard = () => {
      setIsDashboardMode(true);
      setViewMode('prompt'); // Use 'prompt' mode to show dashboard view
      setBannerVisible(false);
      setAugmentMenuAnchorEl(null); // Close menu
      setSelectedCategoryFilter(null); // Clear category filter when showing all dashboards

      // Clear selected dashboard to show the list view
      setSelectedDashboard(null);
      setDashboardState(null);
      setDashboardUpdatedAt(null);

      // Dispatch event to clear selected dashboard in side nav
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('augmentAiClearSelectedDashboard'));
      }

      // Clear URL parameters to remove dashboard_id
      router.replace(paths.dashboard.augmentAi.index, { scroll: false });
    };

    const handleLoadDashboard = async (event: Event) => {
      const customEvent = event as CustomEvent<{
        dashboard_id: string;
        dashboard_name: string;
      }>;
      const { dashboard_id, dashboard_name } = customEvent.detail;

      // Close any open menus
      setAugmentMenuAnchorEl(null);

      try {
        setIsLoadingDashboardState(true);
        setSelectedDashboard({ dashboard_id, dashboard_name });
        setIsDashboardMode(true);
        setViewMode('prompt'); // Use 'prompt' mode to show dashboard view
        setBannerVisible(false);
        setDashboardState(null);

        // Clear chat-related states to ensure dashboard view is shown
        setIsViewingLoadedHistory(false);
        setConversationHistory([]);
        setSearchInput('');
        setBottomInput('');
        setFiles([]);
        setSubmittedQuery('');
        setFullResponse('');
        setShouldStartStreaming(false);
        setActiveTab('response');
        setHideHistory(false);
        setAssistantStepsDone(true);
        setAssistantStepsExpanded(false);
        setAssistantStepsDelayComplete(true);
        setLoadingProgress(0);
        setQuestionExpanded(false);
        setShowQuestionMore(false);
        setEditingQuestionId(null);
        setCurrentChatId(null);

        console.log('📊 Loading dashboard state for:', dashboard_id);
        const state = await augmentAiApi.getDashboardState(dashboard_id);
        console.log('📊 Dashboard state loaded:', state);

        // Extract visuals_json from state - prioritize state.visuals_json, fallback to dashboard.structure
        const visualsData = state?.state?.visuals_json || state?.dashboard?.structure || { kpis: [], charts: [] };
        console.log('📊 Extracted visuals data:', visualsData);
        console.log('📊 KPIs count:', visualsData?.kpis?.length || 0);
        console.log('📊 Charts count:', visualsData?.charts?.length || 0);
        setDashboardState(visualsData);
        setDashboardUpdatedAt(state?.state?.updated_at || null);

        // Update URL with dashboard_id (same pattern as chat)
        const newUrl = `${paths.dashboard.augmentAi.index}?dashboard_id=${encodeURIComponent(dashboard_id)}`;
        router.replace(newUrl, { scroll: false });

        // Mark initial mount as complete after loading dashboard
        if (isInitialMountRef.current) {
          isInitialMountRef.current = false;
        }
      } catch (error) {
        console.error('❌ Error loading dashboard state:', error);
        setDashboardState(null);
      } finally {
        setIsLoadingDashboardState(false);
      }
    };

    const handleFilterCategory = (event: Event) => {
      const customEvent = event as CustomEvent<{ category: string | null }>;
      const category = customEvent.detail?.category || null;
      console.log('📊 Main page: Category filter changed to:', category);
      setSelectedCategoryFilter(category);
    };

    const handleSaveDashboardFromSideNav = (event: Event) => {
      const customEvent = event as CustomEvent<{ category: string | null }>;
      const category = customEvent.detail?.category || null;
      console.log('📊 Main page: Save dashboard requested from side nav with category:', category);

      // If category is null, it means "New Dashboard" was clicked - show category dialog
      if (category === null) {
        setShowNewDashboardCategoryDialog(true);
        setNewDashboardCategoryName('');
      } else {
        // Existing category selected - use the save dashboard flow
        handleSaveDashboard(category || undefined);
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('augmentAiShowDashboard', handleShowDashboard);
      window.addEventListener('augmentAiLoadDashboard', handleLoadDashboard);
      window.addEventListener('augmentAiFilterCategory', handleFilterCategory);
      window.addEventListener('augmentAiSaveDashboard', handleSaveDashboardFromSideNav);

      return () => {
        window.removeEventListener('augmentAiShowDashboard', handleShowDashboard);
        window.removeEventListener('augmentAiLoadDashboard', handleLoadDashboard);
        window.removeEventListener('augmentAiFilterCategory', handleFilterCategory);
        window.removeEventListener('augmentAiSaveDashboard', handleSaveDashboardFromSideNav);
      };
    }
  }, []);

  // Fetch dashboards when in dashboard mode and no dashboard is selected
  useEffect(() => {
    const fetchDashboards = async () => {
      if (isDashboardMode && !selectedDashboard) {
        try {
          setIsLoadingDashboards(true);
          const response = await augmentAiApi.listDashboards();

          let dashboardArray: Array<{ dashboard_id: string; dashboard_name: string; original_question: string; created_at: string; category?: string }> = [];

          if (Array.isArray(response)) {
            dashboardArray = response;
          } else if (response && typeof response === 'object') {
            dashboardArray = (response as any).dashboards || (response as any).data || [];
          }

          // Assign categories to dashboards - only use API category, default to "General" if not provided or null
          dashboardArray = dashboardArray.map(dashboard => {
            // Use category from API if available and not null/empty, otherwise default to "General"
            const apiCategory = dashboard.category;
            return {
              ...dashboard,
              category: apiCategory && apiCategory.trim() !== '' ? apiCategory : 'General', // Only use API category if valid, default to "General"
            };
          });

          setDashboards(dashboardArray);
        } catch (error) {
          console.error('❌ Error fetching dashboards:', error);
          setDashboards([]);
        } finally {
          setIsLoadingDashboards(false);
        }
      }
    };

    fetchDashboards();
  }, [isDashboardMode, selectedDashboard]);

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

        setIsLoadingChatDetails(true);
        setIsDashboardMode(false);
        setSelectedDashboard(null);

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
        setIsViewingLoadedHistory(true);

        const chatDetails = await augmentAiApi.getChatDetails({
          chat_id,
          model,
        });

        const isInsight = model === 'Athena Insight';
        const isPortfolioCompass = model === 'Portfolio Compass';
        const isResourceIntelligence = model === 'Resource Intelligence';
        const isMarketPulse = model === 'Market Pulse';
        const isMesecCDD = model === 'Mesec - CDD';
        setCurrentChatId(chat_id);

        let newToggleOption = 'Hub';
        if (isInsight) {
          newToggleOption = 'Insight';
        } else if (isPortfolioCompass) {
          newToggleOption = 'Portfolio Compass';
        } else if (isResourceIntelligence) {
          newToggleOption = 'Resource Intelligence';
        } else if (isMarketPulse) {
          newToggleOption = 'Market Pulse';
        } else if (isMesecCDD) {
          newToggleOption = 'Mesec - CDD';
        }

        setToggleOption(newToggleOption);
        if (typeof window !== 'undefined') {
          localStorage.setItem('augmentAiToggleOption', newToggleOption);
        }

        const optionMap: { [key: string]: string } = {
          Insight: 'Augment: Insight',
          Hub: 'Augment: Hub',
          Safety: 'Safety',
          Asset: 'Assets',
          'Portfolio Compass': 'Portfolio Compass',
          'Resource Intelligence': 'Resource Intelligence',
          'Market Pulse': 'Market Pulse',
          'Mesec - CDD': 'Mesec - CDD',
        };
        setSelectedAugmentOption(optionMap[newToggleOption] || `Augment: ${newToggleOption}`);

        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('augmentAiToggleOptionChanged', {
              detail: { toggleOption: newToggleOption },
            })
          );
        }

        setViewMode('results');

        const moduleParam =
          newToggleOption === 'Insight'
            ? 'Athena Insight'
            : newToggleOption === 'Portfolio Compass'
              ? 'Portfolio Compass'
              : newToggleOption === 'Resource Intelligence'
                ? 'Resource Intelligence'
                : newToggleOption === 'Market Pulse'
                  ? 'Market Pulse'
                  : newToggleOption === 'Mesec - CDD'
                    ? 'Mesec - CDD'
                    : 'Athenahub';
        const newUrl = `${paths.dashboard.augmentAi.index}?chat_id=${encodeURIComponent(chat_id)}&module=${encodeURIComponent(moduleParam)}`;
        router.replace(newUrl, { scroll: false });

        // Mark initial mount as complete after loading chat
        if (isInitialMountRef.current) {
          isInitialMountRef.current = false;
        }

        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('augmentAiActiveChatChanged', {
              detail: { chat_id },
            })
          );
        }

        if (chatDetails.messages && Array.isArray(chatDetails.messages)) {
          const parsedHistory = chatDetails.messages.map((msg: any, index: number) => {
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
              thinkingContent: undefined,
              visualData: visualData,
            };
          });

          setConversationHistory(parsedHistory);

          const contextMessages = parsedHistory.flatMap((item: any) => [
            { role: 'user', content: item.query },
            { role: 'assistant', content: item.response },
          ]);
          setConversationContext(contextMessages);
        }
      } catch (error: any) {
        // console.error('❌ Error loading chat details:', error);
        if (error?.status === 404) {
          showSnackbar('error', 'Chat not found.');
          setViewMode('prompt');
          router.replace(paths.dashboard.augmentAi.index);

          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('augmentAiNewChat'));
          }
          return;
        }
      } finally {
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

  useEffect(() => {
    const chatId = searchParams.get('chat_id');
    const moduleParam = searchParams.get('module');
    const dashboardId = searchParams.get('dashboard_id');

    // Only handle URL parameters on initial mount (page refresh)
    // Direct clicks use event handlers, not this useEffect
    const isInitialMount = isInitialMountRef.current;
    if (!isInitialMount) {
      return;
    }

    // Handle dashboard_id from URL (page refresh only)
    if (dashboardId) {
      // Don't load if already loading
      if (isLoadingDashboardState) {
        return;
      }

      // Don't load if it's the same dashboard
      if (dashboardId === selectedDashboard?.dashboard_id) {
        return;
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('augmentAiLoadDashboard', {
            detail: {
              dashboard_id: dashboardId,
              dashboard_name: '',
            },
          })
        );
      }
      return;
    }

    // Handle chat_id from URL (page refresh only)
    if (!chatId || !moduleParam) {
      // Mark initial mount as complete if no URL params
      isInitialMountRef.current = false;
      return;
    }

    // Don't load if already loading
    if (isLoadingChatDetails) {
      return;
    }

    // Don't load if it's the same chat
    if (chatId === currentChatId) {
      return;
    }

    const modelMap: { [key: string]: string } = {
      'Athena Insight': 'Athena Insight',
      Athenahub: 'Athenahub',
      'Portfolio Compass': 'Portfolio Compass',
      'Resource Intelligence': 'Resource Intelligence',
      'Market Pulse': 'Market Pulse',
      'Mesec - CDD': 'Mesec - CDD',
    };
    const model = modelMap[moduleParam] || moduleParam;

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

    // Mark initial mount as complete after dispatching event
    isInitialMountRef.current = false;
  }, [searchParams.toString(), isLoadingDashboardState, selectedDashboard, isLoadingChatDetails, currentChatId]);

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

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchorEl(null);
  };

  const handleMenuItemClick = (option: string) => {
    handleMenuClose();
    console.log('Selected:', option);
  };

  const handleAugmentMenuClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    setAugmentMenuAnchorEl(event.currentTarget);
  };

  const handleAugmentMenuClose = () => {
    setAugmentMenuAnchorEl(null);
  };

  const handleAugmentMenuItemClick = (option: string) => {
    setSelectedAugmentOption(option);
    handleAugmentMenuClose();

    setSearchInput('');
    setBottomInput('');

    const menuToToggleMap: { [key: string]: string } = {
      'Augment: Hub': 'Hub',
      'Augment: Insight': 'Insight',
      Safety: 'Safety',
      Assets: 'Asset',
      'Portfolio Compass': 'Portfolio Compass',
      'Resource Intelligence': 'Resource Intelligence',
      'Market Pulse': 'Market Pulse',
      'Mesec - CDD': 'Mesec - CDD',
    };
    const toggleValue = menuToToggleMap[option] || option.replace('Augment: ', '');
    handleToggleOptionChange(toggleValue);

    const moduleOptions = ['Augment: Hub', 'Augment: Insight', 'Safety', 'Asset', 'Portfolio Compass', 'Resource Intelligence', 'Market Pulse', 'Mesec - CDD'];
    if (viewMode === 'results' && moduleOptions.includes(option)) {
      setViewMode('prompt');
    }

    console.log('Selected:', option);
  };

  const handleFileDrop = (acceptedFiles: File[]) => {
    setFiles(acceptedFiles);
    if ((toggleOption === 'Safety' || toggleOption === 'Asset') && acceptedFiles.length > 0) {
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
      setHideHistory(true);
      setShouldStartStreaming(false);
      setFullResponse('');
      setAssistantStepsDone(false);
      setAssistantStepsExpanded(true);
      setAssistantStepsDelayComplete(false);
      assistantCompletedRef.current = false; // Reset when new question is asked
      setLoadingProgress(0);
      setQuestionExpanded(false);
      progressBarStartTimeRef.current = null;

      if (toggleOption === 'Safety') {
        setSafetyResults(null);
        setSafetyImagePreview(null);
        setSafetyAnalyzedImage(null);
        setSafetyFilename('');
        setIsProcessingSafety(false);
      }

      if (toggleOption === 'Asset') {
        setAssetResults(null);
        setAssetImagePreview(null);
        setAssetAnalyzedImage(null);
        setAssetFilename('');
        setIsProcessingAsset(false);
      }

      setTimeout(() => {
        setSelectedAugmentOption(toggleOption);
        const query =
          toggleOption === 'Safety'
            ? 'Safety Equipment Detection'
            : toggleOption === 'Asset'
              ? 'Intelligent Asset Analysis'
              : `File upload: ${acceptedFiles.map(f => f.name).join(', ')}`;
        console.log('🔍 Setting submittedQuery:', query);
        assistantCompletedRef.current = false; // Reset when new question is asked
        setSubmittedQuery(query);
        setViewMode('results');
        setActiveTab('response');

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
            <Stack
              direction='row'
              alignItems='center'
              gap={1}
              justifyContent='space-between'
              sx={{
                flexWrap: 'nowrap',
                width: '100%',
                '@media (max-width: 600px)': {
                  gap: 0.5,
                },
              }}
            >
              {!isMobileScreen && (
                <Stack direction='row' alignItems='center' gap={0.5} flexShrink={0}>
                  <IconButton
                    onClick={handleSidebarToggle}
                    sx={{
                      color: theme.palette.mode === 'dark' ? 'common.white' : theme.palette.grey[400],
                      flexShrink: 0,
                      // transform: sidebarExpanded ? 'rotate(0deg)' : 'rotate(180deg)',
                    }}
                    size='small'
                  >
                    <LiPanelLeft color={theme.palette.mode === 'dark' ? '#FFFFFF' : theme.palette.grey[400]} width={24} height={24} />
                  </IconButton>
                </Stack>
              )}
              {viewMode === 'results' && !isDashboardMode && (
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
                      padding: isMobileScreen ? '0px 8px' : '4px 8px',
                      color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                      flexShrink: 1,
                      minWidth: 0,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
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
                        width: '260px',
                        mt: 0.5,
                      },
                    }}
                  >
                    <MenuItem
                      onClick={() => handleAugmentMenuItemClick('Augment: Insight')}
                      sx={{
                        px: 2,
                        py: 1.5,
                      }}
                    >
                      <Stack direction='row' spacing={1.5} alignItems='center'>
                        <SvgIcon
                          sx={{
                            fontSize: '18px',
                            color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                          }}
                        >
                          <FontAwesomeIcon icon={faDatabase} />
                        </SvgIcon>
                        <Typography
                          variant='body2'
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
                      <Stack direction='row' spacing={1.5} alignItems='center'>
                        <SvgIcon
                          sx={{
                            fontSize: '18px',
                            color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                          }}
                        >
                          <FontAwesomeIcon icon={faBrain} />
                        </SvgIcon>
                        <Typography
                          variant='body2'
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
                        borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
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
                        variant='caption'
                        sx={{
                          color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.6)',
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
                      <Stack direction='row' spacing={1.5} alignItems='center'>
                        <SvgIcon
                          sx={{
                            fontSize: '18px',
                            color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                          }}
                        >
                          <FontAwesomeIcon icon={faHardHat} />
                        </SvgIcon>
                        <Typography
                          variant='body2'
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
                      <Stack direction='row' spacing={1.5} alignItems='center'>
                        <SvgIcon
                          sx={{
                            fontSize: '18px',
                            color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                          }}
                        >
                          <FontAwesomeIcon icon={faBoxOpen} />
                        </SvgIcon>
                        <Typography
                          variant='body2'
                          sx={{
                            color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                            fontSize: '16px',
                          }}
                        >
                          Asset
                        </Typography>
                      </Stack>
                    </MenuItem>

                    {shouldShowAIAgents && [
                        <Divider
                          key="agents-divider"
                          sx={{
                            borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                          }}
                        />,

                        /* AUGMENT Agents Separator - Only visible for allowed emails */
                        <Box
                          key="agents-header"
                          sx={{
                            px: 2,
                            py: 1,
                          }}
                        >
                          <Typography
                            variant='caption'
                            sx={{
                              color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.6)' : 'rgba(0, 0, 0, 0.6)',
                              fontWeight: 500,
                              fontSize: '14px',
                              textTransform: 'uppercase',
                              letterSpacing: '0.5px',
                            }}
                          >
                            Agents
                          </Typography>
                        </Box>,

                        /* AI Agents Menu Items */
                        ...aiAgents.map((agent) => (
                          <MenuItem
                            key={agent.name}
                            onClick={() => handleAugmentMenuItemClick(agent.name)}
                            sx={{
                              px: 2,
                              py: 1.5,
                            }}
                          >
                            <Stack direction='row' spacing={1.5} alignItems='center'>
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
                                variant='body2'
                                sx={{
                                  color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                                  fontSize: '16px',
                                }}
                              >
                                {agent.name}
                              </Typography>
                            </Stack>
                          </MenuItem>
                        )),
                    ]}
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
  }, [
    isMounted,
    setComponent,
    clearComponent,
    sidebarExpanded,
    theme,
    bannerVisible,
    viewMode,
    augmentMenuAnchorEl,
    selectedAugmentOption,
    bookmarkDialogOpen,
  ]);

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
        data-toggle-option={toggleOption}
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

          {viewMode === 'prompt' || (viewMode === 'results' && isDashboardMode) ? (
            <>
              {/* Main Prompt or Dashboard View */}
              {!isDashboardMode ? (
                <Stack direction='row' justifyContent='center' alignItems='center' gap={1}>
                  <Box>
                    <img
                      src='/assets/augment-logo/Vector-black.svg'
                      alt='Augment Logo'
                      style={{
                        height: isMobileScreen ? '24px' : '36px',
                        width: 'auto',
                        filter: theme.palette.mode === 'dark' ? 'brightness(0) invert(1)' : 'none',
                      }}
                    />
                  </Box>
                  <Box>
                    <Typography
                      variant='h6'
                      sx={{
                        marginTop: '-18px',
                        fontWeight: 700,
                        color: theme.palette.mode === 'dark' ? 'text.primary' : '#0D121C',
                        fontSize: isMobileScreen ? '24px' : '37px',
                        letterSpacing: '-2px',
                        fontFamily: '"Manrope", sans-serif',
                      }}
                    >
                      your
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      height: isMobileScreen ? '30px' : '60px',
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
                            height: isMobileScreen ? '30px' : '60px',
                            display: 'flex',
                            alignItems: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <Typography
                            variant='h6'
                            sx={{
                              marginTop: '-6px',
                              color: theme.palette.mode === 'dark' ? 'text.primary' : '#0D121C',
                              fontWeight: 700,
                              fontSize: isMobileScreen ? '24px' : '37px',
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
              ) : (
                <>
                  {isLoadingDashboardState ? (
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minHeight: '400px',
                        width: '100%',
                      }}
                    >
                      <CircularProgress size={50} sx={{ color: theme.palette.primary.main }} />
                      <Typography
                        variant='body1'
                        sx={{
                          mt: 2,
                          color: theme.palette.mode === 'dark' ? 'text.secondary' : '#666666',
                          fontSize: '16px',
                        }}
                      >
                        Loading dashboard...
                      </Typography>
                    </Box>
                  ) : dashboardState ? (
                    <Box sx={{ width: '100%', position: 'relative', minHeight: '100%' }}>
                      {/* Dashboard Action Buttons - Fixed at top */}
                      <Stack
                        direction='row'
                        justifyContent='space-between'
                        alignItems='center'
                        gap={1}
                        sx={{
                          position: 'absolute',
                          top: 16,
                          left: 16,
                          right: 16,
                          zIndex: 10,
                          px: 2,
                        }}
                      >
                        {/* Last Refreshed Text */}
                        {dashboardUpdatedAt && (
                          <Typography
                            variant='body2'
                            sx={{
                              fontSize: '13px',
                              color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                              fontWeight: 400,
                            }}
                          >
                            Last refreshed: {formatLastRefreshed(dashboardUpdatedAt)}
                          </Typography>
                        )}
                        {/* Action Buttons */}
                        <Stack direction='row' gap={1}>
                          <Button
                            variant='contained'
                            size='small'
                            startIcon={
                              isLoadingQueries ? (
                                <CircularProgress size={14} sx={{ color: '#ffffff' }} />
                              ) : (
                                <SvgIcon sx={{ fontSize: '14px', color: '#ffffff' }}>
                                  <FontAwesomeIcon icon={faPencil} />
                                </SvgIcon>
                              )
                            }
                            disabled={isLoadingQueries}
                            sx={{
                              textTransform: 'none',
                              fontSize: '14px',
                              borderRadius: '6px',
                              padding: '6px 16px',
                              backgroundColor: theme.palette.primary.main,
                              color: '#ffffff',
                              '&:hover': {
                                backgroundColor: theme.palette.primary.main,
                              },
                              '&:disabled': {
                                backgroundColor: theme.palette.primary.main,
                                opacity: 0.6,
                                color: '#ffffff',
                              },
                            }}
                            onClick={async () => {
                              if (!selectedDashboard?.dashboard_id) return;
                              await openEditQueriesModal();
                            }}
                          >
                            {isLoadingQueries ? 'Loading...' : 'Edit Query'}
                          </Button>
                          <Button
                            variant='contained'
                            size='small'
                            startIcon={
                              isLoadingMappings ? (
                                <CircularProgress size={14} sx={{ color: '#ffffff' }} />
                              ) : (
                                <SvgIcon sx={{ fontSize: '14px', color: '#ffffff' }}>
                                  <FontAwesomeIcon icon={faPencil} />
                                </SvgIcon>
                              )
                            }
                            disabled={isLoadingMappings}
                            sx={{
                              textTransform: 'none',
                              fontSize: '14px',
                              borderRadius: '6px',
                              padding: '6px 16px',
                              backgroundColor: theme.palette.primary.main,
                              color: '#ffffff',
                              '&:hover': {
                                backgroundColor: theme.palette.primary.main,
                              },
                              '&:disabled': {
                                backgroundColor: theme.palette.primary.main,
                                opacity: 0.6,
                                color: '#ffffff',
                              },
                            }}
                            onClick={async () => {
                              if (!selectedDashboard?.dashboard_id) return;
                              await openEditMappingsModal();
                            }}
                          >
                            {isLoadingMappings ? 'Loading...' : 'Edit Mappings'}
                          </Button>
                          <Button
                            variant='contained'
                            size='small'
                            startIcon={
                              isRefreshingDashboard ? (
                                <CircularProgress size={14} sx={{ color: '#ffffff' }} />
                              ) : (
                                <SvgIcon sx={{ fontSize: '14px', color: '#ffffff' }}>
                                  <FontAwesomeIcon icon={faRefresh} />
                                </SvgIcon>
                              )
                            }
                            disabled={isRefreshingDashboard}
                            sx={{
                              textTransform: 'none',
                              fontSize: '14px',
                              borderRadius: '6px',
                              padding: '6px 16px',
                              backgroundColor: theme.palette.primary.main,
                              color: '#ffffff',
                              '&:hover': {
                                backgroundColor: theme.palette.primary.main,
                              },
                              '&:disabled': {
                                backgroundColor: theme.palette.primary.main,
                                opacity: 0.6,
                                color: '#ffffff',
                              },
                            }}
                            onClick={handleRefreshDashboard}
                          >
                            {isRefreshingDashboard ? 'Refreshing...' : 'Refresh'}
                          </Button>
                        </Stack>
                      </Stack>
                      <Box sx={{ width: '100%', px: 2, pt: 8 }}>
                        <DynamicGraphs visualData={dashboardState} dashboardId={selectedDashboard?.dashboard_id || null} />
                      </Box>
                    </Box>
                  ) : (
                    <Stack
                      direction='column'
                      justifyContent='center'
                      alignItems='center'
                      gap={0}
                      sx={{
                        width: '100%',
                        minHeight: '500px',
                        px: 2,
                        maxWidth: '1200px',
                        mx: 'auto',
                      }}
                    >
                      {/* Logo + Carousel Text */}
                      <Stack direction='row' justifyContent='center' alignItems='center' gap={1}>
                        <Box>
                          <img
                            src='/assets/augment-logo/Vector-black.svg'
                            alt='Augment Logo'
                            style={{
                              height: isMobileScreen ? '24px' : '36px',
                              width: 'auto',
                              filter: theme.palette.mode === 'dark' ? 'brightness(0) invert(1)' : 'none',
                            }}
                          />
                        </Box>
                        <Box>
                          <Typography
                            variant='h6'
                            sx={{
                              marginTop: '-18px',
                              fontWeight: 700,
                              color: theme.palette.mode === 'dark' ? 'text.primary' : '#0D121C',
                              fontSize: isMobileScreen ? '24px' : '37px',
                              letterSpacing: '-2px',
                              fontFamily: '"Manrope", sans-serif',
                            }}
                          >
                            your
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            height: isMobileScreen ? '30px' : '60px',
                            overflow: 'hidden',
                            position: 'relative',
                            mb: 1.5,
                          }}
                        >
                          <Box
                            ref={dashboardCarouselTrackRef}
                            sx={{
                              display: 'flex',
                              flexDirection: 'column',
                              transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                            }}
                          >
                            {/* Render items twice for seamless looping */}
                            {[...dashboardCarouselTexts, ...dashboardCarouselTexts].map((text, index) => (
                              <Box
                                key={index}
                                sx={{
                                  height: isMobileScreen ? '30px' : '60px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  flexShrink: 0,
                                }}
                              >
                                <Typography
                                  variant='h6'
                                  sx={{
                                    marginTop: '-6px',
                                    color: theme.palette.mode === 'dark' ? 'text.primary' : '#0D121C',
                                    fontWeight: 700,
                                    fontSize: isMobileScreen ? '24px' : '37px',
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
                      <Scrollbar
                        sx={{
                          height: 'calc(100vh - 350px)',
                          overflowX: 'hidden',
                          width: '100%',
                          '& .simplebar-scrollbar:before': {
                            display: 'none', // thinner scrollbar
                          },
                        }}
                      >
                        {/* Input Box */}
                        {/* <Box
                        ref={inputContainerRef}
                        sx={{
                          position: 'relative',
                          width: '100%',
                          maxWidth: '800px',
                          mx: 'auto',
                        }}
                      >
                        <Box
                          sx={{
                            position: 'relative',
                            width: '100%',
                            minHeight: isMobileScreen ? '140px' : '120px',
                            display: 'flex',
                            flexDirection: 'column',
                            backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white',
                            borderRadius: '18px',
                            boxShadow: theme.palette.mode === 'dark' 
                              ? '0px 2px 8px rgba(0, 0, 0, 0.3)' 
                              : '0px 2px 8px rgba(0, 0, 0, 0.08)',
                          }}
                        >
                          <OutlinedInput
                            autoFocus
                            placeholder='Ask anything'
                            value={searchInput}
                            onChange={e => {
                              const value = e.target.value;
                              setSearchInput(value);
                            
                              const query = value.toLowerCase().trim();
                              const hasMatches = query.length > 0 && allSuggestions.some(suggestion => suggestion.toLowerCase().includes(query));
                              setShowSuggestions(hasMatches);
                            }}
                            onFocus={() => {
                             
                              const query = searchInput.toLowerCase().trim();
                              const hasMatches = query.length > 0 && allSuggestions.some(suggestion => suggestion.toLowerCase().includes(query));
                              setShowSuggestions(hasMatches);
                            }}
                            onKeyDown={e => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                const q = searchInput.trim();
                                if (!q) return;
                                
                                // Clear dashboard state when starting a new query
                                setSelectedDashboard(null);
                                setDashboardState(null);
                                setDashboardUpdatedAt(null);
                                setIsDashboardMode(false);
                                
                                // Clear URL parameters
                                router.replace(paths.dashboard.augmentAi.index, { scroll: false });
                                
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
                              
                                setHideHistory(true);
                                setShouldStartStreaming(false);
                                setFullResponse('');
                                setAssistantStepsDone(false);
                                setAssistantStepsExpanded(true);
                                setAssistantStepsDelayComplete(false);
                                setLoadingProgress(0);
                                setQuestionExpanded(false);
                                setIsViewingLoadedHistory(false);
                                setSearchInput(''); // Clear input after submission
                                assistantCompletedRef.current = false; // Reset when new question is asked
                               
                                setTimeout(() => {
                                  setSubmittedQuery(q);
                                  setViewMode('results');
                                  setActiveTab('response');

                                  
                                  setPendingHubQuestion(q); 

                                  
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
                              backgroundColor: 'transparent',
                              borderRadius: '18px',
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
                                backgroundColor: 'transparent',
                              },
                              '&.Mui-focused': {
                                backgroundColor: 'transparent',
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
                             
                                // Clear dashboard state when starting a new query
                                setSelectedDashboard(null);
                                setDashboardState(null);
                                setDashboardUpdatedAt(null);
                                setIsDashboardMode(false);
                                
                                // Clear URL parameters
                                router.replace(paths.dashboard.augmentAi.index, { scroll: false });
                                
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
                               
                                setHideHistory(true);
                                setShouldStartStreaming(false);
                                setFullResponse('');
                                setIsViewingLoadedHistory(false);
                                setSearchInput(''); // Clear input after submission
                               
                                setTimeout(() => {
                                  assistantCompletedRef.current = false; // Reset when new question is asked
                                  setSubmittedQuery(q);
                                  setViewMode('results');
                                  setActiveTab('response');

                                  
                                  setPendingHubQuestion(q); 
                                  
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
                      </Box> */}

                        {/* Saved Dashboards Section */}
                        {isDashboardMode && !selectedDashboard && (
                          <Stack
                            px={isMobileScreen ? 2 : 0}
                            direction='column'
                            gap={0}
                            sx={{
                              mt: isMobileScreen ? 1 : 4,
                              mb: 4,
                              width: '100%',
                              maxWidth: '1200px',
                              mx: 'auto',
                            }}
                          >
                            {/* Subtitle */}
                            {/* <Stack direction='column' alignItems='center' gap={1}>
                            <Typography
                              variant='body1'
                              sx={{
                                color: theme.palette.mode === 'dark' ? 'text.secondary' : '#666666',
                                textAlign: 'center',
                                fontSize: '16px',
                                maxWidth: '600px',
                              }}
                            >
                              Select a dashboard to view your analytics and insights.
                            </Typography>
                          </Stack> */}

                            {/* Dashboard Cards */}
                            {isLoadingDashboards ? (
                              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                                <CircularProgress size={40} />
                              </Box>
                            ) : dashboards.length === 0 ? (
                              <Typography
                                variant='body2'
                                sx={{
                                  color: theme.palette.mode === 'dark' ? 'text.secondary' : '#666666',
                                  textAlign: 'center',
                                  py: 4,
                                }}
                              >
                                No dashboards saved yet. Create your first dashboard to get started.
                              </Typography>
                            ) : (
                              <>
                                {(() => {
                                  // Group dashboards by category - dashboards without category go to "General"
                                  const groupedDashboards = dashboards.reduce(
                                    (acc, dashboard) => {
                                      const category = dashboard.category || 'General';
                                      if (!acc[category]) {
                                        acc[category] = [];
                                      }
                                      acc[category].push(dashboard);
                                      return acc;
                                    },
                                    {} as Record<string, typeof dashboards>
                                  );

                                  // Filter categories if a category filter is selected
                                  const categoriesToShow = selectedCategoryFilter
                                    ? [selectedCategoryFilter].filter(cat => groupedDashboards[cat])
                                    : Object.keys(groupedDashboards);

                                  // Sort categories alphabetically, but put "General" first if it exists
                                  const sortedCategories = categoriesToShow.sort((a, b) => {
                                    if (a === 'General') return -1;
                                    if (b === 'General') return 1;
                                    return a.localeCompare(b);
                                  });

                                  return (
                                    <>
                                      {sortedCategories.map((category, categoryIndex) => {
                                        const categoryDashboards = groupedDashboards[category];
                                        const isExpanded = expandedCategories[category] ?? false;
                                        const hasMoreThan8 = categoryDashboards.length > 8;

                                        // Show first 8 dashboards if not expanded, all if expanded
                                        const visibleDashboards = isExpanded ? categoryDashboards : categoryDashboards.slice(0, 8);

                                        return (
                                          <Box key={category} sx={{ width: '100%', mt: categoryIndex === 0 ? 2 : 4 }}>
                                            {/* Category Heading */}
                                            <Typography
                                              variant='body2'
                                              sx={{
                                                fontWeight: 600,
                                                fontSize: '16px',
                                                color: theme.palette.mode === 'dark' ? 'text.primary' : '#1a1a1a',
                                                textAlign: 'left',
                                                mb: 2,
                                              }}
                                            >
                                              {category} category : Your Saved {category} Dashboards
                                            </Typography>

                                            {/* Dashboard Cards Grid */}
                                            <Grid container spacing={2}>
                                              {visibleDashboards.map(dashboard => {
                                                const isSelected = selectedDashboard?.dashboard_id === dashboard.dashboard_id;
                                                return (
                                                  <Grid item xs={12} sm={6} md={3} key={dashboard.dashboard_id}>
                                                    <Paper
                                                      elevation={0}
                                                      onClick={() => {
                                                        if (typeof window !== 'undefined') {
                                                          window.dispatchEvent(
                                                            new CustomEvent('augmentAiLoadDashboard', {
                                                              detail: {
                                                                dashboard_id: dashboard.dashboard_id,
                                                                dashboard_name: dashboard.dashboard_name,
                                                              },
                                                            })
                                                          );
                                                        }
                                                      }}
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
                                                        display: 'flex',
                                                        flexDirection: 'row',
                                                        alignItems: 'center',
                                                        justifyContent: 'flex-start',
                                                        gap: 2,
                                                        cursor: 'pointer',
                                                        transition: 'all 0.2s ease',
                                                        boxShadow: isSelected ? theme.shadows[4] : 'none',
                                                        '&:hover': {
                                                          boxShadow: theme.shadows[4],
                                                          transform: 'translateY(-2px)',
                                                          borderColor: theme.palette.primary.main,
                                                          backgroundColor: theme.palette.mode === 'dark' ? theme.palette.common.white : '#ffffff',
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
                                                          borderRadius: '50%',
                                                          backgroundColor: theme.palette.mode === 'dark' ? 'rgba(130, 2, 99, 0.2)' : 'rgba(130, 2, 99, 0.1)',
                                                          display: 'flex',
                                                          alignItems: 'center',
                                                          justifyContent: 'center',
                                                          flexShrink: 0,
                                                        }}
                                                      >
                                                        <FontAwesomeIcon
                                                          icon={faChartLine}
                                                          style={{
                                                            fontSize: '18px',
                                                            color: theme.palette.primary.main,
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
                                                          overflow: 'hidden',
                                                          textOverflow: 'ellipsis',
                                                          whiteSpace: 'nowrap',
                                                          flex: 1,
                                                        }}
                                                      >
                                                        {dashboard.dashboard_name}
                                                      </Typography>
                                                    </Paper>
                                                  </Grid>
                                                );
                                              })}
                                            </Grid>

                                            {/* See More / Show Less link for this category */}
                                            {hasMoreThan8 && (
                                              <Stack direction='row' justifyContent='flex-start' sx={{ mt: 1.5 }}>
                                                <Link
                                                  component='button'
                                                  type='button'
                                                  onClick={() => {
                                                    setExpandedCategories(prev => ({
                                                      ...prev,
                                                      [category]: !prev[category],
                                                    }));
                                                  }}
                                                  sx={{
                                                    textTransform: 'none',
                                                    fontSize: '16px',
                                                    fontWeight: 600,
                                                    color: theme.palette.primary.main,
                                                    textDecoration: 'none',

                                                    cursor: 'pointer',
                                                    '&:hover': {
                                                      textDecoration: 'underline',
                                                    },
                                                    px: 1,
                                                    py: 0,
                                                  }}
                                                >
                                                  {isExpanded ? 'Show Less' : 'See More'}
                                                </Link>
                                              </Stack>
                                            )}
                                          </Box>
                                        );
                                      })}
                                    </>
                                  );
                                })()}
                              </>
                            )}
                          </Stack>
                        )}
                      </Scrollbar>
                    </Stack>
                  )}
                </>
              )}

              {/* Toggle Buttons - Hide when dashboard mode */}
              {!isDashboardMode && (
                <Box
                  sx={{
                    width: '100%',
                    mx: 'auto',
                    px: isMobileScreen ? 2 : 0,
                    display: 'flex',
                    justifyContent: 'center',
                  }}
                >
                  <Stack
                    direction='row'
                    justifyContent={isMobileScreen ? 'flex-start' : 'center'}
                    alignItems='center'
                    gap={2}
                    sx={{
                      flexWrap: isMobileScreen ? 'nowrap' : 'wrap',
                      overflowX: isMobileScreen ? 'auto' : 'visible',
                      overflowY: 'hidden',
                      width: '100%',
                      '&::-webkit-scrollbar': { display: 'none' },
                      '-ms-overflow-style': 'none',
                      scrollbarWidth: 'none',
                    }}
                  >
                    <Button
                      onClick={() => handleToggleOptionChange('Insight')}
                      aria-label='insight'
                      startIcon={<FontAwesomeIcon icon={faDatabase} />}
                      sx={{
                        minWidth: isMobileScreen ? '140px' : 'auto',
                        fontSize: '16px',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                        border: '1px solid',
                        borderColor: toggleOption === 'Insight' ? '#ec4899' : theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.23)' : '#e0e0e0',
                        borderRadius: '10px',
                        px: 3,
                        textTransform: 'none',
                        fontWeight: 500,
                        backgroundColor: toggleOption === 'Insight' ? 'primary.main' : theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#ffffff',
                        color: toggleOption === 'Insight' ? '#ffffff' : theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : '#666666',
                        '&:hover': {
                          backgroundColor: toggleOption === 'Insight' ? 'primary.main' : theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                          borderColor: toggleOption === 'Insight' ? 'transparent' : 'primary.main',
                          color: toggleOption === 'Insight' ? '#ffffff' : 'primary.main',
                        },
                      }}
                    >
                      Insight
                    </Button>
                    <Button
                      onClick={() => handleToggleOptionChange('Hub')}
                      aria-label='hub'
                      startIcon={<FontAwesomeIcon icon={faBrain} />}
                      sx={{
                        minWidth: isMobileScreen ? '140px' : 'auto',
                        fontSize: '16px',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                        border: '1px solid',
                        borderRadius: '10px',
                        borderColor: toggleOption === 'Hub' ? '#ec4899' : theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.23)' : '#e0e0e0',
                        px: 3,
                        textTransform: 'none',
                        fontWeight: 500,
                        backgroundColor: toggleOption === 'Hub' ? 'primary.main' : theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#ffffff',
                        color: toggleOption === 'Hub' ? '#ffffff' : theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : '#666666',
                        '&:hover': {
                          backgroundColor: toggleOption === 'Hub' ? 'primary.main' : theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                          borderColor: toggleOption === 'Hub' ? 'transparent' : 'primary.main',
                          color: toggleOption === 'Hub' ? '#ffffff' : 'primary.main',
                        },
                      }}
                    >
                      Hub
                    </Button>
                    <Button
                      onClick={() => handleToggleOptionChange('Safety')}
                      aria-label='safety detection'
                      startIcon={<FontAwesomeIcon icon={faHardHat} />}
                      sx={{
                        minWidth: isMobileScreen ? '140px' : 'auto',
                        fontSize: '16px',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                        border: '1px solid',
                        borderColor: toggleOption === 'Safety' ? '#ec4899' : theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.23)' : '#e0e0e0',
                        borderRadius: '10px',
                        px: 3,
                        py: 1,
                        textTransform: 'none',
                        fontWeight: 500,
                        backgroundColor: toggleOption === 'Safety' ? 'primary.main' : theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#ffffff',
                        color: toggleOption === 'Safety' ? '#ffffff' : theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : '#666666',
                        '&:hover': {
                          backgroundColor: toggleOption === 'Safety' ? 'primary.main' : theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                          borderColor: toggleOption === 'Safety' ? 'transparent' : 'primary.main',
                          color: toggleOption === 'Safety' ? '#ffffff' : 'primary.main',
                        },
                      }}
                    >
                      Safety
                    </Button>
                    <Button
                      onClick={() => handleToggleOptionChange('Asset')}
                      aria-label='asset detection'
                      startIcon={<FontAwesomeIcon icon={faBoxOpen} />}
                      sx={{
                        minWidth: isMobileScreen ? '140px' : 'auto',
                        fontSize: '16px',
                        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                        border: '1px solid',
                        borderColor: toggleOption === 'Asset' ? '#ec4899' : theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.23)' : '#e0e0e0',
                        borderRadius: '10px',
                        px: 3,
                        py: 1,
                        textTransform: 'none',
                        fontWeight: 500,
                        backgroundColor: toggleOption === 'Asset' ? 'primary.main' : theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#ffffff',
                        color: toggleOption === 'Asset' ? '#ffffff' : theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : '#666666',
                        '&:hover': {
                          backgroundColor: toggleOption === 'Asset' ? 'primary.main' : theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                          borderColor: toggleOption === 'Asset' ? 'transparent' : 'primary.main',
                          color: toggleOption === 'Asset' ? '#ffffff' : 'primary.main',
                        },
                      }}
                    >
                      Asset
                    </Button>
                  </Stack>
                </Box>
              )}

              {/* Large Input Box - Hide when dashboard mode */}
              {!isDashboardMode && (
                <Box
                  ref={inputContainerRef}
                  sx={{
                    width: '100%',
                    maxWidth: '800px',
                    position: 'relative',
                    px: isMobileScreen ? 2 : 0,
                  }}
                >
                  <Box
                    sx={{
                      zIndex: 1001,
                      width: '100%',
                      backgroundColor:
                        theme.palette.mode === 'dark' ? (toggleOption === 'Safety' || toggleOption === 'Asset' ? 'neutral.900' : 'neutral.800') : 'neutral.100',
                      borderRadius: toggleOption === 'Safety' || toggleOption === 'Asset' ? '18px' : showSuggestions ? '18px 18px 0px 0px' : '18px',
                      border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0'}`,
                      overflow: toggleOption === 'Safety' || toggleOption === 'Asset' ? 'hidden' : showSuggestions ? 'visible' : 'hidden',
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
                          minHeight:
                            isMobileScreen && (toggleOption === 'Safety' || toggleOption === 'Asset')
                              ? '140px'
                              : toggleOption === 'Safety' || toggleOption === 'Asset'
                                ? '120px'
                                : 'auto',
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          backgroundColor:
                            toggleOption === 'Safety' || toggleOption === 'Asset'
                              ? theme.palette.mode === 'dark'
                                ? 'neutral.900'
                                : 'common.white'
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

                            if ((toggleOption === 'Safety' || toggleOption === 'Asset') && accepted.length > 0) {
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

                              setHideHistory(true);
                              setShouldStartStreaming(false);
                              setFullResponse('');
                              setAssistantStepsDone(false);
                              setAssistantStepsExpanded(true);
                              setAssistantStepsDelayComplete(false);
                              setLoadingProgress(0);
                              setQuestionExpanded(false);
                              progressBarStartTimeRef.current = null;
                              assistantCompletedRef.current = false; // Reset when new question is asked

                              setTimeout(() => {
                                console.log('🔍 File uploaded - toggleOption:', toggleOption);
                                setSelectedAugmentOption(toggleOption);
                                const query =
                                  toggleOption === 'Safety'
                                    ? 'Safety Equipment Detection'
                                    : toggleOption === 'Asset'
                                      ? 'Intelligent Asset Analysis'
                                      : `File upload: ${accepted.map(f => f.name).join(', ')}`;

                                assistantCompletedRef.current = false; // Reset when new question is asked
                                setSubmittedQuery(query);
                                setViewMode('results');
                                setActiveTab('response');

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
                          onRemove={fileToRemove => {
                            setFiles(prevFiles => {
                              // Use a more reliable comparison method
                              return prevFiles.filter(file => {
                                // Compare by path if available, otherwise by name + size + lastModified
                                if (file.path && fileToRemove.path) {
                                  return file.path !== fileToRemove.path;
                                }
                                return file.name !== fileToRemove.name || file.size !== fileToRemove.size || file.lastModified !== fileToRemove.lastModified;
                              });
                            });
                          }}
                          maxFiles={toggleOption === 'Safety' || toggleOption === 'Asset' ? 1 : 10}
                          width='100%'
                          uploaderText={
                            toggleOption === 'Safety' ? 'Upload an Image to Detect Safety with Augment' : 'Upload an Image to Detect Assets with Augment'
                          }
                          accept={{
                            'image/*': [],
                            'application/pdf': ['.pdf'],
                          }}
                        />
                      </Box>
                    )}

                    {/* <Button variant='contained' color='primary' onClick={() => setShowSaveDashboardModal(true)}>Testing Button</Button> */}

                    {toggleOption !== 'Safety' && toggleOption !== 'Asset' && (
                      <Box
                        sx={{
                          position: 'relative',
                          width: '100%',
                          minHeight: isMobileScreen ? '140px' : '120px',
                          display: 'flex',
                          flexDirection: 'column',
                          backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white',
                          borderRadius: '18px 18px 0 0',
                        }}
                      >
                        <OutlinedInput
                          autoFocus
                          placeholder='Ask anything'
                          value={searchInput}
                          onChange={e => {
                            const value = e.target.value;
                            setSearchInput(value);

                            const query = value.toLowerCase().trim();
                            const hasMatches = query.length > 0 && allSuggestions.some(suggestion => suggestion.toLowerCase().includes(query));
                            setShowSuggestions(hasMatches);
                          }}
                          onFocus={() => {
                            const query = searchInput.toLowerCase().trim();
                            const hasMatches = query.length > 0 && allSuggestions.some(suggestion => suggestion.toLowerCase().includes(query));
                            setShowSuggestions(hasMatches);
                          }}
                          onKeyDown={e => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              const q = searchInput.trim();
                              if (!q) return;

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

                              setHideHistory(true);
                              setShouldStartStreaming(false);
                              setFullResponse('');
                              setAssistantStepsDone(false);
                              setAssistantStepsExpanded(true);
                              setAssistantStepsDelayComplete(false);
                              setLoadingProgress(0);
                              setQuestionExpanded(false);
                              setIsViewingLoadedHistory(false);
                              assistantCompletedRef.current = false; // Reset when new question is asked

                              setTimeout(() => {
                                setSubmittedQuery(q);
                                setViewMode('results');
                                setActiveTab('response');

                                setPendingHubQuestion(q);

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
                            backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white',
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
                              backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white',
                            },
                            '&.Mui-focused': {
                              backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white',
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

                              setHideHistory(true);
                              setShouldStartStreaming(false);
                              setFullResponse('');
                              setIsViewingLoadedHistory(false);

                              setTimeout(() => {
                                assistantCompletedRef.current = false; // Reset when new question is asked
                                setSubmittedQuery(q);
                                setViewMode('results');
                                setActiveTab('response');

                                setPendingHubQuestion(q);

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

                    {toggleOption !== 'Safety' && toggleOption !== 'Asset' && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: '100%',
                          left: -1,
                          right: -1,
                          width: 'calc(100% + 2px)',
                          zIndex: 1002,
                          overflow: 'hidden',
                        }}
                      >
                        <Collapse in={showSuggestions && filteredSuggestions.length > 0} timeout={300}>
                          <Box
                            sx={{
                              fontSize: '16px',
                              width: '100%',
                              backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white',
                              borderRadius: '0 0 18px 18px',
                              border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0'}`,
                              borderTop: 'none',
                              boxShadow: theme.shadows[2],
                              overflow: 'hidden',
                              transform: showSuggestions ? 'translateY(0)' : 'translateY(-10px)',
                              opacity: showSuggestions ? 1 : 0,
                              transition: 'transform 300ms cubic-bezier(0.4, 0, 0.2, 1), opacity 300ms cubic-bezier(0.4, 0, 0.2, 1)',
                            }}
                          >
                            {/* Divider */}
                            <Divider
                              sx={{
                                borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0',
                              }}
                            />

                            {/* Suggestions */}
                            <Box
                              sx={{
                                px: 1,
                                py: 1,
                                backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                                maxHeight: '200px',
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
                                      backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                                      '&:hover': {
                                        backgroundColor: theme.palette.mode === 'dark' ? 'neutral.700' : 'grey.200',
                                      },
                                    }}
                                  >
                                    <FontAwesomeIcon
                                      icon={faMagnifyingGlass}
                                      style={{
                                        fontSize: '18px',
                                        color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : '#9E9E9E',
                                      }}
                                    />

                                    <Typography
                                      variant='body1'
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
              )}

              {shouldShowAIAgents && !isDashboardMode && (
                <Stack
                  px={isMobileScreen ? 2 : 0}
                  direction='column'
                  gap={3}
                  sx={{
                    mt: isMobileScreen ? 1 : 4,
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
                    direction={isMobileScreen ? 'column' : 'row'}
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
                            borderColor: isSelected ? theme.palette.primary.main : theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#e0e0e0',
                            backgroundColor: isSelected
                              ? theme.palette.mode === 'dark'
                                ? theme.palette.common.white
                                : theme.palette.common.white
                              : theme.palette.mode === 'dark'
                                ? 'rgba(255, 255, 255, 0.05)'
                                : '#ffffff',
                            flex: '1 1 200px',
                            minWidth: '180px',
                            maxWidth: isMobileScreen ? '100%' : '200px',
                            maxHeight: isMobileScreen ? '60px' : 'auto',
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
                              backgroundColor: theme.palette.mode === 'dark' ? theme.palette.common.white : '#ffffff',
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
                              color: isSelected ? theme.palette.primary.main : theme.palette.mode === 'dark' ? theme.palette.text.primary : '#1a1a1a',
                            }}
                          >
                            {agent.name}
                          </Typography>
                        </Paper>
                      );
                    })}
                  </Stack>
                </Stack>
              )}
            </>
          ) : !isDashboardMode ? (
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
                  <Box
                    sx={{
                      px: 4,
                      '@media (max-width: 600px)': {
                        px: 0,
                      },
                    }}
                  >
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
                    {!isLoadingChatDetails &&
                      !hideHistory &&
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
                                  ref={el => {
                                    historyQuestionTextRefs.current[item.id] = el as HTMLDivElement | null;
                                  }}
                                  variant='h5'
                                  sx={{
                                    fontWeight: 600,
                                    color: theme.palette.text.primary,
                                    display: '-webkit-box',
                                    WebkitLineClamp: item.questionExpanded ? 'unset' : 2,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                  }}
                                >
                                  {item.query}
                                </Typography>
                                {(item.showQuestionMore || (item.query && item.query.length > 100)) && (
                                  <Typography
                                    onClick={() => {
                                      setConversationHistory(prev =>
                                        prev.map(prevItem =>
                                          prevItem.id === item.id ? { ...prevItem, questionExpanded: !(prevItem.questionExpanded ?? false) } : prevItem
                                        )
                                      );
                                    }}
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
                                    {item.questionExpanded ? 'Show less' : 'Show more'}
                                  </Typography>
                                )}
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
                              {item.thinkingContent ? (
                                (() => {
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
                                    <Stack sx={{ pl: 2.5, py: 0.5, borderLeft: '1px solid #9AA4B2' }} spacing={2}>
                                      <Typography
                                        variant='body2'
                                        color='text.secondary'
                                        sx={{
                                          whiteSpace: 'pre-wrap',
                                          lineHeight: 1.7,
                                        }}
                                      >
                                        {cleanText}
                                      </Typography>
                                    </Stack>
                                  );
                                })()
                              ) : (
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
                                assistantCompletedRef.current = false; // Reset when new question is asked
                                // Reset state first, then set new question
                                setTimeout(() => {
                                  assistantCompletedRef.current = false; // Reset when new question is asked
                                  setSubmittedQuery(query);
                                  // Store question for API call after assistant steps (Hub, Insight, and AI Agents)
                                  if (isModuleWithAPI(toggleOption)) {
                                    setPendingHubQuestion(query);
                                  } else {
                                    // For non-API modules, clear response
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
                                setHideHistory(false);
                              }}
                              onStreamingStopped={wasInAssistantSteps => {
                                setHideHistory(false);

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
                                    assistantCompletedRef.current = false; // Reset when new question is asked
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
                                  WebkitLineClamp: questionExpanded ? 'unset' : 2,
                                  WebkitBoxOrient: 'vertical',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}
                              >
                                {submittedQuery}
                              </Typography>
                              {(showQuestionMore || (submittedQuery && submittedQuery.length > 100)) && (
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
                                  return null;
                                })()}
                                {toggleOption === 'Safety' || toggleOption === 'Asset' ? (
                                  <>
                                    {(() => {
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
                                      moduleType={
                                        toggleOption as 'Hub' | 'Insight' | 'Portfolio Compass' | 'Resource Intelligence' | 'Market Pulse' | 'Mesec - CDD'
                                      }
                                      submittedQuery={submittedQuery}
                                      currentChatId={currentChatId}
                                      conversationHistory={conversationHistory}
                                      conversationContext={conversationContext}
                                      pendingQuestion={pendingHubQuestion}
                                      assistantStepsDone={assistantStepsDone}
                                      assistantStepsExpanded={assistantStepsExpanded}
                                      onChatIdUpdate={setCurrentChatId}
                                      onContextUpdate={setConversationContext}
                                      onResponseUpdate={response => {
                                        // Track response for Hub/Insight modules
                                        setHubInsightResponse(response);
                                      }}
                                      onThinkingUpdate={thinking => {
                                        // Track thinking content for Hub/Insight modules
                                        setHubInsightThinking(thinking);
                                      }}
                                      onVisualDataUpdate={visualData => {
                                        // Track visual data for Insight modules
                                        console.log(' Grpah Things Received *****', visualData);
                                        setHubInsightVisualData(visualData);

                                        // Auto-save to category if autoSaveCategory is set
                                        if (autoSaveCategory && visualData && currentChatId && submittedQuery) {
                                          // Auto-save after a short delay to ensure data is ready
                                          setTimeout(async () => {
                                            try {
                                              const structure = extractVisualsStructure(visualData);
                                              const dashboardName = submittedQuery.length > 50 ? submittedQuery.substring(0, 50) + '...' : submittedQuery;

                                              const response = await augmentAiApi.saveDashboard({
                                                dashboard_name: dashboardName,
                                                category: autoSaveCategory || null,
                                                chat_id: currentChatId,
                                                original_question: submittedQuery,
                                                structure: structure,
                                                visuals_json: visualData,
                                                queries: null,
                                              });

                                              if (response && response.success) {
                                                // Clear auto-save category after successful save
                                                setAutoSaveCategory(null);

                                                // Refresh dashboards if in dashboard mode
                                                if (isDashboardMode) {
                                                  const fetchDashboards = async () => {
                                                    try {
                                                      const dashResponse = await augmentAiApi.listDashboards();
                                                      let dashboardArray: Array<{
                                                        dashboard_id: string;
                                                        dashboard_name: string;
                                                        original_question: string;
                                                        created_at: string;
                                                        category?: string;
                                                      }> = [];

                                                      if (Array.isArray(dashResponse)) {
                                                        dashboardArray = dashResponse;
                                                      } else if (dashResponse && typeof dashResponse === 'object') {
                                                        dashboardArray = (dashResponse as any).dashboards || (dashResponse as any).data || [];
                                                      }

                                                      dashboardArray = dashboardArray.map(dashboard => {
                                                        // Only use category from API, default to "General" if not provided
                                                        return {
                                                          ...dashboard,
                                                          category: dashboard.category || 'General', // Only use API category, default to "General" if not provided
                                                        };
                                                      });

                                                      setDashboards(dashboardArray);
                                                    } catch (error) {
                                                      console.error('Error refreshing dashboards:', error);
                                                    }
                                                  };
                                                  fetchDashboards();
                                                }

                                                showSnackbar('success', 'Dashboard saved automatically to ' + autoSaveCategory + ' category!');
                                              }
                                            } catch (error) {
                                              console.error('Error auto-saving dashboard:', error);
                                            }
                                          }, 1000); // Wait 1 second for data to be fully ready
                                        }
                                      }}
                                      onThinkingStart={() => {
                                        // Stop loader when thinking starts, but ensure progress bar showed for minimum time (500ms)
                                        const minDisplayTime = 500; // Minimum time to show progress bar
                                        const elapsed = progressBarStartTimeRef.current ? Date.now() - progressBarStartTimeRef.current : minDisplayTime;
                                        const remainingTime = Math.max(0, minDisplayTime - elapsed);

                                        setTimeout(() => {
                                          setAssistantStepsDelayComplete(true);
                                          setLoadingProgress(100);
                                          progressBarStartTimeRef.current = null;
                                        }, remainingTime);
                                        // Auto-expand when thinking starts ONLY if assistant hasn't completed (collapsed) yet
                                        // Once onAssistantComplete is called, don't auto-expand even if more thinking arrives during streaming
                                        if (!assistantCompletedRef.current) {
                                          setAssistantStepsExpanded(true);
                                        }
                                        // Start streaming state - show stop button
                                        setIsStreaming(true);
                                      }}
                                      onAssistantComplete={() => {
                                        setAssistantStepsDone(true);
                                        setAssistantStepsExpanded(false);
                                        // Mark that assistant has completed (collapsed) - prevent future auto-expansion
                                        assistantCompletedRef.current = true;
                                      }}
                                      onNewChatCreated={handleNewChatCreated}
                                      onStreamingComplete={() => {
                                        setHideHistory(false);
                                        setIsStreaming(false);
                                      }}
                                      onStreamingStopped={wasInAssistantSteps => {
                                        setHideHistory(false);

                                        if (wasInAssistantSteps) {
                                          setSubmittedQuery('');
                                          setFullResponse('');
                                          setHubInsightResponse('');
                                          setHubInsightThinking('');
                                          setHubInsightVisualData(null);
                                          setAssistantStepsDone(false);
                                          setAssistantStepsExpanded(false);
                                          setAssistantStepsDelayComplete(false);
                                          setLoadingProgress(0);
                                        }
                                      }}
                                      onPendingQuestionClear={() => setPendingHubQuestion(null)}
                                      showLikeDislike={true}
                                      onStopHandlerReady={handler => {
                                        stopHandlerRef.current = handler;
                                      }}
                                      showSaveDashboard={
                                        toggleOption === 'Insight' &&
                                        !!hubInsightVisualData?.charts &&
                                        hubInsightVisualData.charts.length > 0 &&
                                        !isStreaming &&
                                        !!hubInsightResponse
                                      }
                                      onSaveDashboard={handleSaveDashboard}
                                    />
                                  </>
                                ) : (
                                  <>
                                    {!assistantStepsDone ? (
                                      <Box sx={{ mb: 2 }}>
                                        <Assistant
                                          onTypingComplete={() => {
                                            setAssistantStepsDone(true);
                                            setAssistantStepsExpanded(false);
                                            // Collapse by default when response starts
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

                                        <Response
                                          fullResponse={fullResponse}
                                          shouldStart={shouldStartStreaming}
                                          title={submittedQuery}
                                          showLikeDislike={true}
                                        />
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

                {!isLoadingChatDetails && (
                  <Box
                    ref={bottomInputBoxRef}
                    sx={{
                      px: isMobileScreen ? 2 : 5,
                      position: 'sticky',
                      bottom: isMobileScreen ? -1 : 0,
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
                            backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                            borderRadius: '16px',
                            border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0'}`,
                            '& .MuiBox-root': {
                              py: 2,
                            },
                          }}
                        >
                          <FileDropzone
                            onDrop={handleFileDrop}
                            files={files}
                            onUpload={() => {}}
                            onRemove={file => {
                              setFiles(files.filter(f => f !== file));
                            }}
                            maxFiles={10}
                            width='100%'
                            uploaderText={
                              toggleOption === 'Safety' ? 'Drag Image or Upload Image to Detect Safety' : 'Drag Image or Upload Image to Detect Assets'
                            }
                            noClick={false}
                          />
                        </Box>
                      ) : (
                        <>
                          <OutlinedInput
                            autoFocus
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
                                return;
                              }
                              const value = e.target.value;
                              setBottomInput(value);

                              const textarea = e.target as HTMLTextAreaElement;
                              if (textarea) {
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
                                return;
                              }
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                const q = bottomInput.trim();
                                if (!q) return;

                                if (editingQuestionId) {
                                  if (editingQuestionId === 'first') {
                                    setShouldStartStreaming(false);
                                    setFullResponse('');
                                    setTimeout(() => {
                                      setSelectedAugmentOption(toggleOption);
                                      assistantCompletedRef.current = false; // Reset when new question is asked
                                      setSubmittedQuery(q);
                                      setFullResponse(fullDemoResponse);
                                      setShouldStartStreaming(true);
                                      setEditingQuestionId(null);
                                      setBottomInput('');
                                    }, 50);
                                  } else {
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

                                const isFollowUp = isModuleWithAPI(toggleOption) && currentChatId !== null && conversationHistory.length > 0;

                                if (isFollowUp) {
                                  const previousResponse = isModuleWithAPI(toggleOption) ? hubInsightResponse : fullResponse;
                                  const previousThinking = isModuleWithAPI(toggleOption) ? hubInsightThinking : undefined;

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
                                        thinkingContent: previousThinking,
                                        visualData: toggleOption === 'Insight' ? hubInsightVisualData : undefined,
                                      },
                                    ]);
                                  }

                                  setBottomInput('');
                                  setIsBottomInputMultiLine(false);
                                  setSelectedAugmentOption(toggleOption);
                                  assistantCompletedRef.current = false; // Reset when new question is asked
                                  setSubmittedQuery(q);
                                  setActiveTab('response');

                                  setHideHistory(true);

                                  setAssistantStepsDone(true);
                                  setAssistantStepsExpanded(false);

                                  if (isModuleWithAPI(toggleOption)) {
                                    setAssistantStepsDelayComplete(false);
                                    setLoadingProgress(0);
                                  }

                                  setFullResponse('');
                                  setHubInsightResponse('');
                                  setHubInsightThinking('');
                                  setHubInsightVisualData(null);
                                  setShouldStartStreaming(false);

                                  setTimeout(() => {
                                    if (isModuleWithAPI(toggleOption)) {
                                      setIsStreaming(true);
                                      setPendingHubQuestion(q);
                                    }
                                  }, 0);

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
                                  const currentResponse = isModuleWithAPI(toggleOption) ? hubInsightResponse : fullResponse;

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
                                        thinkingContent: isModuleWithAPI(toggleOption) ? hubInsightThinking : undefined,
                                        visualData: toggleOption === 'Insight' ? hubInsightVisualData : undefined, // Store visual data for Insight
                                      },
                                    ]);
                                  }

                                  setHideHistory(true);
                                  setShouldStartStreaming(false);
                                  setFullResponse('');
                                  setHubInsightResponse('');
                                  setHubInsightThinking('');
                                  setHubInsightVisualData(null);
                                  setBottomInput('');
                                  setIsBottomInputMultiLine(false);
                                  setAssistantStepsDone(false);
                                  setAssistantStepsExpanded(true);
                                  setAssistantStepsDelayComplete(false);
                                  setLoadingProgress(0);
                                  setQuestionExpanded(false);
                                  assistantCompletedRef.current = false; // Reset when new question is asked

                                  setTimeout(() => {
                                    setSelectedAugmentOption(toggleOption);
                                    assistantCompletedRef.current = false; // Reset when new question is asked
                                    setSubmittedQuery(q);
                                    setFullResponse(fullDemoResponse);

                                    setActiveTab('response');

                                    if (isModuleWithAPI(toggleOption)) {
                                      setPendingHubQuestion(q);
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
                            if (isStreaming && stopHandlerRef.current) {
                              stopHandlerRef.current();

                              setIsStreaming(false);
                              return;
                            }

                            const q = bottomInput.trim();
                            if (!q) return;

                            setIsStreaming(true);

                            if (editingQuestionId) {
                              if (editingQuestionId === 'first') {
                                setShouldStartStreaming(false);
                                setFullResponse('');
                                setTimeout(() => {
                                  setSelectedAugmentOption(toggleOption);
                                  assistantCompletedRef.current = false; // Reset when new question is asked
                                  setSubmittedQuery(q);
                                  setFullResponse(fullDemoResponse);
                                  setShouldStartStreaming(true);
                                  setEditingQuestionId(null);
                                  setBottomInput('');
                                  setIsBottomInputMultiLine(false);
                                }, 50);
                              } else {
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

                            const isFollowUp = isModuleWithAPI(toggleOption) && currentChatId !== null && conversationHistory.length > 0;

                            if (isFollowUp) {
                              const previousResponse = isModuleWithAPI(toggleOption) ? hubInsightResponse : fullResponse;
                              const previousThinking = isModuleWithAPI(toggleOption) ? hubInsightThinking : undefined;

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
                                    thinkingContent: previousThinking,
                                    visualData: toggleOption === 'Insight' ? hubInsightVisualData : undefined,
                                  },
                                ]);
                              }

                              setBottomInput('');
                              setIsBottomInputMultiLine(false);
                              setSelectedAugmentOption(toggleOption);
                              assistantCompletedRef.current = false; // Reset when new question is asked
                              setSubmittedQuery(q);
                              setActiveTab('response');

                              setHideHistory(true);

                              setAssistantStepsDone(true);
                              setAssistantStepsExpanded(false);

                              if (isModuleWithAPI(toggleOption)) {
                                setAssistantStepsDelayComplete(false);
                                setLoadingProgress(0);
                              }

                              setFullResponse('');
                              setHubInsightResponse('');
                              setHubInsightThinking('');
                              setHubInsightVisualData(null);
                              setShouldStartStreaming(false);

                              setTimeout(() => {
                                if (isModuleWithAPI(toggleOption)) {
                                  setPendingHubQuestion(q);
                                }
                              }, 0);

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
                              const currentResponse = isModuleWithAPI(toggleOption) ? hubInsightResponse : fullResponse;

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
                                    thinkingContent: isModuleWithAPI(toggleOption) ? hubInsightThinking : undefined,
                                    visualData: toggleOption === 'Insight' ? hubInsightVisualData : undefined, // Store visual data for Insight
                                  },
                                ]);
                              }

                              setHideHistory(true);
                              setShouldStartStreaming(false);
                              setFullResponse('');
                              setHubInsightResponse('');
                              setHubInsightThinking('');
                              setHubInsightVisualData(null);
                              setBottomInput('');
                              setIsBottomInputMultiLine(false);
                              setAssistantStepsDone(false);
                              setAssistantStepsExpanded(true);
                              setAssistantStepsDelayComplete(false);
                              setLoadingProgress(0);
                              setQuestionExpanded(false);
                              assistantCompletedRef.current = false; // Reset when new question is asked

                              setTimeout(() => {
                                setSelectedAugmentOption(toggleOption);
                                assistantCompletedRef.current = false; // Reset when new question is asked
                                setSubmittedQuery(q);
                                setFullResponse(fullDemoResponse);

                                setActiveTab('response');

                                if (isModuleWithAPI(toggleOption)) {
                                  setPendingHubQuestion(q);
                                }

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
          ) : null}
        </Stack>
      </Box>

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
                placeholder='Search Bookmarks...'
                onChange={e => setBookmarkSearchQuery(e.target.value)}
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
                <Stack spacing={1} sx={{ p: 2 }}>
                  {isLoadingBookmarkHistory ? (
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
                            onClick={() => {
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
                                <IconButton
                                  onClick={event => {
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
                                                  : 'Athenahub';

                                      const baseUrl = `${window.location.origin}${paths.dashboard.augmentAi.index}`;
                                      const url = `${baseUrl}?chat_id=${encodeURIComponent(chat.chat_id)}&module=${encodeURIComponent(moduleParam)}`;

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
        button1Text='Close'
        button2Text='Bookmark'
        Button1={() => setBookmarkDialogOpen(false)}
        Button2={() => console.log('Bookmark')}
      />

      {/* Edit Queries Modal */}
      {showEditQueriesModal && (
        <Box
          onClick={() => {
            if (!isSavingQueries) {
              setShowEditQueriesModal(false);
            }
          }}
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1300,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Box
            onClick={e => e.stopPropagation()}
            sx={{
              backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'background.paper',
              borderRadius: '8px',
              boxShadow: theme.shadows[24],
              width: '90%',
              maxWidth: '600px',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Header */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '20px 24px',
                borderBottom: `1px solid ${theme.palette.divider}`,
                flexShrink: 0,
              }}
            >
              <Typography
                variant='h6'
                sx={{
                  fontSize: '18px',
                  fontWeight: 600,
                  color: 'text.primary',
                }}
              >
                Edit Dashboard Queries
              </Typography>
              <IconButton
                onClick={() => {
                  if (!isSavingQueries) {
                    setShowEditQueriesModal(false);
                  }
                }}
                disabled={isSavingQueries}
                size='small'
                sx={{
                  color: 'text.secondary',
                  '&:hover': {
                    backgroundColor: 'action.hover',
                  },
                  '&:disabled': {
                    opacity: 0.5,
                  },
                }}
              >
                <SvgIcon sx={{ fontSize: '20px' }}>
                  <FontAwesomeIcon icon={faXmark} />
                </SvgIcon>
              </IconButton>
            </Box>

            {/* Body */}
            <Box
              sx={{
                padding: '20px 24px',
                overflow: 'hidden',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                minHeight: 0,
              }}
            >
              {isLoadingQueries ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
                  <CircularProgress />
                </Box>
              ) : (
                <Stack spacing={2} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <Typography
                    variant='body2'
                    sx={{
                      fontSize: '13px',
                      color: 'text.secondary',
                      marginBottom: '8px',
                      flexShrink: 0,
                    }}
                  >
                    These are the Python queries that are executed when refreshing this dashboard. You can edit them and save; future refreshes will use the
                    updated queries.
                  </Typography>
                  <Typography
                    variant='caption'
                    sx={{
                      fontSize: '11px',
                      color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.6)' : '#9ca3af',
                      marginBottom: '8px',
                      flexShrink: 0,
                    }}
                  >
                    If you have multiple queries, separate them with a line containing:{' '}
                    <code
                      style={{
                        backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
                        padding: '2px 4px',
                        borderRadius: '4px',
                        fontFamily: 'monospace',
                        fontSize: '11px',
                      }}
                    >
                      # ---- NEXT QUERY ----
                    </code>
                  </Typography>
                  <TextField
                    multiline
                    fullWidth
                    value={editQueriesText}
                    onChange={e => setEditQueriesText(e.target.value)}
                    sx={{
                      flex: 1,
                      '& .MuiInputBase-root': {
                        fontFamily: 'monospace',
                        fontSize: '12px',
                        height: '100%',
                        alignItems: 'flex-start',
                      },
                      '& .MuiInputBase-input': {
                        padding: '8px',
                        lineHeight: '1.5',
                        overflowY: 'auto !important',
                        height: '100% !important',
                        minHeight: '260px',
                        maxHeight: 'calc(90vh - 300px)',
                      },
                    }}
                    placeholder='Enter Python queries here...'
                    variant='outlined'
                  />
                </Stack>
              )}
            </Box>

            {/* Footer */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
                padding: '16px 24px',
                borderTop: `1px solid ${theme.palette.divider}`,
                flexShrink: 0,
              }}
            >
              <Button
                variant='outlined'
                onClick={handleRestoreClick}
                disabled={isSavingQueries || isRestoringDashboard || !selectedDashboard?.dashboard_id}
                startIcon={
                  <SvgIcon sx={{ fontSize: '14px' }}>
                    <FontAwesomeIcon icon={faRefresh} />
                  </SvgIcon>
                }
                sx={{
                  textTransform: 'none',
                  borderRadius: '6px',
                  padding: '6px 16px',
                  borderColor: '#dc2626',
                  color: '#dc2626',
                  '&:hover': {
                    borderColor: '#b91c1c',
                    backgroundColor: 'rgba(220, 38, 38, 0.1)',
                  },
                  '&:disabled': {
                    borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                    color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)',
                  },
                }}
                title='Restore to original (ground truth) state'
              >
                {isRestoringDashboard ? 'Restoring...' : 'Restore'}
              </Button>
              <Stack direction='row' gap={2}>
                <Button
                  variant='outlined'
                  onClick={() => setShowEditQueriesModal(false)}
                  disabled={isSavingQueries || isRestoringDashboard}
                  sx={{
                    textTransform: 'none',
                    borderRadius: '6px',
                    padding: '6px 16px',
                    borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
                    color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                    '&:hover': {
                      borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)',
                      backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                    },
                    '&:disabled': {
                      borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                      color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)',
                    },
                  }}
                >
                  Cancel
                </Button>
                <Button
                  variant='contained'
                  onClick={saveEditedQueries}
                  disabled={isSavingQueries || isRestoringDashboard}
                  sx={{
                    textTransform: 'none',
                    borderRadius: '6px',
                    padding: '6px 16px',
                    backgroundColor: theme.palette.primary.main,
                    color: '#ffffff',
                    '&:hover': {
                      backgroundColor: theme.palette.primary.main,
                    },
                    '&:disabled': {
                      backgroundColor: theme.palette.primary.main,
                      opacity: 0.6,
                      color: '#ffffff',
                    },
                  }}
                >
                  {isSavingQueries ? 'Saving...' : 'Save Queries'}
                </Button>
              </Stack>
            </Box>
          </Box>
        </Box>
      )}

      {/* Edit Mappings Modal */}
      {showEditMappingsModal && (
        <Box
          onClick={() => {
            if (!isSavingMappings) {
              setShowEditMappingsModal(false);
            }
          }}
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1300,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Box
            onClick={e => e.stopPropagation()}
            sx={{
              backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'background.paper',
              borderRadius: '8px',
              boxShadow: theme.shadows[24],
              width: '95%',
              maxWidth: '1200px',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Header */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '20px 24px',
                borderBottom: `1px solid ${theme.palette.divider}`,
                flexShrink: 0,
              }}
            >
              <Typography
                variant='h6'
                sx={{
                  fontSize: '18px',
                  fontWeight: 600,
                  color: 'text.primary',
                }}
              >
                Edit Dashboard Mappings
              </Typography>
              <Stack direction='row' gap={1}>
                <Button
                  variant='outlined'
                  size='small'
                  onClick={() => setShowViewJsonModal(true)}
                  disabled={isSavingMappings}
                  sx={{
                    textTransform: 'none',
                    fontSize: '12px',
                    padding: '4px 12px',
                  }}
                >
                  View JSON
                </Button>
                <IconButton
                  onClick={() => {
                    if (!isSavingMappings) {
                      setShowEditMappingsModal(false);
                    }
                  }}
                  disabled={isSavingMappings}
                  size='small'
                  sx={{
                    color: 'text.secondary',
                    '&:hover': {
                      backgroundColor: 'action.hover',
                    },
                    '&:disabled': {
                      opacity: 0.5,
                    },
                  }}
                >
                  <SvgIcon sx={{ fontSize: '20px' }}>
                    <FontAwesomeIcon icon={faXmark} />
                  </SvgIcon>
                </IconButton>
              </Stack>
            </Box>

            {/* Body */}
            <Box
              sx={{
                padding: '20px 24px',
                overflowY: 'auto',
                overflowX: 'hidden',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                minHeight: 0,
              }}
            >
              {isLoadingMappings ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '200px' }}>
                  <CircularProgress />
                </Box>
              ) : (
                <>
                  <Typography
                    variant='body2'
                    sx={{
                      fontSize: '13px',
                      color: 'text.secondary',
                      marginBottom: '8px',
                      flexShrink: 0,
                    }}
                  >
                    Edit query mappings for KPIs and charts. Each element maps to a query and dataframe.
                  </Typography>

                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    {/* KPIs Section */}
                    {editMappingsStructure.kpis && editMappingsStructure.kpis.length > 0 && (
                      <Box sx={{ flexShrink: 0 }}>
                        <Typography variant='subtitle2' sx={{ fontSize: '14px', fontWeight: 600, mb: 1 }}>
                          KPIs
                        </Typography>
                        <Box sx={{ overflowX: 'auto', position: 'relative' }}>
                          <Box
                            component='table'
                            sx={{
                              width: '100%',
                              minWidth: '550px',
                              tableLayout: 'fixed',
                              borderCollapse: 'collapse',
                              fontSize: '12px',
                              '& th, & td': {
                                padding: '8px',
                                border: `1px solid ${theme.palette.divider}`,
                                textAlign: 'left',
                                verticalAlign: 'middle',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              },
                              '& th': {
                                backgroundColor: theme.palette.mode === 'dark' ? 'rgba(18, 18, 18, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                                fontWeight: 600,
                                position: 'sticky',
                                top: 0,
                                zIndex: 10,
                                boxShadow: theme.palette.mode === 'dark' ? '0 2px 4px rgba(0, 0, 0, 0.3)' : '0 2px 4px rgba(0, 0, 0, 0.1)',
                              },
                              '& th:nth-of-type(1)': { width: '20%' }, // Title
                              '& th:nth-of-type(2)': { width: '10%' }, // Query Index
                              '& th:nth-of-type(3)': { width: '18%' }, // Source DF
                              '& th:nth-of-type(4)': { width: '20%' }, // Result Key
                              '& th:nth-of-type(5)': { width: '18%' }, // Dimension Column
                              '& th:nth-of-type(6)': { width: '14%' }, // Actions
                              '& tr': {
                                borderBottom: `1px solid ${theme.palette.divider}`,
                              },
                              '& td': {
                                wordBreak: 'break-word',
                              },
                            }}
                          >
                            <thead>
                              <tr>
                                <th>Title</th>
                                <th>Query Index</th>
                                <th>Source DF</th>
                                <th>Result Key</th>
                                <th>Dimension Column</th>
                                <th>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {editMappingsStructure.kpis.map((kpi: any, idx: number) => (
                                <tr key={idx}>
                                  <td style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{kpi.title || `KPI ${idx + 1}`}</td>
                                  <td>
                                    <TextField
                                      type='number'
                                      value={kpi.query_index ?? ''}
                                      onChange={e => {
                                        const newStructure = { ...editMappingsStructure };
                                        newStructure.kpis[idx] = {
                                          ...newStructure.kpis[idx],
                                          query_index: e.target.value ? parseInt(e.target.value) : null,
                                        };
                                        updateMappingsStructure(newStructure);
                                      }}
                                      size='small'
                                      fullWidth
                                      placeholder='0'
                                    />
                                  </td>
                                  <td>
                                    <TextField
                                      type='text'
                                      value={kpi.source_df_name || ''}
                                      onChange={e => {
                                        const newStructure = { ...editMappingsStructure };
                                        newStructure.kpis[idx] = {
                                          ...newStructure.kpis[idx],
                                          source_df_name: e.target.value || null,
                                        };
                                        updateMappingsStructure(newStructure);
                                      }}
                                      size='small'
                                      fullWidth
                                      placeholder='df1, dashboard_results...'
                                    />
                                  </td>
                                  <td>
                                    <TextField
                                      type='text'
                                      value={kpi.result_key || ''}
                                      onChange={e => {
                                        const newStructure = { ...editMappingsStructure };
                                        newStructure.kpis[idx] = {
                                          ...newStructure.kpis[idx],
                                          result_key: e.target.value || null,
                                        };
                                        updateMappingsStructure(newStructure);
                                      }}
                                      size='small'
                                      fullWidth
                                      placeholder='total_sites, chart1_regional_sites...'
                                    />
                                  </td>
                                  <td>
                                    <TextField
                                      type='text'
                                      value={kpi.dimension_column || ''}
                                      onChange={e => {
                                        const newStructure = { ...editMappingsStructure };
                                        newStructure.kpis[idx] = {
                                          ...newStructure.kpis[idx],
                                          dimension_column: e.target.value || null,
                                        };
                                        updateMappingsStructure(newStructure);
                                      }}
                                      size='small'
                                      fullWidth
                                      placeholder='Region, Commercial Category...'
                                    />
                                  </td>
                                  <td>
                                    <Stack direction='row' gap={0.5} justifyContent='center'>
                                      <Tooltip title='Move up' arrow>
                                        <IconButton
                                          size='small'
                                          onClick={() => swapKpiUp(idx)}
                                          disabled={idx === 0 || isSavingMappings}
                                          sx={{
                                            padding: '6px',
                                            border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                                            borderRadius: '6px',
                                            backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
                                            color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                            '&:hover': {
                                              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(130, 2, 99, 0.2)' : 'rgba(130, 2, 99, 0.1)',
                                              borderColor: '#820263',
                                              color: '#820263',
                                              transform: 'translateY(-2px)',
                                            },
                                            '&:disabled': {
                                              opacity: 0.4,
                                              borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)',
                                              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.01)',
                                              color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)',
                                              cursor: 'not-allowed',
                                            },
                                            transition: 'all 0.2s ease-in-out',
                                          }}
                                        >
                                          <SvgIcon sx={{ fontSize: '14px' }}>
                                            <FontAwesomeIcon icon={faChevronUp} />
                                          </SvgIcon>
                                        </IconButton>
                                      </Tooltip>
                                      <Tooltip title='Move down' arrow>
                                        <IconButton
                                          size='small'
                                          onClick={() => swapKpiDown(idx)}
                                          disabled={idx >= editMappingsStructure.kpis.length - 1 || isSavingMappings}
                                          sx={{
                                            padding: '6px',
                                            border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                                            borderRadius: '6px',
                                            backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
                                            color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                            '&:hover': {
                                              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(130, 2, 99, 0.2)' : 'rgba(130, 2, 99, 0.1)',
                                              borderColor: '#820263',
                                              color: '#820263',
                                              transform: 'translateY(2px)',
                                            },
                                            '&:disabled': {
                                              opacity: 0.4,
                                              borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)',
                                              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.01)',
                                              color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)',
                                              cursor: 'not-allowed',
                                            },
                                            transition: 'all 0.2s ease-in-out',
                                          }}
                                        >
                                          <SvgIcon sx={{ fontSize: '14px' }}>
                                            <FontAwesomeIcon icon={faChevronDown} />
                                          </SvgIcon>
                                        </IconButton>
                                      </Tooltip>
                                    </Stack>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </Box>
                        </Box>
                      </Box>
                    )}

                    {/* Charts Section */}
                    {editMappingsStructure.charts && editMappingsStructure.charts.length > 0 && (
                      <Box sx={{ flexShrink: 0, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                        <Typography variant='subtitle2' sx={{ fontSize: '14px', fontWeight: 600, mb: 1 }}>
                          Charts
                        </Typography>
                        <Box
                          sx={{
                            overflowX: 'auto',
                            position: 'relative',
                          }}
                        >
                          <Box
                            component='table'
                            sx={{
                              width: '100%',
                              minWidth: '550px',
                              tableLayout: 'fixed',
                              borderCollapse: 'collapse',
                              fontSize: '12px',
                              '& th, & td': {
                                padding: '8px',
                                border: `1px solid ${theme.palette.divider}`,
                                textAlign: 'left',
                                verticalAlign: 'middle',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              },
                              '& th': {
                                backgroundColor: theme.palette.mode === 'dark' ? 'rgba(18, 18, 18, 0.95)' : 'rgba(255, 255, 255, 0.95)',
                                fontWeight: 600,
                                position: 'sticky',
                                top: 0,
                                zIndex: 10,
                                boxShadow: theme.palette.mode === 'dark' ? '0 2px 4px rgba(0, 0, 0, 0.3)' : '0 2px 4px rgba(0, 0, 0, 0.1)',
                              },
                              '& th:nth-of-type(1)': { width: '20%' }, // Title
                              '& th:nth-of-type(2)': { width: '10%' }, // Query Index
                              '& th:nth-of-type(3)': { width: '18%' }, // Source DF
                              '& th:nth-of-type(4)': { width: '20%' }, // Result Key
                              '& th:nth-of-type(5)': { width: '18%' }, // Dimension Column
                              '& th:nth-of-type(6)': { width: '14%' }, // Actions
                              '& tr': {
                                borderBottom: `1px solid ${theme.palette.divider}`,
                              },
                              '& td': {
                                wordBreak: 'break-word',
                              },
                            }}
                          >
                            <thead>
                              <tr>
                                <th>Title</th>
                                <th>Query Index</th>
                                <th>Source DF</th>
                                <th>Result Key</th>
                                <th>Dimension Column</th>
                                <th>Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {editMappingsStructure.charts.map((chart: any, idx: number) => (
                                <tr key={idx}>
                                  <td style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{chart.title || `Chart ${idx + 1}`}</td>
                                  <td>
                                    <TextField
                                      type='number'
                                      value={chart.query_index ?? ''}
                                      onChange={e => {
                                        const newStructure = { ...editMappingsStructure };
                                        newStructure.charts[idx] = {
                                          ...newStructure.charts[idx],
                                          query_index: e.target.value ? parseInt(e.target.value) : null,
                                        };
                                        updateMappingsStructure(newStructure);
                                      }}
                                      size='small'
                                      fullWidth
                                      placeholder='0'
                                    />
                                  </td>
                                  <td>
                                    <TextField
                                      type='text'
                                      value={chart.source_df_name || ''}
                                      onChange={e => {
                                        const newStructure = { ...editMappingsStructure };
                                        newStructure.charts[idx] = {
                                          ...newStructure.charts[idx],
                                          source_df_name: e.target.value || null,
                                        };
                                        updateMappingsStructure(newStructure);
                                      }}
                                      size='small'
                                      fullWidth
                                      placeholder='df_region, dashboard_results...'
                                    />
                                  </td>
                                  <td>
                                    <TextField
                                      type='text'
                                      value={chart.result_key || ''}
                                      onChange={e => {
                                        const newStructure = { ...editMappingsStructure };
                                        newStructure.charts[idx] = {
                                          ...newStructure.charts[idx],
                                          result_key: e.target.value || null,
                                        };
                                        updateMappingsStructure(newStructure);
                                      }}
                                      size='small'
                                      fullWidth
                                      placeholder='chart1_regional_sites...'
                                    />
                                  </td>
                                  <td>
                                    <TextField
                                      type='text'
                                      value={chart.dimension_column || ''}
                                      onChange={e => {
                                        const newStructure = { ...editMappingsStructure };
                                        newStructure.charts[idx] = {
                                          ...newStructure.charts[idx],
                                          dimension_column: e.target.value || null,
                                        };
                                        updateMappingsStructure(newStructure);
                                      }}
                                      size='small'
                                      fullWidth
                                      placeholder='Region, City...'
                                    />
                                  </td>
                                  <td>
                                    <Stack direction='row' gap={0.5} justifyContent='center'>
                                      <Tooltip title='Move up' arrow>
                                        <IconButton
                                          size='small'
                                          onClick={() => swapChartUp(idx)}
                                          disabled={idx === 0 || isSavingMappings}
                                          sx={{
                                            padding: '6px',
                                            border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                                            borderRadius: '6px',
                                            backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
                                            color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                            '&:hover': {
                                              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(130, 2, 99, 0.2)' : 'rgba(130, 2, 99, 0.1)',
                                              borderColor: '#820263',
                                              color: '#820263',
                                              transform: 'translateY(-2px)',
                                            },
                                            '&:disabled': {
                                              opacity: 0.4,
                                              borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)',
                                              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.01)',
                                              color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)',
                                              cursor: 'not-allowed',
                                            },
                                            transition: 'all 0.2s ease-in-out',
                                          }}
                                        >
                                          <SvgIcon sx={{ fontSize: '14px' }}>
                                            <FontAwesomeIcon icon={faChevronUp} />
                                          </SvgIcon>
                                        </IconButton>
                                      </Tooltip>
                                      <Tooltip title='Move down' arrow>
                                        <IconButton
                                          size='small'
                                          onClick={() => swapChartDown(idx)}
                                          disabled={idx >= editMappingsStructure.charts.length - 1 || isSavingMappings}
                                          sx={{
                                            padding: '6px',
                                            border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                                            borderRadius: '6px',
                                            backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.02)',
                                            color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                            '&:hover': {
                                              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(130, 2, 99, 0.2)' : 'rgba(130, 2, 99, 0.1)',
                                              borderColor: '#820263',
                                              color: '#820263',
                                              transform: 'translateY(2px)',
                                            },
                                            '&:disabled': {
                                              opacity: 0.4,
                                              borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)',
                                              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'rgba(0, 0, 0, 0.01)',
                                              color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.4)',
                                              cursor: 'not-allowed',
                                            },
                                            transition: 'all 0.2s ease-in-out',
                                          }}
                                        >
                                          <SvgIcon sx={{ fontSize: '14px' }}>
                                            <FontAwesomeIcon icon={faChevronDown} />
                                          </SvgIcon>
                                        </IconButton>
                                      </Tooltip>
                                    </Stack>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </Box>
                        </Box>
                      </Box>
                    )}

                    {/* Column Mappings Section */}
                    <Box sx={{ flexShrink: 0 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, flexShrink: 0 }}>
                        <Typography variant='subtitle2' sx={{ fontSize: '14px', fontWeight: 600 }}>
                          Column Mappings (for Drilldown Pattern Matching)
                        </Typography>
                        <IconButton size='small' onClick={() => setColumnMappingsExpanded(!columnMappingsExpanded)} sx={{ padding: '4px' }}>
                          <SvgIcon sx={{ fontSize: '14px' }}>
                            <FontAwesomeIcon icon={columnMappingsExpanded ? faChevronDown : faChevronUp} />
                          </SvgIcon>
                        </IconButton>
                      </Box>
                      <Collapse in={columnMappingsExpanded}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          <Typography
                            variant='caption'
                            sx={{
                              fontSize: '12px',
                              color: 'text.secondary',
                              mb: 1,
                              display: 'block',
                            }}
                          >
                            Configure custom patterns to map dimension_column values to DataFrame column names during drilldowns. These mappings are
                            dashboard-specific and user-specific.
                          </Typography>
                          <Box>
                            <Typography variant='caption' sx={{ fontSize: '12px', color: 'text.secondary', mb: 0.5, display: 'block' }}>
                              Suffixes to Remove (JSON array format)
                            </Typography>
                            <TextField
                              multiline
                              fullWidth
                              value={JSON.stringify(columnMappings.suffixes || [], null, 2)}
                              onChange={e => {
                                try {
                                  const parsed = JSON.parse(e.target.value || '[]');
                                  setColumnMappings({ ...columnMappings, suffixes: Array.isArray(parsed) ? parsed : [] });
                                  const newStructure = {
                                    ...editMappingsStructure,
                                    column_mappings: { ...columnMappings, suffixes: Array.isArray(parsed) ? parsed : [] },
                                  };
                                  updateMappingsStructure(newStructure);
                                } catch (e) {
                                  // Invalid JSON, ignore
                                }
                              }}
                              size='small'
                              rows={3}
                              sx={{
                                '& .MuiInputBase-root': {
                                  fontFamily: 'monospace',
                                  fontSize: '11px',
                                },
                                '& .MuiInputBase-input': {
                                  resize: 'vertical',
                                  minHeight: '60px',
                                },
                              }}
                              placeholder='["_distribution", "_status", ...]'
                              variant='outlined'
                            />
                            <Typography
                              variant='caption'
                              sx={{
                                fontSize: '11px',
                                color: 'text.secondary',
                                mt: 0.5,
                                display: 'block',
                                fontStyle: 'italic',
                              }}
                            >
                              JSON array of suffixes to remove from dimension_column before matching (e.g., "region_distribution" → "region")
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant='caption' sx={{ fontSize: '12px', color: 'text.secondary', mb: 0.5, display: 'block' }}>
                              Prefixes to Remove (JSON array format)
                            </Typography>
                            <TextField
                              multiline
                              fullWidth
                              value={JSON.stringify(columnMappings.prefixes || [], null, 2)}
                              onChange={e => {
                                try {
                                  const parsed = JSON.parse(e.target.value || '[]');
                                  setColumnMappings({ ...columnMappings, prefixes: Array.isArray(parsed) ? parsed : [] });
                                  const newStructure = {
                                    ...editMappingsStructure,
                                    column_mappings: { ...columnMappings, prefixes: Array.isArray(parsed) ? parsed : [] },
                                  };
                                  updateMappingsStructure(newStructure);
                                } catch (e) {
                                  // Invalid JSON, ignore
                                }
                              }}
                              size='small'
                              rows={3}
                              sx={{
                                '& .MuiInputBase-root': {
                                  fontFamily: 'monospace',
                                  fontSize: '11px',
                                },
                                '& .MuiInputBase-input': {
                                  resize: 'vertical',
                                  minHeight: '60px',
                                },
                              }}
                              placeholder='["top_20_", ...]'
                              variant='outlined'
                            />
                            <Typography
                              variant='caption'
                              sx={{
                                fontSize: '11px',
                                color: 'text.secondary',
                                mt: 0.5,
                                display: 'block',
                                fontStyle: 'italic',
                              }}
                            >
                              JSON array of prefixes to remove from dimension_column before matching (e.g., "top_20_region" → "region")
                            </Typography>
                          </Box>
                          <Box>
                            <Typography variant='caption' sx={{ fontSize: '12px', color: 'text.secondary', mb: 0.5, display: 'block' }}>
                              Keyword Mappings (JSON format)
                            </Typography>
                            <TextField
                              multiline
                              fullWidth
                              value={JSON.stringify(columnMappings.keyword_mappings || {}, null, 2)}
                              onChange={e => {
                                try {
                                  const parsed = JSON.parse(e.target.value || '{}');
                                  setColumnMappings({
                                    ...columnMappings,
                                    keyword_mappings: typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {},
                                  });
                                  const newStructure = {
                                    ...editMappingsStructure,
                                    column_mappings: {
                                      ...columnMappings,
                                      keyword_mappings: typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {},
                                    },
                                  };
                                  updateMappingsStructure(newStructure);
                                } catch (e) {
                                  // Invalid JSON, ignore
                                }
                              }}
                              size='small'
                              rows={4}
                              sx={{
                                '& .MuiInputBase-root': {
                                  fontFamily: 'monospace',
                                  fontSize: '11px',
                                },
                                '& .MuiInputBase-input': {
                                  resize: 'vertical',
                                  minHeight: '80px',
                                },
                              }}
                              placeholder='{"region": ["Region"], "province": ["Province"], ...}'
                              variant='outlined'
                            />
                            <Typography
                              variant='caption'
                              sx={{
                                fontSize: '11px',
                                color: 'text.secondary',
                                mt: 0.5,
                                display: 'block',
                                fontStyle: 'italic',
                              }}
                            >
                              JSON object mapping keywords to possible DataFrame column name variations (e.g.,{' '}
                              {`{"region": ["Region"], "province": ["Province"]}`})
                            </Typography>
                          </Box>
                        </Box>
                      </Collapse>
                    </Box>

                    {/* JSON Editor (Collapsible) */}
                    <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1, flexShrink: 0 }}>
                        <Typography variant='caption' sx={{ fontSize: '12px', color: 'text.secondary' }}>
                          Advanced: Edit Raw JSON
                        </Typography>
                        <IconButton size='small' onClick={() => setJsonEditorExpanded(!jsonEditorExpanded)} sx={{ padding: '4px' }}>
                          <SvgIcon sx={{ fontSize: '14px' }}>
                            <FontAwesomeIcon icon={jsonEditorExpanded ? faChevronDown : faChevronUp} />
                          </SvgIcon>
                        </IconButton>
                      </Box>
                      <Collapse in={jsonEditorExpanded}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
                          <TextField
                            multiline
                            fullWidth
                            value={editMappingsText}
                            onChange={e => {
                              setEditMappingsText(e.target.value);
                              try {
                                const parsed = JSON.parse(e.target.value);
                                const normalizedParsed = {
                                  kpis: (parsed.kpis || []).map((kpi: any) => ({
                                    ...kpi,
                                    result_key: kpi.result_key || null,
                                    dimension_column: kpi.dimension_column || null,
                                  })),
                                  charts: (parsed.charts || []).map((chart: any) => ({
                                    ...chart,
                                    result_key: chart.result_key || null,
                                    dimension_column: chart.dimension_column || null,
                                  })),
                                };
                                setEditMappingsStructure(normalizedParsed);
                              } catch (e) {
                                // Invalid JSON, ignore
                              }
                            }}
                            rows={5}
                            sx={{
                              '& .MuiInputBase-root': {
                                fontFamily: 'monospace',
                                fontSize: '11px',
                              },
                              '& .MuiInputBase-input': {
                                padding: '8px',
                                lineHeight: '1.5',
                                resize: 'vertical',
                                minHeight: '50px',
                                overflow: 'hidden',
                              },
                            }}
                            placeholder='Enter JSON structure here...'
                            variant='outlined'
                          />
                        </Box>
                      </Collapse>
                    </Box>
                  </Box>
                </>
              )}
            </Box>

            {/* Footer */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: 2,
                padding: '16px 24px',
                borderTop: `1px solid ${theme.palette.divider}`,
                flexShrink: 0,
              }}
            >
              <Button
                variant='outlined'
                onClick={() => setShowEditMappingsModal(false)}
                disabled={isSavingMappings}
                sx={{
                  textTransform: 'none',
                  borderRadius: '6px',
                  padding: '6px 16px',
                  borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
                  color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                  '&:hover': {
                    borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)',
                    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                  },
                  '&:disabled': {
                    borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                    color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)',
                  },
                }}
              >
                Cancel
              </Button>
              <Button
                variant='contained'
                onClick={saveEditedMappings}
                disabled={isSavingMappings}
                sx={{
                  textTransform: 'none',
                  borderRadius: '6px',
                  padding: '6px 16px',
                  backgroundColor: theme.palette.primary.main,
                  color: '#ffffff',
                  '&:hover': {
                    backgroundColor: theme.palette.primary.main,
                  },
                  '&:disabled': {
                    backgroundColor: theme.palette.primary.main,
                    opacity: 0.6,
                    color: '#ffffff',
                  },
                }}
              >
                {isSavingMappings ? 'Saving...' : 'Save Mappings'}
              </Button>
            </Box>
          </Box>
        </Box>
      )}

      {/* View JSON Modal */}
      {showViewJsonModal && (
        <Box
          onClick={() => setShowViewJsonModal(false)}
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1400,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Box
            onClick={e => e.stopPropagation()}
            sx={{
              backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'background.paper',
              borderRadius: '8px',
              boxShadow: theme.shadows[24],
              width: '90%',
              maxWidth: '800px',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Header */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '20px 24px',
                borderBottom: `1px solid ${theme.palette.divider}`,
                flexShrink: 0,
              }}
            >
              <Typography
                variant='h6'
                sx={{
                  fontSize: '18px',
                  fontWeight: 600,
                  color: 'text.primary',
                }}
              >
                View JSON
              </Typography>
              <Stack direction='row' gap={1} alignItems='center'>
                <Tooltip title='Copy' arrow>
                  <IconButton
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(editMappingsText);
                        showSnackbar('success', 'JSON copied to clipboard!');
                      } catch (err) {
                        console.error('Failed to copy:', err);
                        showSnackbar('error', 'Failed to copy to clipboard');
                      }
                    }}
                    size='small'
                    sx={{
                      color: 'text.secondary',
                      border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)'}`,
                      borderRadius: '6px',
                      padding: '6px',
                      '&:hover': {
                        backgroundColor: theme.palette.mode === 'dark' ? 'rgba(130, 2, 99, 0.2)' : 'rgba(130, 2, 99, 0.1)',
                        borderColor: '#820263',
                        color: '#820263',
                      },
                      transition: 'all 0.2s ease-in-out',
                    }}
                  >
                    <SvgIcon sx={{ fontSize: '16px' }}>
                      <FontAwesomeIcon icon={faCopy} />
                    </SvgIcon>
                  </IconButton>
                </Tooltip>
                <IconButton
                  onClick={() => setShowViewJsonModal(false)}
                  size='small'
                  sx={{
                    color: 'text.secondary',
                    '&:hover': {
                      backgroundColor: 'action.hover',
                    },
                  }}
                >
                  <SvgIcon sx={{ fontSize: '20px' }}>
                    <FontAwesomeIcon icon={faXmark} />
                  </SvgIcon>
                </IconButton>
              </Stack>
            </Box>

            {/* Body */}
            <Box
              sx={{
                padding: '20px 24px',
                overflow: 'auto',
                flex: 1,
                minHeight: 0,
              }}
            >
              <TextField
                multiline
                fullWidth
                value={editMappingsText}
                disabled
                sx={{
                  '& .MuiInputBase-root': {
                    fontFamily: 'monospace',
                    fontSize: '12px',
                  },
                  '& .MuiInputBase-input': {
                    padding: '12px',
                    lineHeight: '1.5',
                  },
                }}
                variant='outlined'
              />
            </Box>

            {/* Footer */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: 2,
                padding: '16px 24px',
                borderTop: `1px solid ${theme.palette.divider}`,
                flexShrink: 0,
              }}
            >
              <Button
                variant='contained'
                onClick={() => setShowViewJsonModal(false)}
                sx={{
                  textTransform: 'none',
                  borderRadius: '6px',
                  padding: '6px 16px',
                  backgroundColor: theme.palette.primary.main,
                  color: '#ffffff',
                  '&:hover': {
                    backgroundColor: theme.palette.primary.main,
                  },
                }}
              >
                Close
              </Button>
            </Box>
          </Box>
        </Box>
      )}

      {/* Restore Confirmation Modal */}
      {showRestoreConfirmModal && (
        <Box
          onClick={() => {
            if (!isRestoringDashboard) {
              setShowRestoreConfirmModal(false);
            }
          }}
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1400,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Box
            onClick={e => e.stopPropagation()}
            sx={{
              backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'background.paper',
              borderRadius: '8px',
              boxShadow: theme.shadows[24],
              width: '90%',
              maxWidth: '500px',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Header */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '20px 24px',
                borderBottom: `1px solid ${theme.palette.divider}`,
                flexShrink: 0,
              }}
            >
              <Typography
                variant='h6'
                sx={{
                  fontSize: '18px',
                  fontWeight: 600,
                  color: 'text.primary',
                }}
              >
                Confirm Restore
              </Typography>
              <IconButton
                onClick={() => {
                  if (!isRestoringDashboard) {
                    setShowRestoreConfirmModal(false);
                  }
                }}
                disabled={isRestoringDashboard}
                size='small'
                sx={{
                  color: 'text.secondary',
                  '&:hover': {
                    backgroundColor: 'action.hover',
                  },
                  '&:disabled': {
                    opacity: 0.5,
                  },
                }}
              >
                <SvgIcon sx={{ fontSize: '20px' }}>
                  <FontAwesomeIcon icon={faXmark} />
                </SvgIcon>
              </IconButton>
            </Box>

            {/* Body */}
            <Box
              sx={{
                padding: '20px 24px',
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              <Typography
                variant='body2'
                sx={{
                  fontSize: '14px',
                  color: 'text.secondary',
                }}
              >
                Are you sure you want to restore this dashboard to its original (ground truth) state? This will overwrite any changes made after the dashboard
                was first saved.
              </Typography>
            </Box>

            {/* Footer */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: 2,
                padding: '16px 24px',
                borderTop: `1px solid ${theme.palette.divider}`,
                flexShrink: 0,
              }}
            >
              <Button
                variant='outlined'
                onClick={() => setShowRestoreConfirmModal(false)}
                disabled={isRestoringDashboard}
                sx={{
                  textTransform: 'none',
                  borderRadius: '6px',
                  padding: '6px 16px',
                  borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
                  color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                  '&:hover': {
                    borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)',
                    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                  },
                  '&:disabled': {
                    borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                    color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)',
                  },
                }}
              >
                Cancel
              </Button>
              <Button
                variant='contained'
                onClick={restoreDashboard}
                disabled={isRestoringDashboard}
                sx={{
                  textTransform: 'none',
                  borderRadius: '6px',
                  padding: '6px 16px',
                  backgroundColor: '#dc2626',
                  color: '#ffffff',
                  '&:hover': {
                    backgroundColor: '#b91c1c',
                  },
                  '&:disabled': {
                    backgroundColor: '#dc2626',
                    opacity: 0.6,
                    color: '#ffffff',
                  },
                }}
              >
                {isRestoringDashboard ? 'Restoring...' : 'Restore'}
              </Button>
            </Box>
          </Box>
        </Box>
      )}

      {/* Save Dashboard Modal */}
      {showSaveDashboardModal && (
        <Box
          onClick={() => {
            if (!isSavingDashboard) {
              setShowSaveDashboardModal(false);
              setDashboardName('');
              setCategoryName('');
              setSelectedCategory(null);
              setCurrentVisualsStructure(null);
            }
          }}
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1300,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Box
            onClick={e => e.stopPropagation()}
            sx={{
              backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'background.paper',
              borderRadius: '8px',
              boxShadow: theme.shadows[24],
              width: '90%',
              maxWidth: '500px',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Header */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '20px 24px',
                borderBottom: `1px solid ${theme.palette.divider}`,
                flexShrink: 0,
              }}
            >
              <Typography
                variant='h6'
                sx={{
                  fontSize: '18px',
                  fontWeight: 600,
                  color: 'text.primary',
                }}
              >
                Save Dashboard
              </Typography>
              <IconButton
                onClick={() => {
                  if (!isSavingDashboard) {
                    setShowSaveDashboardModal(false);
                    setDashboardName('');
                    setCategoryName('');
                    setSelectedCategory(null);
                    setCurrentVisualsStructure(null);
                  }
                }}
                disabled={isSavingDashboard}
                size='small'
                sx={{
                  color: 'text.secondary',
                  '&:hover': {
                    backgroundColor: 'action.hover',
                  },
                  '&:disabled': {
                    opacity: 0.5,
                  },
                }}
              >
                <SvgIcon sx={{ fontSize: '20px' }}>
                  <FontAwesomeIcon icon={faXmark} />
                </SvgIcon>
              </IconButton>
            </Box>

            {/* Body */}
            <Box
              sx={{
                padding: '20px 24px',
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              {/* Dashboard name */}
              <Stack direction='column' gap={1}>
                <Typography
                  variant='body2'
                  sx={{
                    fontSize: '14px',
                    color: 'text.primary',
                    fontWeight: 600,
                  }}
                >
                  Enter a name for this dashboard:
                </Typography>
                <TextField
                  fullWidth
                  value={dashboardName}
                  onChange={e => setDashboardName(e.target.value)}
                  placeholder='Dashboard name'
                  label='Dashboard name'
                  variant='outlined'
                  disabled={isSavingDashboard}
                  autoFocus={!!selectedCategory}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !isSavingDashboard && dashboardName.trim() && (selectedCategory || categoryName.trim())) {
                      confirmSaveDashboard();
                    }
                  }}
                  sx={{
                    '& .MuiInputBase-root': {
                      fontSize: '16px',
                    },
                  }}
                />
              </Stack>

              {/* Category selection / creation */}
              <Stack direction='column' gap={1} sx={{ mt: 2 }}>
                <Typography
                  variant='body2'
                  sx={{
                    fontSize: '14px',
                    color: 'text.primary',
                    fontWeight: 600,
                  }}
                >
                  Move Dashboard to category:
                </Typography>

                {/* Category menu using CustomMenuButton (pattern from response.tsx, adapted for page state) */}
                <Box sx={{ width: '100%', '& button': { width: '100%', justifyContent: 'space-between' } }}>
                  <CustomMenuButton
                    isIconButton={false}
                    buttonText={selectedCategory}
                    buttonVariant='outlined'
                    buttonColor='inherit'
                    menuItems={[
                      {
                        title: 'New Category',
                        icon: faPlus,
                        onClick: () => {
                          // Switch to new category mode and set button text to "New Category"
                          setIsNewCategoryMode(true);
                          setSelectedCategory('New Category'); // Set button text to "New Category"
                          setCategoryName('');
                        },
                      },
                      ...(categoryMenuItems.length
                        ? [
                            {
                              title: 'divider',
                              onClick: () => {},
                            },
                            ...categoryMenuItems,
                          ]
                        : []),
                    ]}
                  />
                </Box>

                {/* When "New Category" is selected, show a text field to enter the category name */}
                {isNewCategoryMode && (
                  <TextField
                    fullWidth
                    value={categoryName}
                    onChange={e => setCategoryName(e.target.value)}
                    placeholder='Category name'
                    label='Category name'
                    variant='outlined'
                    disabled={isSavingDashboard}
                    onKeyDown={e => {
                      if (e.key === 'Enter' && !isSavingDashboard && categoryName.trim()) {
                        // Move focus to dashboard name field
                        const dashboardInput = document.querySelector('input[placeholder="Dashboard name"]') as HTMLInputElement;
                        if (dashboardInput) {
                          dashboardInput.focus();
                        }
                      }
                    }}
                    sx={{
                      marginTop: '8px',
                      '& .MuiInputBase-root': {
                        fontSize: '16px',
                      },
                    }}
                  />
                )}
              </Stack>
            </Box>

            {/* Footer */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: 2,
                padding: '16px 24px',
                borderTop: `1px solid ${theme.palette.divider}`,
                flexShrink: 0,
              }}
            >
              <Button
                variant='outlined'
                onClick={() => {
                  if (!isSavingDashboard) {
                    setShowSaveDashboardModal(false);
                    // Reset form back to default state
                    setDashboardName('');
                    setCategoryName('');
                    setSelectedCategory(null);
                    setIsNewCategoryMode(false);
                    setCurrentVisualsStructure(null);
                  }
                }}
                disabled={isSavingDashboard}
                sx={{
                  textTransform: 'none',
                  borderRadius: '6px',
                  padding: '6px 16px',
                  borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
                  color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                  '&:hover': {
                    borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)',
                    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                  },
                  '&:disabled': {
                    borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                    color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.5)' : 'rgba(0, 0, 0, 0.5)',
                  },
                }}
              >
                Cancel
              </Button>
              <Button
                variant='contained'
                onClick={confirmSaveDashboard}
                disabled={isSavingDashboard || !dashboardName.trim() || (!selectedCategory && !categoryName.trim())}
                sx={{
                  textTransform: 'none',
                  borderRadius: '6px',
                  padding: '6px 16px',
                  backgroundColor: theme.palette.primary.main,
                  color: '#ffffff',
                  '&:hover': {
                    backgroundColor: theme.palette.primary.main,
                  },
                  '&:disabled': {
                    backgroundColor: theme.palette.primary.main,
                    opacity: 0.6,
                    color: '#ffffff',
                  },
                }}
              >
                {isSavingDashboard ? 'Saving...' : 'Save'}
              </Button>
            </Box>
          </Box>
        </Box>
      )}

      {/* New Dashboard Category Dialog */}
      {showNewDashboardCategoryDialog && (
        <Box
          onClick={() => {
            setShowNewDashboardCategoryDialog(false);
            setNewDashboardCategoryName('');
          }}
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            zIndex: 1300,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Box
            onClick={e => e.stopPropagation()}
            sx={{
              backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'background.paper',
              borderRadius: '8px',
              boxShadow: theme.shadows[24],
              width: '90%',
              maxWidth: '400px',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Header */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '20px 24px',
                borderBottom: `1px solid ${theme.palette.divider}`,
                flexShrink: 0,
              }}
            >
              <Typography
                variant='h6'
                sx={{
                  fontSize: '18px',
                  fontWeight: 600,
                  color: 'text.primary',
                }}
              >
                New Dashboard Category
              </Typography>
              <IconButton
                onClick={() => {
                  setShowNewDashboardCategoryDialog(false);
                  setNewDashboardCategoryName('');
                }}
                size='small'
                sx={{
                  color: 'text.secondary',
                  '&:hover': {
                    backgroundColor: 'action.hover',
                  },
                }}
              >
                <SvgIcon sx={{ fontSize: '20px' }}>
                  <FontAwesomeIcon icon={faXmark} />
                </SvgIcon>
              </IconButton>
            </Box>

            {/* Body */}
            <Box
              sx={{
                padding: '20px 24px',
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              <Typography
                variant='body2'
                sx={{
                  fontSize: '14px',
                  color: 'text.secondary',
                }}
              >
                Enter a category name for your new dashboard:
              </Typography>
              <TextField
                fullWidth
                value={newDashboardCategoryName}
                onChange={e => setNewDashboardCategoryName(e.target.value)}
                placeholder='Category name'
                variant='outlined'
                autoFocus
                onKeyDown={e => {
                  if (e.key === 'Enter' && newDashboardCategoryName.trim()) {
                    handleConfirmNewDashboardCategory();
                  }
                }}
                sx={{
                  '& .MuiInputBase-root': {
                    fontSize: '14px',
                  },
                }}
              />
            </Box>

            {/* Footer */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: 2,
                padding: '16px 24px',
                borderTop: `1px solid ${theme.palette.divider}`,
                flexShrink: 0,
              }}
            >
              <Button
                variant='outlined'
                onClick={() => {
                  setShowNewDashboardCategoryDialog(false);
                  setNewDashboardCategoryName('');
                }}
                sx={{
                  textTransform: 'none',
                  borderRadius: '6px',
                  padding: '6px 16px',
                  borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.2)',
                  color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                  '&:hover': {
                    borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.3)',
                    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                  },
                }}
              >
                Cancel
              </Button>
              <Button
                variant='contained'
                onClick={handleConfirmNewDashboardCategory}
                disabled={!newDashboardCategoryName.trim()}
                sx={{
                  textTransform: 'none',
                  borderRadius: '6px',
                  padding: '6px 16px',
                  backgroundColor: theme.palette.primary.main,
                  color: '#ffffff',
                  '&:hover': {
                    backgroundColor: theme.palette.primary.main,
                  },
                  '&:disabled': {
                    backgroundColor: theme.palette.primary.main,
                    opacity: 0.6,
                    color: '#ffffff',
                  },
                }}
              >
                Continue
              </Button>
            </Box>
          </Box>
        </Box>
      )}
    </>
  );
};

export default Page;
