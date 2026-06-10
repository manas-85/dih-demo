import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

import { orchestratorApi } from '@/app/api/orchestrator';
import { useAuthStore } from '@/lib/stores/auth-store';
import { useOrchestratorChat } from '../use-orchestrator-chat';
import { DomainConfigProvider } from '../../domains/context';
import type { DomainConfig } from '../../domains/types';

jest.mock('@/app/api/orchestrator', () => ({
  orchestratorApi: {
    streamChat: jest.fn(),
    replayConversation: jest.fn(),
    fetchOlderMessages: jest.fn(),
    cancelBatch: jest.fn(),
  },
  OrchestratorHttpError: class extends Error {
    statusCode: number;
    constructor(message: string, statusCode: number) {
      super(message);
      this.statusCode = statusCode;
    }
  },
}));

jest.mock('@/lib/stores/auth-store', () => ({
  useAuthStore: { getState: jest.fn() },
}));

const mockedReplay = orchestratorApi.replayConversation as jest.MockedFunction<
  typeof orchestratorApi.replayConversation
>;
const mockedStream = orchestratorApi.streamChat as jest.MockedFunction<
  typeof orchestratorApi.streamChat
>;
const mockedFetchOlder = orchestratorApi.fetchOlderMessages as jest.MockedFunction<
  typeof orchestratorApi.fetchOlderMessages
>;
const mockedAuth = useAuthStore.getState as jest.MockedFunction<typeof useAuthStore.getState>;

const stubDomainConfig: DomainConfig = {
  identity: { id: 'test', displayName: 'Test' },
  modules: [],
  disambiguation: {
    fieldMapping: { nameKey: 'name', subtitleTemplate: '{code}', keyField: 'code', typeKey: 'type' },
    selectMessageFormat: '[SEL] {name} ({code})',
    selectMessagePrefix: '[SEL]',
  },
  resultCard: {
    fieldMapping: { idKey: 'id', titleKey: 'title', statusKey: 'status', timestampKey: 'ts', fallbackIdKey: 'id' },
    priorityColors: {},
    statusColors: {},
  },
  landing: { chatSuggestions: [], workstreamSuggestions: [], carouselTexts: [] },
  workflows: [],
  page: { contextRules: [] },
};

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <DomainConfigProvider config={stubDomainConfig}>
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      </DomainConfigProvider>
    );
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  mockedAuth.mockReturnValue({
    token: 'jwt-token',
    user: { id: 'u1' },
    sessionExpiry: Date.now() + 60_000,
    refreshToken: null,
    setAuth: jest.fn(),
  } as unknown as ReturnType<typeof useAuthStore.getState>);
});

