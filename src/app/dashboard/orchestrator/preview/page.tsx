'use client';

import React from 'react';
import { Box, Typography, Divider, useTheme, type Theme } from '@mui/material';
import ThinkingIndicator from '../components/cards/thinking-indicator';
import ToolCallCard from '../components/cards/tool-call-card';
import StatusIndicator from '../components/cards/status-indicator';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faConnectdevelop } from '@fortawesome/free-brands-svg-icons';
import { faRobot } from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';
import type {
  ExecutionMode,
  ToolCallEventData,
  ToolResultEventData,
} from '../types/orchestrator';

const THINKING_TEXT = `The user is asking about ticket types. I need to:

1. Query the **admin_list_ticket_types** endpoint
2. Render the results in a table using render_component

Let me fetch the data first and then format it for display.`;

const TOOL_CALLS: ToolCallEventData[] = [
  { name: 'list_tickets', args: {}, call_id: 'call_1' },
  { name: 'render_component', args: { type: 'table' }, call_id: 'call_2' },
];
const TOOL_RESULTS_PARTIAL: ToolResultEventData[] = [
  { name: 'list_tickets', call_id: 'call_1', content: '{"data":[]}' },
];
const TOOL_RESULTS_ALL: ToolResultEventData[] = [
  { name: 'list_tickets', call_id: 'call_1', content: '{"data":[]}' },
  { name: 'render_component', call_id: 'call_2', content: '{"ok":true}' },
];

function Avatar({ mode, theme }: { mode: ExecutionMode; theme: Theme }) {
  const isOrch = mode === 'orchestrate';
  return (
    <Box
      sx={{
        width: 36,
        height: 36,
        borderRadius: '50%',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: theme.palette.mode === 'dark' ? '#fff' : isOrch ? theme.palette.primary.main : theme.palette.info.main,
        '& > svg': { display: 'block', width: 24, height: 24 },
      }}
    >
      <FontAwesomeIcon icon={(isOrch ? faConnectdevelop : faRobot) as IconProp} style={{ fontSize: 24 }} />
    </Box>
  );
}

function Bubble({ theme, children }: { theme: Theme; children: React.ReactNode }) {
  return (
    <Box
      sx={{
        borderRadius: '4px 16px 16px 16px',
        background: theme.palette.background.paper,
        border: `1px solid ${theme.palette.divider}`,
        overflow: 'hidden',
      }}
    >
      {children}
    </Box>
  );
}

function Row({ mode, theme, label, children }: { mode: ExecutionMode; theme: Theme; label: string; children: React.ReactNode }) {
  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="subtitle2" sx={{ mb: 1, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 1, fontSize: 11 }}>
        {label}
      </Typography>
      <Box sx={{ display: 'flex', gap: 1.25 }}>
        <Avatar mode={mode} theme={theme} />
        <Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
      </Box>
    </Box>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <Divider sx={{ my: 4 }}>
      <Typography variant="overline" sx={{ fontSize: 13, fontWeight: 700, letterSpacing: 1.5 }}>
        {children}
      </Typography>
    </Divider>
  );
}

