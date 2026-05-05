'use client';

import { Typography, Box, Stack, IconButton, Avatar, Link, Divider, Tooltip, Skeleton, CircularProgress, SvgIcon, Snackbar, Alert } from '@mui/material';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faBookmark, faSave } from '@fortawesome/pro-regular-svg-icons';
import { useTheme } from '@mui/material/styles';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import Source from './source';
import AICharts from './charts';
import DynamicGraphs from './dynamic-graphs';
import { LiThumbsUp, LiThumbsDown, LiShare } from 'src/icons/li-icons';
import { yellow } from '@mui/material/colors';
import './styles/data-table.css';
import { SafeHtml } from '@/components/safe-html';
import { useAugmentAiStore } from 'src/lib/stores/augment-ai-store';
import './styles/copied-graph2.css';
import dynamic from 'next/dynamic';
import { augmentAiApi } from 'src/app/api/augment-ai';
import { paths } from 'src/paths';
import { generateUUID } from 'src/lib/utils/api-helpers';
import type { ConversationContextMessage, VisualData, ChartItem, AugmentApiRequest } from '../types/augment-ai';
import type { ConversationHistoryItem } from '../hooks/use-conversation';

// Dynamically import DataTable to avoid SSR issues
const DataTable = dynamic(() => import('./data-table'), { ssr: false });

interface ResponseProps {

  fullResponse?: string;
  shouldStart?: boolean;
  title?: string;
  onRelatedClick?: (query: string) => void;
  onStreamingComplete?: () => void;
  onStreamingStopped?: (wasInAssistantSteps: boolean) => void; // Callback when streaming is stopped (to show history, wasInAssistantSteps indicates if stopped before response started)


  moduleType?: 'Hub' | 'Insight' | 'Portfolio Compass' | 'Resource Intelligence' | 'Market Pulse' | 'Mesec - CDD' | 'Performance Inbox';
  submittedQuery?: string;
  currentChatId?: string | null;
  conversationHistory?: ConversationHistoryItem[];
  conversationContext?: ConversationContextMessage[];
  pendingQuestion?: string | null;
  assistantStepsDone?: boolean;
  onChatIdUpdate?: (chatId: string) => void;
  onContextUpdate?: (context: ConversationContextMessage[]) => void;
  onAssistantComplete?: () => void;
  onPendingQuestionClear?: () => void;
  onThinkingStart?: () => void;
  assistantStepsExpanded?: boolean;
  onResponseUpdate?: (response: string) => void;
  onThinkingUpdate?: (thinking: string) => void;
  onVisualDataUpdate?: (visualData: VisualData | null) => void;
  showLikeDislike?: boolean;
  onNewChatCreated?: (model: string) => void; // Callback when a new chat is created (not follow-up)
  onStopHandlerReady?: (handler: () => void) => void; // Callback to expose stop handler to parent
  showSaveDashboard?: boolean; // Show Save Dashboard button
  onSaveDashboard?: (category?: string) => void; // Handler for Save Dashboard button click, with optional category
  isViewingLoadedHistory?: boolean; // Track if viewing loaded chat history (prevents auto-scroll)
  onChartChatClick?: (chart: ChartItem) => void; // Callback when user clicks "Chat with this chart" on a chart card
}

