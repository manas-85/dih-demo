'use client';

import React, { useState, useEffect } from 'react';
import { Box, CircularProgress } from '@mui/material';
import Response from '../response';
import Assistant from '../assistant';
import { augmentAiApi } from 'src/app/api/augment-ai';

interface HubModuleProps {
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

const HubModule: React.FC<HubModuleProps> = ({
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
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Function to handle Hub API streaming with chat_id management
  const handleHubQuery = async (question: string, isFollowUp: boolean = false) => {
    try {
      setFullResponse('');
      setIsLoading(true);

      // Determine if this is a follow-up question
      const isActualFollowUp = isFollowUp || (currentChatId !== null && conversationHistory.length > 0);

      const response = await augmentAiApi.askHub({
        question: question,
        chat_id: isActualFollowUp ? (currentChatId ?? undefined) : undefined,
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
              onChatIdUpdate(extractedChatId);
            }
          }

          setFullResponse(accumulatedText);
        }
      }

      // Update conversation context for future follow-ups
      const updatedContext = [
        ...conversationContext,
        { role: 'user', content: question },
        { role: 'assistant', content: accumulatedText },
      ];
      onContextUpdate(updatedContext);

    } catch (error) {
      setFullResponse('Error loading response. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle pending question when assistant steps complete
  useEffect(() => {
    if (assistantStepsDone && pendingQuestion) {
      const isFollowUp = currentChatId !== null && conversationHistory.length > 0;
      handleHubQuery(pendingQuestion, isFollowUp);
      onPendingQuestionClear();
    }
  }, [assistantStepsDone, pendingQuestion]);

  return (
    <Box>
      {/* Show loading indicator while fetching */}
      {isLoading && !fullResponse && (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 4 }}>
          <CircularProgress size={40} />
        </Box>
      )}

      {/* Render response */}
      <Response
        fullResponse={fullResponse}
        shouldStart={true}
        title={submittedQuery}
        onStreamingComplete={() => {}}
      />
    </Box>
  );
};

export default HubModule;