describe('useOrchestratorChat replay history', () => {
  it('does not let replay done.reply overwrite an assistant_message bubble', async () => {
    mockedReplay.mockImplementation(async (_conversationId, _token, onEvent) => {
      onEvent({ event: 'user_message', data: { content: 'question' } });
      onEvent({
        event: 'assistant_message',
        data: { content: 'Full replay answer', message_id: 'msg-1' },
      });
      onEvent({
        event: 'done',
        data: {
          conversation_id: 'thread-1',
          requires_confirmation: false,
          messages_remaining: 0,
          reply: 'Partial',
          execution_mode: 'copilot',
        },
      });
    });

    const { result } = renderHook(() => useOrchestratorChat(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.replayConversation('thread-1');
    });

    const assistant = result.current.messages.find((m) => m.role === 'assistant');
    expect(assistant?.content).toBe('Full replay answer');
  });

  it('accumulates multiple assistant_thinking replay chunks on one bubble', async () => {
    mockedReplay.mockImplementation(async (_conversationId, _token, onEvent) => {
      onEvent({
        event: 'assistant_thinking',
        data: { content: 'first ', message_id: 'msg-1' },
      });
      onEvent({
        event: 'assistant_thinking',
        data: { content: 'second', message_id: 'msg-1' },
      });
      onEvent({
        event: 'assistant_message',
        data: { content: 'answer', message_id: 'msg-1' },
      });
      onEvent({
        event: 'done',
        data: {
          conversation_id: 'thread-1',
          requires_confirmation: false,
          messages_remaining: 0,
          execution_mode: 'copilot',
        },
      });
    });

    const { result } = renderHook(() => useOrchestratorChat(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.replayConversation('thread-1');
    });

    const assistant = result.current.messages.find((m) => m.role === 'assistant');
    expect(assistant?.thinking).toBe('first second');
    expect(assistant?.content).toBe('answer');
  });

  it('attaches replay tool_result to its tool_call bubble by call_id', async () => {
    mockedReplay.mockImplementation(async (_conversationId, _token, onEvent) => {
      onEvent({
        event: 'tool_call',
        data: {
          name: 'list_tickets',
          args: {},
          call_id: 'call-1',
          message_id: 'msg-1',
        },
      });
      onEvent({
        event: 'tool_result',
        data: {
          name: 'list_tickets',
          call_id: 'call-1',
          content: '{"items":[]}',
        },
      });
      onEvent({
        event: 'done',
        data: {
          conversation_id: 'thread-1',
          requires_confirmation: false,
          messages_remaining: 0,
          execution_mode: 'copilot',
        },
      });
    });

    const { result } = renderHook(() => useOrchestratorChat(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.replayConversation('thread-1');
    });

    expect(result.current.messages).toHaveLength(1);
    const assistant = result.current.messages[0];
    expect(assistant.role).toBe('assistant');
    expect(assistant.toolCalls?.[0]).toMatchObject({ call_id: 'call-1' });
    expect(assistant.toolResults?.[0]).toMatchObject({ call_id: 'call-1' });
  });

  it('does not create an empty replay bubble for an orphan tool_result', async () => {
    mockedReplay.mockImplementation(async (_conversationId, _token, onEvent) => {
      onEvent({
        event: 'tool_result',
        data: {
          name: 'unknown',
          call_id: 'call-outside-tail',
          content: '{"ok":true}',
        },
      });
      onEvent({
        event: 'done',
        data: {
          conversation_id: 'thread-1',
          requires_confirmation: false,
          messages_remaining: 0,
          execution_mode: 'copilot',
        },
      });
    });

    const { result } = renderHook(() => useOrchestratorChat(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.replayConversation('thread-1');
    });

    expect(result.current.messages).toHaveLength(0);
  });

  it('does not keep replay bubbles that only contain an orphan tool_call', async () => {
    mockedReplay.mockImplementation(async (_conversationId, _token, onEvent) => {
      onEvent({
        event: 'tool_call',
        data: {
          name: 'create_ticket_form',
          args: { name: 'Intake' },
          call_id: 'call-1',
          message_id: 'msg-1',
        },
      });
      onEvent({
        event: 'done',
        data: {
          conversation_id: 'thread-1',
          requires_confirmation: false,
          messages_remaining: 0,
          execution_mode: 'orchestrate',
        },
      });
    });

    const { result } = renderHook(() => useOrchestratorChat(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.replayConversation('thread-1');
    });

    expect(result.current.messages).toHaveLength(0);
  });

  it('does not keep replay bubbles that only contain assistant_thinking', async () => {
    mockedReplay.mockImplementation(async (_conversationId, _token, onEvent) => {
      onEvent({
        event: 'user_message',
        data: { content: 'question' },
      });
      onEvent({
        event: 'assistant_thinking',
        data: { content: 'internal trace', message_id: 'msg-1' },
      });
      onEvent({
        event: 'done',
        data: {
          conversation_id: 'thread-1',
          requires_confirmation: false,
          messages_remaining: 0,
          execution_mode: 'copilot',
        },
      });
    });

    const { result } = renderHook(() => useOrchestratorChat(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.replayConversation('thread-1');
    });

    expect(result.current.messages).toHaveLength(1);
    expect(result.current.messages[0].role).toBe('user');
  });

  it('keeps orphan components but does not create empty older-message bubbles for orphan tool_results', async () => {
    mockedReplay.mockImplementation(async (_conversationId, _token, onEvent) => {
      onEvent({
        event: 'done',
        data: {
          conversation_id: 'thread-1',
          requires_confirmation: false,
          messages_remaining: 0,
          execution_mode: 'copilot',
          tail_start_index: 2,
          total_message_count: 5,
        },
      });
    });
    mockedFetchOlder.mockResolvedValue({
      messages: [
        {
          type: 'tool_result',
          name: 'render_component',
          call_id: 'call-1',
          content: '{"rendered": true}',
        },
        {
          type: 'component',
          block_id: 'block-1',
          name: 'DataTableCard',
          props: { title: 'Rows' },
        },
      ],
      has_more: false,
      next_before: null,
    });

    const { result } = renderHook(() => useOrchestratorChat(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.replayConversation('thread-1');
    });
    await waitFor(() => expect(result.current.hasOlderMessages).toBe(true));

    await act(async () => {
      await result.current.fetchOlderMessages();
    });

    expect(result.current.messages).toHaveLength(1);
    const assistant = result.current.messages[0];
    expect(assistant.role).toBe('assistant');
    expect(assistant.toolResults).toBeUndefined();
    expect(assistant.blocks?.[0]).toMatchObject({
      type: 'component',
      id: 'block-1',
      name: 'DataTableCard',
    });
  });

  it('does not keep older-message bubbles that only contain assistant_thinking', async () => {
    mockedReplay.mockImplementation(async (_conversationId, _token, onEvent) => {
      onEvent({
        event: 'done',
        data: {
          conversation_id: 'thread-1',
          requires_confirmation: false,
          messages_remaining: 0,
          execution_mode: 'copilot',
          tail_start_index: 1,
          total_message_count: 2,
        },
      });
    });
    mockedFetchOlder.mockResolvedValue({
      messages: [
        {
          type: 'assistant_thinking',
          content: 'internal trace',
          message_id: 'msg-1',
        },
      ],
      has_more: false,
      next_before: null,
    });

    const { result } = renderHook(() => useOrchestratorChat(), {
      wrapper: createWrapper(),
    });

    await act(async () => {
      await result.current.replayConversation('thread-1');
    });
    await waitFor(() => expect(result.current.hasOlderMessages).toBe(true));

    await act(async () => {
      await result.current.fetchOlderMessages();
    });

    expect(result.current.messages).toHaveLength(0);
  });
});

