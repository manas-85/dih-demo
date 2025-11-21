'use client';

import {
  Typography,
  Box,
  Stack,
  IconButton,
  Avatar,
  Link,
  Divider,
  Tooltip,
  SvgIcon,
  Popover,
  Chip,
} from '@mui/material';
import React, { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight, faBookmark } from '@fortawesome/pro-regular-svg-icons';
import { useTheme } from '@mui/material/styles';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import Source from './source';
import AICharts from './charts';
import { LiThumbsUp, LiThumbsDown, LiShare } from 'src/icons/li-icons';
import { yellow } from '@mui/material/colors';

interface ResponseProps {
  fullResponse: string;
  shouldStart?: boolean;
  title?: string;
  onRelatedClick?: (query: string) => void;
  onStreamingComplete?: () => void;
}

const Response: React.FC<ResponseProps> = ({
  fullResponse,
  shouldStart = false,
  title = '',
  onRelatedClick,
  onStreamingComplete,
}) => {
  const [streamedResponse, setStreamedResponse] = useState<string>('');
  const hasStartedRef = useRef(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const idxRef = useRef(0);
  const theme = useTheme();
  const [isLiked, setIsLiked] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);
  const [sourcesDrawerOpen, setSourcesDrawerOpen] = useState(false);
  const [hoveredTag, setHoveredTag] = useState<{ tag: string; anchorEl: HTMLElement } | null>(null);
  const [pdfDrawerOpen, setPdfDrawerOpen] = useState(false);
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedPdfUrl, setSelectedPdfUrl] = useState<string>('/assets/PDF/file-sample.pdf');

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

  useEffect(() => {
    // Reset when fullResponse changes
    if (fullResponse) {
      hasStartedRef.current = false;
      idxRef.current = 0;
      setStreamedResponse('');
    }
  }, [fullResponse]);

  useEffect(() => {
    // Start typing when shouldStart becomes true and we have a response
    if (shouldStart && fullResponse && !hasStartedRef.current) {
      hasStartedRef.current = true;
      idxRef.current = 0;
      setStreamedResponse('');

      intervalRef.current = setInterval(() => {
        idxRef.current += 2;
        setStreamedResponse(
          (prev) =>
            prev + fullResponse.slice(prev.length, Math.min(idxRef.current, fullResponse.length))
        );

        if (idxRef.current >= fullResponse.length) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
          }
          // Call callback when streaming completes
          if (onStreamingComplete) {
            onStreamingComplete();
          }
        }
      }, 12);
    }

    // Cleanup on unmount or when shouldStart changes
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [shouldStart, fullResponse]);

  // Parse response to extract headings, paragraphs, and hyperlinks
  const parseResponse = (text: string) => {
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

  // Map tags to PDF URLs
  const getTagPdfUrl = (tag: string): string => {
    const tagPdfMap: Record<string, string> = {
      Sp1: '/assets/PDF/file-sample.pdf',
      p1: '/assets/PDF/file-sample.pdf',
      // Add more tag mappings as needed
    };
    return tagPdfMap[tag] || '/assets/PDF/file-sample.pdf';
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
            onMouseEnter={(e) => {
              setHoveredTag({ tag: tagText, anchorEl: e.currentTarget });
            }}
            onMouseLeave={() => {
              setHoveredTag(null);
            }}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedTag(tagText);
              setSelectedPdfUrl(getTagPdfUrl(tagText));
              // setPdfDrawerOpen(true);
            }}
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
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              '&:hover': {
                backgroundColor: theme.palette.mode === 'dark' ? 'neutral.600' : '#FFCCCC',
                transform: 'scale(1.05)',
              },
            }}
          >
            {tagText}
          </Box>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  const parsedContent = parseResponse(streamedResponse || fullResponse);
  const isComplete = streamedResponse.length >= fullResponse.length || !shouldStart;

  // Count headings to determine when to show AICharts (before 2nd heading)
  let headingCount = 0;

  return (
    <Box>
      {/* Main Content */}
      <Box sx={{ mb: 2 }}>
        {parsedContent.map((item, index) => {
          if (item.type === 'heading') {
            headingCount++;
            const isSecondHeading = headingCount === 2;
            return (
              <>
                {isSecondHeading && <AICharts />}
                <Typography
                  key={index}
                  variant="h6"
                  sx={{
                    fontWeight: 600,
                    mb: 2,
                    mt: index > 0 ? 3 : 0,
                    color: theme.palette.text.primary,
                    fontSize: '18px',
                  }}
                >
                  {item.content}
                </Typography>
              </>
            );
          } else if (item.type === 'bullet') {
            return (
              <Box
                key={index}
                sx={{ mb: 1, pl: 1 }}
              >
                <Typography
                  variant="body1"
                  sx={{
                    whiteSpace: 'pre-wrap',
                    lineHeight: 1.5,
                    color: theme.palette.text.primary,
                    fontSize: '16px',
                  }}
                >
                  • {renderTextWithHyperlinks(item.content)}
                </Typography>
              </Box>
            );
          } else if (item.type === 'equation') {
            const equationWithTags = extractTags(item.content);
            return (
              <Typography
                key={index}
                variant="body1"
                sx={{
                  whiteSpace: 'pre-wrap',
                  lineHeight: 1.5,
                  mb: 2,
                  color: theme.palette.text.primary,
                  fontSize: '16px',
                }}
              >
                {renderTextWithHyperlinks(equationWithTags)}
              </Typography>
            );
          } else {
            return (
              <Stack>
                <Typography
                  key={index}
                  variant="body1"
                  sx={{
                    whiteSpace: 'pre-wrap',
                    lineHeight: 1.7,
                    mb: 2,
                    color: theme.palette.text.primary,
                    fontSize: '16px',
                  }}
                >
                  {renderTextWithHyperlinks(item.content)}
                </Typography>
              </Stack>
            );
          }
        })}
      </Box>

      {/* Action Buttons - only show when response is complete */}
      {isComplete && (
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
            title="Bookmark"
            arrow
          >
            <IconButton
              onClick={() => {
                setIsBookmarked(!isBookmarked);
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
              <SvgIcon sx={{ fontSize: '18px' }}>
                <FontAwesomeIcon
                  color={isBookmarked ? yellow[800] : theme.palette.text.secondary}
                  icon={faBookmark}
                />
              </SvgIcon>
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
            <Chip
              label="10"
              size="small"
              sx={{
                fontSize: '12px',
                fontWeight: 500,
                height: '20px',
                backgroundColor: theme.palette.info.main,
                color: theme.palette.common.white,
                borderRadius: '12px',
              }}
            />
          </Stack>
        </Stack>
      )}

      {/* Related Section - only show when response is complete */}
      {isComplete && (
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
                        borderRadius: '10px',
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

      {/* Sources Drawer */}
      <CustomDrawer
        isOpen={sourcesDrawerOpen}
        onClose={() => setSourcesDrawerOpen(false)}
        title={
          <Stack
            direction="row"
            spacing={1}
            gap={1}
            alignItems="center"
          >
            Sources
            <Chip
              label="10"
              size="small"
              sx={{
                fontSize: '12px',
                fontWeight: 500,
                height: '20px',
                backgroundColor: theme.palette.info.main,
                color: theme.palette.common.white,
                borderRadius: '12px',
              }}
            />
          </Stack>
        }
        titleVariant="h6"
        titleColor="text.primary"
        subTitle={title || 'Response'}
        subTitleVariant="subtitle1"
        subTitleColor="text.secondary"
        content={<Source />}
        drawerWidth="40%"
        contentPadding={2}
      />

      {/* PDF Drawer - Reusing Source component's drawer */}
      <Source
        drawerOpen={pdfDrawerOpen}
        onDrawerClose={() => {
          setPdfDrawerOpen(false);
          setSelectedTag(null);
        }}
        pdfUrl={selectedPdfUrl}
        pdfTitle={selectedTag ? `${selectedTag}.pdf` : 'Moderate fault rate.pdf'}
      />

      {/* PDF Preview Popover */}
      <Popover
        open={Boolean(hoveredTag)}
        anchorEl={hoveredTag?.anchorEl}
        onClose={() => setHoveredTag(null)}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        disableRestoreFocus
        sx={{
          pointerEvents: 'none',
          '& .MuiPopover-paper': {
            pointerEvents: 'auto',
          },
        }}
        PaperProps={{
          onMouseEnter: () => {
            // Keep popover open when hovering over it
          },
          onMouseLeave: () => {
            setHoveredTag(null);
          },
          sx: {
            width: '140px',
            height: '180px',
            maxWidth: '90vw',
            maxHeight: '80vh',
            mt: 1,
            boxShadow: theme.shadows[8],
          },
        }}
      >
        {hoveredTag && (
          <Box
            sx={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                p: 1.5,
                borderBottom: `1px solid ${theme.palette.divider}`,
                backgroundColor: theme.palette.mode === 'dark' ? 'neutral.800' : 'grey.50',
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 400,
                  color: theme.palette.text.primary,
                  fontSize: '14px',
                }}
              >
                {hoveredTag.tag}
              </Typography>
            </Box>
            <Box
              sx={{
                flex: 1,
                overflow: 'hidden',
                '&::-webkit-scrollbar': {
                  display: 'none',
                },
                scrollbarWidth: 'none',
                msOverflowStyle: 'none',
                overflowY: 'hidden',
              }}
            >
              <iframe
                src={getTagPdfUrl(hoveredTag.tag)}
                title={`PDF Preview - ${hoveredTag.tag}`}
                width="100%"
                height="100%"
                style={{
                  border: 'none',
                  overflow: 'hidden !important',
                }}
                scrolling="no"
                loading="lazy"
              />
            </Box>
          </Box>
        )}
      </Popover>

    </Box>
  );
};

export default Response;
