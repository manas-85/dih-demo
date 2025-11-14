'use client';

import { useEffect, useState, useRef } from 'react';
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
} from '@fortawesome/pro-regular-svg-icons';
import {
  faListCheck,
  faLocationDot,
  faFile,
  faFilter,
  faArrowRightToBracket,
  faWaveformLines,
  faChevronDown,
} from '@fortawesome/pro-light-svg-icons';
import { faMagnifyingGlass } from '@fortawesome/pro-regular-svg-icons';
import { useDropzone } from 'react-dropzone';
import { useTheme } from '@mui/material/styles';
import { FileDropzone, type File } from './components/file-dropzone';
import NavInfo from 'src/sections/dashboard/augment-ai/nav-info';
import Source from './components/source';
import Assistant from './components/assistant';
import Response from './components/response';
import { Scrollbar } from 'src/components/scrollbar';
import { LiPanelLeft } from 'src/icons/li-icons';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { paths } from 'src/paths';
import { useRouter } from 'next/navigation';

const Page = () => {
  const router = useRouter();
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const theme = useTheme();
  const [searchInput, setSearchInput] = useState<string>('');
  const [bannerVisible, setBannerVisible] = useState(true);
  const [files, setFiles] = useState<File[]>([]);
  const quickActions = [
    { key: 'tasks', label: 'My Tasks', icon: faListCheck },
    { key: 'locations', label: 'Open Locations', icon: faLocationDot },
    { key: 'overdue', label: 'Overdue', icon: faFile },
    { key: 'tickets', label: 'Tickets Status', icon: faFilter },
  ] as const;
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
    }>
  >([]);
  const [hideHistory, setHideHistory] = useState<boolean>(false);
  const [bottomInput, setBottomInput] = useState<string>('');
  const conversationRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const firstResponseRef = useRef<HTMLDivElement | null>(null);
  const conversationHistoryRef = useRef(conversationHistory);
  const shouldStartStreamingRef = useRef(shouldStartStreaming);
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(null);
  const questionHeadingRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});
  const [searchDialogOpen, setSearchDialogOpen] = useState<boolean>(false);
  const bottomInputBoxRef = useRef<HTMLDivElement | null>(null);
  const [bottomInputBoxHeight, setBottomInputBoxHeight] = useState<number>(80);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const bottomInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const [assistantStepsDone, setAssistantStepsDone] = useState<boolean>(false);
  const [assistantStepsExpanded, setAssistantStepsExpanded] = useState<boolean>(false);
  const [assistantStepsDelayComplete, setAssistantStepsDelayComplete] = useState<boolean>(false);
  const [loadingProgress, setLoadingProgress] = useState<number>(0);
  const [questionExpanded, setQuestionExpanded] = useState<boolean>(false);
  const [showQuestionMore, setShowQuestionMore] = useState<boolean>(false);
  const [questionHasMultipleLines, setQuestionHasMultipleLines] = useState<boolean>(false);
  const questionTextRef = useRef<HTMLDivElement | null>(null);

  /* Start Search Dialog */
  const [searchQuery, setSearchQuery] = useState('');
  const chatHistory = [
    {
      period: 'Previous 30 Days',
      chats: ['Profile'],
    },
    {
      period: 'August',
      chats: ['Fieldforce', 'Business proposals', '@&A', 'Message and Email Style', 'Social Media'],
    },
    {
      period: 'July',
      chats: ['Social Media', 'Social Media', 'Social Media', 'Social Media', 'Social Media'],
    },
    {
      period: 'June',
      chats: ['Social Media', 'Social Media', 'Social Media', 'Social Media', 'Social Media'],
    },
  ];

  // Filter chat history based on search query
  const filteredChatHistory = searchQuery.trim()
    ? chatHistory
        .map((section) => {
          const filteredChats = section.chats.filter((chat) =>
            chat.toLowerCase().includes(searchQuery.toLowerCase())
          );
          return {
            ...section,
            chats: filteredChats,
          };
        })
        .filter((section) => section.chats.length > 0)
    : chatHistory;

  const handleNewChatClick = () => {
    // Navigate to the augment-ai page to reset to default view
    // Using replace to avoid adding to history, and adding a timestamp to force navigation
    router.replace(`${paths.dashboard.augmentAi.index}?new=${Date.now()}`);

    // Dispatch custom event to reset state immediately (in case we're already on the page)
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('augmentAiNewChat'));
    }
  };

  /* End Search Dialog */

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
    const activeItem = conversationHistory.find((item) => item.id === questionId);
    return activeItem?.query || submittedQuery || '';
  };

  // Helper function to find the scrollable element
  const getScrollableElement = (): HTMLElement | null => {
    // Try to find the scrollable container from the first response element
    if (firstResponseRef.current) {
      const scrollElement = firstResponseRef.current.closest(
        '.simplebar-content-wrapper'
      ) as HTMLElement;
      if (scrollElement) return scrollElement;
    }
    // Fallback: find any scrollable container in the results view
    const scrollElement = document.querySelector('.simplebar-content-wrapper') as HTMLElement;
    return scrollElement;
  };

  // Sample suggestions - you can customize these
  const suggestions = [
    'What are the key elements that make a video explanation effective and engaging?',
    'Why is it important to consider your target audience when creating a video explanation?',
    'What tools or software can be used to create high-quality video explanations?',
  ];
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

  // Measure bottom input box height
  useEffect(() => {
    if (!bottomInputBoxRef.current) return;

    const resizeObserver = new ResizeObserver((entries) => {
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
  useEffect(() => {
    let scrollInterval: NodeJS.Timeout | null = null;
    let targetRef: HTMLDivElement | null = null;
    let estimatedDuration = 0;
    let startTime = 0;
    let targetId: string | null = null;

    // Priority: Check conversation history items first (most recent), then first response
    const typingItems = conversationHistory.filter((item) => item.shouldStart);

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
          const currentItem = conversationHistoryRef.current.find((item) => item.id === targetId);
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
  }, [conversationHistory, submittedQuery, shouldStartStreaming, fullResponse]);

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

  // Start loading bar when first question is submitted
  useEffect(() => {
    if (isFirstQuestion && !assistantStepsDelayComplete && submittedQuery) {
      // Start 10-second delay with loading bar
      const delayDuration = 10000; // 10 seconds
      const intervalDuration = 50; // Update every 50ms for smooth animation
      const totalSteps = delayDuration / intervalDuration;
      let currentStep = 0;

      // Reset progress
      setLoadingProgress(0);

      const progressInterval = setInterval(() => {
        currentStep++;
        const progress = (currentStep / totalSteps) * 100;
        setLoadingProgress(Math.min(progress, 100));

        if (currentStep >= totalSteps) {
          clearInterval(progressInterval);
          setAssistantStepsDelayComplete(true);
          setLoadingProgress(100);
        }
      }, intervalDuration);

      return () => {
        clearInterval(progressInterval);
      };
    }
  }, [isFirstQuestion, submittedQuery, assistantStepsDelayComplete]);

  // Listen for new chat event to reset to default prompt view
  useEffect(() => {
    const handleNewChat = () => {
      // Reset to default prompt view (lines 183-316)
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
    };
    window.addEventListener('augmentAiNewChat', handleNewChat);
    return () => {
      window.removeEventListener('augmentAiNewChat', handleNewChat);
    };
  }, []);

  // Listen for search dialog event to open the dialog
  useEffect(() => {
    const handleSearchDialog = () => {
      setSearchDialogOpen(true);
    };
    window.addEventListener('augmentAiSearchDialog', handleSearchDialog);
    return () => {
      window.removeEventListener('augmentAiSearchDialog', handleSearchDialog);
    };
  }, []);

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

  const { getRootProps, getInputProps } = useDropzone({
    onDrop: (acceptedFiles) => {
      setFiles(acceptedFiles);
    },
    noClick: true,
    noKeyboard: true,
  });

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <IconButton
              onClick={handleSidebarToggle}
              sx={{
                color: theme.palette.mode === 'dark' ? 'common.white' : theme.palette.grey[400],
                // transform: sidebarExpanded ? 'rotate(0deg)' : 'rotate(180deg)',
              }}
              size="small"
            >
              <LiPanelLeft
                color={theme.palette.mode === 'dark' ? '#FFFFFF' : theme.palette.grey[400]}
                width={24}
                height={24}
              />
            </IconButton>
          }
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent, sidebarExpanded, theme]);

  return (
    <>
      <Box
        component="main"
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
            gap: 4,
            px: 3,
            py: 2,
          }}
          {...getRootProps()}
        >
          <input {...getInputProps()} />

          {viewMode === 'prompt' ? (
            <>
              {/* Main Prompt */}
              <Typography
                variant="h4"
                sx={{
                  color: theme.palette.mode === 'dark' ? 'text.primary' : '#333',
                  fontWeight: 500,
                  mb: 2,
                }}
              >
                What are you working on?
              </Typography>

              {/* Large Input Box */}
              <Box
                sx={{
                  width: '100%',
                  maxWidth: '800px',
                  position: 'relative',
                }}
              >
                <Box
                  sx={{
                    width: '100%',
                    backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                    borderRadius: '36px',
                    border: `1px solid ${
                      theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0'
                    }`,
                    overflow: 'hidden',
                    position: 'relative',
                    minHeight: searchInput.trim() ? 'auto' : 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: searchInput.trim() ? 'flex-start' : 'space-between',
                    boxShadow: theme.shadows[2],
                  }}
                >
                  {/* FileDropzone - only show when not typing */}
                  {!searchInput.trim() && (
                    <FileDropzone
                      files={files}
                      onDrop={(accepted: File[]) => setFiles(accepted)}
                      maxFiles={10}
                      width="100%"
                      uploaderText="Drag Image or PDF here"
                      accept={{
                        'image/*': [],
                        'application/pdf': ['.pdf'],
                      }}
                    />
                  )}

                  {/* Ask Anything Input */}
                  <Box
                    sx={{
                      position: 'relative',
                      width: '100%',
                      minHeight: '60px',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <OutlinedInput
                      placeholder="Ask anything"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          const q = searchInput.trim();
                          if (!q) return;
                          // Move current question to history if it exists
                          if (submittedQuery && fullResponse) {
                            const newId = `conv-${Date.now()}-${Math.random()}`;
                            setConversationHistory((prev) => [
                              {
                                id: newId,
                                query: submittedQuery,
                                response: fullResponse,
                                activeTab: activeTab,
                                shouldStart: false,
                              },
                              ...prev,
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
                          // Reset state first, then set new question
                          setTimeout(() => {
                            setSubmittedQuery(q);
                            setViewMode('results');
                            setActiveTab('response');
                            setFullResponse(fullDemoResponse);
                            // Don't start streaming yet - wait for assistant steps to complete
                            // setShouldStartStreaming(true);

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
                        borderRadius: '0 0 36px 36px',
                        py: 2,
                        pb: 8,
                        px: 3,
                        pr: searchInput.trim() ? '50px' : '50px',
                        alignItems: 'flex-start',
                        '& .MuiOutlinedInput-input': {
                          padding: 0,
                          alignSelf: 'flex-start',
                        },
                        '& .MuiOutlinedInput-notchedOutline': {
                          border: 'none',
                        },
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                          border: 'none',
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          border: 'none',
                        },
                      }}
                    />
                    <IconButton
                      size="small"
                      onClick={() => {
                        const q = searchInput.trim();
                        if (!q) return;
                        // Move current question to history if it exists
                        if (submittedQuery && fullResponse) {
                          const newId = `conv-${Date.now()}-${Math.random()}`;
                          setConversationHistory((prev) => [
                            {
                              id: newId,
                              query: submittedQuery,
                              response: fullResponse,
                              activeTab: activeTab,
                              shouldStart: false,
                            },
                            ...prev,
                          ]);
                        }
                        // Hide history and reset streaming state
                        setHideHistory(true);
                        setShouldStartStreaming(false);
                        setFullResponse('');
                        // Reset state first, then set new question
                        setTimeout(() => {
                          setSubmittedQuery(q);
                          setViewMode('results');
                          setActiveTab('response');
                          setFullResponse(fullDemoResponse);
                          setShouldStartStreaming(true);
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
                        backgroundColor: searchInput.trim()
                          ? theme.palette.primary.main
                          : 'transparent',
                        color: searchInput.trim()
                          ? theme.palette.common.white
                          : theme.palette.primary.main,
                        borderRadius: '8px',
                        width: 36,
                        height: 36,
                        '&:hover': {
                          backgroundColor: searchInput.trim()
                            ? theme.palette.primary.dark
                            : 'transparent',
                        },
                      }}
                    >
                      <FontAwesomeIcon
                        icon={searchInput.trim() ? faArrowUp : faWaveformLines}
                        style={{
                          fontSize: searchInput.trim() ? '16px' : '24px',
                        }}
                      />
                    </IconButton>
                  </Box>

                  {/* Suggestions - show when typing */}
                  {searchInput.trim() && (
                    <>
                      {/* Divider */}
                      <Divider
                        sx={{
                          borderColor:
                            theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0',
                        }}
                      />

                      {/* Suggestions */}
                      <Box sx={{ px: 3, py: 2 }}>
                        <Stack spacing={2}>
                          {suggestions.map((suggestion, index) => (
                            <Box
                              key={index}
                              onClick={() => {
                                setSearchInput(suggestion);
                              }}
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 2,
                                py: 1,
                                cursor: 'pointer',
                                '&:hover': {
                                  opacity: 0.7,
                                },
                              }}
                            >
                              <Box
                                sx={{
                                  width: 32,
                                  height: 32,
                                  borderRadius: '50%',
                                  backgroundColor:
                                    theme.palette.mode === 'dark'
                                      ? 'rgba(255, 255, 255, 0.1)'
                                      : '#F5F5F5',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  flexShrink: 0,
                                }}
                              >
                                <FontAwesomeIcon
                                  icon={faMagnifyingGlass}
                                  style={{
                                    fontSize: '14px',
                                    color:
                                      theme.palette.mode === 'dark'
                                        ? 'rgba(255, 255, 255, 0.7)'
                                        : '#9E9E9E',
                                  }}
                                />
                              </Box>
                              <Typography
                                variant="body2"
                                sx={{
                                  color: theme.palette.mode === 'dark' ? 'text.primary' : '#333',
                                  fontSize: '14px',
                                  flex: 1,
                                  lineHeight: 1.5,
                                }}
                              >
                                {suggestion}
                              </Typography>
                            </Box>
                          ))}
                        </Stack>
                      </Box>
                    </>
                  )}
                </Box>
              </Box>

              {/* Action Buttons */}
              <Stack
                direction="row"
                gap={2}
                flexWrap="wrap"
                justifyContent="center"
              >
                {quickActions.map((action) => (
                  <Button
                    key={action.key}
                    variant="outlined"
                    startIcon={<FontAwesomeIcon icon={action.icon} />}
                    sx={{
                      backgroundColor:
                        theme.palette.mode === 'dark' ? 'rgba(0, 92, 61, 0.08)' : 'common.white',
                      boxShadow: theme.shadows[1],
                      borderColor: theme.palette.success.main,
                      color: theme.palette.success.main,
                      borderRadius: '12px',
                      px: 2,
                      py: 1,
                      textTransform: 'none',
                      '&:hover': {
                        boxShadow: theme.shadows[2],
                        borderColor: theme.palette.success.main,
                        backgroundColor:
                          theme.palette.mode === 'dark'
                            ? 'rgba(16, 185, 129, 0.15)'
                            : 'rgba(16, 185, 129, 0.08)',
                      },
                    }}
                  >
                    {action.label}
                  </Button>
                ))}
              </Stack>
            </>
          ) : (
            <>
              <Stack
                direction="column"
                justifyContent="space-between"
                flexGrow={1}
                height="100%"
                width="100%"
              >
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

                  <Scrollbar
                    sx={{
                      maxHeight: `calc(100vh - (116px + ${bottomInputBoxHeight}px))`,
                      overflowY: 'auto',
                      overflowX: 'hidden',
                    }}
                  >
                    {/* Tab Content */}
                    <Box>
                      {/* Show history above new question when not hidden */}
                      {!hideHistory &&
                        conversationHistory.map((item) => (
                          <Box
                            key={item.id}
                            ref={(el) => {
                              conversationRefs.current[item.id] = el as HTMLDivElement | null;
                            }}
                            sx={{ mb: 4 }}
                          >
                            {/* <Divider sx={{ mb: 4, borderColor: 'neutral.300' }} /> */}

                            {/* Heading */}
                            <Box
                              sx={{
                                mb: 0,
                                '&:hover .action-buttons': {
                                  opacity: 1,
                                },
                              }}
                            >
                              <Stack
                                direction="row"
                                display="flex"
                                alignItems="center"
                                gap={2}
                              >
                                <Typography
                                  variant="h5"
                                  sx={{
                                    fontWeight: 600,
                                    color: theme.palette.text.primary,
                                  }}
                                >
                                  {item.query}
                                </Typography>
                                <Box
                                  className="action-buttons"
                                  sx={{
                                    display: 'flex',
                                    borderRadius: '8px',
                                    border: `1px solid ${
                                      theme.palette.mode === 'dark'
                                        ? 'rgba(255, 255, 255, 0.1)'
                                        : 'rgba(0, 0, 0, 0.1)'
                                    }`,
                                    backgroundColor:
                                      theme.palette.mode === 'dark'
                                        ? 'neutral.800'
                                        : 'common.white',
                                    overflow: 'hidden',
                                    opacity: 0,
                                    transition: 'opacity 0.2s ease',
                                  }}
                                >
                                  <Tooltip
                                    title="Edit"
                                    arrow
                                  >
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
                                      size="small"
                                      sx={{
                                        borderRadius: 0,
                                        backgroundColor: 'transparent',
                                        color: theme.palette.text.secondary,
                                        '&:hover': {
                                          backgroundColor:
                                            theme.palette.mode === 'dark'
                                              ? 'neutral.700'
                                              : 'grey.200',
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
                                  </Tooltip>
                                  <Tooltip
                                    title="Copy"
                                    arrow
                                  >
                                    <IconButton
                                      onClick={() => {
                                        navigator.clipboard.writeText(item.query);
                                      }}
                                      size="small"
                                      sx={{
                                        borderRadius: 0,
                                        borderRight: `1px solid ${
                                          theme.palette.mode === 'dark'
                                            ? 'rgba(255, 255, 255, 0.1)'
                                            : 'rgba(0, 0, 0, 0.1)'
                                        }`,
                                        backgroundColor: 'transparent',
                                        color: theme.palette.text.secondary,
                                        '&:hover': {
                                          backgroundColor:
                                            theme.palette.mode === 'dark'
                                              ? 'neutral.700'
                                              : 'grey.200',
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
                                  </Tooltip>
                                </Box>
                              </Stack>
                            </Box>

                            {/* Tabs */}
                            <Tabs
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
                            </Tabs>

                            {/* Tab Content */}
                            {item.activeTab === 'response' && (
                              <Response
                                fullResponse={item.response}
                                shouldStart={item.shouldStart}
                                title={item.query}
                                onRelatedClick={(query) => {
                                  // Move current question to history if it exists
                                  if (submittedQuery && fullResponse) {
                                    const newId = `conv-${Date.now()}-${Math.random()}`;
                                    setConversationHistory((prev) => [
                                      {
                                        id: newId,
                                        query: submittedQuery,
                                        response: fullResponse,
                                        activeTab: activeTab,
                                        shouldStart: false,
                                      },
                                      ...prev,
                                    ]);
                                  }
                                  // Hide history and reset streaming state
                                  setHideHistory(true);
                                  setShouldStartStreaming(false);
                                  setFullResponse('');
                                  // Reset state first, then set new question
                                  setTimeout(() => {
                                    setSubmittedQuery(query);
                                    setFullResponse(fullDemoResponse);
                                    setShouldStartStreaming(true);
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
                            {item.activeTab === 'steps' && <Assistant />}
                          </Box>
                        ))}

                      {/* First response - has its own heading and tabs */}
                      {submittedQuery && (
                        <Box
                          ref={(el) => {
                            firstResponseRef.current = el as HTMLDivElement | null;
                          }}
                        >
                          {/* Heading */}
                          <Box
                            sx={{
                              mb: 0,
                              position: 'relative',
                              '&:hover .action-buttons': {
                                opacity: 1,
                              },
                            }}
                          >
                            <Stack
                              direction="row"
                              display="flex"
                              alignItems="center"
                              gap={2}
                            >
                              <Box sx={{ width: '93%' }}>
                                <Typography
                                  ref={questionTextRef}
                                  variant="h5"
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
                                {(showQuestionMore ||
                                  (submittedQuery && submittedQuery.length > 150)) && (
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
                                className="action-buttons"
                                sx={{
                                  ...(questionHasMultipleLines && {
                                    position: 'absolute',
                                    right: 0,
                                    top: 0,
                                  }),
                                  display: 'flex',
                                  borderRadius: '8px',
                                  border: `1px solid ${
                                    theme.palette.mode === 'dark'
                                      ? 'rgba(255, 255, 255, 0.1)'
                                      : 'rgba(0, 0, 0, 0.1)'
                                  }`,
                                  backgroundColor:
                                    theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                                  overflow: 'hidden',
                                  opacity: 0,
                                  transition: 'opacity 0.2s ease',
                                }}
                              >
                                <Tooltip
                                  title="Edit"
                                  arrow
                                >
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
                                    size="small"
                                    sx={{
                                      borderRadius: 0,
                                      backgroundColor: 'transparent',
                                      color: theme.palette.text.secondary,
                                      '&:hover': {
                                        backgroundColor:
                                          theme.palette.mode === 'dark'
                                            ? 'neutral.700'
                                            : 'grey.200',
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
                                </Tooltip>
                                <Tooltip
                                  title="Copy"
                                  arrow
                                >
                                  <IconButton
                                    onClick={() => {
                                      navigator.clipboard.writeText(submittedQuery);
                                    }}
                                    size="small"
                                    sx={{
                                      borderRadius: 0,
                                      borderRight: `1px solid ${
                                        theme.palette.mode === 'dark'
                                          ? 'rgba(255, 255, 255, 0.1)'
                                          : 'rgba(0, 0, 0, 0.1)'
                                      }`,
                                      backgroundColor: 'transparent',
                                      color: theme.palette.text.secondary,
                                      '&:hover': {
                                        backgroundColor:
                                          theme.palette.mode === 'dark'
                                            ? 'neutral.700'
                                            : 'grey.200',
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
                                </Tooltip>
                              </Box>
                            </Stack>
                          </Box>

                          {/* For first question: show divider and assistant steps, for subsequent: show tabs */}
                          {isFirstQuestion ? (
                            <>
                              <Divider
                                sx={{ pb: 1, mb: 1, borderColor: theme.palette.grey[300] }}
                              />
                              {!assistantStepsDelayComplete ? (
                                // Show loading bar during 10-second delay
                                <Box sx={{ mb: 2, position: 'relative', mt: -1 }}>
                                  <Box
                                    sx={{
                                      height: '2px',
                                      width: '100%',
                                      backgroundColor:
                                        theme.palette.mode === 'dark'
                                          ? 'rgba(255, 255, 255, 0.1)'
                                          : 'rgba(0, 0, 0, 0.1)',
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
                                  {!assistantStepsDone ? (
                                    // Show assistant steps directly while typing (no button)
                                    <Box sx={{ mb: 2 }}>
                                      <Assistant
                                        onTypingComplete={() => {
                                          setAssistantStepsDone(true);
                                          setAssistantStepsExpanded(false); // Collapse by default when response starts
                                          // Start streaming response after assistant steps are done
                                          setShouldStartStreaming(true);
                                        }}
                                      />
                                    </Box>
                                  ) : (
                                    // After assistant steps are done, show button before response
                                    <>
                                      <Box
                                        onClick={() =>
                                          setAssistantStepsExpanded(!assistantStepsExpanded)
                                        }
                                        sx={{
                                          display: 'flex',
                                          alignItems: 'center',
                                          cursor: 'pointer',
                                          my: 3,
                                          '&:hover': {
                                            opacity: 0.8,
                                          },
                                        }}
                                      >
                                        <Typography
                                          variant="body1"
                                          sx={{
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
                                            fontSize: '14px',
                                            transform: assistantStepsExpanded
                                              ? 'rotate(180deg)'
                                              : 'rotate(0deg)',
                                            transition: 'transform 0.2s ease',
                                          }}
                                        />
                                      </Box>
                                      {assistantStepsExpanded && (
                                        <Box sx={{ mb: 2 }}>
                                          <Assistant skipAnimation={true} />
                                        </Box>
                                      )}
                                      <Response
                                        fullResponse={fullResponse}
                                        shouldStart={shouldStartStreaming}
                                        title={submittedQuery}
                                        onRelatedClick={(query) => {
                                          // Move current question to history if it exists
                                          if (submittedQuery && fullResponse) {
                                            const newId = `conv-${Date.now()}-${Math.random()}`;
                                            setConversationHistory((prev) => [
                                              {
                                                id: newId,
                                                query: submittedQuery,
                                                response: fullResponse,
                                                activeTab: activeTab,
                                                shouldStart: false,
                                              },
                                              ...prev,
                                            ]);
                                          }
                                          // Hide history and reset streaming state
                                          setHideHistory(true);
                                          setShouldStartStreaming(false);
                                          setFullResponse('');
                                          setAssistantStepsDone(false);
                                          setAssistantStepsExpanded(false);
                                          // Reset state first, then set new question
                                          setTimeout(() => {
                                            setSubmittedQuery(query);
                                            setFullResponse(fullDemoResponse);
                                            setShouldStartStreaming(true);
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
                                      />
                                    </>
                                  )}
                                </>
                              )}
                            </>
                          ) : (
                            <>
                              <Tabs
                                value={activeTab}
                                onChange={(_, newValue) => {
                                  setActiveTab(newValue as 'response' | 'sources' | 'steps');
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
                                    fontWeight: activeTab === 'response' ? 600 : 400,
                                    color:
                                      activeTab === 'response'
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
                                    fontWeight: activeTab === 'sources' ? 600 : 400,
                                    color:
                                      activeTab === 'sources'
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
                                    fontWeight: activeTab === 'steps' ? 600 : 400,
                                    color:
                                      activeTab === 'steps'
                                        ? theme.palette.text.primary
                                        : theme.palette.text.secondary,
                                    minWidth: 'auto',
                                  }}
                                />
                              </Tabs>

                              {/* Tab Content */}
                              {activeTab === 'response' && (
                                <Response
                                  fullResponse={fullResponse}
                                  shouldStart={shouldStartStreaming}
                                  title={submittedQuery}
                                  onRelatedClick={(query) => {
                                    // Move current question to history if it exists
                                    if (submittedQuery && fullResponse) {
                                      const newId = `conv-${Date.now()}-${Math.random()}`;
                                      setConversationHistory((prev) => [
                                        {
                                          id: newId,
                                          query: submittedQuery,
                                          response: fullResponse,
                                          activeTab: activeTab,
                                          shouldStart: false,
                                        },
                                        ...prev,
                                      ]);
                                    }
                                    // Hide history and reset streaming state
                                    setHideHistory(true);
                                    setShouldStartStreaming(false);
                                    setFullResponse('');
                                    setAssistantStepsDone(false);
                                    setAssistantStepsExpanded(false);
                                    // Reset state first, then set new question
                                    setTimeout(() => {
                                      setSubmittedQuery(query);
                                      setFullResponse(fullDemoResponse);
                                      setShouldStartStreaming(true);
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
                                />
                              )}
                              {activeTab === 'sources' && <Source />}
                              {activeTab === 'steps' && <Assistant />}
                            </>
                          )}
                        </Box>
                      )}
                    </Box>
                  </Scrollbar>
                </Box>

                {/* Bottom input - sticky */}
                <Box
                  ref={bottomInputBoxRef}
                  sx={{
                    px: 2,
                    position: 'sticky',
                    bottom: 0,
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'center',
                    pt: 1,
                    pb: 0,
                    zIndex: 10,
                  }}
                >
                  <Box
                    sx={{
                      width: '100%',
                      position: 'relative',
                    }}
                  >
                    <OutlinedInput
                      inputRef={bottomInputRef}
                      placeholder="Ask anything"
                      value={bottomInput}
                      multiline
                      minRows={1}
                      maxRows={7}
                      onChange={(e) => setBottomInput(e.target.value)}
                      onKeyDown={(e) => {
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
                                setSubmittedQuery(q);
                                setFullResponse(fullDemoResponse);
                                setShouldStartStreaming(true);
                                setEditingQuestionId(null);
                                setBottomInput('');
                              }, 50);
                            } else {
                              // Update conversation history item
                              setConversationHistory((prev) =>
                                prev.map((prevItem) =>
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
                            }
                            return;
                          }

                          // New question - move current question to history if it exists
                          if (submittedQuery && fullResponse) {
                            const newId = `conv-${Date.now()}-${Math.random()}`;
                            setConversationHistory((prev) => [
                              {
                                id: newId,
                                query: submittedQuery,
                                response: fullResponse,
                                activeTab: activeTab,
                                shouldStart: false,
                              },
                              ...prev,
                            ]);
                          }

                          // Hide history and reset streaming state
                          setHideHistory(true);
                          setShouldStartStreaming(false);
                          setFullResponse('');
                          setBottomInput('');
                          setAssistantStepsDone(false);
                          setAssistantStepsExpanded(true); // Show expanded by default for first question
                          setAssistantStepsDelayComplete(false);
                          setLoadingProgress(0);
                          setQuestionExpanded(false);
                          // Reset state first, then set new question
                          setTimeout(() => {
                            setSubmittedQuery(q);
                            setFullResponse(fullDemoResponse);
                            // Don't start streaming yet - wait for assistant steps to complete
                            // setShouldStartStreaming(true);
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
                        }
                      }}
                      fullWidth
                      sx={{
                        pl: 2,
                        backgroundColor:
                          theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                        borderRadius: '16px',
                        border: `1px solid ${
                          theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0'
                        }`,
                        '& .MuiOutlinedInput-notchedOutline': {
                          border: 'none',
                        },
                      }}
                      endAdornment={
                        <InputAdornment position="end">
                          <IconButton
                            size="medium"
                            onClick={() => {
                              const q = bottomInput.trim();
                              if (!q) return;

                              // Check if we're editing an existing question
                              if (editingQuestionId) {
                                if (editingQuestionId === 'first') {
                                  // Update first question
                                  setShouldStartStreaming(false);
                                  setFullResponse('');
                                  setTimeout(() => {
                                    setSubmittedQuery(q);
                                    setFullResponse(fullDemoResponse);
                                    setShouldStartStreaming(true);
                                    setEditingQuestionId(null);
                                    setBottomInput('');
                                  }, 50);
                                } else {
                                  // Update conversation history item
                                  setConversationHistory((prev) =>
                                    prev.map((prevItem) =>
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
                                }
                                return;
                              }

                              // New question - move current question to history if it exists
                              if (submittedQuery && fullResponse) {
                                const newId = `conv-${Date.now()}-${Math.random()}`;
                                setConversationHistory((prev) => [
                                  {
                                    id: newId,
                                    query: submittedQuery,
                                    response: fullResponse,
                                    activeTab: activeTab,
                                    shouldStart: false,
                                  },
                                  ...prev,
                                ]);
                              }

                              // Hide history and reset streaming state
                              setHideHistory(true);
                              setShouldStartStreaming(false);
                              setFullResponse('');
                              setBottomInput('');
                              // Reset state first, then set new question
                              setTimeout(() => {
                                setSubmittedQuery(q);
                                setFullResponse(fullDemoResponse);
                                setShouldStartStreaming(true);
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
                          >
                            <FontAwesomeIcon
                              icon={bottomInput.trim() ? faArrowUp : faWaveformLines}
                              style={{
                                fontSize: '24px',
                                width: bottomInput.trim() ? '18px' : '28px',
                                height: bottomInput.trim() ? '18px' : '28px',
                                borderRadius: '10px',
                                padding: '8px',
                                color: bottomInput.trim()
                                  ? theme.palette.common.white
                                  : theme.palette.primary.main,
                                backgroundColor: bottomInput.trim()
                                  ? theme.palette.primary.main
                                  : 'transparent',
                              }}
                            />
                          </IconButton>
                        </InputAdornment>
                      }
                    />
                    <Stack
                      direction="row"
                      justifyContent="center"
                      alignItems="center"
                    >
                      <Typography
                        variant="caption"
                        sx={{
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
              </Stack>
            </>
          )}

          {/* Bottom Banner */}
          {viewMode !== 'results' && bannerVisible && (
            <Paper
              sx={{
                position: 'absolute',
                bottom: 20,
                left: '50%',
                transform: 'translateX(-50%)',
                backgroundColor: theme.palette.mode === 'dark' ? 'info.dark' : '#E3F2FD',
                borderRadius: '8px',
                px: 2,
                py: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                maxWidth: '600px',
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  color: theme.palette.mode === 'dark' ? 'info.light' : '#1976D2',
                  fontSize: '12px',
                }}
              >
                NEW Generate Video Explanations. Click to learn more.
              </Typography>
              <IconButton
                size="small"
                onClick={() => setBannerVisible(false)}
                sx={{ ml: 'auto' }}
              >
                <FontAwesomeIcon
                  icon={faXmark}
                  style={{
                    fontSize: '14px',
                    color: theme.palette.mode === 'dark' ? theme.palette.info.light : '#1976D2',
                  }}
                />
              </IconButton>
            </Paper>
          )}
        </Stack>
      </Box>

      <CustomDialog
        isOpen={searchDialogOpen}
        onClose={() => setSearchDialogOpen(false)}
        isAISearchDialog={true}
        title="Search Chats"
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
                placeholder="Search Chats..."
                onChange={(e) => setSearchQuery(e.target.value)}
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
              <IconButton onClick={() => setSearchQuery('')}>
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
              <Stack
                direction="column"
                justifyContent="center"
                alignItems="center"
                gap={2}
                sx={{ p: 2, pb: 0 }}
              >
                <ListItem
                  button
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
                    primary="New chat"
                    onClick={handleNewChatClick}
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
                <Stack
                  spacing={1}
                  sx={{ p: 2 }}
                >
                  {filteredChatHistory.length === 0 ? (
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
                        No result found
                      </Typography>
                    </Stack>
                  ) : (
                    filteredChatHistory.map((section, sectionIndex) => (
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
                        {section.chats.map((chat, chatIndex) => (
                          <ListItem
                            key={chatIndex}
                            button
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
                                <FontAwesomeIcon icon={faComment} />
                              </SvgIcon>
                            </ListItemIcon>
                            <ListItemText
                              primary={chat}
                              primaryTypographyProps={{
                                variant: 'body1',
                                sx: {
                                  color: 'text.primary',
                                  fontWeight: 400,
                                },
                              }}
                            />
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
        button2Text="Search"
        Button1={() => setSearchDialogOpen(false)}
        Button2={() => console.log('Search')}
      />
    </>
  );
};

export default Page;
