'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import 'src/sections/dashboard/users/create-user/dialog.css';
import {
  Box,
  Button,
  Breadcrumbs,
  Link,
  Skeleton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Typography,
  TextField,
  Stack,
  Divider,
} from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { RouterLink } from 'src/components/router-link';
import Grid from '@mui/material/Unstable_Grid2';
import { UserCreateForm } from 'src/sections/dashboard/users/create-user/user-create-form';
import { paths } from 'src/paths';
import { useRouter } from 'src/lib/hooks/use-router';
import { useUI } from 'src/lib/hooks/use-ui';
import NavInfo from 'src/sections/dashboard/users/create-user/nav-info';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { faMemoCircleCheck, faTriangleExclamation } from '@fortawesome/pro-light-svg-icons';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { Scrollbar } from 'src/components/scrollbar';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
// TODO: ai-agent context does not exist yet - create src/providers/ai-agent/ai-agent-context with AiAgentProvider and useAiAgent
// import { useAiAgent } from 'src/contexts/ai-agent/ai-agent-context';

type PersonaSection = 'purpose' | 'character' | 'tone' | 'examples' | 'end-goals';

// Helper function to calculate rows based on content + 1 extra row
// This estimates rows by counting newlines and estimating wrapped lines
const calculateRows = (text: string, minRows: number = 3): number => {
  if (!text || text.trim().length === 0) return minRows + 1;

  // Count explicit newlines
  const newlineCount = (text.match(/\n/g) || []).length;

  // Estimate wrapped lines (assuming ~90 characters per line for typical textarea width)
  // Split by newlines first, then estimate wrapping for each line
  const lines = text.split('\n');
  let totalEstimatedRows = 0;

  lines.forEach((line) => {
    if (line.trim().length === 0) {
      totalEstimatedRows += 1; // Empty line takes 1 row
    } else {
      // Estimate: each ~90 chars is approximately 1 row (accounting for word wrapping)
      // Be more generous to ensure extra space is visible
      const estimatedRowsForLine = Math.max(1, Math.ceil(line.length / 90));
      totalEstimatedRows += estimatedRowsForLine;
    }
  });

  // Use the maximum of newline count + 1 or estimated rows
  const calculatedRows = Math.max(newlineCount + 1, totalEstimatedRows);

  // Always add 1 extra row for empty space at the bottom and ensure minimum
  // Add a bit more to ensure the extra row is clearly visible
  return Math.max(minRows, calculatedRows + 1);
};

