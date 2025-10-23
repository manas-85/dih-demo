'use client';

import { Box, Stack, Typography, Paper, Fab } from '@mui/material';
import { useEffect, useState, useRef } from 'react';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { AIModuleSwitcher } from 'src/components/ai-module-switcher';
import { ChatInterface } from 'src/components/chat/ChatInterface';
import { SuggestedQuestions } from 'src/components/chat/SuggestedQuestions';
import { getJwtToken, generateUUID } from 'src/lib/utils/api-helpers';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowDown } from '@fortawesome/pro-light-svg-icons';

// Suggested questions for Insight mode
const INSIGHT_QUESTIONS = [
  'Which assets are likely to fail in the next six months?',
  'Generate a comprehensive performance report for each installation vendor by year.',
  'Provide comprehensive report on assets for year 2022-2023.',
  'Which teams have installed assets with the highest installer experience across all regions?',
  'Which assets require our attention based on their status and fault date?',
  'Identify installers with the highest number of asset failures',
  'How many assets are currently marked as Inventory, Faulty, RMA, In Transit, Scrap, Consumable?',
];

interface Message {
  role: 'user' | 'assistant';
  content: string;
  visuals?: any;
}

const Page = () => {
  const { setComponent } = useUI<UiContextType>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [currentVisuals, setCurrentVisuals] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showStopButton, setShowStopButton] = useState(false);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const fetchControllerRef = useRef<AbortController | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const stopAutoScrollRef = useRef(false);

  useEffect(() => {
    setComponent(<NavInfo title='Augment Insight' showProjectInfo={false} />);
  }, [setComponent]);

  // Auto-scroll logic
  useEffect(() => {
    const handleUserScroll = () => {
      const container = chatContainerRef.current;
      if (container) {
        const isAtBottom = container.scrollHeight - container.scrollTop <= container.clientHeight + 100;
        if (!isAtBottom) {
          stopAutoScrollRef.current = true;
          setShowScrollToBottom(true);
        } else {
          setShowScrollToBottom(false);
        }
      }
    };

    const container = chatContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleUserScroll, { passive: true });
    }

    return () => {
      if (container) {
        container.removeEventListener('scroll', handleUserScroll);
      }
    };
  }, []);

  // Auto-scroll when new content arrives
  useEffect(() => {
    if (chatContainerRef.current && !stopAutoScrollRef.current && (isLoading || currentAnswer)) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [currentAnswer, currentVisuals, isLoading]);

  const handleScrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
    stopAutoScrollRef.current = false;
    setShowScrollToBottom(false);
  };

  const handleSubmit = async (message: string) => {
    if (!message.trim()) return;

    // Add user message
    setMessages(prev => [...prev, { role: 'user', content: message }]);
    setCurrentAnswer('');
    setCurrentVisuals(null);
    setIsLoading(true);
    setShowStopButton(true);
    stopAutoScrollRef.current = false;

    // Create abort controller
    const controller = new AbortController();
    fetchControllerRef.current = controller;

    // Get or create chat ID
    const chat_id = activeChatId || generateUUID();
    if (!activeChatId) {
      setActiveChatId(chat_id);
    }

    const jwtToken = getJwtToken();
    const apiUrl = 'https://platform.augmentgroup.ai/m2/query';


    const history_context =
      messages.length > 0
        ? {
            title: messages[0].content,
            messages: messages.map(item => ({
              question: item.role === 'user' ? item.content : '',
              response: item.role === 'assistant' ? item.content : '',
              visuals: item.visuals,
              timestamp: new Date().toISOString(),
            })),
          }
        : null;

    const requestBody = {
      message: message,
      chat_id: chat_id,
      history_context,
      is_follow_up: !!activeChatId,
      timestamp: new Date().toISOString(),
      description_enabled: true, // Pro+ enabled
    };

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${jwtToken}`,
        },
        credentials: 'include',
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      if (!response.ok) {
        if (response.status === 429) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Daily message limit reached.');
        }
        throw new Error('Failed to fetch response');
      }

      // Stream the response
      const reader = response.body?.getReader();
      const decoder = new TextDecoder('utf-8');
      let completeResponse = '';
      let hasVisuals = false;

      if (!reader) throw new Error('No reader available');

      while (true) {
        if (controller.signal.aborted) {
          console.log('Fetch was aborted');
          break;
        }

        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        if (chunk !== '') {
          setShowStopButton(true);
          setIsLoading(false);
        }

        // Check for visual data in script tags
        if (chunk.includes('<script')) {
          hasVisuals = true;
          try {
            const scriptRegex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
            let match;

            while ((match = scriptRegex.exec(chunk)) !== null) {
              const scriptContent = match[1].trim();
              const visualData = JSON.parse(scriptContent);
              setCurrentVisuals(visualData);
            }
          } catch (error) {
            console.error('Error parsing visual data:', error);
          }
        } else {
          if (!chunk.includes('"__description__"')) {
            completeResponse += chunk;
            setCurrentAnswer(completeResponse);
          }
        }
      }

      // Parse usage data if present
      if (completeResponse.includes('<usage_data>')) {
        const usageMatch = completeResponse.match(/<usage_data>([\s\S]*?)<\/usage_data>/);
        if (usageMatch) {
          completeResponse = completeResponse.replace(/<usage_data>[\s\S]*?<\/usage_data>/, '');
          setCurrentAnswer(completeResponse);
        }
      }

      // Add complete response to messages
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: completeResponse,
          visuals: currentVisuals,
        },
      ]);

      setCurrentAnswer('');
      setCurrentVisuals(null);
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Error:', error);
        setMessages(prev => [
          ...prev,
          {
            role: 'assistant',
            content: `Error: ${error.message}`,
          },
        ]);
      }
    } finally {
      setIsLoading(false);
      setShowStopButton(false);
      fetchControllerRef.current = null;
    }
  };

  const handleStop = () => {
    if (fetchControllerRef.current) {
      fetchControllerRef.current.abort();
      setIsLoading(false);
      setShowStopButton(false);
    }
  };

  const handleQuestionSelect = (question: string) => {
    handleSubmit(question);
  };

  const hasMessages = messages.length > 0 || currentAnswer;

  return (
    <Box component='main' sx={{ flexGrow: 1, py: 3, px: 3, height: 'calc(100vh - 100px)', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* Module Switcher */}
      <Box sx={{ position: 'absolute', top: 20, left: 20, zIndex: 1000 }}>
        <AIModuleSwitcher />
      </Box>
      {!hasMessages ? (
        // Initial screen with suggested questions
        <Stack spacing={3} sx={{ maxWidth: '900px', margin: '0 auto', width: '100%' }}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography variant='h4' gutterBottom>
              🔍 Augment Insight
            </Typography>
            <Typography variant='body1' color='text.secondary'>
              AI-powered analytics and insights dashboard
            </Typography>
          </Box>

          <ChatInterface onSubmit={handleSubmit} isLoading={isLoading} placeholder='Ask about your data insights...' />

          <SuggestedQuestions questions={INSIGHT_QUESTIONS} onSelect={handleQuestionSelect} />
        </Stack>
      ) : (
        // Chat conversation view
        <Stack spacing={2} sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative' }}>
          {/* Messages area */}
          <Box ref={chatContainerRef} sx={{ flex: 1, overflowY: 'auto', mb: 2 }}>
            <Stack spacing={3} sx={{ maxWidth: '900px', margin: '0 auto', width: '100%' }}>
              {messages.map((msg, index) => (
                <Box key={index}>
                  <Paper
                    sx={{
                      p: 2,
                      bgcolor: msg.role === 'user' ? 'primary.main' : 'background.paper',
                      color: msg.role === 'user' ? 'primary.contrastText' : 'text.primary',
                      ml: msg.role === 'user' ? 'auto' : 0,
                      mr: msg.role === 'user' ? 0 : 'auto',
                      maxWidth: '80%',
                    }}
                  >
                    <div dangerouslySetInnerHTML={{ __html: msg.content }} />
                  </Paper>

                  {/* Display visuals if available */}
                  {msg.visuals && (
                    <Box sx={{ mt: 2 }}>
                      {/* TODO: Replace with your Graph2 component */}
                      <Paper sx={{ p: 2 }}>
                        <Typography variant='caption' color='text.secondary'>
                          Visual data available (integrate your Graph2 component here)
                        </Typography>
                        <pre style={{ fontSize: '10px', overflow: 'auto' }}>{JSON.stringify(msg.visuals, null, 2).substring(0, 200)}...</pre>
                      </Paper>
                    </Box>
                  )}
                </Box>
              ))}

              {/* Current streaming answer */}
              {currentAnswer && (
                <Paper sx={{ p: 2, maxWidth: '80%' }}>
                  <div dangerouslySetInnerHTML={{ __html: currentAnswer }} />
                </Paper>
              )}

              {/* Current visuals */}
              {currentVisuals && (
                <Box sx={{ mt: 2 }}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant='caption' color='text.secondary'>
                      Visual data (integrate your Graph2 component here)
                    </Typography>
                    <pre style={{ fontSize: '10px', overflow: 'auto' }}>{JSON.stringify(currentVisuals, null, 2).substring(0, 200)}...</pre>
                  </Paper>
                </Box>
              )}

              {isLoading && !currentAnswer && (
                <Paper sx={{ p: 2, maxWidth: '80%' }}>
                  <Typography variant='body2' color='text.secondary'>
                    Analyzing your data...
                  </Typography>
                </Paper>
              )}
            </Stack>
          </Box>

          {/* Scroll to bottom button */}
          {showScrollToBottom && (
            <Fab
              color='primary'
              size='small'
              onClick={handleScrollToBottom}
              sx={{
                position: 'absolute',
                bottom: '80px',
                right: '20px',
                zIndex: 1000,
                backgroundColor: '#820263',
              }}
            >
              <FontAwesomeIcon icon={faArrowDown} />
            </Fab>
          )}

          {/* Fixed input at bottom */}
          <Box sx={{ borderTop: 1, borderColor: 'divider', pt: 2, maxWidth: '900px', margin: '0 auto', width: '100%' }}>
            <ChatInterface
              onSubmit={handleSubmit}
              isLoading={isLoading}
              placeholder='Ask a follow-up question...'
              showStopButton={showStopButton}
              onStop={handleStop}
            />
          </Box>
        </Stack>
      )}
    </Box>
  );
};

export default Page;
