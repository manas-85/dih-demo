'use client';

import { Typography, Box, Stack, IconButton, Avatar, Link, Divider, Tooltip, Skeleton, CircularProgress } from '@mui/material';
import React, { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/pro-regular-svg-icons';
import { useTheme } from '@mui/material/styles';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import Source from './source';
import AICharts from './charts';
import DynamicGraphs from './dynamic-graphs';
import { LiThumbsUp, LiThumbsDown, LiShare } from 'src/icons/li-icons';
import './styles/data-table.css';
import dynamic from 'next/dynamic';
import { augmentAiApi } from 'src/app/api/augment-ai';

// Dynamically import DataTable to avoid SSR issues
const DataTable = dynamic(() => import('./data-table'), { ssr: false });

interface ResponseProps {
  // Original props (for backward compatibility)
  fullResponse?: string;
  shouldStart?: boolean;
  title?: string;
  onRelatedClick?: (query: string) => void;
  onStreamingComplete?: () => void;
  
  // Module-specific props (Hub and Insight)
  moduleType?: 'Hub' | 'Insight';
  submittedQuery?: string;
  currentChatId?: string | null;
  conversationHistory?: any[];
  conversationContext?: any[];
  pendingQuestion?: string | null;
  assistantStepsDone?: boolean;
  onChatIdUpdate?: (chatId: string) => void;
  onContextUpdate?: (context: any[]) => void;
  onAssistantComplete?: () => void;
  onPendingQuestionClear?: () => void;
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
}) => {
  // Internal state for module functionality
  const [internalFullResponse, setInternalFullResponse] = useState<string>('');
  const [visualData, setVisualData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const fetchControllerRef = useRef<AbortController | null>(null);
  
  // Original Response component state
  const [streamedResponse, setStreamedResponse] = useState<string>('');
  const theme = useTheme();
  const [isLiked, setIsLiked] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);
  const [sourcesDrawerOpen, setSourcesDrawerOpen] = useState(false);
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

  // Generate UUID for new chats (Insight)
  const generateUUID = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  };

  // Function to handle Hub API streaming with chat_id management
  const handleHubQuery = async (question: string, isFollowUp: boolean = false) => {
    try {
      setInternalFullResponse('');
      setIsLoading(true);

      // Determine if this is a follow-up question
      const isActualFollowUp = isFollowUp || (currentChatId !== null && conversationHistory.length > 0);

      console.log('🔵 Hub API Call:', {
        question,
        chat_id: currentChatId,
        is_follow_up: isActualFollowUp,
        history_length: conversationContext.length,
      });

      const response = await augmentAiApi.askHub({
        question: question,
        chat_id: isActualFollowUp ? currentChatId : undefined,
        history_context: isActualFollowUp ? conversationContext : undefined,
        is_follow_up: isActualFollowUp,
        is_regeneration: false,
      });

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let accumulatedText = '';
      let extractedChatId: string | null = null;

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          accumulatedText += chunk;
          
          // Try to extract chat_id from the response if it's a new conversation
          if (!isActualFollowUp && !extractedChatId) {
            const chatIdMatch = accumulatedText.match(/"chat_id":\s*"([^"]+)"/);
            if (chatIdMatch) {
              extractedChatId = chatIdMatch[1];
              if (onChatIdUpdate) {
                onChatIdUpdate(extractedChatId);
              }
              console.log('✅ New chat_id extracted:', extractedChatId);
            }
          }

          setInternalFullResponse(accumulatedText);
        }
      }

      // Update conversation context for future follow-ups
      const updatedContext = [
        ...conversationContext,
        { role: 'user', content: question },
        { role: 'assistant', content: accumulatedText },
      ];
      if (onContextUpdate) {
        onContextUpdate(updatedContext);
      }

      console.log('✅ Hub API response complete');
      console.log('📝 Conversation context updated:', updatedContext.length, 'messages');
    } catch (error) {
      console.error('❌ Error calling Hub API:', error);
      setInternalFullResponse('Error loading response. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Function to handle Insight API streaming with chat_id management
  const handleInsightQuery = async (question: string, isFollowUp: boolean = false) => {
    try {
      setInternalFullResponse('');
      setVisualData(null);
      setIsLoading(true);

      // Abort any ongoing fetch
      if (fetchControllerRef.current) {
        fetchControllerRef.current.abort();
      }

      const controller = new AbortController();
      fetchControllerRef.current = controller;

      // Determine if this is a follow-up question
      const isActualFollowUp = isFollowUp || (currentChatId !== null && conversationHistory.length > 0);

      // Generate chat_id if new conversation
      const chat_id = currentChatId || generateUUID();
      if (!currentChatId && onChatIdUpdate) {
        onChatIdUpdate(chat_id);
      }

      // Prepare history context
      const history_context = conversationContext.length > 0 ? {
        title: conversationContext[0].content,
        messages: conversationContext.map((item, idx) => ({
          question: idx % 2 === 0 ? item.content : null,
          response: idx % 2 === 1 ? item.content : null,
          visuals: null,
          timestamp: new Date().toISOString(),
        })).filter(msg => msg.question || msg.response),
      } : null;

      console.log('📊 Insight API Call:', {
        question,
        chat_id,
        is_follow_up: isActualFollowUp,
        history_length: conversationContext.length,
      });

      const response = await augmentAiApi.queryInsight({
        message: question,
        chat_id: chat_id,
        history_context,
        is_follow_up: isActualFollowUp,
        timestamp: new Date().toISOString(),
        description_enabled: true, // Pro+ enabled by default
        is_regeneration: false,
      });

      const reader = response.body?.getReader();
      const decoder = new TextDecoder('utf-8');
      let completeResponse = '';
      let extractedChatId: string | null = null;

      if (!reader) throw new Error('No reader available');

      while (true) {
        if (controller.signal.aborted) {
          console.log('🚫 Fetch was aborted mid-stream');
          break;
        }

        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        
        // Hide loader when first chunk arrives
        if (chunk !== '') {
          setIsLoading(false);
        }

        // Check for visual data in script tags (matching augment-insight exactly)
        if (chunk.includes('<script')) {
          try {
            const scriptRegex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
            let match;

            while ((match = scriptRegex.exec(chunk)) !== null) {
              const scriptContent = match[1].trim();
              console.log('📊 Script content found, length:', scriptContent.length);
              const parsedVisuals = JSON.parse(scriptContent);
              console.log('📊 Parsed visuals:', parsedVisuals);
              console.log('📊 KPIs count:', parsedVisuals.kpis?.length || 0);
              console.log('📊 Charts count:', parsedVisuals.charts?.length || 0);
              setVisualData(parsedVisuals);
              console.log('✅ Visual data SET in state');
            }
          } catch (error) {
            console.error('❌ Error parsing visual data:', error);
            console.error('Chunk that failed:', chunk.substring(0, 500));
          }
        } else {
          // Accumulate text response (excluding __description__ markers)
          if (!chunk.includes('"__description__"')) {
            completeResponse += chunk;
            setInternalFullResponse(completeResponse);
          }
        }

        // Try to extract chat_id from the response if it's a new conversation
        if (!isActualFollowUp && !extractedChatId && completeResponse) {
          const chatIdMatch = completeResponse.match(/"chat_id":\s*"([^"]+)"/);
          if (chatIdMatch) {
            extractedChatId = chatIdMatch[1];
            if (onChatIdUpdate) {
              onChatIdUpdate(extractedChatId);
            }
            console.log('✅ New chat_id extracted:', extractedChatId);
          }
        }
      }

      // Parse and remove usage data if present
      if (completeResponse.includes('<usage_data>')) {
        const usageMatch = completeResponse.match(/<usage_data>([\s\S]*?)<\/usage_data>/);
        if (usageMatch) {
          completeResponse = completeResponse.replace(/<usage_data>[\s\S]*?<\/usage_data>/, '');
          setInternalFullResponse(completeResponse);
        }
      }

      // Update conversation context for future follow-ups
      const updatedContext = [
        ...conversationContext,
        { role: 'user', content: question },
        { role: 'assistant', content: completeResponse, visuals: visualData },
      ];
      if (onContextUpdate) {
        onContextUpdate(updatedContext);
      }

      console.log('✅ Insight API response complete');
      console.log('📝 Conversation context updated:', updatedContext.length, 'messages');
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Request was aborted');
      } else {
        console.error('❌ Error calling Insight API:', error);
        setInternalFullResponse('Error loading response. Please try again.');
      }
      setIsLoading(false);
    }
  };

  // Handle pending question when assistant steps complete (Hub)
  useEffect(() => {
    if (moduleType === 'Hub' && assistantStepsDone && pendingQuestion) {
      const isFollowUp = currentChatId !== null && conversationHistory.length > 0;
      console.log('📤 Calling Hub API:', { 
        question: pendingQuestion, 
        isFollowUp, 
        chat_id: currentChatId,
        history_length: conversationHistory.length 
      });
      handleHubQuery(pendingQuestion, isFollowUp);
      if (onPendingQuestionClear) {
        onPendingQuestionClear();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleType, assistantStepsDone, pendingQuestion, currentChatId, conversationHistory.length]);

  // Handle pending question when assistant steps complete (Insight)
  useEffect(() => {
    if (moduleType === 'Insight' && assistantStepsDone && pendingQuestion) {
      const isFollowUp = currentChatId !== null && conversationHistory.length > 0;
      console.log('📊 Calling Insight API:', {
        question: pendingQuestion,
        isFollowUp,
        chat_id: currentChatId,
        history_length: conversationHistory.length,
      });
      handleInsightQuery(pendingQuestion, isFollowUp);
      if (onPendingQuestionClear) {
        onPendingQuestionClear();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleType, assistantStepsDone, pendingQuestion, currentChatId, conversationHistory.length]);

  // Remove UI-side streaming - just display fullResponse directly
  useEffect(() => {
    // Set streamedResponse to fullResponse directly (no animation)
    setStreamedResponse(fullResponse);
    
    // Track previous response to detect actual changes
    const hasChanged = prevResponseRef.current !== fullResponse;
    prevResponseRef.current = fullResponse;
    
    // Call completion callback ONCE when response is complete and has content
    if (fullResponse && hasChanged && onStreamingComplete && !completionCalledRef.current) {
      // Set a small delay to ensure the response is truly complete
      const timer = setTimeout(() => {
        onStreamingComplete();
        completionCalledRef.current = true;
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [fullResponse]);
  
  // Reset completion flag when fullResponse is cleared (new query)
  useEffect(() => {
    if (!fullResponse) {
      completionCalledRef.current = false;
      prevResponseRef.current = '';
    }
  }, [fullResponse]);

  // Parse response to extract headings, paragraphs, tables, and hyperlinks
  const parseResponse = (text: string) => {
    const parsed: Array<{
      type: 'heading' | 'paragraph' | 'bullet' | 'equation' | 'table' | 'datagrid' | 'table-loading';
      content: string;
      data?: { columns: string[]; rows: string[][]; title?: string };
    }> = [];

    // Check for incomplete table data (streaming in progress)
    const incompleteTableMatch = text.match(/<TABLE_DATA>(?![\s\S]*<\/TABLE_DATA>)/);
    
    if (incompleteTableMatch) {
      // Table is being streamed - split at the incomplete tag
      const beforeTable = text.substring(0, incompleteTableMatch.index);
      
      // Parse text before the incomplete table
      if (beforeTable.trim()) {
        const textParsed = parseTextContent(beforeTable);
        parsed.push(...textParsed);
      }
      
      // Add loading placeholder for the streaming table
      parsed.push({
        type: 'table-loading',
        content: '',
      });
      
      return parsed;
    }

    // Check for complete JSON table data format: <TABLE_DATA>...</TABLE_DATA>
    const tableDataRegex = /<TABLE_DATA>([\s\S]*?)<\/TABLE_DATA>/gi;
    const hasTableData = tableDataRegex.test(text);
    
    if (hasTableData) {
      // Split by TABLE_DATA tags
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
            console.error('Error parsing table data:', e);
          }
        } else if (part.trim()) {
          const textParsed = parseTextContent(part);
          parsed.push(...textParsed);
        }
      });
    }
    // Check for HTML tables (for streaming support)
    else if (text.includes('<table')) {
      // Check for incomplete table (streaming in progress)
      const incompleteHtmlTableMatch = text.match(/<table(?![\s\S]*<\/table>)/i);
      
      if (incompleteHtmlTableMatch) {
        // Table is being streamed - render what we have so far
        const beforeTable = text.substring(0, incompleteHtmlTableMatch.index);
        const tableContent = text.substring(incompleteHtmlTableMatch.index!);
        
        // Parse text before the incomplete table
        if (beforeTable.trim()) {
          const textParsed = parseTextContent(beforeTable);
          parsed.push(...textParsed);
        }
        
        // Render the incomplete table as-is (will update as more data streams)
        parsed.push({
          type: 'table',
          content: tableContent,
        });
      } else {
        // Complete table(s) - split and render
        const parts = text.split(/(<table[\s\S]*?<\/table>)/gi);
        
        parts.forEach((part) => {
          if (part.trim().startsWith('<table')) {
            // Render HTML table directly (no DataGrid conversion)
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

  // Helper function to parse HTML table into DataGrid format
  const parseHTMLTable = (htmlTable: string): { columns: string[]; rows: string[][]; title?: string } | null => {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlTable, 'text/html');
      const table = doc.querySelector('table');
      
      if (!table) return null;
      
      // Extract columns from thead
      const headerCells = table.querySelectorAll('thead th');
      const columns = Array.from(headerCells).map(th => th.textContent?.trim() || '');
      
      // Extract rows from tbody
      const bodyRows = table.querySelectorAll('tbody tr');
      const rows = Array.from(bodyRows).map(tr => {
        const cells = tr.querySelectorAll('td');
        return Array.from(cells).map(td => td.textContent?.trim() || '');
      });
      
      return { columns, rows };
    } catch (e) {
      console.error('Error parsing HTML table:', e);
      return null;
    }
  };

  // Helper function to parse plain text content
  const parseTextContent = (text: string) => {
    const lines = text.split('\n');
    const parsed: Array<{
      type: 'heading' | 'paragraph' | 'bullet' | 'equation';
      content: string;
    }> = [];
    let currentParagraph = '';

    // Known headings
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

      // Check if it's a known heading
      if (knownHeadings.includes(trimmed)) {
        if (currentParagraph) {
          parsed.push({ type: 'paragraph', content: currentParagraph });
          currentParagraph = '';
        }
        parsed.push({ type: 'heading', content: trimmed });
      }
      // Check if it's a bullet point
      else if (trimmed.startsWith('•')) {
        if (currentParagraph) {
          parsed.push({ type: 'paragraph', content: currentParagraph });
          currentParagraph = '';
        }
        parsed.push({ type: 'bullet', content: trimmed.substring(1).trim() });
      }
      // Check if it's an equation (contains = and is relatively short)
      else if (trimmed.includes('=') && trimmed.length < 100) {
        if (currentParagraph) {
          parsed.push({ type: 'paragraph', content: currentParagraph });
          currentParagraph = '';
        }
        parsed.push({ type: 'equation', content: trimmed });
      }
      // Regular paragraph text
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

  // Extract hyperlinks from text - only "Baseband Unit Processors" should be a hyperlink
  const extractHyperlinks = (text: string) => {
    // Only "Baseband Unit Processors" should be a hyperlink
    const hyperlinkName = 'Baseband Unit Processors';
    const regex = new RegExp(`(${hyperlinkName})`, 'gi');
    return text.replace(regex, (match) => {
      return `[[HYPERLINK:${match}]]`;
    });
  };

  // Extract tags from text (e.g., "Sp1", "p1")
  const extractTags = (text: string) => {
    // Check for "11 faults" pattern and add Sp1 tag
    let result = text.replace(/(\d+)\s*faults/gi, (match, num) => {
      if (num === '11') {
        return `${match} [[TAG:Sp1]]`;
      }
      return match;
    });
    // Check for "100" in equation and add p1 tag
    result = result.replace(/\*\s*100\b/gi, (match) => {
      return `${match} [[TAG:p1]]`;
    });
    return result;
  };

  // Render text with hyperlinks and tags
  const renderTextWithHyperlinks = (text: string) => {
    // First extract tags
    const textWithTags = extractTags(text);
    // Then extract hyperlinks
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
              // Handle hyperlink click
            }}
            sx={{
              color: '#1976d2', // Blue color for hyperlink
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

  // Show loading states for modules
  if (moduleType) {
    // Show centered loader while waiting for first chunk (Insight style)
    if (moduleType === 'Insight' && isLoading && !fullResponse) {
      return (
        <Box sx={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center',
          minHeight: '400px',
          py: 4, 
          gap: 2 
        }}>
          <CircularProgress size={50} sx={{ color: '#820263' }} />
          <Box sx={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#555', mt: 2 }}>
            Loading response...
          </Box>
        </Box>
      );
    }
    
    // Show loading indicator while fetching (Hub style)
    if (moduleType === 'Hub' && isLoading && !fullResponse) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
          <CircularProgress size={40} />
        </Box>
      );
    }
  }

  // Show loading skeleton while waiting for initial response (original behavior)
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

  return (
    <Box>
      {/* Main Content - Render HTML directly */}
      <Box 
        sx={{ 
          mb: 2,
          '& h2': {
            fontWeight: 600,
            fontSize: '18px',
            mb: 2,
            mt: 3,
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
            listStyle: 'none',
            pl: 0,
            mb: 2,
          },
          '& li': {
            display: 'flex',
            alignItems: 'flex-start',
            mb: 1.5,
            lineHeight: 1.7,
            fontSize: '16px',
            color: theme.palette.text.primary,
            '&:before': {
              content: '"•"',
              color: theme.palette.primary.main,
              fontWeight: 'bold',
              fontSize: '20px',
              mr: 1.5,
              mt: '-2px',
            },
          },
          '& table': {
            mb: 3,
            mt: 2,
            width: '100%',
            overflow: 'auto',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '4px',
          },
        }}
        dangerouslySetInnerHTML={{ __html: displayContent }}
      />

      {/* Action Buttons - show when response is available */}
      {displayContent && (
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          sx={{ mb: 2, mt: 1 }}
        >
          <Tooltip
            title="Share"
            arrow
          >
            <IconButton
              onClick={() => {
                // Handle share
              }}
              size="small"
              sx={{
                color: theme.palette.text.secondary,
                width: 32,
                height: 32,
                '&:hover': {
                  backgroundColor: theme.palette.action.hover,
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
            title="Like"
            arrow
          >
            <IconButton
              onClick={() => {
                setIsLiked(!isLiked);
                if (isDisliked) setIsDisliked(false);
              }}
              size="small"
              sx={{
                color: isLiked ? theme.palette.primary.main : theme.palette.text.secondary,
                width: 32,
                height: 32,
                '&:hover': {
                  backgroundColor: theme.palette.action.hover,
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
              onClick={() => {
                setIsDisliked(!isDisliked);
                if (isLiked) setIsLiked(false);
              }}
              size="small"
              sx={{
                color: isDisliked ? theme.palette.error.main : theme.palette.text.secondary,
                width: 32,
                height: 32,
                '&:hover': {
                  backgroundColor: theme.palette.action.hover,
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

          {/* Sources */}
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
        </Stack>
      )}

      {/* Related Section - only show when response is complete */}
      {displayContent && (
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
              fontSize: '18px',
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
      )}

      {/* Render visual data (charts/graphs) for Insight - after text response */}
      {moduleType === 'Insight' && visualData && (
        <Box sx={{ mt: 3, width: '100%' }}>
          <DynamicGraphs visualData={visualData} />
        </Box>
      )}

      {/* Sources Drawer */}
      <CustomDrawer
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
      />
    </Box>
  );
};

export default Response;