describe('useOrchestratorChat live stream', () => {
  it('uses done.reply when the live stream ends without token content', async () => {
    mockedStream.mockImplementation(async (_params, onEvent) => {
      onEvent({
        event: 'done',
        data: {
          conversation_id: 'thread-1',
          requires_confirmation: false,
          messages_remaining: 0,
          reply: 'Fallback reply from done',
          execution_mode: 'copilot',
        },
      });
    });

    const { result } = renderHook(() => useOrchestratorChat(), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.sendMessage('question');
    });

    await waitFor(() => expect(mockedStream).toHaveBeenCalled());
    await waitFor(() => expect(result.current.isStreaming).toBe(false));

    const assistant = result.current.messages.find((m) => m.role === 'assistant');
    expect(assistant?.content).toBe('Fallback reply from done');
  });

  it('does not let live done.reply overwrite streamed token content', async () => {
    mockedStream.mockImplementation(async (_params, onEvent) => {
      onEvent({ event: 'token', data: { content: 'Streamed ' } });
      onEvent({ event: 'token', data: { content: 'answer' } });
      onEvent({
        event: 'done',
        data: {
          conversation_id: 'thread-1',
          requires_confirmation: false,
          messages_remaining: 0,
          reply: 'Fallback reply from done',
          execution_mode: 'copilot',
        },
      });
    });

    const { result } = renderHook(() => useOrchestratorChat(), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.sendMessage('question');
    });

    await waitFor(() => expect(mockedStream).toHaveBeenCalled());
    await waitFor(() => expect(result.current.isStreaming).toBe(false));

    const assistant = result.current.messages.find((m) => m.role === 'assistant');
    expect(assistant?.content).toBe('Streamed answer');
  });
});
