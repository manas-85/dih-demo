'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { useMounted } from 'src/lib/hooks/use-mounted';
import AdvancedFiltersPanel from 'src/custom-components/custom-filter-view/custom-filter-view';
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
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowUp,
  faCopy,
  faPencil,
  faComment,
  faXmark,
  faPenToSquare,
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
  faFileContract,
  faTableCells,
  faList,
  faMinus,
  faMaximize,
  faEllipsis,
  faEllipsisVertical,
} from '@fortawesome/pro-regular-svg-icons';
import {
  faFilter,
  faChevronDown,
  faAnglesUpDown,
  faBookmark,
  faBoxOpen,
  faArrowDown,
  faChevronUp,
  faChevronLeft,
  faChevronRight,
  faPlay,
  faBolt,
  faTrash,
} from '@fortawesome/pro-light-svg-icons';
import { faMagnifyingGlass, faFileArrowUp, faRefresh } from '@fortawesome/pro-regular-svg-icons';
import { useDropzone } from 'react-dropzone';
import { useTheme } from '@mui/material/styles';
import { FileDropzone, type File } from './components/file-dropzone';
import NavInfo from 'src/sections/dashboard/augment-ai/nav-info';
import Source from './components/source';
import Assistant from './components/assistant';
import Response from './components/response';
import AssetsResponse from './components/asset-response';
import SafetyResponse from './components/safety-response';
import LeaseResponse from './components/lease-response';
import DynamicGraphs from './components/dynamic-graphs';
import ChartChatView from './components/chart-chat-view';
import { Scrollbar } from 'src/components/scrollbar';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
const SaveDashboardDialog = dynamic(() => import('./components/save-dashboard-dialog'), { ssr: false });
const NewDashboardCategoryDialog = dynamic(() => import('./components/new-dashboard-category-dialog'), { ssr: false });
import { TruncatedTypography } from './components/truncated-typography';
import { TruncatedListItemText } from './components/truncated-list-item-text';
const EditQueriesDialog = dynamic(() => import('./components/edit-queries-dialog'), { ssr: false });
const ViewJsonDialog = dynamic(() => import('./components/view-json-dialog'), { ssr: false });
const RestoreConfirmationDialog = dynamic(() => import('./components/restore-confirmation-dialog'), { ssr: false });
const SearchChatsDialog = dynamic(() => import('./components/search-chats-dialog'), { ssr: false });
const BookmarkedChatsDialog = dynamic(() => import('./components/bookmarked-chats-dialog'), { ssr: false });
import ModuleToggleButtons from './components/module-toggle-buttons';
import PromptInputArea from './components/prompt-input-area';
import AssistantStepsSection from './components/assistant-steps-section';
const EditMappingsModal = dynamic(() => import('./components/edit-mappings-modal'), { ssr: false });
import QuestionHeader from './components/question-header';
import ConversationHistoryItem from './components/conversation-history-item';
import { LiPanelLeft } from 'src/icons/li-icons';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { paths } from 'src/paths';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { augmentAiApi } from 'src/app/api/augment-ai';
import StaticGraphData from './Static-GraphData.json';
import { useAuthStore } from 'src/lib/stores/auth-store';
import DashboardCardIcon from './components/dashboard-card-icon';
import { isModuleWithAPI, AI_AGENTS_ALLOWED_EMAILS } from './utils/module-mappings';
import { useAugmentAiStore } from 'src/lib/stores/augment-ai-store';
import { ErrorBoundary } from 'src/components/error-boundary';
import { useCarousel } from './hooks/use-carousel';
import { useAugmentAuth } from './hooks/use-augment-auth';
import { useAssistantSteps } from './hooks/use-assistant-steps';
import { useFileDetection } from './hooks/use-file-detection';
import { useHubInsight } from './hooks/use-hub-insight';
import { useSuggestions } from './hooks/use-suggestions';
import { useChatHistory } from './hooks/use-chat-history';
import { useConversation } from './hooks/use-conversation';
import { useDashboardFilters } from './hooks/use-dashboard-filters';
import { useDashboardState } from './hooks/use-dashboard-state';
import { useDashboardEditing } from './hooks/use-dashboard-editing';
import type { ChartItem, ChatMessage, KpiItem, VisualData } from './types/augment-ai';

