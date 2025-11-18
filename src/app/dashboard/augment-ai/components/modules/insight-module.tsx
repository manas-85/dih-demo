'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Box, CircularProgress } from '@mui/material';
import Response from '../response';
import DynamicGraphs from '../dynamic-graphs';
import { augmentAiApi } from '@/app/api/augment-ai';

interface InsightModuleProps {
  submittedQuery: string;
  currentChatId: string | null;
  conversationHistory: any[];
  conversationContext: any[];
  pendingQuestion: string | null;
  assistantStepsDone: boolean;
  onChatIdUpdate: (chatId: string) => void;
  onContextUpdate: (context: any[]) => void;
  onAssistantComplete: () => void;
  onPendingQuestionClear: () => void;
}

const InsightModule: React.FC<InsightModuleProps> = ({
  submittedQuery,
  currentChatId,
  conversationHistory,
  conversationContext,
  pendingQuestion,
  assistantStepsDone,
  onChatIdUpdate,
  onContextUpdate,
  onAssistantComplete,
  onPendingQuestionClear,
}) => {
  const [fullResponse, setFullResponse] = useState<string>('');
  const [visualData, setVisualData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  const fetchControllerRef = useRef<AbortController | null>(null);

  // Function to handle Insight API streaming with chat_id management
  const handleInsightQuery = async (question: string, isFollowUp: boolean = false) => {
    try {
      setFullResponse('');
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
      if (!currentChatId) {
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
            setFullResponse(completeResponse);
          }
        }

        // Try to extract chat_id from the response if it's a new conversation
        if (!isActualFollowUp && !extractedChatId && completeResponse) {
          const chatIdMatch = completeResponse.match(/"chat_id":\s*"([^"]+)"/);
          if (chatIdMatch) {
            extractedChatId = chatIdMatch[1];
            onChatIdUpdate(extractedChatId);
            console.log('✅ New chat_id extracted:', extractedChatId);
          }
        }
      }

      // Parse and remove usage data if present
      if (completeResponse.includes('<usage_data>')) {
        const usageMatch = completeResponse.match(/<usage_data>([\s\S]*?)<\/usage_data>/);
        if (usageMatch) {
          completeResponse = completeResponse.replace(/<usage_data>[\s\S]*?<\/usage_data>/, '');
          setFullResponse(completeResponse);
        }
      }

      // Update conversation context for future follow-ups
      const updatedContext = [
        ...conversationContext,
        { role: 'user', content: question },
        { role: 'assistant', content: completeResponse, visuals: visualData },
      ];
      onContextUpdate(updatedContext);

      console.log('✅ Insight API response complete');
      console.log('📝 Conversation context updated:', updatedContext.length, 'messages');
    } catch (error: any) {
      if (error.name === 'AbortError') {
        console.log('Request was aborted');
      } else {
        console.error('❌ Error calling Insight API:', error);
        setFullResponse('Error loading response. Please try again.');
      }
      setIsLoading(false);
    }
  };

  // Generate UUID for new chats
  const generateUUID = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  };

  // Handle pending question when assistant steps complete
  useEffect(() => {
    if (assistantStepsDone && pendingQuestion) {
      const isFollowUp = currentChatId !== null && conversationHistory.length > 0;
      console.log('📊 Calling Insight API:', {
        question: pendingQuestion,
        isFollowUp,
        chat_id: currentChatId,
        history_length: conversationHistory.length,
      });
      handleInsightQuery(pendingQuestion, isFollowUp);
      onPendingQuestionClear();
    }
  }, [assistantStepsDone, pendingQuestion]);

  return (
    <Box>
      {/* Show centered loader while waiting for first chunk */}
      {isLoading && !fullResponse && (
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
      )}

      {/* Render text response */}
      {fullResponse && (
        <Response
          fullResponse={fullResponse}
          shouldStart={true}
          title={submittedQuery}
          onStreamingComplete={() => {
            console.log('📝 Insight response streaming complete');
          }}
        />
      )}

      {/* Render visual data (charts/graphs) */}
      {visualData && (
        <Box sx={{ mt: 3, width: '100%' }}>
          <DynamicGraphs visualData={visualData} />
        </Box>
      )}
      
      
    </Box>
  );
};

export default InsightModule;

