'use client';

import React, { useState, useEffect } from 'react';
import { Box, CircularProgress } from '@mui/material';
import Response from '../response';
import Assistant from '../assistant';

interface InsightModuleProps {
  submittedQuery: string;
  pendingQuestion: string | null;
  assistantStepsDone: boolean;
  onAssistantComplete: () => void;
  onPendingQuestionClear: () => void;
}

const InsightModule: React.FC<InsightModuleProps> = ({
  submittedQuery,
  pendingQuestion,
  assistantStepsDone,
  onAssistantComplete,
  onPendingQuestionClear,
}) => {
  const [fullResponse, setFullResponse] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Static demo response for Insight module (temporary)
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

  // Function to handle Insight query (STATIC DATA FOR NOW - TO BE IMPLEMENTED)
  const handleInsightQuery = async (question: string) => {
    try {
      setFullResponse('');
      setIsLoading(true);
      console.log('📊 Insight Module (Static Data):', { question });
      
      // Show static demo response for Insight
      // TODO: Replace with actual Insight API call when ready
      await new Promise(resolve => setTimeout(resolve, 500)); // Simulate delay
      setFullResponse(fullDemoResponse);
      
      console.log('✅ Insight static response loaded');
    } catch (error) {
      console.error('❌ Error in Insight module:', error);
      setFullResponse('Error loading response. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle pending question when assistant steps complete
  useEffect(() => {
    if (assistantStepsDone && pendingQuestion) {
      console.log('📊 Calling Insight Module (Static):', { 
        question: pendingQuestion 
      });
      handleInsightQuery(pendingQuestion);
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
        onStreamingComplete={() => {
          console.log('📝 Insight response streaming complete');
        }}
      />
    </Box>
  );
};

export default InsightModule;

