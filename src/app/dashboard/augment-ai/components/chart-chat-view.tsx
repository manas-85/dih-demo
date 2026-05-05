'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import {
  Box,
  Typography,
  Divider,
  Stack,
  IconButton,
  SvgIcon,
  OutlinedInput,
  useTheme,
  useMediaQuery,
  CircularProgress,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faArrowUp, faChevronLeft, faStop, faTimes } from '@fortawesome/pro-regular-svg-icons';
import dynamic from 'next/dynamic';
import { Theme } from '@mui/system/createTheme/createTheme';

const ReactECharts = dynamic(() => import('echarts-for-react'), {
  ssr: false,
  loading: () => <CircularProgress size={40} sx={{ display: 'block', mx: 'auto', my: 4 }} />,
});
import { getEChartOption } from './dynamic-graphs';
import DynamicGraphs from './dynamic-graphs';
import AssistantStepsSection from './assistant-steps-section';
import { augmentAiApi } from 'src/app/api/augment-ai';
import { SafeHtml } from '@/components/safe-html';
import { generateUUID } from 'src/lib/utils/api-helpers';
import type { ChartItem, VisualData } from '../types/augment-ai';
import { useAugmentAiStore } from 'src/lib/stores/augment-ai-store';

interface ChartChatViewProps {
  chart: ChartItem;
  onBack: () => void;
}