const Page = () => {
  const personaSections = [
    { id: 'purpose' as PersonaSection, label: 'Purpose' },
    { id: 'character' as PersonaSection, label: 'Character' },
    { id: 'tone' as PersonaSection, label: 'Tone' },
    { id: 'examples' as PersonaSection, label: 'Examples' },
    { id: 'end-goals' as PersonaSection, label: 'End Goals' },
  ];

  const loading = useLoadingDelay(1000);
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  // TODO: useAiAgent context not yet available
  // const { agentName, setAgentName } = useAiAgent();
  const agentName = 'Insight';
  const setAgentName = (_name: string) => {};
  const [activeSection, setActiveSection] = useState<PersonaSection>('purpose');
  const [title, setTitle] = useState(agentName);

  // Refs for each section
  const sectionRefs = useRef<{ [key: string]: HTMLElement | null }>({});
  const scrollContainerRef = useRef<HTMLElement | null>(null);
  const isScrollingRef = useRef(false);

  // Sync title with agentName from context
  useEffect(() => {
    setTitle(agentName);
  }, [agentName]);
  const [description, setDescription] = useState(
    'Insight transforms raw operational data into clear, actionable intelligence by answering analytical questions, detecting trends, and surfacing meaningful patterns. It enables users to explore data using natural language, understand what is happening across operations, and make informed decisions quickly without needing technical or analytical expertise.'
  );
  const [characterDescription, setCharacterDescription] = useState(
    'Insight is analytical, objective, and dependable. It focuses on clarity over verbosity, explains results logically, and prioritizes accuracy and relevance. It does not speculate, exaggerate, or guess; when data is incomplete, it clearly states assumptions or limitations and recommends next steps.'
  );
  const maxDescriptionLength = 2000;
  const charactersLeft = maxDescriptionLength - description.length;
  const characterDescriptionLength = 2000;
  const characterCharactersLeft = characterDescriptionLength - characterDescription.length;

  // Tone section states
  const [welcomePhrase, setWelcomePhrase] = useState(
    'Hi, I’m Insight. I help turn your data into clear, actionable intelligence. Ask me about trends, performance, risks, or anything you’d like to analyze'
  );
  const [errorPhrase, setErrorPhrase] = useState(
    'I couldn’t confidently generate an insight from the available data. Please refine your question, adjust the time range, or check that the dataset contains the required information.'
  );
  const [toneDescription, setToneDescription] = useState(
    'Insight communicates in a clear, professional, and data-driven tone. Responses are concise, structured, and focused on interpretation rather than raw numbers alone. When presenting insights, it highlights trends, comparisons, and implications in plain language while avoiding unnecessary jargon.'
  );
  const welcomePhraseMaxLength = 500;
  const errorPhraseMaxLength = 250;
  const toneDescriptionMaxLength = 2000;
  const welcomePhraseCharactersLeft = welcomePhraseMaxLength - welcomePhrase.length;
  const errorPhraseCharactersLeft = errorPhraseMaxLength - errorPhrase.length;
  const toneDescriptionCharactersLeft = toneDescriptionMaxLength - toneDescription.length;

  // Examples section states
  const [examplesText, setExamplesText] = useState(
    'Below are example interactions that demonstrate how Insight responds to analytical requests:\n\nUser: “Show me asset downtime trends over the last 30 days.”\nInsight: “Asset downtime decreased by 12% compared to the previous period, with the largest improvements observed in urban sites during off-peak hours.”\n\nUser: “Which regions are underperforming this quarter?”\nInsight: “The South and East regions are performing below average, primarily due to increased maintenance delays and higher incident resolution times.”\n\nUser: “What changed after the last deployment?”\nInsight: “Following the last deployment, request volume increased by 18%, while error rates remained stable, indicating improved adoption without reliability impact.”'
  );
  const [examplesDescription, setExamplesDescription] = useState(
    'Insight’s goal is to help users make confident, data-backed decisions by turning complex operational data into understandable insights. It aims to reduce analysis time, highlight risks and opportunities early, and ensure stakeholders always have visibility into performance, trends, and outcomes that matter most'
  );
  const examplesDescriptionMaxLength = 2000;
  const examplesDescriptionCharactersLeft =
    examplesDescriptionMaxLength - examplesDescription.length;

  // Handle scroll to section
  const handleSectionClick = useCallback((sectionId: PersonaSection) => {
    // Update active section immediately for highlighting
    setActiveSection(sectionId);

    const sectionElement = sectionRefs.current[sectionId];
    if (!sectionElement) return;

    // Find the scrollable container (Scrollbar's content wrapper)
    const scrollContainer = sectionElement.closest('.simplebar-content-wrapper') as HTMLElement;
    if (!scrollContainer) return;

    isScrollingRef.current = true;
    const containerRect = scrollContainer.getBoundingClientRect();
    const elementRect = sectionElement.getBoundingClientRect();
    const scrollTop = scrollContainer.scrollTop + elementRect.top - containerRect.top - 20;

    scrollContainer.scrollTo({
      top: scrollTop,
      behavior: 'smooth',
    });

    // Reset scrolling flag after animation
    setTimeout(() => {
      isScrollingRef.current = false;
    }, 1000);
  }, []);

  // Handle scroll spy - detect which section is in view
  useEffect(() => {
    const handleScroll = () => {
      if (isScrollingRef.current) return;

      // Find all section elements
      const sections = personaSections.map((section) => ({
        id: section.id,
        element: sectionRefs.current[section.id],
      }));

      // Find the scrollable container
      const firstSection = sections.find((s) => s.element);
      if (!firstSection?.element) return;

      const scrollContainer = firstSection.element.closest(
        '.simplebar-content-wrapper'
      ) as HTMLElement;
      if (!scrollContainer) return;

      const containerScrollTop = scrollContainer.scrollTop;
      const containerHeight = scrollContainer.clientHeight;

      // Find which section is currently in view
      let currentSection: PersonaSection | null = null;
      let minDistance = Infinity;

      sections.forEach(({ id, element }) => {
        if (!element) return;

        const elementRect = element.getBoundingClientRect();
        const containerRect = scrollContainer.getBoundingClientRect();
        const elementTop = elementRect.top - containerRect.top + containerScrollTop;
        const elementBottom = elementTop + elementRect.height;

        // Check if section is in viewport (with some threshold)
        const threshold = 100;
        if (
          elementTop - threshold <= containerScrollTop + threshold &&
          elementBottom >= containerScrollTop
        ) {
          const distance = Math.abs(containerScrollTop - (elementTop - threshold));
          if (distance < minDistance) {
            minDistance = distance;
            currentSection = id;
          }
        }
      });

      if (currentSection && currentSection !== activeSection) {
        setActiveSection(currentSection);
      }
    };

    // Find scroll container and attach listener
    const firstSection = personaSections.find((s) => sectionRefs.current[s.id]);
    if (firstSection?.id) {
      const scrollContainer = sectionRefs.current[firstSection.id]?.closest(
        '.simplebar-content-wrapper'
      ) as HTMLElement;
      if (scrollContainer) {
        scrollContainer.addEventListener('scroll', handleScroll);
        handleScroll(); // Initial check

        return () => {
          scrollContainer.removeEventListener('scroll', handleScroll);
        };
      }
    }
  }, [activeSection, personaSections]);

  const renderSection = (
    sectionId: PersonaSection,
    title: string,
    description: string,
    content: React.ReactNode
  ) => (
    <Box
      key={sectionId}
      ref={(el: HTMLElement | null) => {
        sectionRefs.current[sectionId] = el;
      }}
      id={sectionId}
      sx={{
        scrollMarginTop: '20px',
        mb: 6,
      }}
    >
      <Typography
        variant="h5"
        sx={{
          fontWeight: 600,
          mb: 1,
          color: 'text.primary',
        }}
      >
        {title}
      </Typography>
      <Typography
        variant="body2"
        sx={{
          mb: 3,
          color: 'text.secondary',
        }}
      >
        {description}
      </Typography>
      {content}
    </Box>
  );

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.aiAugment}
                    variant="h2"
                  >
                    AI Agents
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    Create Agent
                  </Link>
                </Breadcrumbs>
              </Stack>
            </>
          }
          subTitle="Initiate the user creation process by providing the required details below"
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <Grid
        container
        spacing={3}
        sx={{
          height: 'calc(100dvh - 160px)',
          overflow: 'hidden',
        }}
      >
        <Grid
          xs={12}
          lg={2}
          sx={{
            borderRight: 1,
            borderColor: 'divider',
            pr: 2,
          }}
        >
          <Scrollbar
            sx={{
              height: '100%',
              overflowX: 'hidden',
            }}
            autoHide={true}
          >
            <List
              sx={{
                py: 0,
              }}
            >
              {personaSections.map((section) => (
                <ListItem
                  key={section.id}
                  disablePadding
                >
                  <ListItemButton
                    selected={activeSection === section.id}
                    onClick={() => handleSectionClick(section.id)}
                    sx={{
                      my: 0.5,
                      py: 0.5,
                      px: 2,
                      '&.Mui-selected': {
                        backgroundColor: (theme) =>
                          theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white',
                        borderRadius: '12px',
                        border: (theme) =>
                          `1px solid ${
                            theme.palette.mode === 'dark'
                              ? 'rgb(185, 185, 185)'
                              : 'rgb(185, 185, 185)'
                          }`,
                      },
                    }}
                  >
                    <ListItemText
                      primary={
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: activeSection === section.id ? 600 : 400,
                            color: activeSection === section.id ? 'primary.main' : 'text.primary',
                          }}
                        >
                          {section.label}
                        </Typography>
                      }
                    />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </Scrollbar>
        </Grid>

        <Grid
          xs={12}
          lg={10}
        >
          <Scrollbar
            sx={{
              maxHeight: 'calc(100dvh - 144px)',
              minHeight: 'calc(100dvh - 144px)',
              overflowX: 'hidden',
            }}
            autoHide={true}
          >
            <Box sx={{ px: 3 }}>
              {/* Purpose Section */}
              {renderSection(
                'purpose',
                'Purpose',
                "Describe the purpose guiding this agent's interactions.",
                <Stack spacing={3}>
                  <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    width="100%"
                  >
                    <Stack width="45%">
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 500,
                          color: 'text.primary',
                        }}
                      >
                        Title{' '}
                        <Box
                          component="span"
                          sx={{ color: 'error.main' }}
                        >
                          *
                        </Box>
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          color: 'text.secondary',
                        }}
                      >
                        Agent name (e.g., Support Bot)
                      </Typography>
                    </Stack>
                    <TextField
                      fullWidth
                      required
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value);
                        setAgentName(e.target.value);
                      }}
                      placeholder="Agent name (e.g., Support Bot)"
                      sx={{
                        backgroundColor: (theme) =>
                          theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white',
                        '& .MuiInputLabel-asterisk': {
                          color: 'error.main',
                        },
                      }}
                    />
                  </Stack>

                  <Box sx={{ position: 'relative' }}>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 500,
                        color: 'text.primary',
                      }}
                    >
                      Description{' '}
                      <Box
                        component="span"
                        sx={{ color: 'error.main' }}
                      >
                        *
                      </Box>
                    </Typography>
                    <TextField
                      fullWidth
                      required
                      multiline
                      rows={calculateRows(description, 12)}
                      value={description}
                      onChange={(e) => {
                        if (e.target.value.length <= maxDescriptionLength) {
                          setDescription(e.target.value);
                        }
                      }}
                      placeholder="Briefly describe your agent's role."
                      sx={{
                        backgroundColor: (theme) =>
                          theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white',
                        '& .MuiInputLabel-asterisk': {
                          color: 'error.main',
                        },
                      }}
                    />
                    <Typography
                      variant="caption"
                      sx={{
                        position: 'absolute',
                        bottom: 8,
                        right: 14,
                        color: 'text.secondary',
                      }}
                    >
                      {charactersLeft} characters left
                    </Typography>
                  </Box>
                </Stack>
              )}

              {/* Character Section */}
              {renderSection(
                'character',
                'Character',
                'Update your personal details here.',
                <Stack spacing={2}>
                  <Box sx={{ position: 'relative' }}>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 500,
                        color: 'text.primary',
                      }}
                    >
                      Description{' '}
                      <Box
                        component="span"
                        sx={{ color: 'error.main' }}
                      >
                        *
                      </Box>
                    </Typography>
                    <TextField
                      fullWidth
                      multiline
                      rows={calculateRows(characterDescription, 12)}
                      value={characterDescription}
                      onChange={(e) => {
                        if (e.target.value.length <= characterDescriptionLength) {
                          setCharacterDescription(e.target.value);
                        }
                      }}
                      placeholder="Briefly describe your agent's character."
                      sx={{
                        backgroundColor: (theme) =>
                          theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white',
                        '& .MuiInputLabel-asterisk': {
                          color: 'error.main',
                        },
                      }}
                    />
                    <Typography
                      variant="caption"
                      sx={{
                        position: 'absolute',
                        bottom: 8,
                        right: 14,
                        color: 'text.secondary',
                      }}
                    >
                      {characterCharactersLeft} characters left
                    </Typography>
                  </Box>
                </Stack>
              )}

              {/* Tone Section */}
              {renderSection(
                'tone',
                'Tone',
                'Define phrases and style to shape how your agent greets and responds.',
                <Stack spacing={2}>
                  {/* Welcome Phrase */}
                  <Box>
                    <Typography
                      variant="body2"
                      sx={{
                        mb: 0.5,
                        fontWeight: 500,
                        color: 'text.primary',
                      }}
                    >
                      Welcome phrase{' '}
                      <Box
                        component="span"
                        sx={{ color: 'error.main' }}
                      >
                        *
                      </Box>
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        mb: 1.5,
                        color: 'text.secondary',
                        display: 'block',
                      }}
                    >
                      Personalize the first phrase customers hear from your agent.
                    </Typography>
                    <Box sx={{ position: 'relative' }}>
                      <TextField
                        fullWidth
                        multiline
                        rows={calculateRows(welcomePhrase, 6)}
                        value={welcomePhrase}
                        onChange={(e) => {
                          if (e.target.value.length <= welcomePhraseMaxLength) {
                            setWelcomePhrase(e.target.value);
                          }
                        }}
                        placeholder="Enter welcome phrase"
                        sx={{
                          backgroundColor: (theme) =>
                            theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white',
                          '& .MuiOutlinedInput-root': {
                            '& textarea': {
                              resize: 'vertical',
                            },
                          },
                        }}
                      />
                      <Typography
                        variant="caption"
                        sx={{
                          position: 'absolute',
                          bottom: 8,
                          right: 14,
                          color: 'text.secondary',
                        }}
                      >
                        {welcomePhraseCharactersLeft} / {welcomePhraseMaxLength} characters left
                      </Typography>
                    </Box>
                  </Box>
                  {/* Error Phrase */}
                  <Box>
                    <Typography
                      variant="body2"
                      sx={{
                        mb: 0.5,
                        fontWeight: 500,
                        color: 'text.primary',
                      }}
                    >
                      Error Phrase{' '}
                      <Box
                        component="span"
                        sx={{ color: 'error.main' }}
                      >
                        *
                      </Box>
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        mb: 1.5,
                        color: 'text.secondary',
                        display: 'block',
                      }}
                    >
                      Customize how the agent responds when something goes wrong.
                    </Typography>
                    <Box sx={{ position: 'relative' }}>
                      <TextField
                        fullWidth
                        multiline
                        rows={calculateRows(errorPhrase, 6)}
                        value={errorPhrase}
                        onChange={(e) => {
                          setErrorPhrase(e.target.value);
                        }}
                        inputProps={{
                          maxLength: errorPhraseMaxLength,
                        }}
                        placeholder="Enter error phrase"
                        sx={{
                          backgroundColor: (theme) =>
                            theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white',
                          '& .MuiOutlinedInput-root': {
                            '& textarea': {
                              resize: 'vertical',
                            },
                          },
                        }}
                      />
                      <Typography
                        variant="caption"
                        sx={{
                          position: 'absolute',
                          bottom: 8,
                          right: 14,
                          color: 'text.secondary',
                        }}
                      >
                        {errorPhraseCharactersLeft} / {errorPhraseMaxLength} characters left
                      </Typography>
                    </Box>
                  </Box>
                  {/* Description */}
                  <Box>
                    <Typography
                      variant="body2"
                      sx={{
                        mb: 0.5,
                        fontWeight: 500,
                        color: 'text.primary',
                      }}
                    >
                      Description{' '}
                      <Box
                        component="span"
                        sx={{ color: 'error.main' }}
                      >
                        *
                      </Box>
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        mb: 1.5,
                        color: 'text.secondary',
                        display: 'block',
                      }}
                    >
                      Explain your agent's communication style and personality.
                    </Typography>
                    <Box sx={{ position: 'relative' }}>
                      <TextField
                        fullWidth
                        multiline
                        rows={calculateRows(toneDescription, 6)}
                        value={toneDescription}
                        onChange={(e) => {
                          if (e.target.value.length <= toneDescriptionMaxLength) {
                            setToneDescription(e.target.value);
                          }
                        }}
                        placeholder="Enter description"
                        sx={{
                          backgroundColor: (theme) =>
                            theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white',
                          '& .MuiOutlinedInput-root': {
                            '& textarea': {
                              resize: 'vertical',
                            },
                          },
                        }}
                      />
                      <Typography
                        variant="caption"
                        sx={{
                          position: 'absolute',
                          bottom: 8,
                          right: 14,
                          color: 'text.secondary',
                        }}
                      >
                        {toneDescriptionCharactersLeft} characters left
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              )}

              {/* Examples Section */}
              {renderSection(
                'examples',
                'Examples',
                'Provide example interactions for your agent.',
                <Stack spacing={2}>
                  {/* Description Field */}
                  <Box>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 500,
                        color: 'text.primary',
                      }}
                    >
                      Description{' '}
                      <Box
                        component="span"
                        sx={{ color: 'error.main' }}
                      >
                        *
                      </Box>
                    </Typography>
                    <Box sx={{ position: 'relative' }}>
                      <TextField
                        fullWidth
                        multiline
                        rows={calculateRows(examplesDescription, 12)}
                        value={examplesText}
                        onChange={(e) => {
                          if (e.target.value.length <= examplesDescriptionMaxLength) {
                            setExamplesDescription(e.target.value);
                          }
                        }}
                        placeholder="Blurb text will display in this area."
                        sx={{
                          backgroundColor: (theme) =>
                            theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white',
                          '& .MuiOutlinedInput-root': {
                            '& textarea': {
                              resize: 'vertical',
                            },
                          },
                        }}
                      />
                      <Typography
                        variant="caption"
                        sx={{
                          position: 'absolute',
                          bottom: 8,
                          right: 14,
                          color: 'text.secondary',
                        }}
                      >
                        {examplesDescriptionCharactersLeft} characters left
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              )}

              {/* End Goals Section */}
              {renderSection(
                'end-goals',
                'End Goals',
                'Define the end goals for your agent.',
                <Stack spacing={2}>
                  {/* Description Field */}
                  <Box>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 500,
                        color: 'text.primary',
                      }}
                    >
                      Description{' '}
                      <Box
                        component="span"
                        sx={{ color: 'error.main' }}
                      >
                        *
                      </Box>
                    </Typography>
                    <Box sx={{ position: 'relative' }}>
                      <TextField
                        fullWidth
                        multiline
                        rows={calculateRows(examplesDescription, 12)}
                        value={examplesDescription}
                        onChange={(e) => {
                          if (e.target.value.length <= examplesDescriptionMaxLength) {
                            setExamplesDescription(e.target.value);
                          }
                        }}
                        placeholder="Blurb text will display in this area."
                        sx={{
                          backgroundColor: (theme) =>
                            theme.palette.mode === 'dark' ? 'neutral.900' : 'common.white',
                          '& .MuiOutlinedInput-root': {
                            '& textarea': {
                              resize: 'vertical',
                            },
                          },
                        }}
                      />
                      <Typography
                        variant="caption"
                        sx={{
                          position: 'absolute',
                          bottom: 8,
                          right: 14,
                          color: 'text.secondary',
                        }}
                      >
                        {examplesDescriptionCharactersLeft} characters left
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              )}
            </Box>
          </Scrollbar>
        </Grid>
      </Grid>
    </>
  );
};

export default Page;
