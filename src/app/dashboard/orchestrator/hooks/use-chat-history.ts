'use client';

import { useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/lib/stores/auth-store';
import { tenantKey } from '@/lib/utils/query-keys';
import {
  orchestratorApi,
  type ChatHistoryDetail,
  type ChatHistoryListResponse,
  type ChatHistorySessionSummary,
} from '@/app/api/orchestrator';

function listKey() { return [tenantKey(), 'orchestrator', 'chat', 'history'] as const; }

async function getAuth(): Promise<{ token: string; refreshToken: string | null }> {
  const { token, getRefreshToken } = useAuthStore.getState();
  if (!token) throw new Error('Not authenticated');
  const refreshToken = await getRefreshToken();
  return { token, refreshToken };
}

// Backend chat history API not implemented yet — disable the query.
export function useChatHistoryList(_enabled = true, limit = 50) {
  return useQuery<ChatHistoryListResponse>({
    queryKey: [...listKey(), { limit }],
    enabled: false,
    staleTime: 10_000,
    queryFn: async () => {
      const { token, refreshToken } = await getAuth();
      return orchestratorApi.listChats(token, refreshToken, limit);
    },
  });
}

export function useOpenChat() {
  return useMutation<ChatHistoryDetail, Error, string>({
    mutationKey: ['orchestrator', 'chat', 'history', 'open'],
    mutationFn: async (threadId: string) => {
      const { token, refreshToken } = await getAuth();
      return orchestratorApi.getChat(threadId, token, refreshToken);
    },
  });
}

export function useRenameChat() {
  const qc = useQueryClient();
  return useMutation<ChatHistorySessionSummary, Error, { threadId: string; title: string }>({
    mutationKey: ['orchestrator', 'chat', 'history', 'rename'],
    mutationFn: async ({ threadId, title }) => {
      const { token, refreshToken } = await getAuth();
      return orchestratorApi.renameChat(threadId, title, token, refreshToken);
    },
    onSuccess: (updated) => {
      qc.setQueriesData<ChatHistoryListResponse>({ queryKey: listKey() }, (prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          sessions: prev.sessions.map((s) =>
            s.thread_id === updated.thread_id ? { ...s, ...updated } : s,
          ),
        };
      });
    },
  });
}

export function useDeleteChat() {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationKey: ['orchestrator', 'chat', 'history', 'delete'],
    mutationFn: async (threadId: string) => {
      const { token, refreshToken } = await getAuth();
      await orchestratorApi.deleteChat(threadId, token, refreshToken);
    },
    onSuccess: (_void, threadId) => {
      qc.setQueriesData<ChatHistoryListResponse>({ queryKey: listKey() }, (prev) => {
        if (!prev) return prev;
        return { ...prev, sessions: prev.sessions.filter((s) => s.thread_id !== threadId) };
      });
    },
  });
}

export function useInvalidateChatHistory() {
  const qc = useQueryClient();
  return useCallback(() => qc.invalidateQueries({ queryKey: listKey() }), [qc]);
}
