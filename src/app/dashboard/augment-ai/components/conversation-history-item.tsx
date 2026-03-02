'use client';

import React from 'react';
import { Box, Divider, Stack, Typography } from '@mui/material';
import QuestionHeader from './question-header';
import AssistantStepsSection from './assistant-steps-section';
import Assistant from './assistant';
import Response from './response';
import SafetyResponse from './safety-response';
import AssetsResponse from './asset-response';
import DynamicGraphs from './dynamic-graphs';

interface ConversationHistoryItemProps {
  item: {
    id: string;
    query: string;
    response: string;
    activeTab: 'response' | 'sources' | 'steps';
    shouldStart: boolean;
    assistantStepsExpanded?: boolean;
    thinkingContent?: string;
    visualData?: any;
    questionExpanded?: boolean;
    showQuestionMore?: boolean;
  };
  toggleOption: string;
  isViewingLoadedHistory: boolean;
  submittedQuery: string;
  fullResponse: string;
  activeTab: 'response' | 'sources' | 'steps';
  safetyResults: any;
  safetyImagePreview: string | null;
  safetyAnalyzedImage: string | null;
  safetyFilename: string | null;
  isProcessingSafety: boolean;
  assetResults: any;
  assetImagePreview: string | null;
  assetAnalyzedImage: string | null;
  assetFilename: string | null;
  isProcessingAsset: boolean;
  onHistoryItemUpdate: (updater: (prev: any[]) => any[]) => void;
  onEditQuestion: (id: string, query: string) => void;
  onRelatedClick: (query: string) => void;
  onStreamingComplete: () => void;
  onStreamingStopped: (wasInAssistantSteps: boolean) => void;
  getCleanThinkingText: (text: string) => string;
  theme: any;
  conversationRef: (el: HTMLDivElement | null) => void;
  historyQuestionTextRef: (el: HTMLDivElement | null) => void;
}

const ConversationHistoryItem: React.FC<ConversationHistoryItemProps> = ({
  item,
  toggleOption,
  isViewingLoadedHistory,
  submittedQuery,
  fullResponse,
  activeTab,
  safetyResults,
  safetyImagePreview,
  safetyAnalyzedImage,
  safetyFilename,
  isProcessingSafety,
  assetResults,
  assetImagePreview,
  assetAnalyzedImage,
  assetFilename,
  isProcessingAsset,
  onHistoryItemUpdate,
  onEditQuestion,
  onRelatedClick,
  onStreamingComplete,
  onStreamingStopped,
  getCleanThinkingText,
  theme,
  conversationRef,
  historyQuestionTextRef,
}) => {
  const isAssistantStepsExpanded = Boolean(item?.assistantStepsExpanded);

  return (
    <Box
      ref={conversationRef}
      sx={{ mb: 4 }}
    >
      {/* Heading */}
      <QuestionHeader
        query={item.query}
        isExpanded={item.questionExpanded ?? false}
        showExpandButton={item.showQuestionMore || (item.query && item.query.length > 100)}
        onToggleExpand={() => {
          onHistoryItemUpdate(prev =>
            prev.map(prevItem =>
              prevItem.id === item.id ? { ...prevItem, questionExpanded: !(prevItem.questionExpanded ?? false) } : prevItem
            )
          );
        }}
        onEdit={() => {
          onEditQuestion(item.id, item.query);
        }}
        onCopy={() => {
          navigator.clipboard.writeText(item.query);
        }}
        theme={theme}
        textRef={historyQuestionTextRef}
      />

      {/* Render response directly like first question */}
      <Divider sx={{ pb: 1, mb: 1, borderColor: theme.palette.grey[300] }} />
      {/* Show Assistant Steps button for history items - Hide when viewing loaded history */}
      {!isViewingLoadedHistory && (
        <AssistantStepsSection
          isExpanded={isAssistantStepsExpanded}
          onToggle={() => {
            // Toggle assistant steps for this history item
            onHistoryItemUpdate(prev =>
              prev.map(prevItem =>
                prevItem.id === item.id
                  ? {
                    ...prevItem,
                    assistantStepsExpanded: !(prevItem?.assistantStepsExpanded ?? false),
                  }
                  : prevItem
              )
            );
          }}
          theme={theme}
        >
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
        </AssistantStepsSection>
      )}
      {toggleOption !== 'Safety' && toggleOption !== 'Asset' && (
        <Response
          fullResponse={item.response}
          shouldStart={item.shouldStart}
          title={item.query}
          onRelatedClick={onRelatedClick}
          onStreamingComplete={onStreamingComplete}
          onStreamingStopped={onStreamingStopped}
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
      {/* Display visual data for Insight and Performance Inbox history items */}
      {item.visualData && (toggleOption === 'Insight' || toggleOption === 'Performance Inbox') && (
        <Box sx={{ mt: 3, width: '100%' }}>
          <DynamicGraphs visualData={item.visualData} />
        </Box>
      )}
    </Box>
  );
};

export default ConversationHistoryItem;

