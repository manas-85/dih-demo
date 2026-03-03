'use client';

import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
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
  faFileContract,
  faTableCells,
  faList,
  faMinus,
  faMaximize,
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
  faChevronLeft,
  faChevronRight,
  faPlay,
  faBolt,
  faTrash,
  faInbox,
} from '@fortawesome/pro-light-svg-icons';
import { faMagnifyingGlass, faFileArrowUp } from '@fortawesome/pro-regular-svg-icons';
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
import SaveDashboardDialog from './components/save-dashboard-dialog';
import NewDashboardCategoryDialog from './components/new-dashboard-category-dialog';
import { TruncatedTypography } from './components/truncated-typography';
import { TruncatedListItemText } from './components/truncated-list-item-text';
import EditQueriesDialog from './components/edit-queries-dialog';
import ViewJsonDialog from './components/view-json-dialog';
import RestoreConfirmationDialog from './components/restore-confirmation-dialog';
import SearchChatsDialog from './components/search-chats-dialog';
import BookmarkedChatsDialog from './components/bookmarked-chats-dialog';
import ModuleToggleButtons from './components/module-toggle-buttons';
import PromptInputArea from './components/prompt-input-area';
import AssistantStepsSection from './components/assistant-steps-section';
import EditMappingsModal from './components/edit-mappings-modal';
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

  // CSV upload for Insight - driven by BE: GET /m2/GetAnalyzer when AI suite is opened (left panel); clear-csv-analyzer only when isAnalyzer is true
  const [isCsvAnalyzerUser, setIsCsvAnalyzerUser] = useState<boolean>(false);
  const [hasExecutiveAccess, setHasExecutiveAccess] = useState<boolean>(false);
  const [uploadedCsvFile, setUploadedCsvFile] = useState<Array<{ filename: string }> | null>(null);
  const [csvUploadLabel, setCsvUploadLabel] = useState<string | null>(null);
  const [isUploadingCsv, setIsUploadingCsv] = useState<boolean>(false);

  const handleCSVUpload = useCallback(
    async (files: File[]) => {
      if (!files.length) return;
      const invalid = files.filter((f) => !f.name.toLowerCase().endsWith('.csv'));
      if (invalid.length > 0) {
        showSnackbar('error', `Invalid file type. Only CSV allowed: ${invalid.map((f) => f.name).join(', ')}`);
        return;
      }
      setIsUploadingCsv(true);
      try {
        const result = await augmentAiApi.uploadCsvAnalyzer(files);
        setUploadedCsvFile(result.uploaded_files ?? null);
        setCsvUploadLabel(result.total_uploaded != null ? `${result.total_uploaded} file(s)` : `${files.length} file(s)`);
        let msg = `Uploaded ${result.total_uploaded ?? files.length} file(s)`;
        if (result.uploaded_files?.length) {
          msg += `: ${result.uploaded_files.map((f) => f.filename).join(', ')}`;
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

  const isModuleWithAPI = (option: string): boolean => {
    return (
      option === 'Hub' ||
      option === 'Insight' ||
      option === 'Portfolio Compass' ||
      option === 'Resource Intelligence' ||
      option === 'Market Pulse' ||
      option === 'Mesec - CDD' ||
      option === 'Performance Inbox'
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

  // All AI Agents
  const allAiAgents = [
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
    {
      name: 'Performance Inbox',
      icon: faInbox,
      avatar: '/assets/ai-images/agent-4.png',
      iconColor: '#8b5cf6',
      iconBgColor: theme.palette.mode === 'dark' ? 'rgba(139, 92, 246, 0.2)' : 'rgba(139, 92, 246, 0.1)',
    },
  ];

  // Filter AI Agents: by domain; hide Performance Inbox unless hasExecutiveAccess
  const aiAgents = (() => {
    let list = isDihDomain ? allAiAgents.filter(agent => agent.name === 'Mesec - CDD') : allAiAgents;
    if (!hasExecutiveAccess) list = list.filter(agent => agent.name !== 'Performance Inbox');
    return list;
  })();
  const [viewMode, setViewMode] = useState<'prompt' | 'results' | 'chartChat'>('prompt');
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
  const [chartChatTarget, setChartChatTarget] = useState<any>(null); // Chart being chatted with in chart chat view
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
  const [leaseResults, setLeaseResults] = useState<any>(null); // Lease Analysis API results (extracted_data)
  const [leaseImagePreview, setLeaseImagePreview] = useState<string | null>(null); // Lease uploaded image preview
  const [leaseAnalyzedImage, setLeaseAnalyzedImage] = useState<string | null>(null); // Lease analyzed image
  const [leaseFilename, setLeaseFilename] = useState<string>(''); // Lease filename from API
  const [isProcessingLease, setIsProcessingLease] = useState<boolean>(false); // Lease processing state
  const [isStreaming, setIsStreaming] = useState<boolean>(false); // Track streaming state for stop button
  const stopHandlerRef = useRef<(() => void) | null>(null); // Ref to stop handler from Response component
  const questionTextRef = useRef<HTMLDivElement | null>(null);
  const [isDashboardMode, setIsDashboardMode] = useState<boolean>(false);
  const [selectedDashboard, setSelectedDashboard] = useState<{ dashboard_id: string; dashboard_name: string } | null>(null);
  const [dashboardState, setDashboardState] = useState<any>(null);
  const [isLoadingDashboardState, setIsLoadingDashboardState] = useState<boolean>(false);
  const [dashboardUpdatedAt, setDashboardUpdatedAt] = useState<string | null>(null);
  // Saved dashboard filters (same as reference app)
  const [dashboardFilterDefs, setDashboardFilterDefs] = useState<Array<{ filter_id: string; label: string; options?: string[] }>>([]);
  const [dashboardFilterState, setDashboardFilterState] = useState<Record<string, string[]>>({});
  const [isDashboardFilterApplying, setIsDashboardFilterApplying] = useState<boolean>(false);
  const [openFilterDropdown, setOpenFilterDropdown] = useState<string | null>(null);
  const [openFilterMenu, setOpenFilterMenu] = useState<boolean>(false);
  const [subDropdownAnchor, setSubDropdownAnchor] = useState<{ filterId: string; left: number; top: number } | null>(null);
  const filterCloseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [dashboards, setDashboards] = useState<
    Array<{
      dashboard_id: string;
      dashboard_name: string;
      original_question: string;
      created_at: string;
      category?: string;
      category_description?: string | null;
      selected_icon?: string | null;
    }>
  >([]);
  const [isLoadingDashboards, setIsLoadingDashboards] = useState<boolean>(false);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);
  const [showNewDashboardCategoryDialog, setShowNewDashboardCategoryDialog] = useState<boolean>(false);
  const [newDashboardCategoryName, setNewDashboardCategoryName] = useState<string>('');
  const [autoSaveCategory, setAutoSaveCategory] = useState<string | null>(null);

  // Dashboard search and filter states
  const [dashboardSearchQuery, setDashboardSearchQuery] = useState<string>('');
  const [dashboardSortFilter, setDashboardSortFilter] = useState<'recent' | 'frequent' | 'recommended'>('recent');
  const [dashboardViewMode, setDashboardViewMode] = useState<'grid' | 'list'>('grid');
  const dashboardSearchInputRef = useRef<HTMLInputElement | null>(null);
  const [categoryCarouselIndices, setCategoryCarouselIndices] = useState<Record<string, number>>({});
  const [categoryViewAllMode, setCategoryViewAllMode] = useState<Record<string, boolean>>({});
  const [categoryAnimationDirection, setCategoryAnimationDirection] = useState<Record<string, 'left' | 'right' | null>>({});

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
  const [categoryDescription, setCategoryDescription] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>('General');
  const [selectedIcon, setSelectedIcon] = useState<string>('Logomark.svg');
  const [isNewCategoryMode, setIsNewCategoryMode] = useState<boolean>(false);
  const [isSavingDashboard, setIsSavingDashboard] = useState<boolean>(false);
  const [currentVisualsStructure, setCurrentVisualsStructure] = useState<{ kpis: any[]; charts: any[] } | null>(null);

  // Promo card minimize state
  const [isPromoCardMinimized, setIsPromoCardMinimized] = useState<boolean>(false);

  // Category descriptions mapping (until backend supports category descriptions)
  const [categoryDescriptions, setCategoryDescriptions] = useState<Record<string, string>>({
    'General': 'General insights and analytics for your business operations.',
    'Work Orders': 'Insights into work order volume, status, and execution performance.',
    'Assets': 'Asset performance, maintenance schedules, and utilization metrics.',
    'Financial': 'Financial performance, cost analysis, and budget tracking.',
    'Operations': 'Operational efficiency, productivity, and performance metrics.',
  });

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


  const carouselTrackRef = useRef<HTMLDivElement | null>(null);
  const [carouselIndex, setCarouselIndex] = useState<number>(0);
  const dashboardCarouselTrackRef = useRef<HTMLDivElement | null>(null);
  const [dashboardCarouselIndex, setDashboardCarouselIndex] = useState<number>(0);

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

  // When AI suite is entered (left panel click → page mounted, auth done), ask BE if current user is analyzer / has executive access; if analyzer, clear CSV session
  useEffect(() => {
    if (isAuthenticating) return;
    let cancelled = false;
    augmentAiApi.getIsAnalyzer().then(({ isAnalyzer, hasExecutiveAccess: access }) => {
      if (cancelled) return;
      setIsCsvAnalyzerUser(isAnalyzer);
      setHasExecutiveAccess(access);
      if (isAnalyzer) {
        augmentAiApi.clearCsvAnalyzer().then(() => {
          if (!cancelled) {
            setUploadedCsvFile(null);
            setCsvUploadLabel(null);
          }
        }).catch(() => {});
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticating]);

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

    if (toggleOption === 'Lease' && newOption !== 'Lease') {
      console.log('🧹 Clearing Lease data');
      setLeaseResults(null);
      setLeaseImagePreview(null);
      setLeaseAnalyzedImage(null);
      setLeaseFilename('');
      setIsProcessingLease(false);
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

    if (newOption !== 'Safety' && newOption !== 'Asset' && newOption !== 'Lease') {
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

    setHideHistory(newOption === 'Safety' || newOption === 'Asset' || newOption === 'Lease');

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
      Lease: 'Lease',
      'Portfolio Compass': 'Portfolio Compass',
      'Resource Intelligence': 'Resource Intelligence',
      'Market Pulse': 'Market Pulse',
      'Mesec - CDD': 'Mesec - CDD',
      'Performance Inbox': 'Performance Inbox',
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
        Lease: 'Lease',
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
                  : toggleOption === 'Performance Inbox'
                    ? 'Performance Inbox'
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
                  : model === 'Performance Inbox'
                    ? 'Performance Inbox'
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
    setHideHistory(agentName === 'Safety' || agentName === 'Asset' || agentName === 'Lease');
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

  const applyDashboardFilters = async (newFilterState: Record<string, string[]>) => {
    if (!selectedDashboard?.dashboard_id) return;
    setIsDashboardFilterApplying(true);
    setOpenFilterDropdown(null);
    setOpenFilterMenu(false);
    try {
      const result = await augmentAiApi.applyDashboardFilters(selectedDashboard.dashboard_id, newFilterState);
      if (result.success && result.visuals_json != null) {
        setDashboardState((prev: any) =>
          prev
            ? {
                ...prev,
                state: {
                  ...prev.state,
                  visuals_json: result.visuals_json,
                  updated_at: result.updated_at ?? prev.state?.updated_at,
                  filter_state: newFilterState,
                },
              }
            : null
        );
        setDashboardFilterState(newFilterState);
        if (result.updated_at) setDashboardUpdatedAt(result.updated_at);
      } else if (!result.success && result.error) {
        console.error('Apply dashboard filters failed:', result.error);
        alert(result.error);
      }
    } catch (err) {
      console.error('Error applying dashboard filters:', err);
      alert(err instanceof Error ? err.message : 'Failed to apply filters.');
    } finally {
      setIsDashboardFilterApplying(false);
    }
  };

  const handleFilterToggleValue = (filterId: string, value: string, _options: string[]) => {
    const current = dashboardFilterState[filterId] ?? [];
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    const newState = { ...dashboardFilterState };
    if (next.length === 0) {
      delete newState[filterId];
    } else {
      newState[filterId] = next;
    }
    setDashboardFilterState(newState);
  };

  const handleFilterApply = () => {
    setOpenFilterDropdown(null);
    setSubDropdownAnchor(null);
    applyDashboardFilters(dashboardFilterState);
  };

  const handleFilterClear = () => {
    setOpenFilterDropdown(null);
    setSubDropdownAnchor(null);
    setOpenFilterMenu(false);
    applyDashboardFilters({});
  };

  const activeFilterCount = Object.values(dashboardFilterState).filter(
    (v) => Array.isArray(v) && v.length > 0
  ).length;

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

  /**
   * Parse script tag content from Performance Inbox (or Insight) chat-details response.
   * Backend may send invalid JSON (e.g. malformed key "class=\"thinking-content\":") so we try
   * JSON.parse first, then strip that key and retry, then return { kpis, charts } for DynamicGraphs.
   */
  const parseVisualScriptContent = (scriptContent: string): { kpis: any[]; charts: any[] } | null => {
    if (!scriptContent || typeof scriptContent !== 'string') return null;
    const trimmed = scriptContent.trim();
    if (!trimmed) return null;
    try {
      const parsed = JSON.parse(trimmed);
      if (parsed && (parsed.kpis || parsed.charts)) return { kpis: parsed.kpis || [], charts: parsed.charts || [] };
      return null;
    } catch {
      // Backend sometimes sends malformed JSON (e.g. key "class=\"thinking-content\":") - strip that key and retry
      try {
        // Match key "class=\"thinking-content\":" and its string value; try 1 or 2 backslashes before quotes
        let fixed = trimmed.replace(
          /"class=\\"thinking-content\\":\s*"(?:[^"\\]|\\.)*"\s*,\s*/,
          ''
        );
        if (fixed === trimmed) {
          fixed = trimmed.replace(
            /"class=\\\\"thinking-content\\\\":\s*"(?:[^"\\]|\\.)*"\s*,\s*/,
            ''
          );
        }
        const parsed = JSON.parse(fixed);
        if (parsed && (parsed.kpis || parsed.charts)) return { kpis: parsed.kpis || [], charts: parsed.charts || [] };
        return null;
      } catch {
        return null;
      }
    }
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

  // Handle chart chat click - transition to chart chat view
  const handleChartChatClick = useCallback((chart: any) => {
    setChartChatTarget(chart);
    setViewMode('chartChat');
  }, []);

  const handleChartChatBack = useCallback(() => {
    setChartChatTarget(null);
    setViewMode('results');
  }, []);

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

        let dashboardArray: typeof dashboards = [];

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

      // Save category description if it's a new category
      if (isNewCategoryMode && categoryDescription.trim() && finalCategory) {
        setCategoryDescriptions(prev => ({
          ...prev,
          [finalCategory]: categoryDescription.trim(),
        }));
      }

      const response = await augmentAiApi.saveDashboard({
        dashboard_name: dashboardName,
        category: finalCategory || null,
        category_description: categoryDescription?.trim() || null,
        selected_icon: selectedIcon || null,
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
        setCategoryDescription('');
        setSelectedCategory(null);
        setSelectedIcon('Logomark.svg');
        setIsNewCategoryMode(false);
        setCurrentVisualsStructure(null);

        // Refresh dashboards if in dashboard mode
        if (isDashboardMode) {
          const fetchDashboards = async () => {
            try {
              const dashResponse = await augmentAiApi.listDashboards();
              let dashboardArray: typeof dashboards = [];

              if (Array.isArray(dashResponse)) {
                dashboardArray = dashResponse;
              } else if (dashResponse && typeof dashResponse === 'object') {
                dashboardArray = (dashResponse as any).dashboards || (dashResponse as any).data || [];
              }

              dashboardArray = dashboardArray.map(dashboard => ({
                ...dashboard,
                // Only use category from API, default to "General" if not provided
                category: dashboard.category && dashboard.category.trim() !== '' ? dashboard.category : 'General',
              }));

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

  // Reset minimize state when switching from mobile to desktop
  useEffect(() => {
    if (!isMobileScreen && isPromoCardMinimized) {
      setIsPromoCardMinimized(false);
    }
  }, [isMobileScreen, isPromoCardMinimized]);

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
                      : toggleOption === 'Performance Inbox'
                        ? 'Performance Inbox'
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
    } else if (toggleOption === 'Performance Inbox') {
      return [
        'What are my top performance priorities this week?',
        'Summarize key metrics and any alerts I should act on.',
        'What tasks or items need my attention?',
        'Show me overdue or at-risk items.',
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
        } catch (sessionError) { }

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
    if (!openFilterDropdown && !openFilterMenu) return;
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.dashboard-filter-menu')) {
        setOpenFilterDropdown(null);
        setOpenFilterMenu(false);
        setSubDropdownAnchor(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [openFilterDropdown, openFilterMenu]);

  // Close filter sub-dropdown on external scroll only (not when scrolling inside the filter dropdown or sub-dropdown)
  useEffect(() => {
    if (!subDropdownAnchor) return;
    const handleScroll = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target?.closest?.('.dashboard-filter-menu')) return;
      setOpenFilterDropdown(null);
      setSubDropdownAnchor(null);
    };
    document.addEventListener('scroll', handleScroll, true);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      document.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [subDropdownAnchor]);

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
    if (assistantStepsDelayComplete && toggleOption === 'Lease' && files.length > 0 && !leaseResults && !isProcessingLease) {
      const file = files[0];
      console.log('🚀 Progress bar complete - triggering Lease API call');
      console.log('📤 File:', file.name, file.type);

      setIsProcessingLease(true);

      (async () => {
        try {
          console.log('📤 ====== CALLING augmentAiApi.uploadLease ======');
          const result = await augmentAiApi.uploadLease(file);

          console.log('📥 ====== Lease API RESPONSE RECEIVED ======');
          console.log('📥 Full API Response:', JSON.stringify(result, null, 2));

          if (result.results && result.results.length > 0) {
            const extractedData = result.results[0].extracted_data;
            const fileName = result.results[0].filename;
            const resultImagePath = result.results[0].result_image_path;

            console.log('✅ Setting lease results:', extractedData);
            console.log('✅ Setting filename:', fileName);
            console.log('✅ Setting result_image_path:', resultImagePath);

            setLeaseResults(extractedData);
            setLeaseFilename(fileName);

            const processedImage = resultImagePath.split(/[\\/]/).pop() || '';
            const baseUrl = augmentAiApi.getBaseUrl();
            const imagePath = `/UI/static/results/${processedImage}`;
            const fullImageUrl = `${baseUrl}${imagePath}`;
            console.log('✅ Setting analyzed image URL:', fullImageUrl);
            setLeaseAnalyzedImage(fullImageUrl);

            const reader = new FileReader();
            reader.onload = e => {
              setLeaseImagePreview(e.target?.result as string);
            };
            reader.readAsDataURL(file);
          } else {
            console.warn('⚠️ No results in Lease API response');
          }
        } catch (err: any) {
          console.error('❌ Lease API Error:', err);
        } finally {
          setIsProcessingLease(false);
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
      setDashboardFilterDefs([]);
      setDashboardFilterState({});
      setOpenFilterDropdown(null);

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

        
        const state = await augmentAiApi.getDashboardState(dashboard_id);
        

        
        setDashboardState(state);
        
        setDashboardUpdatedAt(state?.state?.updated_at || null);

        // Load filter definitions and persisted filter state (only show filters that have options)
        type FilterDef = { filter_id: string; label: string; options?: string[] };
        const rawFilterDefs: FilterDef[] = state?.state?.filter_definitions ?? (state?.state?.visuals_json as { filters?: FilterDef[] })?.filters ?? [];
        const filterDefs = rawFilterDefs.filter((f) => (f?.options?.length ?? 0) > 0);
        setDashboardFilterDefs(filterDefs);
        setDashboardFilterState(state?.state?.filter_state ?? {});

        const newUrl = `${paths.dashboard.augmentAi.index}?dashboard_id=${encodeURIComponent(dashboard_id)}`;
        router.replace(newUrl, { scroll: false });

        // Mark initial mount as complete after loading dashboard
        if (isInitialMountRef.current) {
          isInitialMountRef.current = false;
        }
      } catch (error) {
        console.error('❌ Error loading dashboard state:', error);
        setDashboardState(null);
        setDashboardFilterDefs([]);
        setDashboardFilterState({});
      } finally {
        setIsLoadingDashboardState(false);
      }
    };

    const handleFilterCategory = (event: Event) => {
      const customEvent = event as CustomEvent<{ category: string | null }>;
      const category = customEvent.detail?.category || null;
      
      setSelectedCategoryFilter(category);
    };

    const handleSaveDashboardFromSideNav = (event: Event) => {
      const customEvent = event as CustomEvent<{ category: string | null }>;
      const category = customEvent.detail?.category || null;
      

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

          let dashboardArray: typeof dashboards = [];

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
              category: apiCategory && apiCategory.trim() !== '' ? apiCategory : 'General',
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
                    : newToggleOption === 'Performance Inbox'
                      ? 'Performance Inbox'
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
                  // Use resilient parser for Performance Inbox / Insight (backend may send malformed JSON)
                  const parsed = parseVisualScriptContent(scriptContent);
                  if (parsed) {
                    visualData = parsed;
                    console.log('📊 Extracted visual data:', visualData);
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
      'Performance Inbox': 'Performance Inbox',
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
      'Performance Inbox': 'Performance Inbox',
    };
    const toggleValue = menuToToggleMap[option] || option.replace('Augment: ', '');
    handleToggleOptionChange(toggleValue);

    const moduleOptions = ['Augment: Hub', 'Augment: Insight', 'Safety', 'Asset', 'Portfolio Compass', 'Resource Intelligence', 'Market Pulse', 'Mesec - CDD', 'Performance Inbox'];
    if (viewMode === 'results' && moduleOptions.includes(option)) {
      setViewMode('prompt');
    }

    console.log('Selected:', option);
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

      if (toggleOption === 'Lease') {
        setLeaseResults(null);
        setLeaseImagePreview(null);
        setLeaseAnalyzedImage(null);
        setLeaseFilename('');
        setIsProcessingLease(false);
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
        console.log('🔍 Setting submittedQuery:', query);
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
          marginLeft: {
            xs: 0, // No margin on mobile
            lg: isAIModeOnly && sidebarExpanded ? '280px' : '0px'
          },
          width: {
            xs: '100%', // Full width on mobile
            lg: isAIModeOnly && sidebarExpanded ? 'calc(100% - 280px)' : '100%'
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
            px: isAIModeOnly
              ? (sidebarExpanded ? { xs: 2, sm: 3, md: 4 } : { xs: 2, sm: 3, md: 4 })
              : { xs: 2, sm: 0, md: 2, lg: 4 },
            py: 0,
          }}
          {...getRootProps()}
        >
          <input {...getInputProps()} />

          {viewMode === 'chartChat' && chartChatTarget ? (
            <ChartChatView
              chart={chartChatTarget}
              onBack={handleChartChatBack}
            />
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
                        {/* Action Buttons: Filter (left), then Edit Query, Edit Mappings, Refresh */}
                        <Stack direction='row' gap={1} className='dashboard-filter-menu'>
                          {dashboardFilterDefs.length > 0 && (
                            <Box sx={{ position: 'relative' }}>
                              <Button
                                variant='contained'
                                size='small'
                                startIcon={
                                  <SvgIcon sx={{ fontSize: '14px', color: '#ffffff' }}>
                                    <FontAwesomeIcon icon={faFilter} />
                                  </SvgIcon>
                                }
                                disabled={isDashboardFilterApplying}
                                onClick={() => setOpenFilterMenu((prev) => !prev)}
                                sx={{
                                  textTransform: 'none',
                                  fontSize: '14px',
                                  borderRadius: '6px',
                                  padding: '6px 16px',
                                  backgroundColor: theme.palette.primary.main,
                                  color: '#ffffff',
                                  '&:hover': { backgroundColor: theme.palette.primary.main },
                                  '&:disabled': { backgroundColor: theme.palette.primary.main, opacity: 0.6, color: '#ffffff' },
                                }}
                              >
                                Filter
                                {activeFilterCount > 0 && (
                                  <Box component='span' sx={{ ml: 0.75, bgcolor: 'rgba(255,255,255,0.3)', borderRadius: '10px', px: 0.75, fontSize: 11, fontWeight: 700 }}>
                                    {activeFilterCount}
                                  </Box>
                                )}
                              </Button>
                              {openFilterMenu && (
                                <Box
                                  sx={{
                                    position: 'absolute',
                                    top: 'calc(100% + 6px)',
                                    right: 0,
                                    zIndex: 1000,
                                    minWidth: 220,
                                    maxHeight: 380,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    bgcolor: 'background.paper',
                                    border: '1px solid',
                                    borderColor: 'divider',
                                    borderRadius: 1,
                                    boxShadow: 3,
                                    overflow: 'hidden',
                                  }}
                                >
                                  <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', py: 0.5, overflowX: 'visible' }}>
                                    {dashboardFilterDefs.map((f) => {
                                      const selected = dashboardFilterState[f.filter_id] ?? [];
                                      const isSubOpen = openFilterDropdown === f.filter_id;
                                      return (
                                        <Box
                                          key={f.filter_id}
                                          onMouseEnter={(e) => {
                                            if (filterCloseTimeoutRef.current) {
                                              clearTimeout(filterCloseTimeoutRef.current);
                                              filterCloseTimeoutRef.current = null;
                                            }
                                            const rect = e.currentTarget.getBoundingClientRect();
                                            setOpenFilterDropdown(f.filter_id);
                                            setSubDropdownAnchor({ filterId: f.filter_id, left: rect.left - 224, top: rect.top });
                                          }}
                                          onMouseLeave={() => {
                                            filterCloseTimeoutRef.current = setTimeout(() => {
                                              setOpenFilterDropdown(null);
                                              setSubDropdownAnchor(null);
                                              filterCloseTimeoutRef.current = null;
                                            }, 150);
                                          }}
                                          sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            px: 1.5,
                                            py: 1,
                                            cursor: 'pointer',
                                            fontSize: 13,
                                            color: 'text.primary',
                                            bgcolor: isSubOpen ? 'action.hover' : 'transparent',
                                            '&:hover': { bgcolor: 'action.hover' },
                                          }}
                                        >
                                          <span>{f.label}</span>
                                          {selected.length > 0 && (
                                            <Box component='span' sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', borderRadius: '10px', px: 0.75, fontSize: 10, fontWeight: 700 }}>
                                              {selected.length}
                                            </Box>
                                          )}
                                        </Box>
                                      );
                                    })}
                                  </Box>
                                  {activeFilterCount > 0 && (
                                    <Box sx={{ flexShrink: 0, borderTop: 1, borderColor: 'divider', p: 1 }}>
                                      <Button
                                        size='small'
                                        variant='outlined'
                                        fullWidth
                                        disabled={isDashboardFilterApplying}
                                        onClick={handleFilterClear}
                                        sx={{ textTransform: 'none', fontSize: 12, border: '1px solid', borderColor: 'divider' }}
                                      >
                                        Clear Filter
                                      </Button>
                                    </Box>
                                  )}
                                </Box>
                              )}
                              {openFilterMenu &&
                                subDropdownAnchor &&
                                typeof document !== 'undefined' &&
                                createPortal(
                                  (() => {
                                    const f = dashboardFilterDefs.find((x) => x.filter_id === subDropdownAnchor!.filterId);
                                    if (!f) return null;
                                    const selected = dashboardFilterState[f.filter_id] ?? [];
                                    const opts = f.options ?? [];
                                    return (
                                      <Box
                                        onMouseEnter={() => {
                                          if (filterCloseTimeoutRef.current) {
                                            clearTimeout(filterCloseTimeoutRef.current);
                                            filterCloseTimeoutRef.current = null;
                                          }
                                          setOpenFilterDropdown(subDropdownAnchor!.filterId);
                                        }}
                                        onMouseLeave={() => {
                                          setOpenFilterDropdown(null);
                                          setSubDropdownAnchor(null);
                                        }}
                                        className='dashboard-filter-menu'
                                        sx={{
                                          position: 'fixed',
                                          left: subDropdownAnchor!.left,
                                          top: subDropdownAnchor!.top,
                                          zIndex: 1001,
                                          width: 220,
                                          maxHeight: 320,
                                          display: 'flex',
                                          flexDirection: 'column',
                                          bgcolor: 'background.paper',
                                          border: '1px solid',
                                          borderColor: 'divider',
                                          borderRadius: 1,
                                          boxShadow: 3,
                                          overflow: 'hidden',
                                        }}
                                      >
                                        <Box sx={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
                                          {opts.length === 0 ? (
                                            <Typography sx={{ px: 1.5, py: 1, fontSize: 12, color: 'text.secondary' }}>No options</Typography>
                                          ) : (
                                            opts.map((opt) => {
                                              const checked = selected.includes(String(opt));
                                              return (
                                                <Box
                                                  key={String(opt)}
                                                  component='label'
                                                  sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 1,
                                                    px: 1.5,
                                                    py: 0.75,
                                                    cursor: 'pointer',
                                                    fontSize: 13,
                                                    color: 'text.primary',
                                                    bgcolor: 'transparent',
                                                  }}
                                                >
                                                  <input
                                                    type='checkbox'
                                                    checked={checked}
                                                    onChange={() => handleFilterToggleValue(f.filter_id, String(opt), opts.map(String))}
                                                    style={{ accentColor: theme.palette.primary.main }}
                                                  />
                                                  {String(opt)}
                                                </Box>
                                              );
                                            })
                                          )}
                                        </Box>
                                        {/* Checkbox sub-dropdown: ONLY Apply. Clear Filter lives in the first dropdown (Region, City, etc.) only. */}
                                        <Box sx={{ flexShrink: 0, borderTop: 1, borderColor: 'divider', p: 1 }}>
                                          <Button
                                            size='small'
                                            variant='contained'
                                            fullWidth
                                            disabled={isDashboardFilterApplying}
                                            onClick={handleFilterApply}
                                            sx={{ textTransform: 'none', fontSize: 12, fontWeight: 600 }}
                                          >
                                            {isDashboardFilterApplying ? 'Applying…' : 'Apply'}
                                          </Button>
                                        </Box>
                                      </Box>
                                    );
                                  })(),
                                  document.body
                                )}
                            </Box>
                          )}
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
                        <DynamicGraphs visualData={dashboardState} dashboardId={selectedDashboard?.dashboard_id || null} onChartChatClick={handleChartChatClick} />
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
                          pt: isMobileScreen ? 3 : 0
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
                          height: isPromoCardMinimized ? 'calc(100vh - 400px)' : {lg: 'calc(100vh - 240px)', xs: 'calc(100vh - 390px)'},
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
                              height: (isMobileScreen && isPromoCardMinimized) ? '60px' : 'auto',
                              minHeight: (isMobileScreen && isPromoCardMinimized) ? '60px' : 'auto',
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
                                opacity: (isMobileScreen && isPromoCardMinimized) ? 0 : 1,
                                transform: (isMobileScreen && isPromoCardMinimized) ? 'translateY(-10px)' : 'translateY(0)',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                pointerEvents: (isMobileScreen && isPromoCardMinimized) ? 'none' : 'auto',
                                visibility: (isMobileScreen && isPromoCardMinimized) ? 'hidden' : 'visible',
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
                                opacity: (isMobileScreen && isPromoCardMinimized) ? 0 : 1,
                                transform: (isMobileScreen && isPromoCardMinimized) ? 'scale(0.8)' : 'scale(1)',
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                pointerEvents: (isMobileScreen && isPromoCardMinimized) ? 'none' : 'auto',
                                visibility: (isMobileScreen && isPromoCardMinimized) ? 'hidden' : 'visible',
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
                              backgroundColor: isMobileScreen
                                ? 'transparent'
                                : theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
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
                                  onChange={(e) => setDashboardSearchQuery(e.target.value)}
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
                                    filteredDashboards = dashboards.filter(dashboard =>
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
                                              <Stack
                                                px={2}
                                                direction='column'
                                                gap={1}
                                                sx={{ mb: 2 }}
                                              >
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
                                                  {(categoryDashboards?.[0]?.category_description?.trim()) || categoryDescriptions[category] || 'Insights and analytics for your business operations.'}
                                                </Typography>

                                                {/* Controls - View All and Navigation */}
                                                {hasMoreThanFour && (
                                                  <Stack
                                                    direction='row'
                                                    alignItems='center'
                                                    justifyContent='space-between'
                                                    sx={{ mt: 0.5 }}
                                                  >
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
                                                              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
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
                                                              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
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
                                              <Stack
                                                px={2}
                                                direction='row'
                                                alignItems='center'
                                                justifyContent='space-between'
                                                sx={{ mb: 2 }}
                                              >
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
                                                    {(categoryDashboards?.[0]?.category_description?.trim()) || categoryDescriptions[category] || 'Insights and analytics for your business operations.'}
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
                                                              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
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
                                                              backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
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
                                                  const isSelected = selectedDashboard?.dashboard_id === dashboard.dashboard_id;
                                                  return (
                                                    <Grid item xs={12} sm={6} md={isMobileScreen ? 6 : 3} key={dashboard.dashboard_id}>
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
                  onSubmit={(query) => {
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
                    setAssistantStepsDone(false);
                    setAssistantStepsExpanded(true);
                    setAssistantStepsDelayComplete(false);
                    setLoadingProgress(0);
                    setQuestionExpanded(false);
                    setIsViewingLoadedHistory(false);
                    assistantCompletedRef.current = false;

                    setTimeout(() => {
                      setSubmittedQuery(query);
                      setViewMode('results');
                      setActiveTab('response');
                      setPendingHubQuestion(query);

                    }, 50);
                  }}
                  onFileUpload={(uploadedFiles) => {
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
                    setAssistantStepsDone(false);
                    setAssistantStepsExpanded(true);
                    setAssistantStepsDelayComplete(false);
                    setLoadingProgress(0);
                    setQuestionExpanded(false);
                    progressBarStartTimeRef.current = null;
                    assistantCompletedRef.current = false;

                    setTimeout(() => {
                      console.log('🔍 File uploaded - toggleOption:', toggleOption);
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
                          safetyResults={safetyResults}
                          safetyImagePreview={safetyImagePreview}
                          safetyAnalyzedImage={safetyAnalyzedImage}
                          safetyFilename={safetyFilename}
                          isProcessingSafety={isProcessingSafety}
                          assetResults={assetResults}
                          assetImagePreview={assetImagePreview}
                          assetAnalyzedImage={assetAnalyzedImage}
                          assetFilename={assetFilename}
                          isProcessingAsset={isProcessingAsset}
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
                        {(() => {
                          return null;
                        })()}
                        {/* Heading */}
                        <QuestionHeader
                          query={submittedQuery}
                          isExpanded={questionExpanded}
                          showExpandButton={showQuestionMore || (submittedQuery && submittedQuery.length > 100)}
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
                                {(() => {
                                  return null;
                                })()}
                                {toggleOption === 'Safety' || toggleOption === 'Asset' || toggleOption === 'Lease' ? (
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
                                    {toggleOption === 'Lease' && (
                                      <LeaseResponse
                                        extractedData={leaseResults}
                                        isProcessing={isProcessingLease}
                                      />
                                    )}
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
                                    <Response
                                      moduleType={
                                        toggleOption as 'Hub' | 'Insight' | 'Portfolio Compass' | 'Resource Intelligence' | 'Market Pulse' | 'Mesec - CDD' | 'Performance Inbox'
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
                                                category_description: null, // Auto-save doesn't have category description
                                                selected_icon: null, // Auto-save uses default icon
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
                                      onChartChatClick={handleChartChatClick}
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
                                        <AssistantStepsSection
                                          isExpanded={assistantStepsExpanded}
                                          onToggle={() => setAssistantStepsExpanded(!assistantStepsExpanded)}
                                          theme={theme}
                                        >
                                          <Assistant skipAnimation={true} />
                                        </AssistantStepsSection>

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
                            onUpload={() => { }}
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
          onChatClick={() => { }}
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
        onChatClick={() => { }}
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
            console.error('Failed to copy:', err);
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
        onClose={() => {
          setShowSaveDashboardModal(false);
          setDashboardName('');
          setCategoryName('');
          setCategoryDescription('');
          setSelectedCategory(null);
          setSelectedIcon('Logomark.svg');
          setIsNewCategoryMode(false);
          setCurrentVisualsStructure(null);
        }}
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
        categoryMenuItems={categoryMenuItems}
        onConfirm={confirmSaveDashboard}
      />

      {/* New Dashboard Category Dialog */}
      <NewDashboardCategoryDialog
        open={showNewDashboardCategoryDialog}
        onClose={() => {
          setShowNewDashboardCategoryDialog(false);
          setNewDashboardCategoryName('');
        }}
        categoryName={newDashboardCategoryName}
        setCategoryName={setNewDashboardCategoryName}
        onConfirm={handleConfirmNewDashboardCategory}
      />
    </>
  );
};

export default Page;