const Response: React.FC<ResponseProps> = ({
  // Original props
  fullResponse: externalFullResponse,
  shouldStart = false,
  title: externalTitle = '',
  onRelatedClick,
  onStreamingComplete,
  // Module-specific props
  moduleType,
  submittedQuery = '',
  currentChatId = null,
  conversationHistory = [],
  conversationContext = [],
  pendingQuestion = null,
  assistantStepsDone = false,
  onChatIdUpdate,
  onContextUpdate,
  onAssistantComplete,
  onPendingQuestionClear,
  onThinkingStart,
  assistantStepsExpanded = true,
  onResponseUpdate,
  onThinkingUpdate,
  onVisualDataUpdate,
  showLikeDislike = false,
  onNewChatCreated,
  onStopHandlerReady,
  onStreamingStopped,
  showSaveDashboard = false,
  onSaveDashboard,
  isViewingLoadedHistory = false,
  onChartChatClick,
}) => {
  // Internal state for module functionality
  const [internalFullResponse, setInternalFullResponse] = useState<string>('');
  const [thinkingContent, setThinkingContent] = useState<string>('');
  const [isThinkingStreaming, setIsThinkingStreaming] = useState<boolean>(false);
  const [thinkingComplete, setThinkingComplete] = useState<boolean>(false);
  const [thinkingStartTime, setThinkingStartTime] = useState<number | null>(null);
  const [thinkingTimeSeconds, setThinkingTimeSeconds] = useState<number>(0);
  const [visualData, setVisualData] = useState<VisualData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [categories, setCategories] = useState<string[]>([]);
  const fetchControllerRef = useRef<AbortController | null>(null);
  const stopHandlerRef = useRef<(() => void) | null>(null);
  // Timer only: cumulative thinking seconds across phases; refs for stream closure
  const accumulatedThinkingMsRef = useRef(0);
  const thinkingStartTimeRef = useRef<number | null>(null);
  const thinkingCompleteRef = useRef(false);
  
  // ── Auto-scroll system ──────────────────────────────────────────────────────
  // Content marker refs (attached to rendered content elements, NOT scroll containers)
  const responseContainerRef = useRef<HTMLDivElement | null>(null);
  const thinkingContainerRef = useRef<HTMLDivElement | null>(null);
  const visualDataContainerRef = useRef<HTMLDivElement | null>(null);
  const loaderContainerRef = useRef<HTMLDivElement | null>(null);

  // Scroll control refs (refs instead of state to avoid re-render churn)
  const userScrolledRef = useRef(false);
  const scrollIdleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const scrollRafRef = useRef<number | null>(null);

  // Find the nearest scrollable ancestor from any content ref
  const findScrollContainer = useCallback((): HTMLElement | null => {
    const refs = [responseContainerRef.current, thinkingContainerRef.current, loaderContainerRef.current, visualDataContainerRef.current];
    for (const ref of refs) {
      if (!ref) continue;
      // SimpleBar wrapper takes priority
      const sbWrapper = ref.closest('.simplebar-content-wrapper') as HTMLElement;
      if (sbWrapper) return sbWrapper;
      // Walk up to find overflow:auto/scroll parent
      let el = ref.parentElement;
      while (el) {
        const s = window.getComputedStyle(el);
        if (s.overflow === 'auto' || s.overflow === 'scroll' || s.overflowY === 'auto' || s.overflowY === 'scroll') {
          return el;
        }
        el = el.parentElement;
      }
    }
    return null;
  }, []);

  // Smoothly scroll container to bottom
  const scrollToBottom = useCallback((instant = false) => {
    const container = findScrollContainer();
    if (!container) return;
    container.scrollTo({ top: container.scrollHeight, behavior: instant ? 'auto' : 'smooth' });
  }, [findScrollContainer]);

  // Pause auto-scroll on user scroll intent, resume after 10s idle
  const pauseAutoScroll = useCallback(() => {
    userScrolledRef.current = true;
    if (scrollIdleTimerRef.current) clearTimeout(scrollIdleTimerRef.current);
    scrollIdleTimerRef.current = setTimeout(() => {
      userScrolledRef.current = false;
    }, 10_000);
  }, []);

  // Detect user scroll intent via wheel / touch / keyboard
  useEffect(() => {
    const onWheel = (e: WheelEvent) => { if (e.deltaY < 0) pauseAutoScroll(); };
    const onTouchStart = () => { pauseAutoScroll(); };
    const onKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'PageUp', 'Home'].includes(e.key)) pauseAutoScroll();
    };

    document.addEventListener('wheel', onWheel, { passive: true });
    document.addEventListener('touchmove', onTouchStart, { passive: true });
    document.addEventListener('keydown', onKeyDown, { passive: true });
    return () => {
      document.removeEventListener('wheel', onWheel);
      document.removeEventListener('touchmove', onTouchStart);
      document.removeEventListener('keydown', onKeyDown);
      if (scrollIdleTimerRef.current) clearTimeout(scrollIdleTimerRef.current);
    };
  }, [pauseAutoScroll]);

  // Reset scroll flag when a new response starts generating
  useEffect(() => {
    const isNewResponse = pendingQuestion || (isLoading && !externalFullResponse) || isThinkingStreaming;
    if (isNewResponse) {
      userScrolledRef.current = false;
      if (scrollIdleTimerRef.current) { clearTimeout(scrollIdleTimerRef.current); scrollIdleTimerRef.current = null; }
    }
  }, [pendingQuestion, isLoading, externalFullResponse, isThinkingStreaming]);

  // Single auto-scroll loop: runs during active streaming, stops otherwise
  useEffect(() => {
    const isStreaming = isThinkingStreaming || isLoading;
    const isNewResponse = !isViewingLoadedHistory && (pendingQuestion || (isLoading && !externalFullResponse) || isThinkingStreaming);
    if (!isStreaming || !isNewResponse) return;

    let active = true;
    const tick = () => {
      if (!active) return;
      if (!userScrolledRef.current) {
        const container = findScrollContainer();
        if (container) container.scrollTo({ top: container.scrollHeight, behavior: 'auto' });
      }
      scrollRafRef.current = requestAnimationFrame(tick);
    };
    scrollRafRef.current = requestAnimationFrame(tick);

    return () => {
      active = false;
      if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
    };
  }, [isThinkingStreaming, isLoading, isViewingLoadedHistory, pendingQuestion, externalFullResponse, findScrollContainer]);

  // One final smooth scroll when streaming finishes
  const prevStreamingRef = useRef(false);
  useEffect(() => {
    const isStreaming = isThinkingStreaming || isLoading;
    if (prevStreamingRef.current && !isStreaming && !userScrolledRef.current) {
      scrollToBottom();
    }
    prevStreamingRef.current = isStreaming;
  }, [isThinkingStreaming, isLoading, scrollToBottom]);

  // Simple stop handler - aborts fetch and preserves partial response
  const handleStop = () => {
    // Check if we're in assistant steps phase (before response started)
    // Response has started if we have actual response content (not just thinking)
    // Thinking content can appear during assistant steps, so we only check for actual response
    const hasResponseStarted = internalFullResponse.length > 0;
    const wasInAssistantSteps = !hasResponseStarted;

    if (fetchControllerRef.current) {
      fetchControllerRef.current.abort();
      // Don't set to null yet - keep reference so we know it was aborted
      // This prevents onStreamingComplete from being called
    }
    if (thinkingStartTimeRef.current !== null) {
      const phaseMs = Date.now() - thinkingStartTimeRef.current;
      accumulatedThinkingMsRef.current += phaseMs;
      thinkingStartTimeRef.current = null;
    }
    setThinkingTimeSeconds(Math.floor(accumulatedThinkingMsRef.current / 1000));
    thinkingCompleteRef.current = true;
    setIsLoading(false);
    setIsThinkingStreaming(false);
    setThinkingComplete(true);

    // Show history when stopped (for follow-up questions)
    // Pass wasInAssistantSteps so parent can clear question if stopped before response
    if (onStreamingStopped) {
      onStreamingStopped(wasInAssistantSteps);
    }

    // NOTE: We DON'T call setIsStreaming(false) here - let the parent handle it
    // The stop button should stay visible until a new request starts or user dismisses
  };

  // Expose stop handler to parent
  useEffect(() => {
    stopHandlerRef.current = handleStop;
    if (onStopHandlerReady) {
      onStopHandlerReady(handleStop);
    }
    return () => {
      stopHandlerRef.current = null;
    };
  }, [onStopHandlerReady]);

  // Notify parent when thinking content updates (moved out of state updater to avoid setState during render)
  useEffect(() => {
    if (onThinkingUpdate && thinkingContent) {
      onThinkingUpdate(thinkingContent);
    }
  }, [thinkingContent, onThinkingUpdate]);

  // Fetch categories from dashboards
  useEffect(() => {
    const fetchCategories = async () => {
      if (showSaveDashboard) {
        try {
          const response = await augmentAiApi.listDashboards();
          let dashboardArray: Array<{ dashboard_id: string; dashboard_name: string; original_question: string; created_at: string; category?: string | null }> = [];
          
          if (Array.isArray(response)) {
            dashboardArray = response;
          } else if (response && typeof response === 'object') {
            const resp = response as Record<string, unknown>;
            dashboardArray = (resp.dashboards as typeof dashboardArray) || (resp.data as typeof dashboardArray) || [];
          }
          
          // Extract unique categories from dashboards - only use API category, default to "General" if not provided
          const uniqueCategories = [...new Set(
            dashboardArray.map((dashboard) => {
              // Only use category from API, default to "General" if not provided
              return dashboard.category || 'General';
            })
          )];
          
          // Ensure "General" is included, then sort with "General" first
          if (!uniqueCategories.includes('General')) {
            uniqueCategories.push('General');
          }
          const sortedCategories = uniqueCategories.sort((a, b) => {
            if (a === 'General') return -1;
            if (b === 'General') return 1;
            return a.localeCompare(b);
          });
          
          setCategories(sortedCategories);
        } catch (error) {
          setCategories(['General']); // Default to "General" if fetch fails
        }
      }
    };

    fetchCategories();
  }, [showSaveDashboard]);

  // Original Response component state
  const [streamedResponse, setStreamedResponse] = useState<string>('');
  const theme = useTheme();
  const [isLiked, setIsLiked] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);
  const [sourcesDrawerOpen, setSourcesDrawerOpen] = useState(false);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [shareCopied, setShareCopied] = useState<boolean>(false);
  const completionCalledRef = useRef(false);
  const prevResponseRef = useRef('');

  // Determine which response to use
  const fullResponse = moduleType ? internalFullResponse : (externalFullResponse || '');
  const title = moduleType ? submittedQuery : externalTitle;

  // Sample sources data
  const sources = [
    { id: 1, name: 'Source 1', image: '/assets/ai-images/avatar1.png' },
    { id: 2, name: 'Source 2', image: '/assets/ai-images/avatar2.png' },
    { id: 3, name: 'Source 3', image: '/assets/ai-images/avatar3.png' },
    { id: 4, name: 'Source 4', image: '/assets/ai-images/avatar4.png' },
  ];

  // Related suggestions
  const relatedSuggestions = [
    'Radio Heads (RRH) are the second most prone to faults',
    'Rectifiers have a Fault Likelihood Score of approximately',
    'Rectifiers are likely to experience the highest number of faults',
  ];

  // Generic function to handle Hub and Agents API streaming (same format)
  const handleAgentQuery = async (question: string, isFollowUp: boolean = false) => {
    // IMMEDIATELY notify parent that API call is starting - show stop button NOW
    useAugmentAiStore.getState().triggerApiCallStarted();

    // Map moduleType to API method and name
    const apiMethodMap: { [key: string]: (request: AugmentApiRequest, signal?: AbortSignal) => Promise<Response> } = {
      'Hub': (req: AugmentApiRequest, sig?: AbortSignal) => augmentAiApi.askHub({ ...req, chat_id: req.chat_id ?? undefined }, sig),
      'Portfolio Compass': (req: AugmentApiRequest, sig?: AbortSignal) => augmentAiApi.askPortfolioCompass({ ...req, chat_id: req.chat_id ?? undefined }, sig),
      'Resource Intelligence': (req: AugmentApiRequest, sig?: AbortSignal) => augmentAiApi.askResourceIntelligence({ ...req, chat_id: req.chat_id ?? undefined }, sig),
      'Market Pulse': (req: AugmentApiRequest, sig?: AbortSignal) => augmentAiApi.askMarketPulse({ ...req, chat_id: req.chat_id ?? undefined }, sig),
      'Mesec - CDD': (req: AugmentApiRequest, sig?: AbortSignal) => augmentAiApi.askMesecCDD({ ...req, chat_id: req.chat_id ?? undefined }, sig),
      'Performance Inbox': (req: AugmentApiRequest, sig?: AbortSignal) => augmentAiApi.askPerformanceInbox({ ...req, chat_id: req.chat_id ?? undefined }, sig),
    };
    const apiMethod = apiMethodMap[moduleType || 'Hub'];
    const moduleName = moduleType || 'Hub';

    if (!apiMethod) {
      throw new Error(`No API method found for moduleType: ${moduleType}`);
    }

    try {
      setInternalFullResponse('');
      setThinkingContent('');
      setVisualData(null);
      setIsThinkingStreaming(false);
      setThinkingComplete(false);
      setIsLoading(true);

      // Create AbortController for this request
      const controller = new AbortController();
      fetchControllerRef.current = controller;

      // Determine if this is a follow-up question
      const isActualFollowUp = isFollowUp || (currentChatId !== null && conversationContext.length > 0);

      // Generate chat_id if new conversation
      const chat_id = currentChatId || generateUUID();
      if (!currentChatId && onChatIdUpdate) {
        onChatIdUpdate(chat_id);
      }

      // Prepare history context
      const history_context = isActualFollowUp && conversationContext.length > 0 ? {
        title: conversationContext[0].content,
        messages: conversationContext.map(item => ({
          question: item.role === 'user' ? item.content : '',
          response: item.role === 'assistant' ? item.content : '',
          timestamp: new Date().toISOString(),
        })),
      } : undefined;



      // Build request payload
      const requestPayload: AugmentApiRequest = {
        question: question,
        chat_id: chat_id,
        history_context: history_context as unknown as ConversationContextMessage[],
        is_follow_up: isActualFollowUp,
        is_regeneration: false,
      };

      (requestPayload as unknown as Record<string, unknown>).isCallfromAugmentAI = true;

      const response = await apiMethod(requestPayload, controller.signal);

      const reader = response.body?.getReader();
      const decoder = new TextDecoder('utf-8');
      let completeResponse = '';
      let extractedChatId: string | null = null;
      let buffer = '';
      // Accumulate content stream so we can parse script tags that span multiple chunks (e.g. Performance Inbox graph data)
      let contentBuffer = '';

      if (reader) {
        while (true) {
          // Check if aborted - break immediately if stopped
          if (controller.signal.aborted) {
            break;
          }

          const { done, value } = await reader.read();
          if (done) break;


          buffer += decoder.decode(value, { stream: true });


          const events = buffer.split('\n\n');


          buffer = events.pop() || '';


          for (const event of events) {
            if (!event.trim()) continue;


            const lines = event.split('\n');
            let eventType = '';
            let eventData = '';

            for (const line of lines) {
              if (line.startsWith('event: ')) {
                eventType = line.substring(7).trim();
              } else if (line.startsWith('data: ')) {
                eventData = line.substring(6).trim();
              }
            }


            if (eventType === 'message_start') {

              setIsThinkingStreaming(true);
              setThinkingContent('');
              setThinkingComplete(false);
              thinkingCompleteRef.current = false;
              const now = Date.now();
              if (!thinkingStartTime) {
                setThinkingStartTime(now);
                thinkingStartTimeRef.current = now;
              }

              if (onThinkingStart) {
                onThinkingStart();
              }
            } else if (eventType === 'thinking_block_delta' && eventData) {
              if (thinkingCompleteRef.current) {
                setThinkingComplete(false);
                thinkingCompleteRef.current = false;
                const now = Date.now();
                setThinkingStartTime(now);
                thinkingStartTimeRef.current = now;
                if (onThinkingStart) onThinkingStart();
              } else if (thinkingStartTimeRef.current === null) {
                const now = Date.now();
                setThinkingStartTime(now);
                thinkingStartTimeRef.current = now;
                if (onThinkingStart) onThinkingStart();
              }

              try {
                const data = JSON.parse(eventData);
                const text = data.delta?.text || '';

                if (text) {
                  setThinkingContent(prev => {
                    const updated = prev + text;

                    if (text.includes('</pre></div></div>')) {
                      if (thinkingStartTimeRef.current !== null) {
                        const phaseMs = Date.now() - thinkingStartTimeRef.current;
                        accumulatedThinkingMsRef.current += phaseMs;
                        thinkingStartTimeRef.current = null;
                      }
                      setThinkingTimeSeconds(Math.floor(accumulatedThinkingMsRef.current / 1000));
                      thinkingCompleteRef.current = true;
                      setIsThinkingStreaming(false);
                      setThinkingComplete(true);

                      if (onAssistantComplete) {
                        onAssistantComplete();
                      }
                    }

                    return updated;
                  });
                }
              } catch (error) {
                // silently handled
              }
            } else if (eventType === 'content_block_delta' && eventData) {

              try {
                const data = JSON.parse(eventData);
                const text = data.delta?.text || '';

                if (text) {
                  // Accumulate so we can parse script tags that span multiple chunks (Performance Inbox / agents graph data)
                  contentBuffer += text;
                  const scriptRegex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
                  let match;
                  while ((match = scriptRegex.exec(contentBuffer)) !== null) {
                    try {
                      const scriptContent = match[1].trim();
                      const parsedVisuals = JSON.parse(scriptContent);
                      setVisualData(parsedVisuals);
                      if (onVisualDataUpdate) onVisualDataUpdate(parsedVisuals);
                    } catch (err) {
                      // silently handled
                    }
                  }
                  // Remove parsed script tags from buffer so display text doesn't include raw JSON
                  contentBuffer = contentBuffer.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
                  completeResponse = contentBuffer;
                  setInternalFullResponse(completeResponse);
                  if (onResponseUpdate) onResponseUpdate(completeResponse);
                }
              } catch (error) {
                // silently handled
              }
            } else if (eventType === 'content_block_stop') {
              if (thinkingStartTimeRef.current !== null) {
                const phaseMs = Date.now() - thinkingStartTimeRef.current;
                accumulatedThinkingMsRef.current += phaseMs;
                thinkingStartTimeRef.current = null;
              }
              setThinkingTimeSeconds(Math.floor(accumulatedThinkingMsRef.current / 1000));
              thinkingCompleteRef.current = true;
              setThinkingComplete(true);
              setIsThinkingStreaming(false);
            } else if (eventType === 'message_stop') {
              if (thinkingStartTimeRef.current !== null) {
                const phaseMs = Date.now() - thinkingStartTimeRef.current;
                accumulatedThinkingMsRef.current += phaseMs;
                thinkingStartTimeRef.current = null;
              }
              setThinkingTimeSeconds(Math.floor(accumulatedThinkingMsRef.current / 1000));
              thinkingCompleteRef.current = true;
              setThinkingComplete(true);
              setIsThinkingStreaming(false);
            }

            // Try to extract chat_id from response if it's a new conversation
            // For Hub: Even if we generated UUID upfront, extract from response in case API returns different one
            if (!isActualFollowUp && !extractedChatId && completeResponse) {
              const chatIdMatch = completeResponse.match(/"chat_id":\s*"([^"]+)"/);
              if (chatIdMatch) {
                extractedChatId = chatIdMatch[1];
                // Update chat_id if API returned a different one than we generated
                if (onChatIdUpdate) {
                  if (extractedChatId !== chat_id) {
                    // API returned different chat_id than we generated - use API's version
                    onChatIdUpdate(extractedChatId);
                  }
                }
              }
            }
          }
        }
      }


      // Save response to context (even if aborted - save partial response)
      if (completeResponse) {
        const updatedContext: ConversationContextMessage[] = [
          ...conversationContext,
          { role: 'user' as const, content: question },
          { role: 'assistant' as const, content: completeResponse },
        ];
        if (onContextUpdate) {
          onContextUpdate(updatedContext);
        }

      }

      // Refresh chat history for new conversations (not follow-ups)
      if (!isActualFollowUp && completeResponse && onNewChatCreated) {
        const modelNameMap: { [key: string]: string } = {
          'Hub': 'Athenahub',
          'Portfolio Compass': 'Portfolio Compass',
          'Resource Intelligence': 'Resource Intelligence',
          'Market Pulse': 'Market Pulse',
          'Mesec - CDD': 'Mesec - CDD',
          'Performance Inbox': 'Performance Inbox',
        };
        const modelName = modelNameMap[moduleType || 'Hub'] || 'Athenahub';
        onNewChatCreated(modelName);
      }

      // Only call onStreamingComplete if NOT aborted (aborted requests should not trigger completion)
      if (onStreamingComplete && completeResponse && !controller.signal.aborted) {
        setTimeout(() => {
          onStreamingComplete();
        }, 100);
      }
    } catch (error: unknown) {
      // Don't show error if it was an abort
      const err = error as { name?: string; message?: string };
      if (err?.name === 'AbortError') {
        // Partial response is already preserved in completeResponse and saved to context
      } else {
        const errorMessage = err?.message || 'Error loading response. Please try again.';

        if (errorMessage.includes('Could not validate credentials') || errorMessage.includes('Authentication failed')) {
          setInternalFullResponse('⚠️ Authentication failed. Please refresh the page and try again. If the problem persists, please log out and log back in.');
        } else if (errorMessage.includes('401')) {
          setInternalFullResponse('⚠️ Session expired. Please refresh the page to re-authenticate.');
        } else {
          setInternalFullResponse(`Error: ${errorMessage}`);
        }
      }
    } finally {
      setIsLoading(false);
      setIsThinkingStreaming(false);
      fetchControllerRef.current = null;
    }
  };

  // Alias for backward compatibility
  const handleHubQuery = handleAgentQuery;


  const handleInsightQuery = async (question: string, isFollowUp: boolean = false) => {
    // IMMEDIATELY notify parent that API call is starting - show stop button NOW
    useAugmentAiStore.getState().triggerApiCallStarted();

    try {
      setInternalFullResponse('');
      setThinkingContent('');
      setVisualData(null);
      setIsThinkingStreaming(false);
      setThinkingComplete(false);
      setIsLoading(true);


      if (fetchControllerRef.current) {
        fetchControllerRef.current.abort();
      }

      const controller = new AbortController();
      fetchControllerRef.current = controller;

      // Determine if this is a follow-up question
      // Follow-up = we have a chat_id AND we have previous conversation context
      const isActualFollowUp = isFollowUp || (currentChatId !== null && conversationContext.length > 0);

      // Generate chat_id if new conversation (same as old code structure)
      const chat_id = currentChatId || generateUUID();
      if (!currentChatId && onChatIdUpdate) {
        onChatIdUpdate(chat_id);
      }


      const history_context = conversationContext.length > 0 ? {
        title: conversationContext[0].content,
        messages: conversationContext.map((item, idx) => ({
          question: idx % 2 === 0 ? item.content : null,
          response: idx % 2 === 1 ? item.content : null,
          visuals: null as any,
          timestamp: new Date().toISOString(),
        })).filter(msg => msg.question || msg.response),
      } : null;

      const response = await augmentAiApi.queryInsight({
        message: question,
        chat_id: chat_id,
        history_context,
        is_follow_up: isActualFollowUp,
        timestamp: new Date().toISOString(),
        description_enabled: true, // Pro+ enabled by default
        is_regeneration: false,
      }, controller.signal);

      const reader = response.body?.getReader();
      const decoder = new TextDecoder('utf-8');
      let completeResponse = '';
      let extractedChatId: string | null = null;
      let buffer = '';

      if (!reader) throw new Error('No reader available');

      while (true) {
        // Check if aborted
        if (controller.signal.aborted) {
          break;
        }

        const { done, value } = await reader.read();
        if (done) break;


        buffer += decoder.decode(value, { stream: true });


        const events = buffer.split('\n\n');


        buffer = events.pop() || '';

        // Process each complete event
        for (const event of events) {
          if (!event.trim()) continue;

          // Parse SSE format
          const lines = event.split('\n');
          let eventType = '';
          let eventData = '';

          for (const line of lines) {
            if (line.startsWith('event: ')) {
              eventType = line.substring(7).trim();
            } else if (line.startsWith('data: ')) {
              eventData = line.substring(6).trim();
            }
          }

          // Handle different event types
          if (eventType === 'message_start') {

            setIsThinkingStreaming(true);
            setThinkingContent('');
            setThinkingComplete(false);
            thinkingCompleteRef.current = false;
            const now = Date.now();
            if (!thinkingStartTime) {
              setThinkingStartTime(now);
              thinkingStartTimeRef.current = now;
            }

            if (onThinkingStart) {
              onThinkingStart();
            }
          } else if (eventType === 'thinking_block_delta' && eventData) {

            if (thinkingCompleteRef.current) {
              setThinkingComplete(false);
              thinkingCompleteRef.current = false;
              const now = Date.now();
              setThinkingStartTime(now);
              thinkingStartTimeRef.current = now;
              if (onThinkingStart) onThinkingStart();
            } else if (thinkingStartTimeRef.current === null) {
              const now = Date.now();
              setThinkingStartTime(now);
              thinkingStartTimeRef.current = now;
              if (onThinkingStart) onThinkingStart();
            }

            try {
              const data = JSON.parse(eventData);
              const text = data.delta?.text || '';

              if (text) {
                setThinkingContent(prev => {
                  const updated = prev + text;

                  if (text.includes('</pre></div></div>')) {
                    if (thinkingStartTimeRef.current !== null) {
                      const phaseMs = Date.now() - thinkingStartTimeRef.current;
                      accumulatedThinkingMsRef.current += phaseMs;
                      thinkingStartTimeRef.current = null;
                    }
                    setThinkingTimeSeconds(Math.floor(accumulatedThinkingMsRef.current / 1000));
                    thinkingCompleteRef.current = true;
                    setIsThinkingStreaming(false);
                    setThinkingComplete(true);


                    const tempDiv = document.createElement('div');
                    tempDiv.innerHTML = updated;
                    const textContent = tempDiv.textContent || tempDiv.innerText || '';
                    const cleanText = textContent.replace(/\s+/g, ' ').trim();
                    const contentOnly = cleanText.replace('View Thinking Process', '').trim();


                    if (!contentOnly || contentOnly.length < 5 ||
                      contentOnly === 'Final' ||
                      contentOnly.match(/^Final\s*$/i)) {
                      if (onAssistantComplete) {
                        onAssistantComplete();
                      }
                      return '';
                    }

                    if (onAssistantComplete) {
                      onAssistantComplete();
                    }
                  }

                  return updated;
                });
              }
            } catch (error) {
              // silently handled
            }
          } else if (eventType === 'content_block_delta' && eventData) {

            try {
              const data = JSON.parse(eventData);
              const text = data.delta?.text || '';

              if (text) {
                // Check if text contains script tags for visuals
                if (text.includes('<script')) {
                  try {
                    const scriptRegex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
                    let match;

                    while ((match = scriptRegex.exec(text)) !== null) {
                      const scriptContent = match[1].trim();

                      const parsedVisuals = JSON.parse(scriptContent);

                      setVisualData(parsedVisuals);
                      // Update parent with visual data
                      if (onVisualDataUpdate) {
                        onVisualDataUpdate(parsedVisuals);
                      }

                    }
                  } catch (error) {
                    // silently handled
                  }
                } else {

                  if (!text.includes('"__description__"')) {
                    completeResponse += text;
                    setInternalFullResponse(completeResponse);


                    if (onResponseUpdate) {
                      onResponseUpdate(completeResponse);
                    }


                  }
                }
              }
            } catch (error) {
              // silently handled
            }
          } else if (eventType === 'content_block_stop') {
            if (thinkingStartTimeRef.current !== null) {
              const phaseMs = Date.now() - thinkingStartTimeRef.current;
              accumulatedThinkingMsRef.current += phaseMs;
              thinkingStartTimeRef.current = null;
            }
            setThinkingTimeSeconds(Math.floor(accumulatedThinkingMsRef.current / 1000));
            thinkingCompleteRef.current = true;
            setThinkingComplete(true);
            setIsThinkingStreaming(false);
            if (onAssistantComplete) {
              onAssistantComplete();
            }
          } else if (eventType === 'message_stop') {
            if (thinkingStartTimeRef.current !== null) {
              const phaseMs = Date.now() - thinkingStartTimeRef.current;
              accumulatedThinkingMsRef.current += phaseMs;
              thinkingStartTimeRef.current = null;
            }
            setThinkingTimeSeconds(Math.floor(accumulatedThinkingMsRef.current / 1000));
            thinkingCompleteRef.current = true;
            setThinkingComplete(true);
            setIsThinkingStreaming(false);
            if (onAssistantComplete) {
              onAssistantComplete();
            }
          }

          // Try to extract chat_id from response if it's a new conversation
          // For Insight: Even if we generated UUID upfront, extract from response in case API returns different one
          if (!isActualFollowUp && !extractedChatId && completeResponse) {
            const chatIdMatch = completeResponse.match(/"chat_id":\s*"([^"]+)"/);
            if (chatIdMatch) {
              extractedChatId = chatIdMatch[1];
              // Update chat_id if API returned a different one than we generated
              if (onChatIdUpdate) {
                if (extractedChatId !== chat_id) {
                  // API returned different chat_id than we generated - use API's version
                  onChatIdUpdate(extractedChatId);
                }
              }
            }
          }
        }
      }


      if (completeResponse.includes('<usage_data>')) {
        const usageMatch = completeResponse.match(/<usage_data>([\s\S]*?)<\/usage_data>/);
        if (usageMatch) {
          completeResponse = completeResponse.replace(/<usage_data>[\s\S]*?<\/usage_data>/, '');
          setInternalFullResponse(completeResponse);
        }
      }


      const updatedContext: ConversationContextMessage[] = [
        ...conversationContext,
        { role: 'user' as const, content: question },
        { role: 'assistant' as const, content: completeResponse },
      ];
      if (onContextUpdate) {
        onContextUpdate(updatedContext);
      }

      // Refresh chat history for new conversations (not follow-ups)
      if (!isActualFollowUp && completeResponse && onNewChatCreated) {
        onNewChatCreated('Athena Insight');
      }

      // Only call onStreamingComplete if NOT aborted (aborted requests should not trigger completion)
      if (onStreamingComplete && completeResponse && !controller.signal.aborted) {
        setTimeout(() => {
          onStreamingComplete();
        }, 100);
      }
    } catch (error: unknown) {
      // Don't show error if it was an abort
      const err = error as { name?: string; message?: string };
      if (err?.name === 'AbortError') {
        // Partial response is already preserved in completeResponse and saved to context
      } else {
        const errorMessage = err?.message || 'Error loading response. Please try again.';

        if (errorMessage.includes('Could not validate credentials') || errorMessage.includes('Authentication failed')) {
          setInternalFullResponse('⚠️ Authentication failed. Please refresh the page and try again. If the problem persists, please log out and log back in.');
        } else if (errorMessage.includes('401')) {
          setInternalFullResponse('⚠️ Session expired. Please refresh the page to re-authenticate.');
        } else {
          setInternalFullResponse(`Error: ${errorMessage}`);
        }
      }
    } finally {
      setIsLoading(false);
      setIsThinkingStreaming(false);
      fetchControllerRef.current = null;
    }
  };



  useEffect(() => {
    if (pendingQuestion) {
      accumulatedThinkingMsRef.current = 0;
      thinkingStartTimeRef.current = null;
      thinkingCompleteRef.current = false;
      setThinkingStartTime(null);
      setThinkingTimeSeconds(0);
      setThinkingContent('');
      setIsThinkingStreaming(false);
      setThinkingComplete(false);
    }
  }, [pendingQuestion]);


  useEffect(() => {
    if (!thinkingStartTimeRef.current || thinkingComplete) return;

    const interval = setInterval(() => {
      const start = thinkingStartTimeRef.current;
      const totalMs = start !== null
        ? accumulatedThinkingMsRef.current + (Date.now() - start)
        : accumulatedThinkingMsRef.current;
      setThinkingTimeSeconds(Math.floor(totalMs / 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, [thinkingStartTime, thinkingComplete]);


  useEffect(() => {
    const agentModules = ['Hub', 'Portfolio Compass', 'Resource Intelligence', 'Market Pulse', 'Mesec - CDD', 'Performance Inbox'];

    if (moduleType && agentModules.includes(moduleType) && pendingQuestion) {
      const isFollowUp = currentChatId !== null && conversationContext.length > 0;
      // API call is triggered NOW - handleAgentQuery will dispatch event to show stop button
      handleAgentQuery(pendingQuestion, isFollowUp);
      if (onPendingQuestionClear) {
        onPendingQuestionClear();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleType, pendingQuestion, currentChatId, conversationContext.length]);


  useEffect(() => {

    if (moduleType === 'Insight' && pendingQuestion) {
      // Follow-up = we have a chat_id AND we have previous conversation context
      const isFollowUp = currentChatId !== null && conversationContext.length > 0;
      // API call is triggered NOW - notify parent to show stop button
      useAugmentAiStore.getState().triggerApiCallStarted();
      handleInsightQuery(pendingQuestion, isFollowUp);
      if (onPendingQuestionClear) {
        onPendingQuestionClear();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleType, pendingQuestion, currentChatId, conversationContext.length]);



  useEffect(() => {
    // Set streamedResponse to fullResponse directly (no animation)
    setStreamedResponse(fullResponse);

    // Track previous response to detect actual changes
    const hasChanged = prevResponseRef.current !== fullResponse;
    prevResponseRef.current = fullResponse;

    // REMOVED: Don't call onStreamingComplete here - it's called in handleAgentQuery/handleInsightQuery
    // when the reader is actually done (when done === true). This useEffect fires during streaming
    // which causes the stop button to hide too early.
  }, [fullResponse]);


  useEffect(() => {
    if (!fullResponse) {
      completionCalledRef.current = false;
      prevResponseRef.current = '';
    }
  }, [fullResponse]);


  const parseResponse = (text: string) => {
    const parsed: Array<{
      type: 'heading' | 'paragraph' | 'bullet' | 'equation' | 'table' | 'datagrid' | 'table-loading';
      content: string;
      data?: { columns: string[]; rows: string[][]; title?: string };
    }> = [];


    const incompleteTableMatch = text.match(/<TABLE_DATA>(?![\s\S]*<\/TABLE_DATA>)/);

    if (incompleteTableMatch) {

      const beforeTable = text.substring(0, incompleteTableMatch.index);


      if (beforeTable.trim()) {
        const textParsed = parseTextContent(beforeTable);
        parsed.push(...textParsed);
      }


      parsed.push({
        type: 'table-loading',
        content: '',
      });

      return parsed;
    }


    const tableDataRegex = /<TABLE_DATA>([\s\S]*?)<\/TABLE_DATA>/gi;
    const hasTableData = tableDataRegex.test(text);

    if (hasTableData) {

      const parts = text.split(/(<TABLE_DATA>[\s\S]*?<\/TABLE_DATA>)/gi);

      parts.forEach((part) => {
        const tableMatch = part.match(/<TABLE_DATA>([\s\S]*?)<\/TABLE_DATA>/i);
        if (tableMatch) {
          try {
            const tableData = JSON.parse(tableMatch[1].trim());
            parsed.push({
              type: 'datagrid',
              content: '',
              data: tableData,
            });
          } catch (e) {
            // silently handled
          }
        } else if (part.trim()) {
          const textParsed = parseTextContent(part);
          parsed.push(...textParsed);
        }
      });
    }

    else if (text.includes('<table')) {

      const incompleteHtmlTableMatch = text.match(/<table(?![\s\S]*<\/table>)/i);

      if (incompleteHtmlTableMatch) {

        const beforeTable = text.substring(0, incompleteHtmlTableMatch.index);
        const tableContent = text.substring(incompleteHtmlTableMatch.index!);


        if (beforeTable.trim()) {
          const textParsed = parseTextContent(beforeTable);
          parsed.push(...textParsed);
        }


        parsed.push({
          type: 'table',
          content: tableContent,
        });
      } else {

        const parts = text.split(/(<table[\s\S]*?<\/table>)/gi);

        parts.forEach((part) => {
          if (part.trim().startsWith('<table')) {

            parsed.push({
              type: 'table',
              content: part.trim(),
            });
          } else if (part.trim()) {
            const textParsed = parseTextContent(part);
            parsed.push(...textParsed);
          }
        });
      }
    } else {
      // No tables - parse as plain text
      const textParsed = parseTextContent(text);
      parsed.push(...textParsed);
    }

    return parsed;
  };


  const parseHTMLTable = (htmlTable: string): { columns: string[]; rows: string[][]; title?: string } | null => {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlTable, 'text/html');
      const table = doc.querySelector('table');

      if (!table) return null;


      const headerCells = table.querySelectorAll('thead th');
      const columns = Array.from(headerCells).map(th => th.textContent?.trim() || '');


      const bodyRows = table.querySelectorAll('tbody tr');
      const rows = Array.from(bodyRows).map(tr => {
        const cells = tr.querySelectorAll('td');
        return Array.from(cells).map(td => td.textContent?.trim() || '');
      });

      return { columns, rows };
    } catch (e) {
      return null;
    }
  };


  const parseTextContent = (text: string) => {
    const lines = text.split('\n');
    const parsed: Array<{
      type: 'heading' | 'paragraph' | 'bullet' | 'equation';
      content: string;
    }> = [];
    let currentParagraph = '';


    const knownHeadings = ['Predictive Equation', 'Fault Forecast by Asset Category'];

    lines.forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) {
        if (currentParagraph) {
          parsed.push({ type: 'paragraph', content: currentParagraph });
          currentParagraph = '';
        }
        return;
      }


      if (knownHeadings.includes(trimmed)) {
        if (currentParagraph) {
          parsed.push({ type: 'paragraph', content: currentParagraph });
          currentParagraph = '';
        }
        parsed.push({ type: 'heading', content: trimmed });
      }

      else if (trimmed.startsWith('•')) {
        if (currentParagraph) {
          parsed.push({ type: 'paragraph', content: currentParagraph });
          currentParagraph = '';
        }
        parsed.push({ type: 'bullet', content: trimmed.substring(1).trim() });
      }

      else if (trimmed.includes('=') && trimmed.length < 100) {
        if (currentParagraph) {
          parsed.push({ type: 'paragraph', content: currentParagraph });
          currentParagraph = '';
        }
        parsed.push({ type: 'equation', content: trimmed });
      }

      else {
        if (currentParagraph) {
          currentParagraph += ' ' + trimmed;
        } else {
          currentParagraph = trimmed;
        }
      }
    });

    if (currentParagraph) {
      parsed.push({ type: 'paragraph', content: currentParagraph });
    }

    return parsed;
  };


  const extractHyperlinks = (text: string) => {

    const hyperlinkName = 'Baseband Unit Processors';
    const regex = new RegExp(`(${hyperlinkName})`, 'gi');
    return text.replace(regex, (match) => {
      return `[[HYPERLINK:${match}]]`;
    });
  };


  const extractTags = (text: string) => {

    let result = text.replace(/(\d+)\s*faults/gi, (match, num) => {
      if (num === '11') {
        return `${match} [[TAG:Sp1]]`;
      }
      return match;
    });

    result = result.replace(/\*\s*100\b/gi, (match) => {
      return `${match} [[TAG:p1]]`;
    });
    return result;
  };


  const renderTextWithHyperlinks = (text: string) => {

    const textWithTags = extractTags(text);

    const textWithLinks = extractHyperlinks(textWithTags);

    const parts = textWithLinks.split(/(\[\[HYPERLINK:.*?\]\]|\[\[TAG:.*?\]\])/);
    return parts.map((part, index) => {
      if (part.startsWith('[[HYPERLINK:')) {
        const linkText = part.replace('[[HYPERLINK:', '').replace(']]', '');
        return (
          <Link
            key={index}
            href="#"
            onClick={(e) => {
              e.preventDefault();

            }}
            sx={{
              color: '#1976d2',
              textDecoration: 'underline',
              fontWeight: 400,
              '&:hover': {
                textDecoration: 'underline',
              },
            }}
          >
            {linkText}
          </Link>
        );
      } else if (part.startsWith('[[TAG:')) {
        const tagText = part.replace('[[TAG:', '').replace(']]', '');
        return (
          <Box
            key={index}
            component="span"
            sx={{
              display: 'inline-block',
              ml: 0.5,
              px: 0.5,
              py: 0.25,
              backgroundColor: theme.palette.mode === 'dark' ? 'neutral.700' : '#FFE5E5',
              color: theme.palette.mode === 'dark' ? 'text.secondary' : '#D32F2F',
              borderRadius: '4px',
              fontSize: '11px',
              fontWeight: 500,
              lineHeight: 1,
            }}
          >
            {tagText}
          </Box>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  const displayContent = streamedResponse || fullResponse;


  if (!displayContent && !moduleType) {
    return (
      <Box sx={{ width: '100%', mt: 2 }}>
        <Stack spacing={2}>
          <Skeleton variant="text" width="60%" height={32} />
          <Skeleton variant="text" width="100%" height={20} />
          <Skeleton variant="text" width="95%" height={20} />
          <Skeleton variant="text" width="90%" height={20} />
          <Skeleton variant="rectangular" height={200} sx={{ borderRadius: 2, mt: 2 }} />
          <Skeleton variant="text" width="40%" height={32} />
          <Skeleton variant="text" width="100%" height={20} />
          <Skeleton variant="text" width="85%" height={20} />
        </Stack>
      </Box>
    );
  }


  const getCleanThinkingText = () => {
    if (!thinkingContent) return '';
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = thinkingContent;
    const textContent = tempDiv.textContent || tempDiv.innerText || '';
    // Remove "View Thinking Process" and arrow symbols
    return textContent.replace(/View Thinking Process/g, '').replace(/▶/g, '').replace(/►/g, '').trim();
  };

  const cleanThinkingText = getCleanThinkingText();
  const hasValidThinking = cleanThinkingText.length >= 5;

  // Cleanup scroll timers on unmount
  useEffect(() => {
    return () => {
      if (scrollIdleTimerRef.current) clearTimeout(scrollIdleTimerRef.current);
      if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
    };
  }, []);

  return (
    <Box id="response-container">

      {moduleType && assistantStepsExpanded && (isThinkingStreaming || hasValidThinking) && (
        <Stack
          ref={thinkingContainerRef}
          direction="column"
          spacing={2}
          sx={{ mb: 3 }}
        >

          {thinkingTimeSeconds > 0 && (
            <Typography variant="body2" sx={{ color: theme.palette.text.primary, fontSize: '16px' }}>
              Thought for {thinkingTimeSeconds} {thinkingTimeSeconds === 1 ? 'second' : 'seconds'}
            </Typography>
          )}


          {hasValidThinking && (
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
                  fontSize: '16px',
                }}
              >
                {cleanThinkingText}
                {isThinkingStreaming && (
                  <span
                    style={{
                      display: 'inline-block',
                      animation: 'blink 1s infinite',
                    }}
                  >
                    |
                  </span>
                )}
              </Typography>
            </Stack>
          )}
        </Stack>
      )}


      {displayContent && (
        <Box
          ref={responseContainerRef}
          sx={{
            mb: 2,
            '& h2': {
              fontWeight: 600,
              fontSize: '18px',
              mb: 2,
              mt: 3,
              pl: 0,
              color: theme.palette.text.primary,
              '&:first-of-type': {
                mt: 0,
              },
            },
            '& h3': {
              fontWeight: 600,
              fontSize: '16px',
              mb: 1.5,
              mt: 2.5,
              pl: 0,
              color: theme.palette.text.primary,
            },
            '& p': {
              whiteSpace: 'pre-wrap',
              lineHeight: 1.7,
              mb: 2,
              color: theme.palette.text.primary,
              fontSize: '16px',
            },
            '& ul': {
              listStyle: 'disc',
              pl: 3,
              mb: 2,
              '& ul': {
                listStyle: 'circle',
                pl: 3,
                mb: 0,
                mt: 0.5,
              },
            },
            '& li': {
              display: 'list-item',
              alignItems: 'flex-start',
              mb: 0.75,
              pl: 0,
              lineHeight: 1.5,
              fontSize: '16px',
              color: theme.palette.text.primary,
              whiteSpace: 'normal',
              '&:before': {
                // Use browser's default bullet instead of a custom one
                content: 'none',
              },
              '& ul': {
                // Nested ul inside li should be indented
                pl: 3,
                mb: 0.5,
                mt: 0.5,
              },
            },
            '& table': {
              mb: 3,
              mt: 2,
              width: '100%',
              overflow: 'auto',
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: '0 4px 16px rgba(30,77,120,0.10)',
              borderRadius: '12px',
              '& thead': {
                backgroundColor: '#fafafa', // Fixed background color for both light and dark mode
              },
              '& tbody tr': {
                transition: 'background-color 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  backgroundColor: 'primary.lightest',
                },
              },
            },
          }}
        >
          <SafeHtml html={displayContent} />
        </Box>
      )}

      {/* Sources - Commented out for now */}
      {/* {displayContent && (
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
        >
          <Stack
            direction="row"
            spacing={-1.25}
          >
            {sources.slice(0, 4).map((source, idx) => (
              <Avatar
                key={source.id}
                sx={{
                  width: 20,
                  height: 20,
                  border: `2px solid ${theme.palette.background.paper}`,
                  zIndex: sources.length - idx,
                  ml: idx > 0 ? -0.75 : 0,
                  fontSize: '10px',
                  backgroundColor: theme.palette.mode === 'dark' ? 'neutral.700' : '#E0E0E0',
                  color: theme.palette.text.secondary,
                }}
              >
                <img
                  src={source.image}
                  alt="avatar"
                  width={20}
                  height={20}
                />
              </Avatar>
            ))}
          </Stack>
          <Link
            component="button"
            variant="body2"
            onClick={(e) => {
              e.preventDefault();
              setSourcesDrawerOpen(true);
            }}
            sx={{
              color: theme.palette.text.secondary,
              fontSize: '14px',
              textDecoration: 'none',
              cursor: 'pointer',
              '&:hover': {
                textDecoration: 'underline',
                color: theme.palette.primary.main,
              },
            }}
          >
            Sources
          </Link>
        </Stack>
      )} */}

      {/* Related Section - Commented out for now */}
      {/* {displayContent && (
        <Box
          sx={{
            // border: '1px solid rgba(83, 83, 83, 0.34)',
            // borderRadius: '24px',
            py: 3,
            width: '50%',
            // backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
          }}
        >
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              mb: 1,
              color: theme.palette.text.primary,
              fontSize: '16px',
            }}
          >
            Related
          </Typography>
          <Stack spacing={0.5}>
            {relatedSuggestions.map((suggestion, index) => (
              <React.Fragment key={index}>
                <Box
                  onClick={() => {
                    if (onRelatedClick) {
                      onRelatedClick(suggestion);
                    }
                  }}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    width: '100%',
                    p: 1,
                    cursor: 'pointer',
                    '&:hover': {
                      backgroundColor:
                        theme.palette.mode === 'dark' ? 'neutral.900' : theme.palette.grey[300],
                      color:
                        theme.palette.mode === 'dark'
                          ? theme.palette.common.black
                          : theme.palette.common.black,
                    },
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      color: theme.palette.text.primary,
                      fontSize: '14px',
                      flex: 1,
                    }}
                  >
                    {suggestion}
                  </Typography>
                  <FontAwesomeIcon
                    icon={faArrowRight}
                    style={{
                      fontSize: '12px',
                      color: theme.palette.text.secondary,
                    }}
                  />
                </Box>
                {index < relatedSuggestions.length - 1 && (
                  <Divider sx={{ width: '100%', mb: 1, borderColor: 'neutral.300' }} />
                )}
              </React.Fragment>
            ))}
          </Stack>
        </Box>
      )} */}

      {/* Render visual data (charts/graphs) for Insight and Performance Inbox - after text response */}
      {(moduleType === 'Insight' || moduleType === 'Performance Inbox') && visualData && (
        <Box ref={visualDataContainerRef} sx={{ mt: 3, width: '100%' }}>
          <DynamicGraphs visualData={visualData} onChartChatClick={onChartChatClick} />
        </Box>
      )}

      {/* Share, Bookmark, Like/Dislike buttons - Show at the end of the whole response (after graphs) */}
      {displayContent && showLikeDislike && (!moduleType || !isLoading) && (
        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          sx={{ mb: 2 }}
        >
          <Tooltip
            title="Share"
            arrow
          >
            <IconButton
              onClick={async () => {
                if (!currentChatId || !moduleType) {
                  return;
                }

                // Map moduleType to the module name used in URL
                const moduleMap: { [key: string]: string } = {
                  'Hub': 'Athenahub',
                  'Insight': 'Athena Insight',
                  'Portfolio Compass': 'Portfolio Compass',
                  'Resource Intelligence': 'Resource Intelligence',
                  'Market Pulse': 'Market Pulse',
                  'Mesec - CDD': 'Mesec - CDD',
                  'Performance Inbox': 'Performance Inbox',
                };

                const moduleName = moduleMap[moduleType] || moduleType;

                // Construct the full URL
                const shareUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}${paths.dashboard.augmentAi.index}?chat_id=${encodeURIComponent(currentChatId)}&module=${encodeURIComponent(moduleName)}`;

                try {
                  // Copy to clipboard
                  await navigator.clipboard.writeText(shareUrl);
                  setShareCopied(true);

                  // Hide the snackbar after 2 seconds
                  setTimeout(() => {
                    setShareCopied(false);
                  }, 2000);
                } catch (err) {
                  // Fallback for older browsers
                  const textArea = document.createElement('textarea');
                  textArea.value = shareUrl;
                  textArea.style.position = 'fixed';
                  textArea.style.left = '-999999px';
                  document.body.appendChild(textArea);
                  textArea.select();
                  try {
                    document.execCommand('copy');
                    setShareCopied(true);
                    setTimeout(() => {
                      setShareCopied(false);
                    }, 2000);
                  } catch (fallbackErr) {
                    // silently handled
                  }
                  document.body.removeChild(textArea);
                }
              }}
              size="small"
              disabled={!currentChatId || !moduleType}
              sx={{
                color: theme.palette.text.secondary,
                width: 32,
                height: 32,
                '&:hover': {
                  backgroundColor: theme.palette.action.hover,
                },
                '&:disabled': {
                  opacity: 0.5,
                },
              }}
            >
              <LiShare
                color={theme.palette.text.secondary}
                width={18}
                height={18}
              />
            </IconButton>
          </Tooltip>
          <Tooltip
            title="Bookmark"
            arrow
          >
            <IconButton
              onClick={async () => {
                if (!currentChatId || !moduleType) return;

                const newBookmarkedState = !isBookmarked;
                setIsBookmarked(newBookmarkedState);

                // Determine model name based on moduleType
                const modelMap: { [key: string]: string } = {
                  'Hub': 'Athenahub',
                  'Insight': 'Athena Insight',
                  'Portfolio Compass': 'Portfolio Compass',
                  'Resource Intelligence': 'Resource Intelligence',
                  'Market Pulse': 'Market Pulse',
                  'Mesec - CDD': 'Mesec - CDD',
                  'Performance Inbox': 'Performance Inbox',
                };
                const model = modelMap[moduleType || 'Hub'] || 'Athenahub';

                try {
                  await augmentAiApi.pinChat({
                    chat_id: currentChatId,
                    pinned: newBookmarkedState,
                    model: model,
                  });
                } catch (error) {
                  // Revert state on error
                  setIsBookmarked(!newBookmarkedState);
                }
              }}
              size="small"
              disabled={!currentChatId || !moduleType}
              sx={{
                color: theme.palette.text.secondary,
                width: 32,
                height: 32,
                '&:hover': {
                  backgroundColor: theme.palette.action.hover,
                },
                '&:disabled': {
                  opacity: 0.5,
                },
              }}
            >
              <SvgIcon sx={{ fontSize: '18px' }}>
                <FontAwesomeIcon
                  color={isBookmarked ? yellow[800] : theme.palette.text.secondary}
                  icon={faBookmark}
                />
              </SvgIcon>
            </IconButton>
          </Tooltip>
          <Tooltip
            title="Like"
            arrow
          >
            <IconButton
              onClick={async () => {
                if (!currentChatId || !moduleType || isSubmittingFeedback) return;

                const newLikedState = !isLiked;
                setIsLiked(newLikedState);
                if (isDisliked) setIsDisliked(false);

                // Determine model name based on moduleType
                const modelMap: { [key: string]: string } = {
                  'Hub': 'Athenahub',
                  'Insight': 'Athena Insight',
                  'Portfolio Compass': 'Portfolio Compass',
                  'Resource Intelligence': 'Resource Intelligence',
                  'Market Pulse': 'Market Pulse',
                  'Mesec - CDD': 'Mesec - CDD',
                  'Performance Inbox': 'Performance Inbox',
                };
                const model = modelMap[moduleType || 'Hub'] || 'Athenahub';

                setIsSubmittingFeedback(true);
                try {
                  await augmentAiApi.updateChatComment({
                    chat_id: currentChatId,
                    comment: '',
                    isPositiveResponse: newLikedState,
                    model: model,
                    platform: 1,
                  });
                } catch (error) {
                  // Revert state on error
                  setIsLiked(!newLikedState);
                } finally {
                  setIsSubmittingFeedback(false);
                }
              }}
              size="small"
              disabled={!currentChatId || !moduleType || isSubmittingFeedback}
              sx={{
                color: isLiked ? theme.palette.primary.main : theme.palette.text.secondary,
                width: 32,
                height: 32,
                '&:hover': {
                  backgroundColor: theme.palette.action.hover,
                },
                '&:disabled': {
                  opacity: 0.5,
                },
              }}
            >
              <LiThumbsUp
                color={isLiked ? theme.palette.primary.main : theme.palette.text.secondary}
                width={18}
                height={18}
              />
            </IconButton>
          </Tooltip>
          <Tooltip
            title="Dislike"
            arrow
          >
            <IconButton
              onClick={async () => {
                if (!currentChatId || !moduleType || isSubmittingFeedback) return;

                const newDislikedState = !isDisliked;
                setIsDisliked(newDislikedState);
                if (isLiked) setIsLiked(false);

                // Determine model name based on moduleType
                const modelMap: { [key: string]: string } = {
                  'Hub': 'Athenahub',
                  'Insight': 'Athena Insight',
                  'Portfolio Compass': 'Portfolio Compass',
                  'Resource Intelligence': 'Resource Intelligence',
                  'Market Pulse': 'Market Pulse',
                  'Mesec - CDD': 'Mesec - CDD',
                  'Performance Inbox': 'Performance Inbox',
                };
                const model = modelMap[moduleType || 'Hub'] || 'Athenahub';

                setIsSubmittingFeedback(true);
                try {
                  await augmentAiApi.updateChatComment({
                    chat_id: currentChatId,
                    comment: '',
                    isPositiveResponse: false, // Always false for dislike
                    model: model,
                    platform: 1,
                  });
                } catch (error) {
                  // Revert state on error
                  setIsDisliked(!newDislikedState);
                } finally {
                  setIsSubmittingFeedback(false);
                }
              }}
              size="small"
              disabled={!currentChatId || !moduleType || isSubmittingFeedback}
              sx={{
                color: isDisliked ? theme.palette.error.main : theme.palette.text.secondary,
                width: 32,
                height: 32,
                '&:hover': {
                  backgroundColor: theme.palette.action.hover,
                },
                '&:disabled': {
                  opacity: 0.5,
                },
              }}
            >
              <LiThumbsDown
                color={isDisliked ? theme.palette.error.main : theme.palette.text.secondary}
                width={18}
                height={18}
              />
            </IconButton>
          </Tooltip>
          {showSaveDashboard && onSaveDashboard && (
            <Tooltip
              title="Save Dashboard"
              arrow
            >
              <IconButton
                size="small"
                onClick={() => {
                  onSaveDashboard();
                }}
                sx={{
                  color: theme.palette.text.secondary,
                  width: 32,
                  height: 32,
                  '&:hover': {
                    backgroundColor: theme.palette.action.hover,
                  },
                  '&:disabled': {
                    opacity: 0.5,
                  },
                }}
              >
                <FontAwesomeIcon icon={faSave} style={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
          )}
        </Stack>
      )}

      {/* Loader - Show below content while API call is in progress */}
      {moduleType && isLoading && (
        <Box ref={loaderContainerRef} sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4, mt: 2 }}>
          <CircularProgress size={40} />
        </Box>
      )}

      {/* Sources Drawer - Commented out for now */}
      {/* <CustomDrawer
        isOpen={sourcesDrawerOpen}
        onClose={() => setSourcesDrawerOpen(false)}
        title="Sources"
        titleVariant="h6"
        titleColor="text.primary"
        subTitle={title || 'Response'}
        subTitleVariant="subtitle1"
        subTitleColor="text.secondary"
        content={<Source />}
        drawerWidth="40%"
        contentPadding={2}
      /> */}

      {/* Blink animation style */}
      <style>
        {`
          @keyframes blink {
            0%, 50% { opacity: 1; }
            51%, 100% { opacity: 0; }
          }
        `}
      </style>

      {/* Share URL copied notification */}
      <Snackbar
        open={shareCopied}
        autoHideDuration={2000}
        onClose={() => setShareCopied(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setShareCopied(false)}
          severity="success"
          sx={{
            width: '100%',
            backgroundColor: '#4caf50',
            color: '#ffffff',
            '& .MuiAlert-icon': {
              color: '#ffffff',
            },
            '& .MuiAlert-action .MuiIconButton-root': {
              color: '#ffffff',
            },
          }}
        >
          Link copied to clipboard!
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default React.memo(Response);
