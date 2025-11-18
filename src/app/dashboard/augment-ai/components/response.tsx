'use client';

import { Typography, Box, Stack, IconButton, Avatar, Link, Divider, Tooltip, Skeleton } from '@mui/material';
import React, { useState, useEffect, useRef } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/pro-regular-svg-icons';
import { useTheme } from '@mui/material/styles';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import Source from './source';
import AICharts from './charts';
import { LiThumbsUp, LiThumbsDown, LiShare } from 'src/icons/li-icons';
import './styles/data-table.css';
import dynamic from 'next/dynamic';

// Dynamically import DataTable to avoid SSR issues
const DataTable = dynamic(() => import('./data-table'), { ssr: false });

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
  const theme = useTheme();
  const [isLiked, setIsLiked] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);
  const [sourcesDrawerOpen, setSourcesDrawerOpen] = useState(false);
  const completionCalledRef = useRef(false);
  const prevResponseRef = useRef('');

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

  const parsedContent = parseResponse(streamedResponse || fullResponse);
  const isComplete = !!fullResponse; // Response is complete when fullResponse exists

  // Count headings to determine when to show AICharts (before 2nd heading)
  let headingCount = 0;

  // Show loading skeleton while waiting for initial response
  if (!fullResponse && !streamedResponse) {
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
          } else if (item.type === 'table-loading') {
            // Show loading skeleton while table is being streamed
            return (
              <Box key={index} sx={{ width: '100%', mb: 3, mt: 2 }}>
                <Stack spacing={1}>
                  <Skeleton variant="rectangular" height={40} sx={{ borderRadius: 1 }} />
                  <Skeleton variant="rectangular" height={52} />
                  <Skeleton variant="rectangular" height={52} />
                  <Skeleton variant="rectangular" height={52} />
                  <Skeleton variant="rectangular" height={52} />
                </Stack>
              </Box>
            );
          } else if (item.type === 'datagrid' && item.data) {
            // Render MUI DataGrid table
            return (
              <DataTable
                key={index}
                columns={item.data.columns}
                rows={item.data.rows}
                title={item.data.title}
              />
            );
          } else if (item.type === 'table') {
            // Render HTML table with MUI DataGrid-like wrapper
            return (
              <Box
                key={index}
                sx={{
                  mb: 3,
                  mt: 2,
                  width: '100%',
                  overflow: 'auto',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: '4px',
                  '& table': {
                    margin: 0,
                    border: 'none',
                  },
                }}
                dangerouslySetInnerHTML={{ __html: item.content }}
              />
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
              fontSize: '18px',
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
      )}

      {/* Sources Drawer */}
      <CustomDrawer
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
      />
    </Box>
  );
};

export default Response;
