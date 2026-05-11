'use client';

import React from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import ThinkingIndicator from '../components/cards/thinking-indicator';
import ToolCallCard from '../components/cards/tool-call-card';

export default function ThinkingDemoPage() {
  const theme = useTheme();

  const mockToolCalls = [
    { name: 'admin_list_ticket_types', args: '{}', call_id: 'call_1' },
    { name: 'render_component', args: '{"type":"table"}', call_id: 'call_2' },
  ];
  const mockToolResults = [
    { name: 'admin_list_ticket_types', call_id: 'call_1', content: '{"data":[]}' },
    { name: 'render_component', call_id: 'call_2', content: '{"ok":true}' },
  ];

  const thinkingContent = `The user is asking about ticket types. I need to:\n\n1. Query the **admin_list_ticket_types** endpoint to get all configured ticket types\n2. Render the results in a table format using the render_component tool\n\nLet me fetch the data first and then format it for display.`;

  return (
    <Box sx={{ p: 4, maxWidth: 800, mx: 'auto' }}>
      <Typography variant="h5" sx={{ mb: 4, fontWeight: 700 }}>
        Component Preview
      </Typography>

      {/* ── Section 1: Thinking (live) ── */}
      <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1 }}>
        Thinking — Live (Orchestrate)
      </Typography>
      <Box sx={{ borderRadius: '4px 16px 16px 16px', background: theme.palette.background.paper, border: `1px solid ${theme.palette.divider}`, overflow: 'hidden', mb: 4 }}>
        <Box sx={{ px: 2, py: 1.25, color: theme.palette.text.primary }}>
          <Typography variant="body2">Fetching ticket types for you...</Typography>
        </Box>
        <ThinkingIndicator content={thinkingContent} theme={theme} isLive executionMode="orchestrate" />
      </Box>

      {/* ── Section 2: Thought process (finished, collapsed) ── */}
      <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1 }}>
        Thought Process — Finished, Collapsed (Orchestrate)
      </Typography>
      <Box sx={{ borderRadius: '4px 16px 16px 16px', background: theme.palette.background.paper, border: `1px solid ${theme.palette.divider}`, overflow: 'hidden', mb: 4 }}>
        <Box sx={{ px: 2, py: 1.25, color: theme.palette.text.primary }}>
          <Typography variant="body2">Here are the ticket types configured in your system.</Typography>
        </Box>
        <ThinkingIndicator content={thinkingContent} theme={theme} executionMode="orchestrate">
          <ToolCallCard toolCalls={mockToolCalls} toolResults={mockToolResults} theme={theme} executionMode="orchestrate" nested />
        </ThinkingIndicator>
      </Box>

      {/* ── Section 3: Thought process (finished, Copilot mode) ── */}
      <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1 }}>
        Thought Process — Copilot Mode
      </Typography>
      <Box sx={{ borderRadius: '4px 16px 16px 16px', background: theme.palette.background.paper, border: `1px solid ${theme.palette.divider}`, overflow: 'hidden', mb: 4 }}>
        <Box sx={{ px: 2, py: 1.25, color: theme.palette.text.primary }}>
          <Typography variant="body2">Here are the ticket types.</Typography>
        </Box>
        <ThinkingIndicator content={thinkingContent} theme={theme} executionMode="copilot">
          <ToolCallCard toolCalls={mockToolCalls} toolResults={mockToolResults} theme={theme} executionMode="copilot" nested />
        </ThinkingIndicator>
      </Box>

      {/* ── Section 4: Tool results standalone (all done) ── */}
      <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1 }}>
        Tool Results — Standalone, All Complete
      </Typography>
      <Box sx={{ borderRadius: '4px 16px 16px 16px', background: theme.palette.background.paper, border: `1px solid ${theme.palette.divider}`, overflow: 'hidden', mb: 4 }}>
        <Box sx={{ px: 2, py: 1.25, color: theme.palette.text.primary }}>
          <Typography variant="body2">Here are the ticket types:</Typography>
        </Box>
        <ToolCallCard toolCalls={mockToolCalls} toolResults={mockToolResults} theme={theme} executionMode="orchestrate" />
      </Box>

      {/* ── Section 5: Tool results standalone (in progress) ── */}
      <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1 }}>
        Tool Results — In Progress (partial)
      </Typography>
      <Box sx={{ borderRadius: '4px 16px 16px 16px', background: theme.palette.background.paper, border: `1px solid ${theme.palette.divider}`, overflow: 'hidden', mb: 4 }}>
        <Box sx={{ px: 2, py: 1.25, color: theme.palette.text.primary }}>
          <Typography variant="body2">Working on it...</Typography>
        </Box>
        <ToolCallCard
          toolCalls={mockToolCalls}
          toolResults={[mockToolResults[0]]}
          theme={theme}
          executionMode="orchestrate"
        />
      </Box>

      {/* ── Section 6: Known status (processing) ── */}
      <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1 }}>
        Known Status — Processing
      </Typography>
      <Box sx={{ borderRadius: '4px 16px 16px 16px', background: theme.palette.background.paper, border: `1px solid ${theme.palette.divider}`, overflow: 'hidden', mb: 4 }}>
        <ThinkingIndicator content="Processing..." theme={theme} isLive executionMode="orchestrate" />
      </Box>

      {/* ── Section 7: Known status (running tools) ── */}
      <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1 }}>
        Known Status — Running Tools
      </Typography>
      <Box sx={{ borderRadius: '4px 16px 16px 16px', background: theme.palette.background.paper, border: `1px solid ${theme.palette.divider}`, overflow: 'hidden' }}>
        <ThinkingIndicator content="Running tools..." theme={theme} isLive executionMode="orchestrate" />
      </Box>
    </Box>
  );
}