export default function PreviewPage() {
  const theme = useTheme();

  return (
    <Box sx={{ p: 4, maxWidth: 850, mx: 'auto' }}>
      <Typography variant="h5" sx={{ mb: 1, fontWeight: 700 }}>Orchestrator Component Preview</Typography>
      <Typography variant="body2" sx={{ mb: 4, color: 'text.secondary' }}>
        All indicator states as they appear inside the assistant bubble.
      </Typography>

      {/* ─── PROCESSING (initial loading) ─── */}
      <SectionHeader>Processing (initial loading)</SectionHeader>

      <Row mode="orchestrate" theme={theme} label="Processing — Orchestrate">
        <ThinkingIndicator content="Processing..." theme={theme} isLive executionMode="orchestrate" />
      </Row>

      <Row mode="copilot" theme={theme} label="Processing — Copilot">
        <ThinkingIndicator content="Processing..." theme={theme} isLive executionMode="copilot" />
      </Row>

      {/* ─── KNOWN STATUSES ─── */}
      <SectionHeader>Known Statuses (ThinkingIndicator)</SectionHeader>

      <Row mode="orchestrate" theme={theme} label="Running tools...">
        <ThinkingIndicator content="Running tools..." theme={theme} isLive executionMode="orchestrate" />
      </Row>

      <Row mode="orchestrate" theme={theme} label="Processing confirmed action...">
        <ThinkingIndicator content="Processing confirmed action..." theme={theme} isLive executionMode="orchestrate" />
      </Row>

      {/* ─── STATUS INDICATOR (bare, no bubble) ─── */}
      <SectionHeader>StatusIndicator (bare, no bubble)</SectionHeader>

      <Row mode="orchestrate" theme={theme} label="Calling tool — Orchestrate">
        <StatusIndicator status={{ state: 'calling_tool' }} theme={theme} executionMode="orchestrate" />
      </Row>

      <Row mode="orchestrate" theme={theme} label="Calling tool: list_tickets">
        <StatusIndicator status={{ state: 'calling_tool', tool: 'list_tickets' }} theme={theme} executionMode="orchestrate" />
      </Row>

      <Row mode="orchestrate" theme={theme} label="Executing tool">
        <StatusIndicator status={{ state: 'executing_tool', tool: 'render_component' }} theme={theme} executionMode="orchestrate" />
      </Row>

      <Row mode="orchestrate" theme={theme} label="Awaiting confirmation">
        <StatusIndicator status={{ state: 'awaiting_confirmation' }} theme={theme} executionMode="orchestrate" />
      </Row>

      <Row mode="orchestrate" theme={theme} label="Executing confirmed action">
        <StatusIndicator status={{ state: 'executing_command' }} theme={theme} executionMode="orchestrate" />
      </Row>

      <Row mode="copilot" theme={theme} label="Calling tool — Copilot">
        <StatusIndicator status={{ state: 'calling_tool', tool: 'list_tickets' }} theme={theme} executionMode="copilot" />
      </Row>

      {/* ─── THINKING (live) ─── */}
      <SectionHeader>Thinking — Live</SectionHeader>

      <Row mode="orchestrate" theme={theme} label="Thinking live — Orchestrate">
        <ThinkingIndicator content={THINKING_TEXT} theme={theme} isLive executionMode="orchestrate" />
      </Row>

      <Row mode="copilot" theme={theme} label="Thinking live — Copilot">
        <ThinkingIndicator content={THINKING_TEXT} theme={theme} isLive executionMode="copilot" />
      </Row>

      {/* ─── THOUGHT PROCESS (finished, collapsible) ─── */}
      <SectionHeader>Thought Process — Finished (click to expand)</SectionHeader>

      <Row mode="orchestrate" theme={theme} label="Thought process — Orchestrate">
        <Bubble theme={theme}>
          <Box sx={{ px: 2, py: 1.25 }}>
            <Typography variant="body2">Here are the ticket types configured in your system.</Typography>
          </Box>
          <ThinkingIndicator content={THINKING_TEXT} theme={theme} executionMode="orchestrate" />
        </Bubble>
      </Row>

      <Row mode="copilot" theme={theme} label="Thought process — Copilot">
        <Bubble theme={theme}>
          <Box sx={{ px: 2, py: 1.25 }}>
            <Typography variant="body2">Here are the ticket types.</Typography>
          </Box>
          <ThinkingIndicator content={THINKING_TEXT} theme={theme} executionMode="copilot" />
        </Bubble>
      </Row>

      {/* ─── THOUGHT PROCESS + TOOL CALLS (nested) ─── */}
      <SectionHeader>Thought Process + Tool Results (nested)</SectionHeader>

      <Row mode="orchestrate" theme={theme} label="Thought + tools — Orchestrate">
        <Bubble theme={theme}>
          <Box sx={{ px: 2, py: 1.25 }}>
            <Typography variant="body2">Here are the 10 tickets you requested.</Typography>
          </Box>
          <ThinkingIndicator content={THINKING_TEXT} theme={theme} executionMode="orchestrate">
            <ToolCallCard toolCalls={TOOL_CALLS} toolResults={TOOL_RESULTS_ALL} theme={theme} executionMode="orchestrate" />
          </ThinkingIndicator>
        </Bubble>
      </Row>

      <Row mode="copilot" theme={theme} label="Thought + tools — Copilot">
        <Bubble theme={theme}>
          <Box sx={{ px: 2, py: 1.25 }}>
            <Typography variant="body2">Here are the tickets.</Typography>
          </Box>
          <ThinkingIndicator content={THINKING_TEXT} theme={theme} executionMode="copilot">
            <ToolCallCard toolCalls={TOOL_CALLS} toolResults={TOOL_RESULTS_ALL} theme={theme} executionMode="copilot" />
          </ThinkingIndicator>
        </Bubble>
      </Row>

      {/* ─── TOOL CALLS (standalone) ─── */}
      <SectionHeader>Tool Results — Standalone</SectionHeader>

      <Row mode="orchestrate" theme={theme} label="All complete — Orchestrate">
        <Bubble theme={theme}>
          <Box sx={{ px: 2, py: 1.25 }}>
            <Typography variant="body2">Here are the ticket types.</Typography>
          </Box>
          <ToolCallCard toolCalls={TOOL_CALLS} toolResults={TOOL_RESULTS_ALL} theme={theme} executionMode="orchestrate" />
        </Bubble>
      </Row>

      <Row mode="orchestrate" theme={theme} label="In progress (partial results)">
        <Bubble theme={theme}>
          <Box sx={{ px: 2, py: 1.25 }}>
            <Typography variant="body2">Working on it...</Typography>
          </Box>
          <ToolCallCard toolCalls={TOOL_CALLS} toolResults={TOOL_RESULTS_PARTIAL} theme={theme} executionMode="orchestrate" />
        </Bubble>
      </Row>

      <Row mode="copilot" theme={theme} label="All complete — Copilot">
        <Bubble theme={theme}>
          <Box sx={{ px: 2, py: 1.25 }}>
            <Typography variant="body2">Here are the ticket types.</Typography>
          </Box>
          <ToolCallCard toolCalls={TOOL_CALLS} toolResults={TOOL_RESULTS_ALL} theme={theme} executionMode="copilot" />
        </Bubble>
      </Row>
    </Box>
  );
}
