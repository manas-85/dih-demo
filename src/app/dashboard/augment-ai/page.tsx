'use client';

import { useEffect, useState } from 'react';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import {
  Box,
  Typography,
  Stack,
  OutlinedInput,
  InputAdornment,
  Button,
  IconButton,
  Paper,
  Avatar,
  Badge,
  Tabs,
  Tab,
  Chip,
  Divider,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowUp,
  faBars,
  faCirclePlus,
  faXmark,
  faBell,
  faInfoCircle,
  faMicrophone,
  faArrowRightToArc,
} from '@fortawesome/pro-regular-svg-icons';
import {
  faListCheck,
  faLocationDot,
  faFile,
  faFilter,
  faArrowLeftToArc,
  faArrowRightToBracket,
  faWaveformLines,
} from '@fortawesome/pro-light-svg-icons';
import { faMagnifyingGlass } from '@fortawesome/pro-regular-svg-icons';
import { useDropzone } from 'react-dropzone';
import { useTheme } from '@mui/material/styles';
import { FileDropzone, type File as UploadFile } from 'src/components/file-dropzone';
import NavInfo from 'src/sections/dashboard/augment-ai/nav-info';
import Source from './components/source';
import Assistant from './components/assistant';
import Response from './components/response';
import { Scrollbar } from 'src/components/scrollbar';

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const theme = useTheme();
  const [searchInput, setSearchInput] = useState<string>('');
  const [bannerVisible, setBannerVisible] = useState(true);
  const [files, setFiles] = useState<UploadFile[]>([]);
  const quickActions = [
    { key: 'tasks', label: 'My Tasks', icon: faListCheck },
    { key: 'locations', label: 'Open Locations', icon: faLocationDot },
    { key: 'overdue', label: 'Overdue', icon: faFile },
    { key: 'tickets', label: 'Tickets Status', icon: faFilter },
  ] as const;
  const [viewMode, setViewMode] = useState<'prompt' | 'results'>('prompt');
  const [activeTab, setActiveTab] = useState<'response' | 'sources' | 'steps'>('response');
  const [submittedQuery, setSubmittedQuery] = useState<string>('');
  const [fullResponse, setFullResponse] = useState<string>('');
  const [shouldStartStreaming, setShouldStartStreaming] = useState<boolean>(false);
  const [conversationHistory, setConversationHistory] = useState<
    Array<{ query: string; response: string }>
  >([]);
  const [bottomInput, setBottomInput] = useState<string>('');

  // Sample suggestions - you can customize these
  const suggestions = [
    'What are the key elements that make a video explanation effective and engaging?',
    'Why is it important to consider your target audience when creating a video explanation?',
    'What tools or software can be used to create high-quality video explanations?',
  ];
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

  // Get sidebar state from localStorage
  const [sidebarExpanded, setSidebarExpanded] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('augmentAiSidebarExpanded');
      return stored ? JSON.parse(stored) : true;
    }
    return true;
  });

  // Listen for sidebar state changes from layout
  useEffect(() => {
    const handleSidebarChange = (event: Event) => {
      const customEvent = event as CustomEvent<{ expanded: boolean }>;
      setSidebarExpanded(customEvent.detail.expanded);
    };
    window.addEventListener('augmentAiSidebarToggle', handleSidebarChange);
    return () => {
      window.removeEventListener('augmentAiSidebarToggle', handleSidebarChange);
    };
  }, []);

  // Listen for new chat event to reset to default prompt view
  useEffect(() => {
    const handleNewChat = () => {
      // Reset to default prompt view (lines 183-316)
      setViewMode('prompt');
      setSearchInput('');
      setBottomInput('');
      setFiles([]);
      setSubmittedQuery('');
      setFullResponse('');
      setShouldStartStreaming(false);
      setActiveTab('response');
      setBannerVisible(true);
      setConversationHistory([]);
    };
    window.addEventListener('augmentAiNewChat', handleNewChat);
    return () => {
      window.removeEventListener('augmentAiNewChat', handleNewChat);
    };
  }, []);

  // Toggle sidebar function
  const handleSidebarToggle = () => {
    const newState = !sidebarExpanded;
    setSidebarExpanded(newState);
    localStorage.setItem('augmentAiSidebarExpanded', JSON.stringify(newState));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('augmentAiSidebarToggle', {
          detail: { expanded: newState },
        })
      );
    }
  };

  const { getRootProps, getInputProps } = useDropzone({
    onDrop: (acceptedFiles) => {
      setFiles(acceptedFiles);
    },
    noClick: true,
    noKeyboard: true,
  });

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <IconButton
              onClick={handleSidebarToggle}
              sx={{
                color: theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
              }}
              size="small"
            >
              <FontAwesomeIcon icon={sidebarExpanded ? faArrowLeftToArc : faArrowRightToArc} />
            </IconButton>
          }
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent, sidebarExpanded, theme]);

  return (
    <>
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          height: 'calc(100vh - 180px)',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : '',
          overflow: 'auto',
          minWidth: 0,
        }}
      >
        {/* Main Content */}
        <Stack
          flexGrow={1}
          sx={{
            backgroundColor: theme.palette.mode === 'dark' ? 'neutral.900' : 'grey.100',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: viewMode === 'results' ? 'flex-start' : 'center',
            gap: 4,
            px: 3,
            py: 2,
          }}
          {...getRootProps()}
        >
          <input {...getInputProps()} />

          {viewMode === 'prompt' ? (
            <>
              {/* Main Prompt */}
              <Typography
                variant="h4"
                sx={{
                  color: theme.palette.mode === 'dark' ? 'text.primary' : '#333',
                  fontWeight: 500,
                  mb: 2,
                }}
              >
                What are you working on?
              </Typography>

              {/* Large Input Box */}
              <Box
                sx={{
                  width: '100%',
                  maxWidth: '800px',
                  position: 'relative',
                }}
              >
                <Box
                  sx={{
                    width: '100%',
                    backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                    borderRadius: '16px',
                    border: `1px solid ${
                      theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0'
                    }`,
                    p: 2,
                    position: 'relative',
                    minHeight: searchInput.trim() ? 'auto' : '200px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: searchInput.trim() ? 'flex-start' : 'space-between',
                  }}
                >
                  {/* FileDropzone - only show when not typing */}
                  {!searchInput.trim() && (
                    <FileDropzone
                      files={files}
                      onDrop={(accepted) => setFiles(accepted as unknown as UploadFile[])}
                      maxFiles={10}
                      width="100%"
                      uploaderText="Drag Image or PDF here"
                      accept={{
                        'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp'],
                        'application/pdf': ['.pdf'],
                      }}
                    />
                  )}

                  {/* Ask Anything Input */}
                  <OutlinedInput
                    placeholder="Ask anything"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    fullWidth
                    sx={{
                      '& .MuiOutlinedInput-notchedOutline': {
                        border: 'none',
                      },
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        border: 'none',
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        border: 'none',
                      },
                    }}
                    endAdornment={
                      <InputAdornment position="end">
                        <IconButton
                          size="medium"
                          onClick={() => {
                            const q = searchInput.trim();
                            if (!q) return;
                            setSubmittedQuery(q);
                            setViewMode('results');
                            setActiveTab('response');
                            setFullResponse(fullDemoResponse);
                            setShouldStartStreaming(true);
                          }}
                        >
                          <FontAwesomeIcon
                            icon={searchInput.trim() ? faArrowUp : faWaveformLines}
                            style={{
                              fontSize: '24px',
                              width: searchInput.trim() ? '18px' : '28px',
                              height: searchInput.trim() ? '18px' : '28px',
                              borderRadius: '10px',
                              padding: '8px',
                              color: searchInput.trim()
                                ? theme.palette.common.white
                                : theme.palette.primary.main,
                              backgroundColor: searchInput.trim()
                                ? theme.palette.primary.main
                                : 'transparent',
                            }}
                          />
                        </IconButton>
                      </InputAdornment>
                    }
                  />
                </Box>

                {/* Suggestions - show when typing */}
                {searchInput.trim() && (
                  <Box
                    sx={{
                      width: '100%',
                      mt: 1,
                      backgroundColor:
                        theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                      borderRadius: '16px',
                      border: `1px solid ${
                        theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0'
                      }`,
                      p: 2,
                      boxShadow: theme.shadows[2],
                    }}
                  >
                    <Stack spacing={1}>
                      {suggestions.map((suggestion, index) => (
                        <Box
                          key={index}
                          onClick={() => {
                            setSearchInput(suggestion);
                          }}
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1.5,
                            p: 1.5,
                            borderRadius: '8px',
                            cursor: 'pointer',
                            '&:hover': {
                              backgroundColor:
                                theme.palette.mode === 'dark' ? 'neutral.700' : 'grey.50',
                            },
                          }}
                        >
                          <FontAwesomeIcon
                            icon={faMagnifyingGlass}
                            style={{
                              fontSize: '16px',
                              color:
                                theme.palette.mode === 'dark'
                                  ? 'rgba(255, 255, 255, 0.5)'
                                  : '#9E9E9E',
                            }}
                          />
                          <Typography
                            variant="body2"
                            sx={{
                              color: theme.palette.mode === 'dark' ? 'text.primary' : '#333',
                              fontSize: '14px',
                              flex: 1,
                            }}
                          >
                            {suggestion}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  </Box>
                )}
              </Box>

              {/* Action Buttons */}
              <Stack
                direction="row"
                gap={2}
                flexWrap="wrap"
                justifyContent="center"
              >
                {quickActions.map((action) => (
                  <Button
                    key={action.key}
                    variant="outlined"
                    startIcon={<FontAwesomeIcon icon={action.icon} />}
                    sx={{
                      backgroundColor:
                        theme.palette.mode === 'dark' ? 'rgba(0, 92, 61, 0.08)' : 'common.white',
                      boxShadow: theme.shadows[1],
                      borderColor: theme.palette.success.main,
                      color: theme.palette.success.main,
                      borderRadius: '12px',
                      px: 2,
                      py: 1,
                      textTransform: 'none',
                      '&:hover': {
                        boxShadow: theme.shadows[2],
                        borderColor: theme.palette.success.main,
                        backgroundColor:
                          theme.palette.mode === 'dark'
                            ? 'rgba(16, 185, 129, 0.15)'
                            : 'rgba(16, 185, 129, 0.08)',
                      },
                    }}
                  >
                    {action.label}
                  </Button>
                ))}
              </Stack>
            </>
          ) : (
            <>
              <Stack
                direction="column"
                justifyContent="space-between"
                flexGrow={1}
                height="100%"
                width="100%"
              >
                <Box
                  sx={{
                    width: '100%',
                    maxWidth: '100%',
                    px: 2,
                  }}
                >
                  {/* Heading */}
                  <Typography
                    variant="h5"
                    sx={{ mb: 1, fontWeight: 600, color: theme.palette.text.primary }}
                  >
                    {submittedQuery}
                  </Typography>

                  {/* Tabs */}
                  <Tabs
                    value={activeTab}
                    onChange={(_, newValue) => setActiveTab(newValue as any)}
                    sx={{
                      mb: 2,
                      borderBottom: '1px solid #e6e6e6',
                      '& .MuiTabs-indicator': {
                        backgroundColor: theme.palette.primary.main,
                        height: 2,
                      },
                    }}
                  >
                    <Tab
                      label="Response"
                      value="response"
                      sx={{
                        textTransform: 'none',
                        fontWeight: activeTab === 'response' ? 600 : 400,
                        color:
                          activeTab === 'response'
                            ? theme.palette.text.primary
                            : theme.palette.text.secondary,
                        minWidth: 'auto',
                      }}
                    />
                    <Tab
                      label={
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={1}
                        >
                          <Typography component="span">Sources</Typography>
                          <Chip
                            label="10"
                            size="small"
                            sx={{
                              height: '20px',
                              fontSize: '11px',
                              fontWeight: 500,
                              backgroundColor: theme.palette.primary.main,
                              color: theme.palette.common.white,
                            }}
                          />
                        </Stack>
                      }
                      value="sources"
                      sx={{
                        mx: 3,
                        px: 1,
                        textTransform: 'none',
                        fontWeight: activeTab === 'sources' ? 600 : 400,
                        color:
                          activeTab === 'sources'
                            ? theme.palette.text.primary
                            : theme.palette.text.secondary,
                        minWidth: 'auto',
                      }}
                    />
                    <Tab
                      label="Assistant steps"
                      value="steps"
                      sx={{
                        textTransform: 'none',
                        fontWeight: activeTab === 'steps' ? 600 : 400,
                        color:
                          activeTab === 'steps'
                            ? theme.palette.text.primary
                            : theme.palette.text.secondary,
                        minWidth: 'auto',
                      }}
                    />
                  </Tabs>

                  {/* Tab Content */}
                  {activeTab === 'response' && (
                    <Box>
                      <Scrollbar
                        sx={{
                          maxHeight: 'calc(100vh - 320px)',
                          overflowY: 'auto',
                          overflowX: 'hidden',
                        }}
                      >
                        {/* First response */}
                        <Response
                          fullResponse={fullResponse}
                          shouldStart={shouldStartStreaming}
                          title={submittedQuery}
                        />

                        {/* Additional conversation responses */}
                        {conversationHistory.map((item, index) => (
                          <Box key={index}>
                            <Divider sx={{ my: 4, borderColor: 'neutral.300' }} />
                            <Response
                              fullResponse={item.response}
                              shouldStart={true}
                              title={item.query}
                            />
                          </Box>
                        ))}
                      </Scrollbar>
                    </Box>
                  )}
                  {activeTab === 'sources' && <Source />}
                  {activeTab === 'steps' && <Assistant />}
                </Box>

                {/* Bottom input - sticky */}
                <Box
                  sx={{
                    px: 2,
                    position: 'sticky',
                    bottom: 0,
                    width: '100%',
                    display: 'flex',
                    justifyContent: 'center',
                    pt: 3,
                    pb: 2,
                    zIndex: 10,
                  }}
                >
                  <Box
                    sx={{
                      width: '100%',
                      position: 'relative',
                    }}
                  >
                    <OutlinedInput
                      placeholder="Ask anything"
                      value={bottomInput}
                      onChange={(e) => setBottomInput(e.target.value)}
                      fullWidth
                      sx={{
                        backgroundColor:
                          theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                        borderRadius: '16px',
                        border: `1px solid ${
                          theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0'
                        }`,
                        '& .MuiOutlinedInput-notchedOutline': {
                          border: 'none',
                        },
                      }}
                      endAdornment={
                        <InputAdornment position="end">
                          <IconButton
                            size="medium"
                            onClick={() => {
                              const q = bottomInput.trim();
                              if (!q) return;
                              // Add new response to conversation history
                              setConversationHistory((prev) => [
                                ...prev,
                                { query: q, response: fullDemoResponse },
                              ]);
                              setBottomInput('');
                              setActiveTab('response');
                            }}
                          >
                            <FontAwesomeIcon
                              icon={bottomInput.trim() ? faArrowUp : faWaveformLines}
                              style={{
                                fontSize: '24px',
                                width: bottomInput.trim() ? '18px' : '28px',
                                height: bottomInput.trim() ? '18px' : '28px',
                                borderRadius: '10px',
                                padding: '8px',
                                color: bottomInput.trim()
                                  ? theme.palette.common.white
                                  : theme.palette.primary.main,
                                backgroundColor: bottomInput.trim()
                                  ? theme.palette.primary.main
                                  : 'transparent',
                              }}
                            />
                          </IconButton>
                        </InputAdornment>
                      }
                    />

                    {/* Suggestions - show when typing in bottom input */}
                    {bottomInput.trim() && (
                      <Box
                        sx={{
                          width: '100%',
                          mt: 1,
                          backgroundColor:
                            theme.palette.mode === 'dark' ? 'neutral.800' : 'common.white',
                          borderRadius: '16px',
                          border: `1px solid ${
                            theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.1)' : '#E0E0E0'
                          }`,
                          p: 2,
                          boxShadow: theme.shadows[2],
                          position: 'absolute',
                          bottom: '100%',
                          mb: 1,
                        }}
                      >
                        <Stack spacing={1}>
                          {suggestions.map((suggestion, index) => (
                            <Box
                              key={index}
                              onClick={() => {
                                setBottomInput(suggestion);
                              }}
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 1.5,
                                p: 1.5,
                                borderRadius: '8px',
                                cursor: 'pointer',
                                '&:hover': {
                                  backgroundColor:
                                    theme.palette.mode === 'dark' ? 'neutral.700' : 'grey.50',
                                },
                              }}
                            >
                              <FontAwesomeIcon
                                icon={faMagnifyingGlass}
                                style={{
                                  fontSize: '16px',
                                  color:
                                    theme.palette.mode === 'dark'
                                      ? 'rgba(255, 255, 255, 0.5)'
                                      : '#9E9E9E',
                                }}
                              />
                              <Typography
                                variant="body2"
                                sx={{
                                  color: theme.palette.mode === 'dark' ? 'text.primary' : '#333',
                                  fontSize: '14px',
                                  flex: 1,
                                }}
                              >
                                {suggestion}
                              </Typography>
                            </Box>
                          ))}
                        </Stack>
                      </Box>
                    )}
                  </Box>
                </Box>
              </Stack>
            </>
          )}

          {/* Bottom Banner */}
          {viewMode !== 'results' && bannerVisible && (
            <Paper
              sx={{
                position: 'absolute',
                bottom: 20,
                left: '50%',
                transform: 'translateX(-50%)',
                backgroundColor: theme.palette.mode === 'dark' ? 'info.dark' : '#E3F2FD',
                borderRadius: '8px',
                px: 2,
                py: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                maxWidth: '600px',
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  color: theme.palette.mode === 'dark' ? 'info.light' : '#1976D2',
                  fontSize: '12px',
                }}
              >
                NEW Generate Video Explanations. Click to learn more.
              </Typography>
              <IconButton
                size="small"
                onClick={() => setBannerVisible(false)}
                sx={{ ml: 'auto' }}
              >
                <FontAwesomeIcon
                  icon={faXmark}
                  style={{
                    fontSize: '14px',
                    color: theme.palette.mode === 'dark' ? theme.palette.info.light : '#1976D2',
                  }}
                />
              </IconButton>
            </Paper>
          )}
        </Stack>
      </Box>
    </>
  );
};

export default Page;
