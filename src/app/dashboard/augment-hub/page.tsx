'use client';
//  This is the file not in use ( it was just for testing the API integration )
import { Box, Stack, Typography, Paper, Grid, Card, CardContent, Fab } from '@mui/material';
import { useEffect, useState, useRef } from 'react';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { AIModuleSwitcher } from 'src/components/ai-module-switcher';
import SvgIcon from '@mui/material/SvgIcon';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faNetworkWired, faServer, faCloud, faPlugCircleBolt, faArrowDown } from '@fortawesome/pro-light-svg-icons';
import { ChatInterface } from 'src/components/chat/ChatInterface';
import { SuggestedQuestions } from 'src/components/chat/SuggestedQuestions';
import { getJwtToken, generateUUID, getUserDataFromCookie } from 'src/lib/utils/api-helpers';

// Suggested questions for Hub mode
const HUB_QUESTIONS = [
  'How do I configure asset categories within the platform?',
  'How do I add part definitions to asset records?',
  'What are the steps to manage and configure asset statuses?',
  'How can I create and assign tasks in the Task Management system?',
  'How do I track task statuses, approvals, and manage task details?',
  'What are the steps to create a new work order?',
];

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const Page = () => {
  const { setComponent } = useUI<UiContextType>();
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showStopButton, setShowStopButton] = useState(false);
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const fetchControllerRef = useRef<AbortController | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const stopAutoScrollRef = useRef(false);

  useEffect(() => {
    setComponent(<NavInfo title='Augment Hub' showProjectInfo={false} />);
  }, [setComponent]);

  // Auto-scroll logic (same as Insight)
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

  useEffect(() => {
    if (chatContainerRef.current && !stopAutoScrollRef.current && (isLoading || currentAnswer)) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [currentAnswer, isLoading]);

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

    setMessages(prev => [...prev, { role: 'user', content: message }]);
    setCurrentAnswer('');
    setIsLoading(true);
    setShowStopButton(true);
    stopAutoScrollRef.current = false;

    const controller = new AbortController();
    fetchControllerRef.current = controller;

    const chat_id = activeChatId || generateUUID();
    if (!activeChatId) {
      setActiveChatId(chat_id);
    }

    const jwtToken = getJwtToken();
    const userData = getUserDataFromCookie();

    
    let apiUrl = 'http://localhost:5000/m1/ask';
    //let apiUrl = process.env.NEXT_PUBLIC_AUGMENT_CHATBOT_URL;
    console.log('********* apiUrl *********', process.env.NEXT_PUBLIC_AUGMENT_CHATBOT_URL);
    //let apiUrl = 'https://platform.augmentgroup.ai/m1/ask';
    if (userData?.email === 'pg@getfieldforce.com' || userData?.email === 'pg@augmentgroup.ai') {
      apiUrl = 'http://localhost:5000/m1_pg/ask';
    } else if (userData?.email === 'ina@getfieldforce.com' || userData?.email === 'ina@augmentgroup.ai') {
      apiUrl = 'http://localhost:5000/m1_ina/ask';
    } else if (userData?.email === 'ag.demo@getfieldforce.com' || userData?.email === 'ag.demo@augmentgroup.ai') {
      apiUrl = 'http://localhost:5000/m1_ag/ask';
    }

    const history_context =
      messages.length > 0
        ? {
            title: messages[0].content,
            messages: messages.map(item => ({
              question: item.role === 'user' ? item.content : '',
              response: item.role === 'assistant' ? item.content : '',
              timestamp: new Date().toISOString(),
            })),
          }
        : null;

    const requestBody = {
      question: message, // Hub uses 'question' instead of 'message'
      chat_id: chat_id,
      history_context,
      is_follow_up: !!activeChatId,
      description_enabled: true,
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
        throw new Error('Failed to fetch response');
      }

      // Stream the response
      const reader = response.body?.getReader();
      const decoder = new TextDecoder('utf-8');
      let completeResponse = '';

      if (!reader) throw new Error('No reader available');

      while (true) {
        if (controller.signal.aborted) {
          break;
        }

        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        if (chunk !== '') {
          setShowStopButton(true);
          setIsLoading(false);
          completeResponse += chunk;
          setCurrentAnswer(completeResponse);
        }
      }

      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: completeResponse,
        },
      ]);

      setCurrentAnswer('');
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
        // Initial screen with status cards and suggested questions
        <Stack spacing={3} sx={{ maxWidth: '1000px', margin: '0 auto', width: '100%' }}>
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <Typography variant='h4' gutterBottom>
              🔗 Augment Hub
            </Typography>
            <Typography variant='body1' color='text.secondary'>
              Central integration and connectivity hub
            </Typography>
          </Box>

          {/* Status Cards */}
          {/* <Grid container spacing={2} sx={{ mb: 2 }}>
            <Grid item xs={12} md={6} lg={3}>
              <Card sx={{ bgcolor: 'primary.main', color: 'white' }}>
                <CardContent>
                  <Stack spacing={1} alignItems='center'>
                    <SvgIcon fontSize='large' sx={{ color: 'white' }}>
                      <FontAwesomeIcon icon={faNetworkWired} />
                    </SvgIcon>
                    <Typography variant='h6'>Connections</Typography>
                    <Typography variant='h3'>28</Typography>
                    <Typography variant='body2' sx={{ opacity: 0.8 }}>
                      Active systems
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6} lg={3}>
              <Card sx={{ bgcolor: 'success.main', color: 'white' }}>
                <CardContent>
                  <Stack spacing={1} alignItems='center'>
                    <SvgIcon fontSize='large' sx={{ color: 'white' }}>
                      <FontAwesomeIcon icon={faServer} />
                    </SvgIcon>
                    <Typography variant='h6'>API Endpoints</Typography>
                    <Typography variant='h3'>145</Typography>
                    <Typography variant='body2' sx={{ opacity: 0.8 }}>
                      Available
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6} lg={3}>
              <Card sx={{ bgcolor: 'warning.main', color: 'white' }}>
                <CardContent>
                  <Stack spacing={1} alignItems='center'>
                    <SvgIcon fontSize='large' sx={{ color: 'white' }}>
                      <FontAwesomeIcon icon={faCloud} />
                    </SvgIcon>
                    <Typography variant='h6'>Cloud Services</Typography>
                    <Typography variant='h3'>12</Typography>
                    <Typography variant='body2' sx={{ opacity: 0.8 }}>
                      Integrated
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6} lg={3}>
              <Card sx={{ bgcolor: 'info.main', color: 'white' }}>
                <CardContent>
                  <Stack spacing={1} alignItems='center'>
                    <SvgIcon fontSize='large' sx={{ color: 'white' }}>
                      <FontAwesomeIcon icon={faPlugCircleBolt} />
                    </SvgIcon>
                    <Typography variant='h6'>Integrations</Typography>
                    <Typography variant='h3'>34</Typography>
                    <Typography variant='body2' sx={{ opacity: 0.8 }}>
                      Active
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid> */}

          <ChatInterface onSubmit={handleSubmit} isLoading={isLoading} placeholder='Ask about platform features...' />

          <SuggestedQuestions questions={HUB_QUESTIONS} onSelect={handleQuestionSelect} />
        </Stack>
      ) : (
        // Chat conversation view
        <Stack spacing={2} sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative' }}>
          <Box ref={chatContainerRef} sx={{ flex: 1, overflowY: 'auto', mb: 2 }}>
            <Stack spacing={3} sx={{ maxWidth: '900px', margin: '0 auto', width: '100%' }}>
              {messages.map((msg, index) => (
                <Paper
                  key={index}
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
              ))}

              {currentAnswer && (
                <Paper sx={{ p: 2, maxWidth: '80%' }}>
                  <div dangerouslySetInnerHTML={{ __html: currentAnswer }} />
                </Paper>
              )}

              {isLoading && !currentAnswer && (
                <Paper sx={{ p: 2, maxWidth: '80%' }}>
                  <Typography variant='body2' color='text.secondary'>
                    Finding answer in documentation...
                  </Typography>
                </Paper>
              )}
            </Stack>
          </Box>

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