const ChartChatView: React.FC<ChartChatViewProps> = ({ chart, onBack }) => {
  const theme = useTheme();
  const isSmallScreen = useMediaQuery('(max-width: 1024px)');
  const isLargeScreen = !useMediaQuery((t: Theme) => t.breakpoints.down(1610));
  const mobileSize = useMediaQuery((t: Theme) => t.breakpoints.down(500));

  // Chat state
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [chatHistory, setChatHistory] = useState<Array<{ role: 'user' | 'assistant'; content: string; visuals?: VisualData | null }>>([]);
  const [currentVisualData, setCurrentVisualData] = useState<VisualData | null>(null);

  // Streaming state
  const [currentResponse, setCurrentResponse] = useState('');
  const [thinkingContent, setThinkingContent] = useState('');
  const [isThinkingStreaming, setIsThinkingStreaming] = useState(false);
  const [thinkingComplete, setThinkingComplete] = useState(false);
  const [thinkingTimeSeconds, setThinkingTimeSeconds] = useState(0);
  const [assistantStepsExpanded, setAssistantStepsExpanded] = useState(true);

  // Refs
  const fetchControllerRef = useRef<AbortController | null>(null);
  const thinkingStartTimeRef = useRef<number | null>(null);
  const accumulatedThinkingMsRef = useRef(0);
  const thinkingCompleteRef = useRef(false);
  const responseContainerRef = useRef<HTMLDivElement | null>(null);
  const thinkingContainerRef = useRef<HTMLDivElement | null>(null);
  const chatIdRef = useRef<string | null>(null);
  const conversationContextRef = useRef<any[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const currentVisualDataRef = useRef<any>(null);
  const userScrolledRightRef = useRef(false);
  const userScrolledLeftRef = useRef(false);
  const scrollIdleTimerLeftRef = useRef<NodeJS.Timeout | null>(null);
  const scrollIdleTimerRightRef = useRef<NodeJS.Timeout | null>(null);
  const leftRafRef = useRef<number | null>(null);
  const rightRafRef = useRef<number | null>(null);

  // Side nav state for legend positioning — driven by Zustand store
  const sideNavOpen = useAugmentAiStore((s) => s.sidebarExpanded);

  // ── Auto-scroll: left panel (thinking) ─────────────────────────────────────
  useEffect(() => {
    if (!isThinkingStreaming) {
      if (leftRafRef.current) cancelAnimationFrame(leftRafRef.current);
      return;
    }
    let active = true;
    const tick = () => {
      if (!active) return;
      if (!userScrolledLeftRef.current && thinkingContainerRef.current) {
        thinkingContainerRef.current.scrollTo({ top: thinkingContainerRef.current.scrollHeight, behavior: 'auto' });
      }
      leftRafRef.current = requestAnimationFrame(tick);
    };
    leftRafRef.current = requestAnimationFrame(tick);
    return () => { active = false; if (leftRafRef.current) cancelAnimationFrame(leftRafRef.current); };
  }, [isThinkingStreaming]);

  // ── Auto-scroll: right panel (response) ────────────────────────────────────
  useEffect(() => {
    if (!isStreaming) {
      if (rightRafRef.current) cancelAnimationFrame(rightRafRef.current);
      return;
    }
    let active = true;
    const tick = () => {
      if (!active) return;
      if (!userScrolledRightRef.current && responseContainerRef.current) {
        responseContainerRef.current.scrollTo({ top: responseContainerRef.current.scrollHeight, behavior: 'auto' });
      }
      rightRafRef.current = requestAnimationFrame(tick);
    };
    rightRafRef.current = requestAnimationFrame(tick);
    return () => { active = false; if (rightRafRef.current) cancelAnimationFrame(rightRafRef.current); };
  }, [isStreaming]);

  // Scroll handlers: detect user scroll-up, pause auto-scroll, resume after 10s idle
  const handleLeftPanelScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 50;
    if (!isNearBottom) {
      userScrolledLeftRef.current = true;
      if (scrollIdleTimerLeftRef.current) clearTimeout(scrollIdleTimerLeftRef.current);
      scrollIdleTimerLeftRef.current = setTimeout(() => { userScrolledLeftRef.current = false; }, 10_000);
    } else {
      userScrolledLeftRef.current = false;
      if (scrollIdleTimerLeftRef.current) { clearTimeout(scrollIdleTimerLeftRef.current); scrollIdleTimerLeftRef.current = null; }
    }
  }, []);

  const handleRightPanelScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 50;
    if (!isNearBottom) {
      userScrolledRightRef.current = true;
      if (scrollIdleTimerRightRef.current) clearTimeout(scrollIdleTimerRightRef.current);
      scrollIdleTimerRightRef.current = setTimeout(() => { userScrolledRightRef.current = false; }, 10_000);
    } else {
      userScrolledRightRef.current = false;
      if (scrollIdleTimerRightRef.current) { clearTimeout(scrollIdleTimerRightRef.current); scrollIdleTimerRightRef.current = null; }
    }
  }, []);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (scrollIdleTimerLeftRef.current) clearTimeout(scrollIdleTimerLeftRef.current);
      if (scrollIdleTimerRightRef.current) clearTimeout(scrollIdleTimerRightRef.current);
      if (leftRafRef.current) cancelAnimationFrame(leftRafRef.current);
      if (rightRafRef.current) cancelAnimationFrame(rightRafRef.current);
    };
  }, []);

  // Build chart context string for API
  const buildChartContext = useCallback(() => {
    const chartInfo: string[] = [];
    chartInfo.push(`Chart Title: ${chart.title || 'Untitled'}`);
    chartInfo.push(`Chart Type: ${chart.type || 'unknown'}`);
    if (chart.x_axis) chartInfo.push(`X-Axis: ${chart.x_axis}`);
    if (chart.y_axis) chartInfo.push(`Y-Axis: ${chart.y_axis}`);

    // Include summarized data (truncate if too large)
    if (chart.data) {
      try {
        const dataStr = JSON.stringify(chart.data);
        if (dataStr.length > 2000) {
          chartInfo.push(`Data (truncated): ${dataStr.substring(0, 2000)}...`);
        } else {
          chartInfo.push(`Data: ${dataStr}`);
        }
      } catch {
        // skip data if not serializable
      }
    }

    return chartInfo.join('\n');
  }, [chart]);

  const handleSubmit = useCallback(async (question: string) => {
    if (!question.trim() || isStreaming) return;

    const q = question.trim();
    setInputValue('');
    setIsStreaming(true);
    setCurrentResponse('');
    setCurrentVisualData(null);
    currentVisualDataRef.current = null;
    userScrolledRightRef.current = false;
    userScrolledLeftRef.current = false;
    setThinkingContent('');
    setThinkingComplete(false);
    setIsThinkingStreaming(false);
    setThinkingTimeSeconds(0);
    setAssistantStepsExpanded(true);
    accumulatedThinkingMsRef.current = 0;
    thinkingStartTimeRef.current = null;
    thinkingCompleteRef.current = false;

    // Add user message to history
    setChatHistory(prev => [...prev, { role: 'user', content: q }]);

    try {
      if (fetchControllerRef.current) {
        fetchControllerRef.current.abort();
      }
      const controller = new AbortController();
      fetchControllerRef.current = controller;

      const isFollowUp = chatIdRef.current !== null && conversationContextRef.current.length > 0;
      const chat_id = chatIdRef.current || generateUUID();
      if (!chatIdRef.current) {
        chatIdRef.current = chat_id;
      }

      // Build history context for follow-up
      const history_context = conversationContextRef.current.length > 0 ? {
        title: conversationContextRef.current[0].content,
        messages: conversationContextRef.current.map((item, idx) => ({
          question: idx % 2 === 0 ? item.content : null,
          response: idx % 2 === 1 ? item.content : null,
          visuals: null as any,
          timestamp: new Date().toISOString(),
        })).filter(msg => msg.question || msg.response),
      } : null;

      // Prepend chart context to the first message
      const chartContext = buildChartContext();
      const messageWithContext = isFollowUp
        ? q
        : `[Chart Context]\n${chartContext}\n\n[User Question]\n${q}`;

      const response = await augmentAiApi.queryInsight({
        message: messageWithContext,
        chat_id,
        history_context,
        is_follow_up: isFollowUp,
        chart_follow_up: true,
        timestamp: new Date().toISOString(),
        description_enabled: true,
        is_regeneration: false,
      }, controller.signal);

      const reader = response.body?.getReader();
      const decoder = new TextDecoder('utf-8');
      let completeResponse = '';
      let buffer = '';

      if (!reader) throw new Error('No reader available');

      while (true) {
        if (controller.signal.aborted) break;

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
            thinkingStartTimeRef.current = now;
          } else if (eventType === 'thinking_block_delta' && eventData) {
            if (thinkingCompleteRef.current) {
              setThinkingComplete(false);
              thinkingCompleteRef.current = false;
              const now = Date.now();
              thinkingStartTimeRef.current = now;
            } else if (thinkingStartTimeRef.current === null) {
              const now = Date.now();
              thinkingStartTimeRef.current = now;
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

                    // Check if thinking content is meaningful
                    const tempDiv = document.createElement('div');
                    tempDiv.innerHTML = updated;
                    const textContent = tempDiv.textContent || tempDiv.innerText || '';
                    const cleanText = textContent.replace(/\s+/g, ' ').trim();
                    const contentOnly = cleanText.replace('View Thinking Process', '').trim();

                    if (!contentOnly || contentOnly.length < 5 || contentOnly.match(/^Final\s*$/i)) {
                      return '';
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
                      currentVisualDataRef.current = parsedVisuals;
                      setCurrentVisualData(parsedVisuals);
                    }
                  } catch (e) {
                    // silently handled
                  }
                } else if (!text.includes('"__description__"') && !text.match(/^\s*\{"email":/)) {
                  completeResponse += text;
                  setCurrentResponse(completeResponse);
                }
              }
            } catch (error) {
              // silently handled
            }
          } else if (eventType === 'content_block_stop' || eventType === 'message_stop') {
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
        }
      }

      // Streaming complete - add to conversation context
      if (completeResponse) {
        setChatHistory(prev => [...prev, { role: 'assistant', content: completeResponse, visuals: currentVisualDataRef.current }]);
        conversationContextRef.current = [
          ...conversationContextRef.current,
          { role: 'user', content: q },
          { role: 'assistant', content: completeResponse },
        ];
      }
    } catch (error: unknown) {
      const err = error as { name?: string };
      if (err.name !== 'AbortError') {
        setCurrentResponse('An error occurred while generating the response. Please try again.');
        setChatHistory(prev => [...prev, { role: 'assistant', content: 'An error occurred. Please try again.' }]);
      }
    } finally {
      setIsStreaming(false);
      setIsThinkingStreaming(false);
    }
  }, [isStreaming, buildChartContext]);

  const handleStop = useCallback(() => {
    if (fetchControllerRef.current) {
      fetchControllerRef.current.abort();
      fetchControllerRef.current = null;
    }
    setIsStreaming(false);
    setIsThinkingStreaming(false);
  }, []);

  // Get the latest response (either streaming or from history)
  const displayResponse = currentResponse || '';
  const hasMessages = chatHistory.length > 0;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 90px)', width: '100%', overflow: 'hidden' }}>
      {/* Header with back button */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          px: 1.5,
          py: 1,
          borderBottom: `1px solid ${theme.palette.mode === 'dark' ? theme.palette.divider : '#E0E0E0'}`,
        }}
      >
        <IconButton onClick={onBack} size='small' sx={{ mr: 1 }}>
          <SvgIcon sx={{ fontSize: 20 }}>
            <FontAwesomeIcon icon={faChevronLeft} />
          </SvgIcon>
        </IconButton>
        <Typography variant='h6' sx={{ fontWeight: 600, fontSize: 16 }}>
          Chat with {chart.title}
        </Typography>
      </Box>

      {/* Split view content */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: isSmallScreen ? 'column' : 'row',
          flex: 1,
          overflow: 'hidden',
        }}
      >
        {/* Left Panel - Chart (fixed) + Thinking (scrollable) + Input (fixed) */}
        <Box
          sx={{
            width: isSmallScreen ? '100%' : '45%',
            borderRight: isSmallScreen ? 'none' : `1px solid ${theme.palette.mode === 'dark' ? theme.palette.divider : '#E0E0E0'}`,
            borderBottom: isSmallScreen ? `1px solid ${theme.palette.mode === 'dark' ? theme.palette.divider : '#E0E0E0'}` : 'none',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Fixed Chart Card */}
          <Box
            sx={{
              flexShrink: 0,
              p: 2,
              pb: 0,
            }}
          >
            <Box
              sx={{
                boxShadow: theme.palette.mode === 'dark' ? '0 4px 16px rgba(0,0,0,0.3)' : '0 4px 16px rgba(30,77,120,0.10)',
                border: `1.5px solid ${theme.palette.mode === 'dark' ? theme.palette.divider : '#EBF2FA'}`,
                borderRadius: '12px',
                background: theme.palette.mode === 'dark' ? (theme.palette as any).neutral?.[800] || theme.palette.background.paper : '#fff',
                overflow: 'hidden',
                p: 2,
              }}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1 }}>
                <Typography
                  sx={{
                    fontWeight: 600,
                    fontSize: 18,
                    color: theme.palette.text.primary,
                    letterSpacing: 0.2,
                  }}
                >
                  {chart.title}
                </Typography>
                <IconButton
                  size="small"
                  onClick={onBack}
                  sx={{
                    color: 'text.secondary',
                    '&:hover': {
                      backgroundColor: 'action.hover',
                    },
                  }}
                >
                  <FontAwesomeIcon icon={faTimes} fontSize="18px" />
                </IconButton>
              </Stack>
              <Divider sx={{ mb: 1.5 }} />
              <Box sx={{ width: '100%', height: isSmallScreen ? '250px' : '300px' }}>
                {chart.type === 'map' ? (
                  <Typography variant='body2' color='text.secondary' sx={{ textAlign: 'center', py: 3 }}>
                    Map charts are not supported in chat view.
                  </Typography>
                ) : (
                  <ReactECharts
                    option={getEChartOption(chart, theme, isLargeScreen, sideNavOpen, mobileSize, false)}
                    style={{ height: '100%', width: '100%' }}
                    opts={{ renderer: 'canvas' }}
                  />
                )}
              </Box>
            </Box>
          </Box>

          {/* Scrollable Thinking Section - own scrollbar */}
          <Box
            ref={thinkingContainerRef}
            onScroll={handleLeftPanelScroll}
            sx={{
              flex: 1,
              overflow: 'auto',
              px: 2,
              py: 1,
              minHeight: 0,
              '&::-webkit-scrollbar': { width: 6 },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)',
                borderRadius: 3,
              },
            }}
          >
            {(thinkingContent || isThinkingStreaming) && (
              <Box sx={{ mt: 1 }}>
                <AssistantStepsSection
                  isExpanded={assistantStepsExpanded}
                  onToggle={() => setAssistantStepsExpanded(!assistantStepsExpanded)}
                  theme={theme}
                  showDivider={true}
                >
                  {thinkingContent && (() => {
                    const tempDiv = document.createElement('div');
                    tempDiv.innerHTML = thinkingContent;
                    const textOnly = (tempDiv.textContent || tempDiv.innerText || '')
                      .replace(/View Thinking Process/g, '')
                      .replace(/▶/g, '')
                      .replace(/►/g, '')
                      .trim();
                    return textOnly ? (
                      <Typography
                        variant='body2'
                        color='text.secondary'
                        sx={{
                          whiteSpace: 'pre-wrap',
                          lineHeight: 1.6,
                          fontSize: '14px',
                        }}
                      >
                        {textOnly}
                        {isThinkingStreaming && (
                          <span style={{ display: 'inline-block', animation: 'blink 1s infinite' }}>|</span>
                        )}
                      </Typography>
                    ) : null;
                  })()}
                  {isThinkingStreaming && !thinkingContent && (
                    <Stack direction='row' alignItems='center' spacing={1}>
                      <CircularProgress size={16} />
                      <Typography variant='body2' color='text.secondary'>
                        Thinking...
                      </Typography>
                    </Stack>
                  )}
                </AssistantStepsSection>
                {thinkingComplete && thinkingTimeSeconds > 0 && (
                  <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5 }}>
                    Thought for {thinkingTimeSeconds} seconds
                  </Typography>
                )}
              </Box>
            )}
          </Box>

          {/* Fixed Bottom Input */}
          <Box
            sx={{
              flexShrink: 0,
              px: 2,
              py: 2,
              backgroundColor: theme.palette.mode === 'dark' ? (theme.palette as any).neutral?.[900] || theme.palette.background.default : '#f5f5f5',
            }}
          >
            <Box sx={{ position: 'relative' }}>
              <OutlinedInput
                autoFocus
                inputRef={inputRef}
                placeholder={isStreaming ? 'Response is being generated...' : 'Ask anything about this chart...'}
                value={inputValue}
                multiline
                minRows={1}
                maxRows={5}
                disabled={isStreaming}
                onChange={e => {
                  if (isStreaming) {
                    e.preventDefault();
                    return;
                  }
                  setInputValue(e.target.value);
                }}
                onKeyDown={e => {
                  if (isStreaming) {
                    e.preventDefault();
                    return;
                  }
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(inputValue);
                  }
                }}
                fullWidth
                sx={{
                  fontSize: '16px',
                  pl: 2,
                  pr: 6,
                  backgroundColor: theme.palette.mode === 'dark' ? (theme.palette as any).neutral?.[800] || theme.palette.background.paper : 'common.white',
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
                    backgroundColor: theme.palette.mode === 'dark' ? (theme.palette as any).neutral?.[800] || theme.palette.background.paper : 'common.white',
                  },
                  '&.Mui-focused': {
                    fontSize: '16px',
                    backgroundColor: theme.palette.mode === 'dark' ? (theme.palette as any).neutral?.[800] || theme.palette.background.paper : 'common.white',
                  },
                }}
              />
              {(inputValue.trim() || isStreaming) && (
                <IconButton
                  size='small'
                  onClick={() => {
                    if (isStreaming) {
                      handleStop();
                      return;
                    }
                    handleSubmit(inputValue);
                  }}
                  sx={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    backgroundColor: isStreaming ? theme.palette.error.main : theme.palette.primary.main,
                    color: '#fff',
                    width: 32,
                    height: 32,
                    '&:hover': {
                      backgroundColor: isStreaming ? theme.palette.error.dark : theme.palette.primary.dark,
                    },
                  }}
                >
                  <SvgIcon sx={{ fontSize: 16 }}>
                    <FontAwesomeIcon icon={isStreaming ? faStop : faArrowUp} />
                  </SvgIcon>
                </IconButton>
              )}
            </Box>
          </Box>
        </Box>

        {/* Right Panel - Response (independently scrollable) */}
        <Box
          sx={{
            width: isSmallScreen ? '100%' : '55%',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Scrollable Response Area — user questions rendered inline with sticky headers */}
          <Box
            ref={responseContainerRef}
            onScroll={handleRightPanelScroll}
            sx={{
              flex: 1,
              overflow: 'auto',
              px: 3,
              py: 0,
              minHeight: 0,
              '&::-webkit-scrollbar': { width: 6 },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.15)',
                borderRadius: 3,
              },
            }}
          >
            {!hasMessages && !isStreaming ? (
              // Empty state
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  color: theme.palette.text.secondary,
                }}
              >
                <Typography variant='h6' sx={{ fontWeight: 500, mb: 1, fontSize: 18 }}>
                  Ask a question about this chart
                </Typography>
                <Typography variant='body2' sx={{ textAlign: 'center', maxWidth: 400, fontSize: 14 }}>
                  Ask anything about the data, trends, or insights shown in "{chart.title}"
                </Typography>
              </Box>
            ) : (
              <Box>
                {chatHistory.map((msg, index) => (
                  <React.Fragment key={index}>
                    {/* User question — sticky header that pins to top while scrolling through its response */}
                    {msg.role === 'user' && (
                      <Box
                        sx={{
                          position: 'sticky',
                          top: 0,
                          zIndex: 10,
                          backgroundColor: theme.palette.mode === 'dark'
                            ? (theme.palette as any).neutral?.[900] || theme.palette.background.default
                            : theme.palette.background.default,
                          py: 2,
                          borderBottom: `1px solid ${theme.palette.mode === 'dark' ? theme.palette.divider : '#E0E0E0'}`,
                          mx: -3,
                          px: 3,
                        }}
                      >
                        <Typography
                          variant='h6'
                          sx={{
                            fontWeight: 700,
                            fontSize: '20px',
                            color: theme.palette.text.primary,
                          }}
                        >
                          {msg.content}
                        </Typography>
                      </Box>
                    )}
                    {/* Assistant response */}
                    {msg.role === 'assistant' && (
                      <Box
                        sx={{
                          mb: 2,
                          mt: 1,
                          '& h2': {
                            fontWeight: 600,
                            fontSize: '18px',
                            mb: 2,
                            mt: 3,
                            pl: 0,
                            color: theme.palette.text.primary,
                            '&:first-of-type': { mt: 0 },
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
                            '& ul': { listStyle: 'circle', pl: 3, mb: 0, mt: 0.5 },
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
                            '&:before': { content: 'none' },
                            '& ul': { pl: 3, mb: 0.5, mt: 0.5 },
                          },
                          '& strong': { fontWeight: 600 },
                          '& table': {
                            mb: 3,
                            mt: 2,
                            width: '100%',
                            overflow: 'auto',
                            border: '1px solid',
                            borderColor: 'divider',
                            boxShadow: '0 4px 16px rgba(30,77,120,0.10)',
                            borderRadius: '12px',
                            '& thead': { backgroundColor: '#fafafa' },
                            '& tbody tr': {
                              transition: 'background-color 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
                              '&:hover': { backgroundColor: 'primary.lightest' },
                            },
                          },
                        }}
                      >
                        <SafeHtml html={msg.content} />
                      </Box>
                    )}
                    {msg.role === 'assistant' && msg.visuals && (
                      <Box sx={{ mt: 3, width: '100%' }}>
                        <DynamicGraphs visualData={msg.visuals} />
                      </Box>
                    )}
                  </React.Fragment>
                ))}

                {/* Current streaming response */}
                {isStreaming && currentResponse && (
                  <Box
                    sx={{
                      mb: 2,
                      mt: 1,
                      '& h2': {
                        fontWeight: 600,
                        fontSize: '18px',
                        mb: 2,
                        mt: 3,
                        pl: 0,
                        color: theme.palette.text.primary,
                        '&:first-of-type': { mt: 0 },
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
                        '& ul': { listStyle: 'circle', pl: 3, mb: 0, mt: 0.5 },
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
                        '&:before': { content: 'none' },
                        '& ul': { pl: 3, mb: 0.5, mt: 0.5 },
                      },
                      '& strong': { fontWeight: 600 },
                      '& table': {
                        mb: 3,
                        mt: 2,
                        width: '100%',
                        overflow: 'auto',
                        border: '1px solid',
                        borderColor: 'divider',
                        boxShadow: '0 4px 16px rgba(30,77,120,0.10)',
                        borderRadius: '12px',
                      },
                    }}
                  >
                    <SafeHtml html={currentResponse} />
                  </Box>
                )}

                {/* Render visual data during streaming */}
                {isStreaming && currentVisualData && (
                  <Box sx={{ mt: 3, width: '100%' }}>
                    <DynamicGraphs visualData={currentVisualData} />
                  </Box>
                )}

                {/* Loading indicator */}
                {isStreaming && !currentResponse && !isThinkingStreaming && (
                  <Stack direction='row' alignItems='center' spacing={1.5}>
                    <CircularProgress size={18} />
                    <Typography variant='body2' color='text.secondary'>
                      Generating response...
                    </Typography>
                  </Stack>
                )}
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

export default React.memo(ChartChatView);
