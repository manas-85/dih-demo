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

/**
 * Module: Dashboard/Orchestrator/Hooks/UseChatHistory
 * TanStack Query hooks for orchestrator chat history CRUD — list, open,
 * rename, delete, and cache invalidation. All mutations use optimistic
 * cache updates via `setQueriesData` to avoid refetches.
 */

// ── Query Key & Auth ──────────────────────────────────────

/** Tenant-scoped query key for chat history list queries. */
function listKey() { return [tenantKey(), 'orchestrator', 'chat', 'history'] as const; }

/**
 * Extracts auth credentials from the Zustand auth store.
 * Uses `getState()` (not a hook) so it can be called inside async `queryFn`/`mutationFn`.
 */
async function getAuth(): Promise<{ token: string; refreshToken: string | null }> {
  const { token, getRefreshToken } = useAuthStore.getState();
  if (!token) throw new Error('Not authenticated');
  const refreshToken = await getRefreshToken();
  return { token, refreshToken };
}

// ── Hooks ─────────────────────────────────────────────────

/**
 * Fetches a paginated list of the current user's chat sessions.
 * Currently disabled (`enabled: false`) — the backend history endpoint is not yet implemented.
 *
 * @param _enabled - Reserved for future use; currently overridden to `false`.
 * @param limit - Max sessions to fetch (default 50).
 */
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

/** Mutation to fetch the full detail (messages + metadata) of a single chat session by thread ID. */
export function useOpenChat() {
  return useMutation<ChatHistoryDetail, Error, string>({
    mutationKey: ['orchestrator', 'chat', 'history', 'open'],
    mutationFn: async (threadId: string) => {
      const { token, refreshToken } = await getAuth();
      return orchestratorApi.getChat(threadId, token, refreshToken);
    },
  });
}

/**
 * Renames a chat session's title. On success, optimistically patches the
 * cached history list so the UI updates without a refetch.
 */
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

/**
 * Deletes a chat session by thread ID. On success, optimistically removes
 * the session from the cached history list.
 */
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

/** Returns a stable callback that invalidates all chat history queries, triggering a refetch. */
export function useInvalidateChatHistory() {
  const qc = useQueryClient();
  return useCallback(() => qc.invalidateQueries({ queryKey: listKey() }), [qc]);
}
