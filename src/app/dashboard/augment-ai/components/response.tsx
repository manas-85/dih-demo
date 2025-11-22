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
import './styles/copied-graph2.css';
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
  onThinkingStart?: () => void; // Callback when thinking starts
  assistantStepsExpanded?: boolean; // Control visibility of thinking section
  onResponseUpdate?: (response: string) => void; // Callback to update parent with response
  onThinkingUpdate?: (thinking: string) => void; // Callback to update parent with thinking content
  onVisualDataUpdate?: (visualData: any) => void; // Callback to update parent with visual data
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
  assistantStepsExpanded = true, // Default to expanded
  onResponseUpdate,
  onThinkingUpdate,
  onVisualDataUpdate,
}) => {
  // Internal state for module functionality
  const [internalFullResponse, setInternalFullResponse] = useState<string>('');
  const [thinkingContent, setThinkingContent] = useState<string>('');
  const [isThinkingStreaming, setIsThinkingStreaming] = useState<boolean>(false);
  const [thinkingComplete, setThinkingComplete] = useState<boolean>(false);
  const [thinkingStartTime, setThinkingStartTime] = useState<number | null>(null);
  const [thinkingTimeSeconds, setThinkingTimeSeconds] = useState<number>(0);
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

  // Function to handle Hub API streaming with chat_id management (SSE format)
  const handleHubQuery = async (question: string, isFollowUp: boolean = false) => {
    try {
      setInternalFullResponse('');
      setThinkingContent('');
      setIsThinkingStreaming(false);
      setThinkingComplete(false);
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
      const decoder = new TextDecoder('utf-8');
      let completeResponse = '';
      let extractedChatId: string | null = null;
      let buffer = '';

      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          // Decode the chunk and add to buffer
          buffer += decoder.decode(value, { stream: true });
          
          // Split by double newlines to get complete events
          const events = buffer.split('\n\n');
          
          // Keep the last incomplete event in the buffer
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
              // Message started - show thinking loading
              setIsThinkingStreaming(true);
              setThinkingContent('');
              setThinkingComplete(false);
              // Set thinking start time
              if (!thinkingStartTime) {
                setThinkingStartTime(Date.now());
              }
              // Notify parent that thinking started (stop loader)
              if (onThinkingStart) {
                onThinkingStart();
              }
            } else if (eventType === 'thinking_block_delta' && eventData) {
              // Set thinking start time if not already set
              if (!thinkingStartTime) {
                setThinkingStartTime(Date.now());
                // Notify parent that thinking started (stop loader)
                if (onThinkingStart) {
                  onThinkingStart();
                }
              }
              // Handle thinking process
              try {
                const data = JSON.parse(eventData);
                const text = data.delta?.text || '';
                
                if (text) {
                  setThinkingContent(prev => {
                    const updated = prev + text;
                    
                    // Update parent with thinking content
                    if (onThinkingUpdate) {
                      onThinkingUpdate(updated);
                    }
                    
                  // Check if thinking section is closing
                  if (text.includes('</pre></div></div>')) {
                    setIsThinkingStreaming(false);
                    setThinkingComplete(true);
                    // Notify parent that thinking is complete
                    if (onAssistantComplete) {
                      onAssistantComplete();
                    }
                  }
                  
                  return updated;
                  });
                }
              } catch (error) {
                console.error('Error parsing thinking event data:', error);
              }
            } else if (eventType === 'content_block_delta' && eventData) {
              // Handle response content
              try {
                const data = JSON.parse(eventData);
                const text = data.delta?.text || '';
                
                if (text && !text.includes('"__description__"')) {
                  completeResponse += text;
                  setInternalFullResponse(completeResponse);
                  
                  // Update parent with response
                  if (onResponseUpdate) {
                    onResponseUpdate(completeResponse);
                  }
                  
                  // Hide loader when first content arrives
                  if (completeResponse && isLoading) {
                    setIsLoading(false);
                  }
                }
              } catch (error) {
                console.error('Error parsing content event data:', error);
              }
            } else if (eventType === 'content_block_stop') {
              // Content block stopped
              setThinkingComplete(true);
              setIsThinkingStreaming(false);
            } else if (eventType === 'message_stop') {
              // Message completed
              setThinkingComplete(true);
              setIsThinkingStreaming(false);
            }
            
            // Try to extract chat_id from response if it's a new conversation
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
        }
      }

      // Update conversation context for future follow-ups
      const updatedContext = [
        ...conversationContext,
        { role: 'user', content: question },
        { role: 'assistant', content: completeResponse },
      ];
      if (onContextUpdate) {
        onContextUpdate(updatedContext);
      }

      console.log('✅ Hub API response complete');
      console.log('📝 Conversation context updated:', updatedContext.length, 'messages');
      
      // Call streaming complete callback to show history (both questions together)
      if (onStreamingComplete && completeResponse) {
        setTimeout(() => {
          onStreamingComplete();
        }, 100);
      }
    } catch (error) {
      console.error('❌ Error calling Hub API:', error);
      const errorMessage = error?.message || 'Error loading response. Please try again.';
      
      // Show more specific error messages
      if (errorMessage.includes('Could not validate credentials') || errorMessage.includes('Authentication failed')) {
        setInternalFullResponse('⚠️ Authentication failed. Please refresh the page and try again. If the problem persists, please log out and log back in.');
      } else if (errorMessage.includes('401')) {
        setInternalFullResponse('⚠️ Session expired. Please refresh the page to re-authenticate.');
      } else {
        setInternalFullResponse(`Error: ${errorMessage}`);
      }
    } finally {
      setIsLoading(false);
      setIsThinkingStreaming(false);
    }
  };

  // Function to handle Insight API streaming with chat_id management (SSE format)
  const handleInsightQuery = async (question: string, isFollowUp: boolean = false) => {
    try {
      setInternalFullResponse('');
      setThinkingContent('');
      setVisualData(null);
      setIsThinkingStreaming(false);
      setThinkingComplete(false);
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
      let buffer = '';

      if (!reader) throw new Error('No reader available');

      while (true) {
        if (controller.signal.aborted) {
          console.log('🚫 Fetch was aborted mid-stream');
          break;
        }

        const { done, value } = await reader.read();
        if (done) break;

        // Decode the chunk and add to buffer
        buffer += decoder.decode(value, { stream: true });
        
        // Split by double newlines to get complete events
        const events = buffer.split('\n\n');
        
        // Keep the last incomplete event in the buffer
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
            // Message started - show thinking loading
            setIsThinkingStreaming(true);
            setThinkingContent('');
            setThinkingComplete(false);
            // Set thinking start time
            if (!thinkingStartTime) {
              setThinkingStartTime(Date.now());
            }
            // Notify parent that thinking started (stop loader)
            if (onThinkingStart) {
              onThinkingStart();
            }
          } else if (eventType === 'thinking_block_delta' && eventData) {
            // Set thinking start time if not already set
            if (!thinkingStartTime) {
              setThinkingStartTime(Date.now());
              // Notify parent that thinking started (stop loader)
              if (onThinkingStart) {
                onThinkingStart();
              }
            }
            // Handle thinking process
            try {
              const data = JSON.parse(eventData);
              const text = data.delta?.text || '';
              
              if (text) {
                setThinkingContent(prev => {
                  const updated = prev + text;
                  
                  // Update parent with thinking content
                  if (onThinkingUpdate) {
                    onThinkingUpdate(updated);
                  }
                  
                  // Check if thinking section is closing
                  if (text.includes('</pre></div></div>')) {
                    setIsThinkingStreaming(false);
                    setThinkingComplete(true);
                    
                    // Validate thinking content
                    const tempDiv = document.createElement('div');
                    tempDiv.innerHTML = updated;
                    const textContent = tempDiv.textContent || tempDiv.innerText || '';
                    const cleanText = textContent.replace(/\s+/g, ' ').trim();
                    const contentOnly = cleanText.replace('View Thinking Process', '').trim();
                    
                    // If thinking is empty or invalid, clear it
                    if (!contentOnly || contentOnly.length < 5 || 
                        contentOnly === 'Final' || 
                        contentOnly.match(/^Final\s*$/i)) {
                      setIsThinkingStreaming(false);
                      setThinkingComplete(true);
                      // Still notify parent even if thinking is empty
                      if (onAssistantComplete) {
                        onAssistantComplete();
                      }
                      return '';
                    }
                    // Notify parent that thinking is complete
                    if (onAssistantComplete) {
                      onAssistantComplete();
                    }
                  }
                  
                  return updated;
                });
              }
            } catch (error) {
              console.error('Error parsing thinking event data:', error);
            }
          } else if (eventType === 'content_block_delta' && eventData) {
            // Handle response content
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
                      console.log('📊 Script content found, length:', scriptContent.length);
                      const parsedVisuals = JSON.parse(scriptContent);
                      console.log('📊 Parsed visuals:', parsedVisuals);
                      console.log('📊 KPIs count:', parsedVisuals.kpis?.length || 0);
                      console.log('📊 Charts count:', parsedVisuals.charts?.length || 0);
                      setVisualData(parsedVisuals);
                      // Update parent with visual data
                      if (onVisualDataUpdate) {
                        onVisualDataUpdate(parsedVisuals);
                      }
                      console.log('✅ Visual data SET in state');
                    }
                  } catch (error) {
                    console.error('Error parsing visual data:', error);
                  }
                } else {
                  // Accumulate text response (excluding __description__ markers)
                  if (!text.includes('"__description__"')) {
                    completeResponse += text;
                    setInternalFullResponse(completeResponse);
                    
                    // Update parent with response
                    if (onResponseUpdate) {
                      onResponseUpdate(completeResponse);
                    }
                    
                    // Hide loader when first content arrives
                    if (completeResponse && isLoading) {
                      setIsLoading(false);
                    }
                  }
                }
              }
            } catch (error) {
              console.error('Error parsing content event data:', error);
            }
          } else if (eventType === 'content_block_stop') {
            // Content block stopped
            setThinkingComplete(true);
            setIsThinkingStreaming(false);
            if (onAssistantComplete) {
              onAssistantComplete();
            }
          } else if (eventType === 'message_stop') {
            // Message completed
            setThinkingComplete(true);
            setIsThinkingStreaming(false);
            if (onAssistantComplete) {
              onAssistantComplete();
            }
          }
          
          // Try to extract chat_id from response if it's a new conversation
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
      
      // Call streaming complete callback to show history (both questions together)
      if (onStreamingComplete && completeResponse) {
        setTimeout(() => {
          onStreamingComplete();
        }, 100);
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Request was aborted');
      } else {
        console.error('❌ Error calling Insight API:', error);
        const errorMessage = error?.message || 'Error loading response. Please try again.';
        
        // Show more specific error messages
        if (errorMessage.includes('Could not validate credentials') || errorMessage.includes('Authentication failed')) {
          setInternalFullResponse('⚠️ Authentication failed. Please refresh the page and try again. If the problem persists, please log out and log back in.');
        } else if (errorMessage.includes('401')) {
          setInternalFullResponse('⚠️ Session expired. Please refresh the page to re-authenticate.');
        } else {
          setInternalFullResponse(`Error: ${errorMessage}`);
        }
      }
      setIsLoading(false);
      setIsThinkingStreaming(false);
    }
  };

  // Reset thinking state when new question starts
  useEffect(() => {
    if (pendingQuestion) {
      setThinkingStartTime(null);
      setThinkingTimeSeconds(0);
      setThinkingContent('');
      setIsThinkingStreaming(false);
      setThinkingComplete(false);
    }
  }, [pendingQuestion]);

  // Calculate thinking time dynamically
  useEffect(() => {
    if (!thinkingStartTime || thinkingComplete) return;

    const interval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - thinkingStartTime) / 1000);
      setThinkingTimeSeconds(elapsed);
    }, 1000);

    return () => clearInterval(interval);
  }, [thinkingStartTime, thinkingComplete]);

  // Handle pending question - call API immediately (thinking comes from API now)
  useEffect(() => {
    console.log('🔍 Hub useEffect triggered:', { 
      moduleType, 
      pendingQuestion, 
      currentChatId, 
      historyLength: conversationHistory.length 
    });
    
    if (moduleType === 'Hub' && pendingQuestion) {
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
  }, [moduleType, pendingQuestion, currentChatId, conversationHistory.length]);

  // Handle pending question - call API immediately (thinking comes from API now)
  useEffect(() => {
    console.log('🔍 Insight useEffect triggered:', { 
      moduleType, 
      pendingQuestion, 
      currentChatId, 
      historyLength: conversationHistory.length 
    });
    
    if (moduleType === 'Insight' && pendingQuestion) {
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
  }, [moduleType, pendingQuestion, currentChatId, conversationHistory.length]);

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

  // Show loading states for modules (only if no thinking content yet)
  if (moduleType && isLoading && !thinkingContent && !fullResponse) {
    // Show centered loader while waiting for first chunk (Insight style)
    if (moduleType === 'Insight') {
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
          <Box sx={{ fontSize: '16px', fontWeight: 'bold', color: '#555', mt: 2 }}>
            Loading response...
          </Box>
        </Box>
      );
    }
    
    // Show loading indicator while fetching (Hub style)
    if (moduleType === 'Hub') {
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

  // Extract clean thinking text from HTML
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

  return (
    <Box>
      {/* Dynamic Thinking Content - Show first (same design as assistant.tsx) - only when expanded */}
      {moduleType && assistantStepsExpanded && (isThinkingStreaming || hasValidThinking) && (
        <Stack
          direction="column"
          spacing={2}
          sx={{ mb: 3 }}
        >
          {/* Dynamic "Thought for X seconds" */}
          {thinkingTimeSeconds > 0 && (
            <Typography variant="body2" sx={{ color: theme.palette.text.secondary, fontSize: '16px' }}>
              Thought for {thinkingTimeSeconds} {thinkingTimeSeconds === 1 ? 'second' : 'seconds'}
            </Typography>
          )}

          {/* "Reading Location Assets..." when thinking is streaming but no content yet */}
          {isThinkingStreaming && !hasValidThinking && (
            <Typography variant="body2" color="primary.main" sx={{ fontSize: '16px' }}>
              Reading Location Assets...
            </Typography>
          )}

          {/* Thinking content - shown directly (like assistant.tsx) */}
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

      {/* Main Content - Render HTML directly (show as it streams, but thinking is shown first) */}
      {displayContent && (
      <Box 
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
            listStyle: 'none',
            pl: 0,
            mb: 2,
            '& ul': {
              // Nested lists should be indented
              pl: 2,
              mb: 0,
              mt: 0.5,
            },
          },
          '& li': {
            display: 'flex',
            alignItems: 'flex-start',
            mb: 1,
            pl: 1,
            lineHeight: 1.5,
            fontSize: '16px',
            color: theme.palette.text.primary,
            whiteSpace: 'pre-wrap',
            '&:before': {
              content: '"•"',
              color: theme.palette.text.primary,
              fontWeight: 'normal',
              fontSize: '16px',
              mr: 0.5,
              alignSelf: 'flex-start',
            },
            '& ul': {
              // Nested ul inside li should be indented
              pl: 2,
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
            '& tbody tr': {
              transition: 'background-color 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                backgroundColor: 'primary.lightest',
              },
            },
          },
        }}
        dangerouslySetInnerHTML={{ __html: displayContent }}
      />
      )}

      {/* Action Buttons - Commented out for now */}
      {/* {displayContent && (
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
        </Stack>
      )} */}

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

      {/* Render visual data (charts/graphs) for Insight - after text response */}
      {moduleType === 'Insight' && visualData && (
        <Box sx={{ mt: 3, width: '100%' }}>
          <DynamicGraphs visualData={visualData} />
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
    </Box>
  );
};

export default Response;