const Page = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isMounted = useMounted();
  const { setComponent, clearComponent, showSnackbar } = useUI<UiContextType>();
  const theme = useTheme();
  const user = useAuthStore(state => state.user);
  const uiMode = user?.uiMode;
  const isAIModeOnly = uiMode?.toLowerCase() === 'ai';

  // Detect if running on DIH domain
  const isDihDomain = typeof window !== 'undefined' && window.location.hostname === 'dih.augmentgroup.ai';

  const shouldShowAIAgents = user?.email && AI_AGENTS_ALLOWED_EMAILS.includes(user.email);

  // Conversation state, refs, and helpers
  const {
    conversationHistory,
    setConversationHistory,
    submittedQuery,
    setSubmittedQuery,
    fullResponse,
    setFullResponse,
    bottomInput,
    setBottomInput,
    editingQuestionId,
    setEditingQuestionId,
    currentChatId,
    setCurrentChatId,
    conversationContext,
    setConversationContext,
    hideHistory,
    setHideHistory,
    isViewingLoadedHistory,
    setIsViewingLoadedHistory,
    conversationHistoryRef,
    conversationRefs,
    bottomInputRef,
    bottomInputBoxRef,
    resetConversation,
    groupChatsByPeriod,
    formatDate,
  } = useConversation();

  // CSV upload for Insight - driven by BE: GET /m2/GetAnalyzer when AI suite is opened (left panel); clear-csv-analyzer only when isAnalyzer is true
  const [isCsvAnalyzerUser, setIsCsvAnalyzerUser] = useState<boolean>(false);
  const [hasExecutiveAccess, setHasExecutiveAccess] = useState<boolean>(false);
  const [uploadedCsvFile, setUploadedCsvFile] = useState<Array<{ filename: string }> | null>(null);
  const [csvUploadLabel, setCsvUploadLabel] = useState<string | null>(null);
  const [isUploadingCsv, setIsUploadingCsv] = useState<boolean>(false);

  const handleCSVUpload = useCallback(
    async (files: File[]) => {
      if (!files.length) return;
      const invalid = files.filter(f => !f.name.toLowerCase().endsWith('.csv'));
      if (invalid.length > 0) {
        showSnackbar('error', `Invalid file type. Only CSV allowed: ${invalid.map(f => f.name).join(', ')}`);
        return;
      }
      setIsUploadingCsv(true);
      try {
        const result = await augmentAiApi.uploadCsvAnalyzer(files);
        setUploadedCsvFile(result.uploaded_files ?? null);
        setCsvUploadLabel(result.total_uploaded != null ? `${result.total_uploaded} file(s)` : `${files.length} file(s)`);
        let msg = `Uploaded ${result.total_uploaded ?? files.length} file(s)`;
        if (result.uploaded_files?.length) {
          msg += `: ${result.uploaded_files.map(f => f.filename).join(', ')}`;
        }
        if (result.total_failed && result.total_failed > 0) msg += `. ${result.total_failed} failed.`;
        showSnackbar('success', msg);
      } catch (err) {
        showSnackbar('error', err instanceof Error ? err.message : 'Failed to upload CSV');
        setUploadedCsvFile(null);
        setCsvUploadLabel(null);
      } finally {
        setIsUploadingCsv(false);
      }
    },
    [showSnackbar]
  );

  const clearCSVData = useCallback(async () => {
    try {
      await augmentAiApi.clearCsvAnalyzer();
      setUploadedCsvFile(null);
      setCsvUploadLabel(null);
      showSnackbar('success', 'CSV data cleared');
    } catch {
      setUploadedCsvFile(null);
      setCsvUploadLabel(null);
    }
  }, [showSnackbar]);

  const handleRemoveCsvFile = useCallback(
    async (filename: string) => {
      const remaining = uploadedCsvFile?.filter(f => f.filename !== filename) ?? [];
      if (remaining.length === 0) {
        // Last file removed — clear backend session
        await clearCSVData();
      } else {
        setUploadedCsvFile(remaining);
        setCsvUploadLabel(`${remaining.length} file(s)`);
      }
    },
    [uploadedCsvFile, clearCSVData]
  );

  const [searchInput, setSearchInput] = useState<string>('');
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [bannerVisible, setBannerVisible] = useState(true);
  const [files, setFiles] = useState<File[]>([]);
  const { isAuthenticating, authError } = useAugmentAuth();
  const carouselTexts = ['intelligence', 'advantage', 'enterprise'];
  const dashboardCarouselTexts = ['dashboards', 'insights', 'analytics', 'decisions'];
  const [viewMode, setViewMode] = useState<'prompt' | 'results' | 'chartChat'>('prompt');
  const [activeTab, setActiveTab] = useState<'response' | 'sources' | 'steps'>('response');
  const [shouldStartStreaming, setShouldStartStreaming] = useState<boolean>(false);
  const historyQuestionTextRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const firstResponseRef = useRef<HTMLDivElement | null>(null);
  const shouldStartStreamingRef = useRef(shouldStartStreaming);
  const isInitialMountRef = useRef(true);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const questionHeadingRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const [bottomInputBoxHeight, setBottomInputBoxHeight] = useState<number>(88);
  const inputContainerRef = useRef<HTMLDivElement | null>(null);
  const {
    assistantStepsDone,
    setAssistantStepsDone,
    assistantStepsExpanded,
    setAssistantStepsExpanded,
    assistantStepsDelayComplete,
    setAssistantStepsDelayComplete,
    loadingProgress,
    setLoadingProgress,
    assistantCompletedRef,
    progressBarStartTimeRef,
    resetAssistantSteps,
  } = useAssistantSteps();
  const {
    hubInsightResponse,
    setHubInsightResponse,
    hubInsightThinking,
    setHubInsightThinking,
    hubInsightVisualData,
    setHubInsightVisualData,
    pendingHubQuestion,
    setPendingHubQuestion,
    chartChatTarget,
    setChartChatTarget,
    getCleanThinkingText,
    parseVisualScriptContent,
    extractVisualsStructure,
    resetHubInsight,
  } = useHubInsight();
  const [questionExpanded, setQuestionExpanded] = useState<boolean>(false);
  const [showQuestionMore, setShowQuestionMore] = useState<boolean>(false);
  const [questionHasMultipleLines, setQuestionHasMultipleLines] = useState<boolean>(false);
  const [isLoadingChatDetails, setIsLoadingChatDetails] = useState<boolean>(false); // Track loading state for chat details
  const { safety, clearSafety, processSafety, asset, clearAsset, processAsset, lease, clearLease, processLease } = useFileDetection();
  const [isStreaming, setIsStreaming] = useState<boolean>(false); // Track streaming state for stop button
  const stopHandlerRef = useRef<(() => void) | null>(null); // Ref to stop handler from Response component
  const questionTextRef = useRef<HTMLDivElement | null>(null);
  // Dashboard listing/viewing state (extracted to hook)
  const {
    isDashboardMode,
    setIsDashboardMode,
    selectedDashboard,
    setSelectedDashboard,
    dashboardState,
    setDashboardState,
    isLoadingDashboardState,
    setIsLoadingDashboardState,
    dashboardUpdatedAt,
    setDashboardUpdatedAt,
    dashboards,
    setDashboards,
    isLoadingDashboards,
    selectedCategoryFilter,
    setSelectedCategoryFilter,
    expandedCategories,
    setExpandedCategories,
    categoryCarouselIndices,
    setCategoryCarouselIndices,
    categoryViewAllMode,
    setCategoryViewAllMode,
    categoryAnimationDirection,
    setCategoryAnimationDirection,
    dashboardSearchQuery,
    setDashboardSearchQuery,
    dashboardSortFilter,
    setDashboardSortFilter,
    dashboardViewMode,
    setDashboardViewMode,
    dashboardSearchInputRef,
    categoryMenuItems,
  } = useDashboardState();
  // Saved dashboard filters (extracted to hook)
  const {
    dashboardFilterDefs,
    setDashboardFilterDefs,
    dashboardFilterState,
    setDashboardFilterState,
    isDashboardFilterApplying,
    openFilterPanel,
    setOpenFilterPanel,
    dashboardFilterItems,
    activeFilterCount,
    dashboardFilterCategories,
    dashboardAppliedFilters,
    handleDashboardFilterApply,
    handleFilterPanelClose,
    advancedFiltersPanelRef,
    pendingDashboardFilterState,
  } = useDashboardFilters(selectedDashboard, setDashboardState, setDashboardUpdatedAt, showSnackbar);
  // Dashboard editing/saving/restoring (extracted to hook)
  const {
    showNewDashboardCategoryDialog,
    setShowNewDashboardCategoryDialog,
    newDashboardCategoryName,
    setNewDashboardCategoryName,
    autoSaveCategory,
    setAutoSaveCategory,
    showEditQueriesModal,
    setShowEditQueriesModal,
    editQueriesText,
    setEditQueriesText,
    isLoadingQueries,
    isSavingQueries,
    showRestoreConfirmModal,
    setShowRestoreConfirmModal,
    isRestoringDashboard,
    showEditMappingsModal,
    setShowEditMappingsModal,
    editMappingsText,
    setEditMappingsText,
    editMappingsStructure,
    setEditMappingsStructure,
    originalMappingsStructure,
    isLoadingMappings,
    isSavingMappings,
    showViewJsonModal,
    setShowViewJsonModal,
    jsonEditorExpanded,
    setJsonEditorExpanded,
    columnMappingsExpanded,
    setColumnMappingsExpanded,
    columnMappings,
    setColumnMappings,
    isRefreshingDashboard,
    showSaveDashboardModal,
    setShowSaveDashboardModal,
    dashboardName,
    setDashboardName,
    categoryName,
    setCategoryName,
    categoryDescription,
    setCategoryDescription,
    selectedCategory,
    setSelectedCategory,
    selectedIcon,
    setSelectedIcon,
    isNewCategoryMode,
    setIsNewCategoryMode,
    isSavingDashboard,
    currentVisualsStructure,
    setCurrentVisualsStructure,
    categoryDescriptions,
    categoryMenuItemsWithActions,
    formatLastRefreshed,
    handleConfirmNewDashboardCategory,
    openEditQueriesModal,
    openEditMappingsModal,
    updateMappingsStructure,
    swapKpiUp,
    swapKpiDown,
    swapChartUp,
    swapChartDown,
    saveEditedMappings,
    handleRefreshDashboard,
    saveEditedQueries,
    handleRestoreClick,
    restoreDashboard,
    handleSaveDashboard,
    confirmSaveDashboard,
    handleSaveDashboardFromSideNav,
    closeSaveDashboardModal,
    closeNewDashboardCategoryDialog,
  } = useDashboardEditing({
    selectedDashboard,
    dashboardState,
    setDashboardState,
    setIsLoadingDashboardState,
    setDashboardUpdatedAt,
    dashboards,
    setDashboards,
    setDashboardFilterDefs,
    setDashboardFilterState,
    showSnackbar,
    currentChatId,
    submittedQuery,
    hubInsightVisualData,
    extractVisualsStructure,
    isDashboardMode,
    categoryMenuItems,
    setIsDashboardMode,
    setSelectedCategoryFilter,
    setViewMode,
    setBannerVisible,
  });

  // Promo card minimize state
  const [isPromoCardMinimized, setIsPromoCardMinimized] = useState<boolean>(false);

  const apiCallStartedSignal = useAugmentAiStore(s => s.apiCallStartedSignal);
  useEffect(() => {
    if (apiCallStartedSignal) {
      setIsStreaming(true);
    }
  }, [apiCallStartedSignal]);

  // Keyboard shortcut for dashboard search (⌘K or Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Check for Cmd+K (Mac) or Ctrl+K (Windows/Linux)
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        // Only focus if in dashboard mode and no dashboard is selected
        if (isDashboardMode && !selectedDashboard && dashboardSearchInputRef.current) {
          dashboardSearchInputRef.current.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDashboardMode, selectedDashboard]);

  const { index: carouselIndex, trackRef: carouselTrackRef } = useCarousel(carouselTexts);
  const { index: dashboardCarouselIndex, trackRef: dashboardCarouselTrackRef } = useCarousel(dashboardCarouselTexts);

  const [toggleOption, setToggleOption] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const isDih = window.location.hostname === 'dih.augmentgroup.ai';
      const savedToggleOption = localStorage.getItem('augmentAiToggleOption');
      const option = savedToggleOption || 'Insight';

      // If on DIH domain, ensure module is one of the allowed ones
      if (isDih && !['Insight', 'Asset', 'Lease'].includes(option)) {
        return 'Insight';
      }

      return option;
    }
    return 'Insight';
  });

  const {
    searchDialogOpen,
    setSearchDialogOpen,
    searchQuery,
    setSearchQuery,
    chatHistory,
    setChatHistory,
    isLoadingChatHistory,
    fetchChatHistoryForSearch,
    filteredChatHistory,
    bookmarkDialogOpen,
    setBookmarkDialogOpen,
    bookmarkSearchQuery,
    setBookmarkSearchQuery,
    bookmarkChatHistory,
    isLoadingBookmarkHistory,
    filteredBookmarkChatHistory,
  } = useChatHistory(toggleOption, groupChatsByPeriod);

  // When AI suite is entered (left panel click → page mounted, auth done), ask BE if current user is analyzer / has executive access; if analyzer, clear CSV session
  useEffect(() => {
    if (isAuthenticating) return;
    let cancelled = false;
    augmentAiApi.getIsAnalyzer().then(({ isAnalyzer, hasExecutiveAccess: access }) => {
      if (cancelled) return;
      setIsCsvAnalyzerUser(isAnalyzer);
      setHasExecutiveAccess(access);
      if (isAnalyzer) {
        augmentAiApi
          .clearCsvAnalyzer()
          .then(() => {
            if (!cancelled) {
              setUploadedCsvFile(null);
              setCsvUploadLabel(null);
            }
          })
          .catch(() => {});
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticating]);

  const handleToggleOptionChange = (newOption: string) => {
    if (toggleOption === 'Safety' && newOption !== 'Safety') {
      clearSafety();
    }

    if (toggleOption === 'Asset' && newOption !== 'Asset') {
      clearAsset();
    }

    if (toggleOption === 'Lease' && newOption !== 'Lease') {
      clearLease();
    }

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

    if (newOption !== 'Safety' && newOption !== 'Asset' && newOption !== 'Lease') {
      setViewMode('prompt');
    }

    setToggleOption(newOption);

    // Save to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('augmentAiToggleOption', newOption);
    }

    if (newOption === 'Safety' || newOption === 'Asset') {
      setSearchInput('');
      setShowSuggestions(false);
    }

    setHideHistory(newOption === 'Safety' || newOption === 'Asset' || newOption === 'Lease');

    resetAssistantSteps();

    const optionMap: { [key: string]: string } = {
      Insight: 'Augment: Insight',
      Hub: 'Augment: Hub',
      Safety: 'Safety',
      Asset: 'Assets',
      Lease: 'Lease',
      'Portfolio Compass': 'Portfolio Compass',
      'Resource Intelligence': 'Resource Intelligence',
      'Market Pulse': 'Market Pulse',
      'Mesec - CDD': 'Mesec - CDD',
      'Performance Inbox': 'Performance Inbox',
    };
    setSelectedAugmentOption(optionMap[newOption] || `Augment: ${newOption}`);

    useAugmentAiStore.getState().setToggleOption(newOption);
  };

  useEffect(() => {
    useAugmentAiStore.getState().setToggleOption(toggleOption);
    const optionMap: { [key: string]: string } = {
      Insight: 'Augment: Insight',
      Hub: 'Augment: Hub',
      Safety: 'Safety',
      Asset: 'Assets',
      Lease: 'Lease',
    };
    setSelectedAugmentOption(optionMap[toggleOption] || `Augment: ${toggleOption}`);
  }, []);

  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const menuOpen = Boolean(menuAnchorEl);
  const [augmentMenuAnchorEl, setAugmentMenuAnchorEl] = useState<null | HTMLElement>(null);
  const augmentMenuOpen = Boolean(augmentMenuAnchorEl);
  const [selectedAugmentOption, setSelectedAugmentOption] = useState<string>('Augment: Insight');

  const [isBottomInputMultiLine, setIsBottomInputMultiLine] = useState<boolean>(false);

  const handleNewChatCreated = useCallback(
    (model: string) => {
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
                  : model === 'Performance Inbox'
                    ? 'Performance Inbox'
                    : 'Hub';

      if (expectedToggleOption === toggleOption) {
        fetchChatHistoryForSearch(model);
        useAugmentAiStore.getState().triggerRefreshChatHistory(model);
      }
    },
    [toggleOption, fetchChatHistoryForSearch]
  );

  const handleNewChatClick = () => {
    // Clear URL completely first
    router.replace(paths.dashboard.augmentAi.index);
    useAugmentAiStore.getState().triggerNewChat();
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
    setHideHistory(agentName === 'Safety' || agentName === 'Asset' || agentName === 'Lease');
    resetAssistantSteps();
    setQuestionExpanded(false);
    setShowQuestionMore(false);
    setEditingQuestionId(null);
    setCurrentChatId(null);
    setConversationContext([]);
    setHubInsightResponse('');
    setHubInsightThinking('');
    setHubInsightVisualData(null);
  };

  // Handle chart chat click - transition to chart chat view
  const handleChartChatClick = useCallback((chart: ChartItem) => {
    setChartChatTarget(chart);
    setViewMode('chartChat');
  }, []);

  const handleChartChatBack = useCallback(() => {
    setChartChatTarget(null);
    setViewMode('results');
  }, []);

  const isMobileScreen = useMediaQuery('(max-width: 600px)');

  // Reset minimize state when switching from mobile to desktop
  useEffect(() => {
    if (!isMobileScreen && isPromoCardMinimized) {
      setIsPromoCardMinimized(false);
    }
  }, [isMobileScreen, isPromoCardMinimized]);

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

  const { quickActions, allAiAgents, aiAgents, allSuggestions, filteredSuggestions, suggestions } = useSuggestions({
    toggleOption,
    searchInput,
    shouldShowAIAgents,
    isCsvAnalyzerUser,
    hasExecutiveAccess,
    isDihDomain,
    paletteMode: theme.palette.mode,
  });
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

  const sidebarExpanded = useAugmentAiStore(s => s.sidebarExpanded);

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
    if (assistantStepsDelayComplete && toggleOption === 'Safety' && files.length > 0 && !safety.results && !safety.isProcessing) {
      processSafety(files[0]);
    }
  }, [assistantStepsDelayComplete, toggleOption, files]);

  useEffect(() => {
    if (assistantStepsDelayComplete && toggleOption === 'Asset' && files.length > 0 && !asset.results && !asset.isProcessing) {
      processAsset(files[0]);
    }
  }, [assistantStepsDelayComplete, toggleOption, files]);

  useEffect(() => {
    if (assistantStepsDelayComplete && toggleOption === 'Lease' && files.length > 0 && !lease.results && !lease.isProcessing) {
      processLease(files[0]);
    }
  }, [assistantStepsDelayComplete, toggleOption, files]);

  const newChatSignal = useAugmentAiStore(s => s.newChatSignal);
  useEffect(() => {
    if (newChatSignal === 0) return; // Skip initial render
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

    resetAssistantSteps();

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
  }, [newChatSignal]);

  const storeSearchDialogOpen = useAugmentAiStore(s => s.searchDialogOpen);
  useEffect(() => {
    if (storeSearchDialogOpen && isModuleWithAPI(toggleOption)) {
      setSearchDialogOpen(true);
      useAugmentAiStore.getState().setSearchDialogOpen(false); // Reset signal
    }
  }, [storeSearchDialogOpen, toggleOption]);

  const storeBookmarkDialogOpen = useAugmentAiStore(s => s.bookmarkDialogOpen);
  useEffect(() => {
    if (storeBookmarkDialogOpen) {
      setBookmarkDialogOpen(true);
      useAugmentAiStore.getState().setBookmarkDialogOpen(false); // Reset signal
    }
  }, [storeBookmarkDialogOpen]);

  // Reset store signals on unmount so stale dashboard/chat doesn't reload on re-visit
  useEffect(() => {
    return () => {
      useAugmentAiStore.getState().resetPageSignals();
    };
  }, []);

  const showDashboardSignal = useAugmentAiStore(s => s.showDashboardSignal);
  useEffect(() => {
    if (showDashboardSignal === 0) return; // Skip initial render
    setIsDashboardMode(true);
    setViewMode('prompt');
    setBannerVisible(false);
    setAugmentMenuAnchorEl(null);
    setSelectedCategoryFilter(null);
    setSelectedDashboard(null);
    setDashboardState(null);
    setDashboardUpdatedAt(null);
    setDashboardFilterDefs([]);
    setDashboardFilterState({});
    setOpenFilterPanel(false);
    useAugmentAiStore.getState().triggerClearSelectedDashboard();
    router.replace(paths.dashboard.augmentAi.index, { scroll: false });
  }, [showDashboardSignal]);

  const loadDashboardSignal = useAugmentAiStore(s => s.loadDashboardSignal);
  useEffect(() => {
    if (!loadDashboardSignal) return;
    const { dashboard_id, dashboard_name } = loadDashboardSignal;

    const loadDashboard = async () => {
      setAugmentMenuAnchorEl(null);
      try {
        setIsLoadingDashboardState(true);
        setSelectedDashboard({ dashboard_id, dashboard_name });
        setIsDashboardMode(true);
        setViewMode('prompt');
        setBannerVisible(false);
        setDashboardState(null);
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

        const state = await augmentAiApi.getDashboardState(dashboard_id);
        setDashboardState(state as unknown as Record<string, unknown>);
        setDashboardUpdatedAt(state?.state?.updated_at || null);

        type FilterDef = { filter_id: string; label: string; options?: string[] };
        const rawFilterDefs: FilterDef[] = state?.state?.filter_definitions ?? (state?.state?.visuals_json as { filters?: FilterDef[] })?.filters ?? [];
        const filterDefs = rawFilterDefs.filter(f => (f?.options?.length ?? 0) > 0);
        setDashboardFilterDefs(filterDefs);
        setDashboardFilterState(state?.state?.filter_state ?? {});
        pendingDashboardFilterState.current = state?.state?.filter_state ?? {};

        const newUrl = `${paths.dashboard.augmentAi.index}?dashboard_id=${encodeURIComponent(dashboard_id)}`;
        router.replace(newUrl, { scroll: false });

        if (isInitialMountRef.current) {
          isInitialMountRef.current = false;
        }
      } catch (error) {
        setDashboardState(null);
        setDashboardFilterDefs([]);
        setDashboardFilterState({});
      } finally {
        setIsLoadingDashboardState(false);
      }
    };
    loadDashboard();
  }, [loadDashboardSignal]);

  const filterCategorySignal = useAugmentAiStore(s => s.filterCategorySignal);
  useEffect(() => {
    if (!filterCategorySignal) return;
    setSelectedCategoryFilter(filterCategorySignal.category);
  }, [filterCategorySignal]);

  const saveDashboardSignal = useAugmentAiStore(s => s.saveDashboardSignal);
  useEffect(() => {
    if (!saveDashboardSignal) return;
    handleSaveDashboardFromSideNav(saveDashboardSignal.category);
  }, [saveDashboardSignal]);

  const loadChatDetailsSignal = useAugmentAiStore(s => s.loadChatDetailsSignal);
  useEffect(() => {
    if (!loadChatDetailsSignal) return;
    const { chat_id, model } = loadChatDetailsSignal;

    const loadChatDetails = async () => {
      try {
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
        const isPerformanceInbox = model === 'Performance Inbox';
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
        } else if (isPerformanceInbox) {
          newToggleOption = 'Performance Inbox';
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
          'Performance Inbox': 'Performance Inbox',
        };
        setSelectedAugmentOption(optionMap[newToggleOption] || `Augment: ${newToggleOption}`);
        useAugmentAiStore.getState().setToggleOption(newToggleOption);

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
                    : newToggleOption === 'Performance Inbox'
                      ? 'Performance Inbox'
                      : 'Athenahub';
        const newUrl = `${paths.dashboard.augmentAi.index}?chat_id=${encodeURIComponent(chat_id)}&module=${encodeURIComponent(moduleParam)}`;
        router.replace(newUrl, { scroll: false });

        if (isInitialMountRef.current) {
          isInitialMountRef.current = false;
        }

        useAugmentAiStore.getState().setActiveChatId(chat_id);

        if (chatDetails.messages && Array.isArray(chatDetails.messages)) {
          const parsedHistory = chatDetails.messages.map((msg: ChatMessage, index: number) => {
            let visualData = null;
            let cleanResponse = msg.response || '';

            if (cleanResponse.includes('<script')) {
              try {
                const scriptRegex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
                let match;
                while ((match = scriptRegex.exec(cleanResponse)) !== null) {
                  const scriptContent = match[1].trim();
                  const parsed = parseVisualScriptContent(scriptContent);
                  if (parsed) {
                    visualData = parsed;
                  }
                }
                cleanResponse = cleanResponse.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
              } catch (error) {
                // silently handled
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
              visualData: visualData as VisualData | null,
            };
          });

          setConversationHistory(parsedHistory);

          const contextMessages = parsedHistory.flatMap((item: { query: string; response: string }) => [
            { role: 'user' as const, content: item.query },
            { role: 'assistant' as const, content: item.response },
          ]);
          setConversationContext(contextMessages);
        }
      } catch (error: unknown) {
        if (error && typeof error === 'object' && 'status' in error && (error as { status: number }).status === 404) {
          showSnackbar('error', 'Chat not found.');
          setViewMode('prompt');
          router.replace(paths.dashboard.augmentAi.index);
          useAugmentAiStore.getState().triggerNewChat();
          return;
        }
      } finally {
        setIsLoadingChatDetails(false);
      }
    };
    loadChatDetails();
  }, [loadChatDetailsSignal]);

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

      useAugmentAiStore.getState().triggerLoadDashboard(dashboardId, '');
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
      'Performance Inbox': 'Performance Inbox',
    };
    const model = modelMap[moduleParam] || moduleParam;
    useAugmentAiStore.getState().triggerLoadChatDetails(chatId, model, '');

    // Mark initial mount as complete after dispatching event
    isInitialMountRef.current = false;
  }, [searchParams.toString(), isLoadingDashboardState, selectedDashboard, isLoadingChatDetails, currentChatId]);

  const handleSidebarToggle = () => {
    const newState = !sidebarExpanded;
    useAugmentAiStore.getState().setSidebarExpanded(newState);
    localStorage.setItem('augmentAiSidebarExpanded', JSON.stringify(newState));
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setMenuAnchorEl(null);
  };

  const handleMenuItemClick = (option: string) => {
    handleMenuClose();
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
      'Performance Inbox': 'Performance Inbox',
    };
    const toggleValue = menuToToggleMap[option] || option.replace('Augment: ', '');
    handleToggleOptionChange(toggleValue);

    const moduleOptions = [
      'Augment: Hub',
      'Augment: Insight',
      'Safety',
      'Asset',
      'Portfolio Compass',
      'Resource Intelligence',
      'Market Pulse',
      'Mesec - CDD',
      'Performance Inbox',
    ];
    if (viewMode === 'results' && moduleOptions.includes(option)) {
      setViewMode('prompt');
    }
  };

  const handleFileDrop = (acceptedFiles: File[]) => {
    setFiles(acceptedFiles);
    if ((toggleOption === 'Safety' || toggleOption === 'Asset' || toggleOption === 'Lease') && acceptedFiles.length > 0) {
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
      resetAssistantSteps();
      setAssistantStepsExpanded(true);
      setQuestionExpanded(false);

      if (toggleOption === 'Safety') {
        clearSafety();
      }

      if (toggleOption === 'Asset') {
        clearAsset();
      }

      if (toggleOption === 'Lease') {
        clearLease();
      }

      setTimeout(() => {
        setSelectedAugmentOption(toggleOption);
        const query =
          toggleOption === 'Safety'
            ? 'Safety Equipment Detection'
            : toggleOption === 'Asset'
              ? 'Intelligent Asset Analysis'
              : toggleOption === 'Lease'
                ? 'Intelligent Analyzer'
                : `File upload: ${acceptedFiles.map(f => f.name).join(', ')}`;
        assistantCompletedRef.current = false; // Reset when new question is asked
        setSubmittedQuery(query);
        setViewMode('results');
        setActiveTab('response');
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

                    {/* Hub Menu Item - Hide on DIH domain */}
                    {!isDihDomain && (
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
                    )}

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

                    {/* Safety Detection Menu Item - Hide on DIH domain */}
                    {!isDihDomain && (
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
                    )}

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

                    <MenuItem
                      onClick={() => handleAugmentMenuItemClick('Lease')}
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
                          <FontAwesomeIcon icon={faFileContract} />
                        </SvgIcon>
                        <Typography
                          variant='body2'
                          sx={{
                            color: theme.palette.mode === 'dark' ? 'common.white' : 'grey.800',
                            fontSize: '16px',
                          }}
                        >
                          Lease
                        </Typography>
                      </Stack>
                    </MenuItem>

                    {shouldShowAIAgents && [
                      <Divider
                        key='agents-divider'
                        sx={{
                          borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
                        }}
                      />,

                      /* AUGMENT Agents Separator - Only visible for allowed emails */
                      <Box
                        key='agents-header'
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
                      ...aiAgents.map(agent => (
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
          minHeight: 'calc(100dvh - 100px)',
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
          minHeight: 'calc(100dvh - 100px)',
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
          height: 'calc(100dvh - 180px)',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : '',
          overflow: 'auto',
          minWidth: 0,
          marginLeft: {
            xs: 0, // No margin on mobile
            lg: isAIModeOnly && sidebarExpanded ? '280px' : '0px',
          },
          width: {
            xs: '100%', // Full width on mobile
            lg: isAIModeOnly && sidebarExpanded ? 'calc(100% - 280px)' : '100%',
          },
          transition: 'margin-left 0.3s ease-in-out, width 0.3s ease-in-out',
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
            px: isAIModeOnly ? (sidebarExpanded ? { xs: 2, sm: 3, md: 4 } : { xs: 2, sm: 3, md: 4 }) : { xs: 2, sm: 0, md: 2, lg: 4 },
            py: 0,
          }}
          {...getRootProps()}
        >
          <input {...getInputProps()} />

          {viewMode === 'chartChat' && chartChatTarget ? (
            <ErrorBoundary>
              <ChartChatView chart={chartChatTarget} onBack={handleChartChatBack} />
            </ErrorBoundary>
          ) : viewMode === 'prompt' || (viewMode === 'results' && isDashboardMode) ? (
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
                    <Box sx={{ width: '100%', position: 'relative', minHeight: '100%', mt: 2 }}>
                      {/* Dashboard Action Buttons - Fixed at top */}
                      <Stack
                        direction='row'
                        justifyContent='flex-end'
                        alignItems='center'
                        gap={2}
                        sx={{
                          zIndex: 10,
                          px: 3,
                        }}
                      >
                        {dashboardUpdatedAt && (
                          <Stack direction='row' gap={1} alignItems='center'>
                            <Tooltip title='Refresh'>
                              <IconButton
                                size='medium'
                                disabled={isRefreshingDashboard}
                                onClick={handleRefreshDashboard}
                                sx={{
                                  '&:disabled': { backgroundColor: theme.palette.primary.main, opacity: 0.6, color: '#ffffff' },
                                }}
                              >
                                {isRefreshingDashboard ? (
                                  <CircularProgress size={18} sx={{ color: '#ffffff' }} />
                                ) : (
                                  <SvgIcon sx={{ fontSize: '18px' }}>
                                    <FontAwesomeIcon icon={faRefresh} />
                                  </SvgIcon>
                                )}
                              </IconButton>
                            </Tooltip>
                            <Typography
                              variant='body2'
                              sx={{
                                fontSize: '14px',
                                color: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.7)' : 'rgba(0, 0, 0, 0.6)',
                                fontWeight: 400,
                              }}
                            >
                              Last refreshed: {formatLastRefreshed(dashboardUpdatedAt)}
                            </Typography>
                          </Stack>
                        )}
                        <Stack direction='row' className='dashboard-filter-menu'>
                          {dashboardFilterDefs.length > 0 && (
                            <Button
                              variant='text'
                              color='inherit'
                              size='small'
                              startIcon={
                                <SvgIcon sx={{ fontSize: '14px' }}>
                                  <FontAwesomeIcon icon={faFilter} />
                                </SvgIcon>
                              }
                              disabled={isDashboardFilterApplying}
                              onClick={() => setOpenFilterPanel(prev => !prev)}
                              sx={{
                                textTransform: 'none',
                                fontSize: '14px',
                                '&:disabled': { backgroundColor: theme.palette.primary.main, opacity: 0.6, color: '#ffffff' },
                              }}
                            >
                              Filter
                              {activeFilterCount > 0 && (
                                <Box
                                  component='span'
                                  sx={{ ml: 0.75, bgcolor: 'rgba(255,255,255,0.3)', borderRadius: '10px', px: 0.75, fontSize: 11, fontWeight: 700 }}
                                >
                                  {activeFilterCount}
                                </Box>
                              )}
                            </Button>
                          )}
                          <CustomMenuButton
                            isIconButton
                            buttonIcon={faEllipsisVertical}
                            buttonIconSizeXS={18}
                            buttonIconSizeLG={18}
                            iconButtonColor='default'
                            disabledButton={isLoadingQueries || isLoadingMappings}
                            menuItems={[
                              {
                                title: 'Edit Query',
                                disabled: isLoadingQueries,
                                onClick: async () => {
                                  if (!selectedDashboard?.dashboard_id) return;
                                  await openEditQueriesModal();
                                },
                              },
                              {
                                title: 'Edit Mappings',
                                disabled: isLoadingMappings,
                                onClick: async () => {
                                  if (!selectedDashboard?.dashboard_id) return;
                                  await openEditMappingsModal();
                                },
                              },
                            ]}
                          />
                          {/* Last Refreshed Text */}
                        </Stack>

                        {/* Action Buttons: Filter (left), then Edit Query, Edit Mappings, Refresh */}
                      </Stack>
                      <Box sx={{ width: '100%', px: 2 }}>
                        <ErrorBoundary>
                          <DynamicGraphs
                            visualData={dashboardState}
                            dashboardId={selectedDashboard?.dashboard_id || null}
                            onChartChatClick={handleChartChatClick}
                          />
                        </ErrorBoundary>
                      </Box>
                    </Box>
                  ) : (
                    <Stack
                      direction='column'
                      justifyContent='center'
                      alignItems='center'
                      gap={3}
                      sx={{
                        width: '100%',
                        minHeight: '500px',
                        maxWidth: '1200px',
                        mx: 'auto',
                      }}
                    >
                      {/* Logo + Carousel Text */}
                      <Stack
                        direction='row'
                        justifyContent='center'
                        alignItems='center'
                        gap={1}
                        sx={{
                          pt: isMobileScreen ? 3 : 0,
                        }}
                      >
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
                          height: isPromoCardMinimized ? 'calc(100dvh - 400px)' : { lg: 'calc(100dvh - 240px)', xs: 'calc(100dvh - 390px)' },
                          overflowX: 'hidden',
                          width: '100%',
                          '& .simplebar-scrollbar:before': {
                            display: 'none', // thinner scrollbar
                          },
                        }}
                      >
                        {/* AI Dashboard Creator Promo Card */}
                        <Box
                          sx={{
                            width: isMobileScreen ? '100%' : '65%',
                            mx: 'auto',
                            px: isMobileScreen ? 2 : 0,
                          }}
                        >
                          <Paper
                            elevation={0}
                            sx={{
                              borderRadius: '16px',
                              border: '1px solid',
                              borderColor: 'primary.dark',
                              backgroundColor: 'transparent',
                              p: isMobileScreen ? 2 : 2,
                              display: 'flex',
                              flexDirection: isMobileScreen ? 'column' : 'row',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: isMobileScreen ? 2 : 1,
                              overflow: 'hidden',
                              position: 'relative',
                              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                              height: isMobileScreen && isPromoCardMinimized ? '60px' : 'auto',
                              minHeight: isMobileScreen && isPromoCardMinimized ? '60px' : 'auto',
                            }}
                          >
                            {/* Minimize/Maximize Button - Mobile Only */}
                            {isMobileScreen && (
                              <IconButton
                                onClick={() => setIsPromoCardMinimized(!isPromoCardMinimized)}
                                sx={{
                                  position: 'absolute',
                                  top: isPromoCardMinimized ? '50%' : 8,
                                  right: 8,
                                  transform: isPromoCardMinimized ? 'translateY(-50%)' : 'none',
                                  width: '32px',
                                  height: '32px',
                                  // backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                                  // border: '1px solid',
                                  // borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)',
                                  zIndex: 20, // Higher than overlay
                                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                  '&:hover': {
                                    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(0, 0, 0, 0.08)',
                                    borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.2)',
                                  },
                                }}
                              >
                                <SvgIcon sx={{ fontSize: '16px', color: theme.palette.text.secondary }}>
                                  <FontAwesomeIcon icon={isPromoCardMinimized ? faMaximize : faMinus} />
                                </SvgIcon>
                              </IconButton>
                            )}

                            {/* Minimized State Title - Mobile Only */}
                            {isMobileScreen && isPromoCardMinimized && (
                              <Typography
                                variant='body2'
                                sx={{
                                  position: 'absolute',
                                  top: '50%',
                                  left: 2,
                                  right: 52, // Leave space for the button (32px + 8px padding + 12px margin)
                                  transform: 'translateY(-50%)',
                                  fontSize: '14px',
                                  fontWeight: 600,
                                  color: theme.palette.primary.dark,
                                  zIndex: 5,
                                  opacity: 1,
                                  transition: 'opacity 0.3s ease 0.1s', // Slight delay for smooth appearance
                                  textAlign: 'center',
                                  px: 2, // Add horizontal padding
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                AI Dashboard Creator
                              </Typography>
                            )}

                            {/* Content - Hidden when minimized on mobile */}
                            <Stack
                              direction='column'
                              gap={1}
                              sx={{
                                flex: 1,
                                zIndex: 1,
                                opacity: isMobileScreen && isPromoCardMinimized ? 0 : 1,
                                transform: isMobileScreen && isPromoCardMinimized ? 'translateY(-10px)' : 'translateY(0)',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                pointerEvents: isMobileScreen && isPromoCardMinimized ? 'none' : 'auto',
                                visibility: isMobileScreen && isPromoCardMinimized ? 'hidden' : 'visible',
                              }}
                            >
                              {/* New Badge and Title */}
                              <Stack direction='row' gap={1} alignItems='flex-start' sx={{ width: '100%' }}>
                                <Box
                                  sx={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    px: 1.5,
                                    py: 0.5,
                                    borderRadius: '6px',
                                    border: '1px solid',
                                    borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : '#e0e0e0',
                                    backgroundColor: 'transparent',
                                    width: 'fit-content',
                                    flexShrink: 0,
                                  }}
                                >
                                  <Typography
                                    variant='caption'
                                    sx={{
                                      fontSize: '12px',
                                      fontWeight: 600,
                                      color: theme.palette.text.primary,
                                      textTransform: 'uppercase',
                                      letterSpacing: '0.5px',
                                    }}
                                  >
                                    New
                                  </Typography>
                                </Box>
                                <Stack direction='column' gap={0.5} sx={{ flex: 1 }}>
                                  {/* Title */}
                                  <Typography
                                    variant='h6'
                                    sx={{
                                      fontSize: isMobileScreen ? '14px' : '16px',
                                      fontWeight: 600,
                                      color: theme.palette.primary.dark,
                                      lineHeight: 1.3,
                                    }}
                                  >
                                    Generate AI-powered dashboards using conversational inputs.
                                  </Typography>
                                  <Typography
                                    variant='body2'
                                    sx={{
                                      fontSize: isMobileScreen ? '12px' : '14px',
                                      color: theme.palette.text.secondary,
                                      lineHeight: 1.4,
                                    }}
                                  >
                                    Script Bot Creator orchestrates the required bots seamlessly.
                                  </Typography>
                                </Stack>
                              </Stack>

                              {/* Action Buttons */}
                              <Stack
                                direction={isMobileScreen ? 'column' : 'row'}
                                gap={isMobileScreen ? 1.5 : 2}
                                sx={{ mt: 1.5, width: isMobileScreen ? '100%' : 'auto' }}
                              >
                                <Button
                                  size='medium'
                                  variant='contained'
                                  onClick={handleNewChatClick}
                                  sx={{
                                    width: isMobileScreen ? '100%' : 'auto',
                                    py: isMobileScreen ? 1.5 : 1.2,
                                    px: isMobileScreen ? 3 : 2.5,
                                    fontSize: isMobileScreen ? '16px' : '14px',
                                    fontWeight: 600,
                                    borderRadius: '8px',
                                    textTransform: 'none',
                                  }}
                                >
                                  Create
                                </Button>
                                <Button
                                  size='medium'
                                  variant='outlined'
                                  sx={{
                                    width: isMobileScreen ? '100%' : 'auto',
                                    py: isMobileScreen ? 1.5 : 1.2,
                                    px: isMobileScreen ? 3 : 2.5,
                                    fontSize: isMobileScreen ? '16px' : '14px',
                                    fontWeight: 500,
                                    borderRadius: '8px',
                                    textTransform: 'none',
                                    borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : '#e0e0e0',
                                    color: theme.palette.text.primary,
                                    backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : 'common.white',
                                    '&:hover': {
                                      borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.3)' : '#bdbdbd',
                                      backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
                                    },
                                  }}
                                >
                                  Browse examples
                                </Button>
                              </Stack>
                            </Stack>

                            {/* Thumbnail - Desktop: Right Side, Mobile: Below buttons */}
                            <Box
                              sx={{
                                border: '1px solid',
                                borderColor: theme.palette.primary.dark,
                                position: 'relative',
                                width: isMobileScreen ? '100%' : '120px',
                                height: isMobileScreen ? '140px' : '94px',
                                borderRadius: '12px',
                                overflow: 'hidden',
                                flexShrink: 0,
                                backgroundImage: 'url(/assets/ai-images/thumbnail.jpg)',
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                opacity: isMobileScreen && isPromoCardMinimized ? 0 : 1,
                                transform: isMobileScreen && isPromoCardMinimized ? 'scale(0.8)' : 'scale(1)',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                pointerEvents: isMobileScreen && isPromoCardMinimized ? 'none' : 'auto',
                                visibility: isMobileScreen && isPromoCardMinimized ? 'hidden' : 'visible',
                              }}
                            >
                              {/* Play button overlay */}
                              <Box
                                sx={{
                                  width: isMobileScreen ? '50px' : '40px',
                                  height: isMobileScreen ? '50px' : '40px',
                                  borderRadius: '50%',
                                  backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                  transition: 'all 0.3s ease',
                                  backdropFilter: 'blur(4px)',
                                  '&:hover': {
                                    transform: 'scale(1.1)',
                                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                  },
                                }}
                              >
                                <FontAwesomeIcon
                                  icon={faPlay}
                                  style={{
                                    fontSize: isMobileScreen ? '20px' : '16px',
                                    color: '#ffffff',
                                    marginLeft: '2px', // Slight offset for play icon centering
                                  }}
                                />
                              </Box>
                            </Box>
                          </Paper>
                        </Box>
                        {/* Dashboard Search and Filters - Sticky at top */}
                        <Stack
                          direction='column'
                          gap={2}
                          sx={{
                            width: '100%',
                            maxWidth: '1200px',
                            mx: 'auto',
                            position: 'sticky',
                            backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : '#f5f5f5',
                            top: 0,
                            zIndex: 10,
                            pb: 0,
                          }}
                        >
                          <Typography
                            variant='h6'
                            sx={{
                              fontWeight: 600,
                              fontSize: '18px',
                              color: theme.palette.mode === 'dark' ? 'text.primary' : '#1a1a1a',
                              px: isMobileScreen ? 2 : 2,
                            }}
                          >
                            Dashboards List
                          </Typography>
                          <Box
                            sx={{
                              width: '100%',
                              px: isMobileScreen ? 0 : 0,
                              backgroundColor: isMobileScreen ? 'transparent' : theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                              borderRadius: isMobileScreen ? '0px' : '12px',
                              boxShadow: isMobileScreen
                                ? 'none'
                                : theme.palette.mode === 'dark'
                                  ? '0px 2px 8px rgba(0, 0, 0, 0.3)'
                                  : '0px 2px 8px rgba(0, 0, 0, 0.08)',
                            }}
                          >
                            <Stack
                              p={isMobileScreen ? 0 : 1}
                              direction={isMobileScreen ? 'column' : 'row'}
                              alignItems={isMobileScreen ? 'stretch' : 'center'}
                              justifyContent='space-between'
                              gap={isMobileScreen ? 2 : 2}
                              sx={{
                                flexWrap: isMobileScreen ? 'nowrap' : 'nowrap',
                              }}
                            >
                              {/* Search Input */}
                              <Box
                                sx={{
                                  position: 'relative',
                                  width: isMobileScreen ? '100%' : 'auto',
                                  minWidth: isMobileScreen ? '100%' : '250px',
                                  order: isMobileScreen ? 1 : 1,
                                  px: isMobileScreen ? 2 : 0,
                                }}
                              >
                                <OutlinedInput
                                  inputRef={dashboardSearchInputRef}
                                  placeholder='Search'
                                  value={dashboardSearchQuery}
                                  onChange={e => setDashboardSearchQuery(e.target.value)}
                                  startAdornment={
                                    <FontAwesomeIcon
                                      icon={faMagnifyingGlass}
                                      style={{
                                        fontSize: '16px',
                                        color: theme.palette.text.secondary,
                                        marginRight: '8px',
                                      }}
                                    />
                                  }
                                  endAdornment={
                                    !isMobileScreen && (
                                      <Typography
                                        variant='caption'
                                        sx={{
                                          fontSize: '12px',
                                          color: theme.palette.text.secondary,
                                          backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)',
                                          px: 0.75,
                                          py: 0.25,
                                          borderRadius: '4px',
                                          fontWeight: 500,
                                        }}
                                      >
                                        ⌘K
                                      </Typography>
                                    )
                                  }
                                  sx={{
                                    width: isMobileScreen ? '100%' : 'auto',
                                    height: '40px',
                                    fontSize: '14px',
                                    backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : '#ffffff',
                                    borderRadius: '8px',
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#e0e0e0',
                                    },
                                    '&:hover .MuiOutlinedInput-notchedOutline': {
                                      borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : '#bdbdbd',
                                    },
                                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                      borderColor: theme.palette.primary.main,
                                      borderWidth: '1px',
                                    },
                                  }}
                                />
                              </Box>

                              {/* Filter Buttons */}
                              <Stack
                                direction='row'
                                alignItems='center'
                                gap={1.5}
                                sx={{
                                  flex: isMobileScreen ? 'none' : '1 1 auto',
                                  width: isMobileScreen ? '100%' : 'auto',
                                  justifyContent: isMobileScreen ? 'center' : 'flex-end',
                                  order: isMobileScreen ? 2 : 2,
                                  px: isMobileScreen ? 2 : 0,
                                }}
                              >
                                {/* Filter Toggle Buttons */}
                                <ToggleButtonGroup
                                  value={dashboardSortFilter}
                                  exclusive
                                  onChange={(e, newValue) => {
                                    if (newValue !== null) {
                                      setDashboardSortFilter(newValue);
                                    }
                                  }}
                                  sx={{
                                    width: isMobileScreen ? '100%' : 'auto',
                                    '& .MuiToggleButtonGroup-grouped': {
                                      border: '1px solid',
                                      borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#e0e0e0',
                                      flex: isMobileScreen ? 1 : 'none',
                                      '&:not(:first-of-type)': {
                                        borderLeft: '1px solid',
                                        borderLeftColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#e0e0e0',
                                        marginLeft: '-1px',
                                      },
                                      '&:first-of-type': {
                                        borderTopLeftRadius: '8px',
                                        borderBottomLeftRadius: '8px',
                                      },
                                      '&:last-of-type': {
                                        borderTopRightRadius: '8px',
                                        borderBottomRightRadius: '8px',
                                      },
                                    },
                                  }}
                                >
                                  <ToggleButton
                                    value='recent'
                                    sx={{
                                      height: '40px',
                                      px: isMobileScreen ? 0.5 : 2,
                                      fontSize: isMobileScreen ? '11px' : '14px',
                                      fontWeight: 500,
                                      textTransform: 'none',
                                      whiteSpace: 'nowrap',
                                      backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'common.white',
                                      color: theme.palette.mode === 'dark' ? 'text.primary' : '#666666',
                                      '&.Mui-selected': {
                                        color: '#ffffff',
                                        backgroundColor: theme.palette.primary.main,
                                        '&:hover': {
                                          backgroundColor: theme.palette.primary.dark,
                                        },
                                      },
                                      '&:hover': {
                                        backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
                                      },
                                    }}
                                  >
                                    Recent
                                  </ToggleButton>
                                  <ToggleButton
                                    value='frequent'
                                    sx={{
                                      height: '40px',
                                      px: isMobileScreen ? 0.5 : 2,
                                      fontSize: isMobileScreen ? '11px' : '14px',
                                      fontWeight: 500,
                                      textTransform: 'none',
                                      whiteSpace: 'nowrap',
                                      backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'common.white',
                                      color: theme.palette.mode === 'dark' ? 'text.primary' : '#666666',
                                      '&.Mui-selected': {
                                        color: '#ffffff',
                                        backgroundColor: theme.palette.primary.main,
                                        '&:hover': {
                                          backgroundColor: theme.palette.primary.dark,
                                        },
                                      },
                                      '&:hover': {
                                        backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
                                      },
                                    }}
                                  >
                                    <FontAwesomeIcon
                                      icon={faStar}
                                      style={{
                                        fontSize: isMobileScreen ? '10px' : '14px',
                                        marginRight: isMobileScreen ? '3px' : '6px',
                                      }}
                                    />
                                    {isMobileScreen ? 'Frequent' : 'Most Frequent'}
                                  </ToggleButton>
                                  <ToggleButton
                                    value='recommended'
                                    sx={{
                                      height: '40px',
                                      px: isMobileScreen ? 0.5 : 2,
                                      fontSize: isMobileScreen ? '11px' : '14px',
                                      fontWeight: 500,
                                      textTransform: 'none',
                                      whiteSpace: 'nowrap',
                                      backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'common.white',
                                      color: theme.palette.mode === 'dark' ? 'text.primary' : '#666666',
                                      '&.Mui-selected': {
                                        color: '#ffffff',
                                        backgroundColor: theme.palette.primary.main,
                                        '&:hover': {
                                          backgroundColor: theme.palette.primary.dark,
                                        },
                                      },
                                      '&:hover': {
                                        backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
                                      },
                                    }}
                                  >
                                    <FontAwesomeIcon
                                      icon={faBolt}
                                      style={{
                                        fontSize: isMobileScreen ? '10px' : '14px',
                                        marginRight: isMobileScreen ? '3px' : '6px',
                                      }}
                                    />
                                    Recommended
                                  </ToggleButton>
                                </ToggleButtonGroup>
                              </Stack>
                            </Stack>
                          </Box>
                        </Stack>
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
                                resetAssistantSteps();
                                setAssistantStepsExpanded(true);
                                setQuestionExpanded(false);
                                setIsViewingLoadedHistory(false);
                                setSearchInput(''); // Clear input after submission

                                setTimeout(() => {
                                  setSubmittedQuery(q);
                                  setViewMode('results');
                                  setActiveTab('response');

                                  
                                  setPendingHubQuestion(q); 

                                  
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
                            px={0}
                            direction='column'
                            gap={0}
                            sx={{
                              mt: isMobileScreen ? 3 : 4, // Increased top margin to prevent overlap
                              mb: 2,
                              width: '100%',
                              maxWidth: '1200px',
                              mx: 'auto',
                            }}
                          >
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
                                  // Filter dashboards based on search query
                                  let filteredDashboards = dashboards;

                                  if (dashboardSearchQuery.trim()) {
                                    const searchLower = dashboardSearchQuery.toLowerCase().trim();
                                    filteredDashboards = dashboards.filter(
                                      dashboard =>
                                        dashboard.dashboard_name.toLowerCase().includes(searchLower) ||
                                        dashboard.original_question?.toLowerCase().includes(searchLower) ||
                                        dashboard.category?.toLowerCase().includes(searchLower)
                                    );
                                  }

                                  // Sort dashboards based on selected filter
                                  const sortedDashboards = [...filteredDashboards].sort((a, b) => {
                                    if (dashboardSortFilter === 'recent') {
                                      // Sort by created_at date (most recent first)
                                      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
                                    } else if (dashboardSortFilter === 'frequent') {
                                      // For now, sort by name alphabetically (can be enhanced with usage data later)
                                      return a.dashboard_name.localeCompare(b.dashboard_name);
                                    } else if (dashboardSortFilter === 'recommended') {
                                      // For now, sort by name alphabetically (can be enhanced with recommendation algorithm later)
                                      return a.dashboard_name.localeCompare(b.dashboard_name);
                                    }
                                    return 0;
                                  });

                                  // Group dashboards by category - dashboards without category go to "General"
                                  const groupedDashboards = sortedDashboards.reduce(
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

                                  // Check if no results after filtering
                                  if (sortedCategories.length === 0) {
                                    return (
                                      <Typography
                                        variant='body2'
                                        sx={{
                                          color: theme.palette.mode === 'dark' ? 'text.secondary' : '#666666',
                                          textAlign: 'center',
                                          py: 4,
                                        }}
                                      >
                                        No dashboards found matching "{dashboardSearchQuery}". Try a different search term.
                                      </Typography>
                                    );
                                  }

                                  return (
                                    <>
                                      {sortedCategories.map((category, categoryIndex) => {
                                        const categoryDashboards = groupedDashboards[category];
                                        const totalCount = categoryDashboards.length;
                                        const isViewAllMode = categoryViewAllMode[category] || false;
                                        const carouselIndex = categoryCarouselIndices[category] || 0;
                                        const animationDirection = categoryAnimationDirection[category] || null;
                                        const dashboardsPerPage = 4;
                                        const totalPages = Math.ceil(totalCount / dashboardsPerPage);
                                        const canGoPrev = carouselIndex > 0;
                                        const canGoNext = carouselIndex < totalPages - 1;
                                        const hasMoreThanFour = totalCount > 4;

                                        // Show all dashboards if in view all mode, otherwise show 4 at a time based on carousel index
                                        let visibleDashboards;
                                        if (isViewAllMode) {
                                          visibleDashboards = categoryDashboards;
                                        } else {
                                          const startIndex = carouselIndex * dashboardsPerPage;
                                          const endIndex = startIndex + dashboardsPerPage;
                                          visibleDashboards = categoryDashboards.slice(startIndex, endIndex);
                                        }

                                        const handlePrevious = () => {
                                          if (canGoPrev) {
                                            setCategoryAnimationDirection(prev => ({
                                              ...prev,
                                              [category]: 'right',
                                            }));
                                            setCategoryCarouselIndices(prev => ({
                                              ...prev,
                                              [category]: carouselIndex - 1,
                                            }));
                                            // Clear animation direction after animation completes
                                            setTimeout(() => {
                                              setCategoryAnimationDirection(prev => ({
                                                ...prev,
                                                [category]: null,
                                              }));
                                            }, 600);
                                          }
                                        };

                                        const handleNext = () => {
                                          if (canGoNext) {
                                            setCategoryAnimationDirection(prev => ({
                                              ...prev,
                                              [category]: 'left',
                                            }));
                                            setCategoryCarouselIndices(prev => ({
                                              ...prev,
                                              [category]: carouselIndex + 1,
                                            }));
                                            // Clear animation direction after animation completes
                                            setTimeout(() => {
                                              setCategoryAnimationDirection(prev => ({
                                                ...prev,
                                                [category]: null,
                                              }));
                                            }, 600);
                                          }
                                        };

                                        const handleViewAll = () => {
                                          // Toggle view all mode
                                          setCategoryViewAllMode(prev => ({
                                            ...prev,
                                            [category]: !prev[category],
                                          }));
                                          // Reset carousel index when toggling
                                          if (isViewAllMode) {
                                            setCategoryCarouselIndices(prev => ({
                                              ...prev,
                                              [category]: 0,
                                            }));
                                          }
                                        };

                                        return (
                                          <Box key={category} sx={{ width: '100%', mt: categoryIndex === 0 ? 2 : 5 }}>
                                            {/* Category Heading */}
                                            {isMobileScreen ? (
                                              // Mobile Layout - Vertical stacking
                                              <Stack px={2} direction='column' gap={1} sx={{ mb: 2 }}>
                                                {/* Category Title */}
                                                <Typography
                                                  variant='body1'
                                                  sx={{
                                                    fontWeight: 600,
                                                    fontSize: '16px',
                                                    color: theme.palette.mode === 'dark' ? 'text.primary' : '#1a1a1a',
                                                    textAlign: 'left',
                                                  }}
                                                >
                                                  {category}
                                                </Typography>

                                                {/* Category Description */}
                                                <Typography
                                                  variant='caption'
                                                  sx={{
                                                    fontWeight: 400,
                                                    fontSize: '11px',
                                                    color: theme.palette.text.secondary,
                                                    textAlign: 'left',
                                                    lineHeight: 1.3,
                                                  }}
                                                >
                                                  {categoryDashboards?.[0]?.category_description?.trim() ||
                                                    categoryDescriptions[category] ||
                                                    'Insights and analytics for your business operations.'}
                                                </Typography>

                                                {/* Controls - View All and Navigation */}
                                                {hasMoreThanFour && (
                                                  <Stack direction='row' alignItems='center' justifyContent='space-between' sx={{ mt: 0.5 }}>
                                                    {/* View All/Less Link */}
                                                    <Link
                                                      component='button'
                                                      type='button'
                                                      onClick={handleViewAll}
                                                      sx={{
                                                        textTransform: 'none',
                                                        fontSize: '12px',
                                                        fontWeight: 500,
                                                        color: theme.palette.text.primary,
                                                        textDecoration: 'none',
                                                        cursor: 'pointer',
                                                        '&:hover': {
                                                          color: theme.palette.primary.main,
                                                          textDecoration: 'underline',
                                                        },
                                                      }}
                                                    >
                                                      {isViewAllMode ? 'View Less' : `View All (${totalCount})`}
                                                    </Link>

                                                    {/* Navigation Buttons - only show when not in view all mode */}
                                                    {!isViewAllMode && (
                                                      <Stack direction='row' gap={0.5}>
                                                        <IconButton
                                                          onClick={handlePrevious}
                                                          disabled={!canGoPrev}
                                                          sx={{
                                                            width: '28px',
                                                            height: '28px',
                                                            border: '1px solid',
                                                            borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#e0e0e0',
                                                            backgroundColor: 'transparent',
                                                            borderRadius: '50%',
                                                            '&:hover': {
                                                              backgroundColor:
                                                                theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
                                                            },
                                                            '&.Mui-disabled': {
                                                              opacity: 0.3,
                                                              cursor: 'not-allowed',
                                                            },
                                                          }}
                                                        >
                                                          <FontAwesomeIcon
                                                            icon={faChevronLeft}
                                                            style={{
                                                              fontSize: '12px',
                                                              color: theme.palette.text.secondary,
                                                            }}
                                                          />
                                                        </IconButton>
                                                        <IconButton
                                                          onClick={handleNext}
                                                          disabled={!canGoNext}
                                                          sx={{
                                                            width: '28px',
                                                            height: '28px',
                                                            border: '1px solid',
                                                            borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#e0e0e0',
                                                            backgroundColor: 'transparent',
                                                            borderRadius: '50%',
                                                            '&:hover': {
                                                              backgroundColor:
                                                                theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
                                                            },
                                                            '&.Mui-disabled': {
                                                              opacity: 0.3,
                                                              cursor: 'not-allowed',
                                                            },
                                                          }}
                                                        >
                                                          <FontAwesomeIcon
                                                            icon={faChevronRight}
                                                            style={{
                                                              fontSize: '12px',
                                                              color: theme.palette.text.secondary,
                                                            }}
                                                          />
                                                        </IconButton>
                                                      </Stack>
                                                    )}
                                                  </Stack>
                                                )}
                                              </Stack>
                                            ) : (
                                              // Desktop Layout - Original horizontal layout
                                              <Stack px={2} direction='row' alignItems='center' justifyContent='space-between' sx={{ mb: 2 }}>
                                                <Stack direction='column' gap={0}>
                                                  <Typography
                                                    variant='body1'
                                                    sx={{
                                                      fontWeight: 600,
                                                      fontSize: '18px',
                                                      color: theme.palette.mode === 'dark' ? 'text.primary' : '#1a1a1a',
                                                      textAlign: 'left',
                                                    }}
                                                  >
                                                    {category}
                                                  </Typography>
                                                  <Typography
                                                    variant='caption'
                                                    sx={{
                                                      fontWeight: 400,
                                                      fontSize: '12px',
                                                      color: theme.palette.text.secondary,
                                                      textAlign: 'left',
                                                    }}
                                                  >
                                                    {categoryDashboards?.[0]?.category_description?.trim() ||
                                                      categoryDescriptions[category] ||
                                                      'Insights and analytics for your business operations.'}
                                                  </Typography>
                                                </Stack>

                                                {/* Show View All/Less and navigation if more than 4 dashboards */}
                                                {hasMoreThanFour && (
                                                  <Stack direction='row' alignItems='center' gap={2}>
                                                    {/* View All/Less Link */}
                                                    <Link
                                                      component='button'
                                                      type='button'
                                                      onClick={handleViewAll}
                                                      sx={{
                                                        textTransform: 'none',
                                                        fontSize: '14px',
                                                        fontWeight: 500,
                                                        color: theme.palette.text.primary,
                                                        textDecoration: 'none',
                                                        cursor: 'pointer',
                                                        '&:hover': {
                                                          color: theme.palette.primary.main,
                                                          textDecoration: 'underline',
                                                        },
                                                      }}
                                                    >
                                                      {isViewAllMode ? 'View Less' : `View All (${totalCount})`}
                                                    </Link>

                                                    {/* Navigation Buttons - only show when not in view all mode */}
                                                    {!isViewAllMode && (
                                                      <Stack direction='row' gap={1}>
                                                        <IconButton
                                                          onClick={handlePrevious}
                                                          disabled={!canGoPrev}
                                                          sx={{
                                                            width: '32px',
                                                            height: '32px',
                                                            border: '1px solid',
                                                            borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#e0e0e0',
                                                            backgroundColor: 'transparent',
                                                            borderRadius: '50%',
                                                            '&:hover': {
                                                              backgroundColor:
                                                                theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
                                                            },
                                                            '&.Mui-disabled': {
                                                              opacity: 0.3,
                                                              cursor: 'not-allowed',
                                                            },
                                                          }}
                                                        >
                                                          <FontAwesomeIcon
                                                            icon={faChevronLeft}
                                                            style={{
                                                              fontSize: '14px',
                                                              color: theme.palette.text.secondary,
                                                            }}
                                                          />
                                                        </IconButton>
                                                        <IconButton
                                                          onClick={handleNext}
                                                          disabled={!canGoNext}
                                                          sx={{
                                                            width: '32px',
                                                            height: '32px',
                                                            border: '1px solid',
                                                            borderColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#e0e0e0',
                                                            backgroundColor: 'transparent',
                                                            borderRadius: '50%',
                                                            '&:hover': {
                                                              backgroundColor:
                                                                theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
                                                            },
                                                            '&.Mui-disabled': {
                                                              opacity: 0.3,
                                                              cursor: 'not-allowed',
                                                            },
                                                          }}
                                                        >
                                                          <FontAwesomeIcon
                                                            icon={faChevronRight}
                                                            style={{
                                                              fontSize: '14px',
                                                              color: theme.palette.text.secondary,
                                                            }}
                                                          />
                                                        </IconButton>
                                                      </Stack>
                                                    )}
                                                  </Stack>
                                                )}
                                              </Stack>
                                            )}

                                            {/* Dashboard Cards Grid */}
                                            <Box
                                              sx={{
                                                overflow: 'hidden',
                                                position: 'relative',
                                                width: '100%',
                                              }}
                                            >
                                              <Grid
                                                container
                                                spacing={2}
                                                py={0.5}
                                                px={isMobileScreen ? 2 : 0}
                                                sx={{
                                                  transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
                                                  animation: animationDirection
                                                    ? animationDirection === 'left'
                                                      ? 'slideLeft 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
                                                      : 'slideRight 0.6s cubic-bezier(0.4, 0, 0.2, 1)'
                                                    : 'none',
                                                  '@keyframes slideLeft': {
                                                    '0%': {
                                                      transform: 'translateX(100%)',
                                                    },
                                                    '100%': {
                                                      transform: 'translateX(0)',
                                                    },
                                                  },
                                                  '@keyframes slideRight': {
                                                    '0%': {
                                                      transform: 'translateX(-100%)',
                                                    },
                                                    '100%': {
                                                      transform: 'translateX(0)',
                                                    },
                                                  },
                                                }}
                                              >
                                                {visibleDashboards.map(dashboard => {
                                                  const isSelected =
                                                    (selectedDashboard as { dashboard_id?: string } | null)?.dashboard_id === dashboard.dashboard_id;
                                                  return (
                                                    <Grid item xs={12} sm={6} md={isMobileScreen ? 6 : 3} key={dashboard.dashboard_id}>
                                                      <Paper
                                                        elevation={0}
                                                        onClick={() => {
                                                          useAugmentAiStore.getState().triggerLoadDashboard(dashboard.dashboard_id, dashboard.dashboard_name);
                                                        }}
                                                        sx={{
                                                          p: isMobileScreen ? 1.5 : 2,
                                                          borderRadius: '16px',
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
                                                          gap: isMobileScreen ? 1.5 : 2,
                                                          cursor: 'pointer',
                                                          transition: 'all 0.2s ease',
                                                          boxShadow: isSelected ? theme.shadows[4] : 'none',
                                                          minHeight: isMobileScreen ? '80px' : 'auto',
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
                                                        <DashboardCardIcon
                                                          dashboardId={dashboard.dashboard_id}
                                                          iconFileName={dashboard.selected_icon || undefined}
                                                          size={isMobileScreen ? 28 : 34}
                                                        />
                                                        <Typography
                                                          variant='body1'
                                                          sx={{
                                                            fontWeight: 500,
                                                            fontSize: isMobileScreen ? '14px' : '16px',
                                                            color: isSelected
                                                              ? theme.palette.primary.main
                                                              : theme.palette.mode === 'dark'
                                                                ? theme.palette.text.primary
                                                                : '#1a1a1a',
                                                            overflow: 'hidden',
                                                            textOverflow: 'ellipsis',
                                                            whiteSpace: isMobileScreen ? 'normal' : 'nowrap',
                                                            textAlign: 'left',
                                                            flex: 1,
                                                            lineHeight: isMobileScreen ? 1.3 : 1,
                                                          }}
                                                        >
                                                          {dashboard.dashboard_name}
                                                        </Typography>
                                                      </Paper>
                                                    </Grid>
                                                  );
                                                })}
                                              </Grid>
                                            </Box>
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
                <ModuleToggleButtons
                  selectedModule={toggleOption}
                  onModuleChange={handleToggleOptionChange}
                  isMobileScreen={isMobileScreen}
                  isDihDomain={isDihDomain}
                />
              )}

              {/* Large Input Box - Hide when dashboard mode */}
              {!isDashboardMode && (
                <PromptInputArea
                  toggleOption={toggleOption}
                  isMobileScreen={isMobileScreen}
                  searchInput={searchInput}
                  setSearchInput={setSearchInput}
                  showSuggestions={showSuggestions}
                  setShowSuggestions={setShowSuggestions}
                  allSuggestions={allSuggestions}
                  suggestions={suggestions}
                  filteredSuggestions={filteredSuggestions}
                  files={files}
                  setFiles={setFiles}
                  onSubmit={query => {
                    // Text input submission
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
                    resetAssistantSteps();
                    setAssistantStepsExpanded(true);
                    setQuestionExpanded(false);
                    setIsViewingLoadedHistory(false);

                    setTimeout(() => {
                      setSubmittedQuery(query);
                      setViewMode('results');
                      setActiveTab('response');
                      setPendingHubQuestion(query);
                    }, 50);
                  }}
                  onFileUpload={uploadedFiles => {
                    setFiles(uploadedFiles);
                    // File upload submission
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
                    resetAssistantSteps();
                    setAssistantStepsExpanded(true);
                    setQuestionExpanded(false);

                    setTimeout(() => {
                      setSelectedAugmentOption(toggleOption);
                      const query =
                        toggleOption === 'Safety'
                          ? 'Safety Equipment Detection'
                          : toggleOption === 'Asset'
                            ? 'Intelligent Asset Analysis'
                            : toggleOption === 'Lease'
                              ? 'Intelligent Analyzer'
                              : `File upload: ${uploadedFiles.map(f => f.name).join(', ')}`;

                      assistantCompletedRef.current = false;
                      setSubmittedQuery(query);
                      setViewMode('results');
                      setActiveTab('response');
                    }, 50);
                  }}
                  isCsvAnalyzerUser={isCsvAnalyzerUser}
                  uploadedCsvFile={uploadedCsvFile}
                  csvUploadLabel={csvUploadLabel}
                  isUploadingCsv={isUploadingCsv}
                  onCsvUpload={handleCSVUpload}
                  onClearCsv={clearCSVData}
                  onRemoveCsvFile={handleRemoveCsvFile}
                  inputContainerRef={inputContainerRef}
                />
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
                        <ConversationHistoryItem
                          key={item.id}
                          item={item}
                          toggleOption={toggleOption}
                          isViewingLoadedHistory={isViewingLoadedHistory}
                          submittedQuery={submittedQuery}
                          fullResponse={fullResponse}
                          activeTab={activeTab}
                          safetyResults={safety.results as Record<string, Record<string, string>> | null}
                          safetyImagePreview={safety.imagePreview}
                          safetyAnalyzedImage={safety.analyzedImage}
                          safetyFilename={safety.filename}
                          isProcessingSafety={safety.isProcessing}
                          assetResults={asset.results as Record<string, string> | null}
                          assetImagePreview={asset.imagePreview}
                          assetAnalyzedImage={asset.analyzedImage}
                          assetFilename={asset.filename}
                          isProcessingAsset={asset.isProcessing}
                          onHistoryItemUpdate={setConversationHistory}
                          onEditQuestion={(id, query) => {
                            setEditingQuestionId(id);
                            setBottomInput(query);
                            setTimeout(() => {
                              if (bottomInputRef.current) {
                                bottomInputRef.current.focus();
                              }
                            }, 100);
                          }}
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
                            resetAssistantSteps();
                            setAssistantStepsExpanded(true);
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
                            }, 50);
                          }}
                          onStreamingComplete={() => {
                            setHideHistory(false);
                          }}
                          onStreamingStopped={wasInAssistantSteps => {
                            setHideHistory(false);

                            if (wasInAssistantSteps) {
                              setSubmittedQuery('');
                              setFullResponse('');
                              setHubInsightResponse('');
                              setHubInsightThinking('');
                              setHubInsightVisualData(null);
                              resetAssistantSteps();
                            }
                          }}
                          getCleanThinkingText={getCleanThinkingText}
                          theme={theme}
                          conversationRef={el => {
                            conversationRefs.current[item.id] = el as HTMLDivElement | null;
                          }}
                          historyQuestionTextRef={el => {
                            historyQuestionTextRefs.current[item.id] = el as HTMLDivElement | null;
                          }}
                        />
                      ))}

                    {/* First response - has its own heading and tabs */}
                    {submittedQuery && (
                      <Box
                        ref={el => {
                          firstResponseRef.current = el as HTMLDivElement | null;
                        }}
                      >
                        {((): null => {
                          return null;
                        })()}
                        {/* Heading */}
                        <QuestionHeader
                          query={submittedQuery}
                          isExpanded={questionExpanded}
                          showExpandButton={Boolean(showQuestionMore || (submittedQuery && submittedQuery.length > 100))}
                          onToggleExpand={() => setQuestionExpanded(!questionExpanded)}
                          onEdit={() => {
                            setEditingQuestionId('first');
                            setBottomInput(submittedQuery);
                            setTimeout(() => {
                              if (bottomInputRef.current) {
                                bottomInputRef.current.focus();
                              }
                            }, 100);
                          }}
                          onCopy={() => {
                            navigator.clipboard.writeText(submittedQuery);
                          }}
                          theme={theme}
                          textRef={questionTextRef}
                          hasMultipleLines={questionHasMultipleLines}
                        />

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
                                {/* For Safety/Asset/Lease: Show response directly when file is uploaded */}
                                {((): null => {
                                  return null;
                                })()}
                                {toggleOption === 'Safety' || toggleOption === 'Asset' || toggleOption === 'Lease' ? (
                                  <>
                                    {((): null => {
                                      return null;
                                    })()}
                                    {toggleOption === 'Safety' && (
                                      <SafetyResponse
                                        results={safety.results}
                                        imagePreview={safety.imagePreview}
                                        analyzedImage={safety.analyzedImage}
                                        filename={safety.filename}
                                        isProcessing={safety.isProcessing}
                                      />
                                    )}
                                    {toggleOption === 'Asset' && (
                                      <AssetsResponse
                                        extractedData={asset.results}
                                        imagePreview={asset.imagePreview}
                                        analyzedImage={asset.analyzedImage}
                                        filename={asset.filename}
                                        isProcessing={asset.isProcessing}
                                      />
                                    )}
                                    {toggleOption === 'Lease' && <LeaseResponse extractedData={lease.results} isProcessing={lease.isProcessing} />}
                                  </>
                                ) : isModuleWithAPI(toggleOption) ? (
                                  // For Hub, Insight, and Agents: Thinking comes from API, no static Assistant needed
                                  <>
                                    {/* Assistant steps with arrow - collapsible - Hide when viewing loaded history */}
                                    {!isViewingLoadedHistory && (
                                      <Box sx={{ mb: 2 }}>
                                        <AssistantStepsSection
                                          isExpanded={assistantStepsExpanded}
                                          onToggle={() => setAssistantStepsExpanded(!assistantStepsExpanded)}
                                          theme={theme}
                                          showDivider={true}
                                        />
                                      </Box>
                                    )}
                                    <ErrorBoundary>
                                      <Response
                                        moduleType={
                                          toggleOption as
                                            | 'Hub'
                                            | 'Insight'
                                            | 'Portfolio Compass'
                                            | 'Resource Intelligence'
                                            | 'Market Pulse'
                                            | 'Mesec - CDD'
                                            | 'Performance Inbox'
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
                                                  category_description: null, // Auto-save doesn't have category description
                                                  selected_icon: null, // Auto-save uses default icon
                                                  chat_id: currentChatId,
                                                  original_question: submittedQuery,
                                                  structure: structure as unknown as Parameters<typeof augmentAiApi.saveDashboard>[0]['structure'],
                                                  visuals_json: visualData as unknown as Parameters<typeof augmentAiApi.saveDashboard>[0]['visuals_json'],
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
                                                          category?: string | null;
                                                        }> = [];

                                                        if (Array.isArray(dashResponse)) {
                                                          dashboardArray = dashResponse;
                                                        } else if (dashResponse && typeof dashResponse === 'object') {
                                                          const resp = dashResponse as Record<string, unknown>;
                                                          dashboardArray =
                                                            (resp.dashboards as typeof dashboardArray) || (resp.data as typeof dashboardArray) || [];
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
                                                        // silently handled
                                                      }
                                                    };
                                                    fetchDashboards();
                                                  }

                                                  showSnackbar('success', 'Dashboard saved automatically to ' + autoSaveCategory + ' category!');
                                                }
                                              } catch (error) {
                                                // silently handled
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
                                            resetAssistantSteps();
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
                                        onChartChatClick={handleChartChatClick}
                                      />
                                    </ErrorBoundary>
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
                                        <AssistantStepsSection
                                          isExpanded={assistantStepsExpanded}
                                          onToggle={() => setAssistantStepsExpanded(!assistantStepsExpanded)}
                                          theme={theme}
                                        >
                                          <Assistant skipAnimation={true} />
                                        </AssistantStepsSection>

                                        <ErrorBoundary>
                                          <Response
                                            fullResponse={fullResponse}
                                            shouldStart={shouldStartStreaming}
                                            title={submittedQuery}
                                            showLikeDislike={true}
                                          />
                                        </ErrorBoundary>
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
                      {toggleOption === 'Safety' || toggleOption === 'Asset' || toggleOption === 'Lease' ? (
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
                              toggleOption === 'Safety'
                                ? 'Drag Image or Upload Image to Detect Safety'
                                : toggleOption === 'Asset'
                                  ? 'Drag Image or Upload Image to Detect Assets'
                                  : 'Drag image or upload image to analyze with Augment'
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
                                  resetAssistantSteps();
                                  setAssistantStepsExpanded(true);
                                  setQuestionExpanded(false);

                                  setTimeout(() => {
                                    setSelectedAugmentOption(toggleOption);
                                    setSubmittedQuery(q);
                                    setFullResponse(fullDemoResponse);

                                    setActiveTab('response');

                                    if (isModuleWithAPI(toggleOption)) {
                                      setPendingHubQuestion(q);
                                    }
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
                              resetAssistantSteps();
                              setAssistantStepsExpanded(true);
                              setQuestionExpanded(false);

                              setTimeout(() => {
                                setSelectedAugmentOption(toggleOption);
                                setSubmittedQuery(q);
                                setFullResponse(fullDemoResponse);

                                setActiveTab('response');

                                if (isModuleWithAPI(toggleOption)) {
                                  setPendingHubQuestion(q);
                                }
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

      {toggleOption !== 'Safety' && toggleOption !== 'Asset' && toggleOption !== 'Lease' && (
        <SearchChatsDialog
          open={searchDialogOpen}
          onClose={() => setSearchDialogOpen(false)}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          isLoading={isLoadingChatHistory}
          filteredChatHistory={filteredChatHistory}
          onNewChat={handleNewChatClick}
          onChatClick={() => {}}
          formatDate={formatDate}
          toggleOption={toggleOption}
        />
      )}

      <BookmarkedChatsDialog
        open={bookmarkDialogOpen}
        onClose={() => setBookmarkDialogOpen(false)}
        searchQuery={bookmarkSearchQuery}
        setSearchQuery={setBookmarkSearchQuery}
        isLoading={isLoadingBookmarkHistory}
        filteredBookmarkChatHistory={filteredBookmarkChatHistory}
        onChatClick={() => {}}
        formatDate={formatDate}
        toggleOption={toggleOption}
      />

      {/* Edit Queries Modal */}
      <EditQueriesDialog
        open={showEditQueriesModal}
        onClose={() => setShowEditQueriesModal(false)}
        queriesText={editQueriesText}
        setQueriesText={setEditQueriesText}
        onSave={saveEditedQueries}
        onRestore={handleRestoreClick}
        isLoading={isLoadingQueries}
        isSaving={isSavingQueries}
        isRestoring={isRestoringDashboard}
        hasSelectedDashboard={!!selectedDashboard?.dashboard_id}
      />

      {/* Edit Mappings Modal */}
      <EditMappingsModal
        open={showEditMappingsModal}
        onClose={() => setShowEditMappingsModal(false)}
        isLoadingMappings={isLoadingMappings}
        isSavingMappings={isSavingMappings}
        editMappingsStructure={editMappingsStructure}
        editMappingsText={editMappingsText}
        setEditMappingsText={setEditMappingsText}
        updateMappingsStructure={updateMappingsStructure}
        setEditMappingsStructure={setEditMappingsStructure}
        columnMappings={columnMappings}
        setColumnMappings={setColumnMappings}
        columnMappingsExpanded={columnMappingsExpanded}
        setColumnMappingsExpanded={setColumnMappingsExpanded}
        jsonEditorExpanded={jsonEditorExpanded}
        setJsonEditorExpanded={setJsonEditorExpanded}
        swapKpiUp={swapKpiUp}
        swapKpiDown={swapKpiDown}
        swapChartUp={swapChartUp}
        swapChartDown={swapChartDown}
        onSave={saveEditedMappings}
        onViewJson={() => setShowViewJsonModal(true)}
        theme={theme}
      />

      {/* View JSON Modal */}
      <ViewJsonDialog
        open={showViewJsonModal}
        onClose={() => setShowViewJsonModal(false)}
        jsonText={editMappingsText}
        onCopy={async () => {
          try {
            await navigator.clipboard.writeText(editMappingsText);
            showSnackbar('success', 'JSON copied to clipboard!');
          } catch (err) {
            showSnackbar('error', 'Failed to copy to clipboard');
          }
        }}
      />

      {/* Restore Confirmation Modal */}
      <RestoreConfirmationDialog
        open={showRestoreConfirmModal}
        onClose={() => setShowRestoreConfirmModal(false)}
        onConfirm={restoreDashboard}
        isRestoring={isRestoringDashboard}
      />

      {/* Save Dashboard Modal */}
      <SaveDashboardDialog
        open={showSaveDashboardModal}
        onClose={closeSaveDashboardModal}
        dashboardName={dashboardName}
        setDashboardName={setDashboardName}
        categoryName={categoryName}
        setCategoryName={setCategoryName}
        categoryDescription={categoryDescription}
        setCategoryDescription={setCategoryDescription}
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        selectedIcon={selectedIcon}
        setSelectedIcon={setSelectedIcon}
        isNewCategoryMode={isNewCategoryMode}
        setIsNewCategoryMode={setIsNewCategoryMode}
        isSavingDashboard={isSavingDashboard}
        categoryMenuItems={categoryMenuItemsWithActions}
        onConfirm={confirmSaveDashboard}
      />

      {/* New Dashboard Category Dialog */}
      <NewDashboardCategoryDialog
        open={showNewDashboardCategoryDialog}
        onClose={closeNewDashboardCategoryDialog}
        categoryName={newDashboardCategoryName}
        setCategoryName={setNewDashboardCategoryName}
        onConfirm={handleConfirmNewDashboardCategory}
      />

      {/* Dashboard Filters Panel */}
      {dashboardFilterDefs.length > 0 && (
        <AdvancedFiltersPanel
          ref={advancedFiltersPanelRef}
          open={openFilterPanel}
          onClose={handleFilterPanelClose}
          onApplyFilters={handleDashboardFilterApply}
          filterCategories={dashboardFilterCategories}
          onDockChange={() => {}}
          appliedFilters={dashboardAppliedFilters}
        />
      )}
    </>
  );
};

export default Page;
