'use client';

import { useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/lib/stores/auth-store';
import { tenantKey } from '@/lib/utils/query-keys';
import {
  orchestratorApi,
  type ConversationListResponse,
  type ConversationSummary,
  type OlderMessagesResponse,
} from '@/app/api/orchestrator';

// ── Query Key & Auth ──────────────────────────────────────

function listKey() { return [tenantKey(), 'orchestrator', 'conversations'] as const; }

async function getAuth(): Promise<{ token: string }> {
  const { token } = useAuthStore.getState();
  if (!token) throw new Error('Not authenticated');
  return { token };
}

// ── Hooks ─────────────────────────────────────────────────

export function useConversationList(enabled = true, limit = 20) {
  return useQuery<ConversationListResponse>({
    queryKey: [...listKey(), { limit }],
    enabled,
    staleTime: 10_000,
    queryFn: async () => {
      const { token } = await getAuth();
      return orchestratorApi.listConversations(token, limit);
    },
  });
}

export function useDeleteConversation() {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationKey: ['orchestrator', 'conversations', 'delete'],
    mutationFn: async (conversationId: string) => {
      const { token } = await getAuth();
      await orchestratorApi.deleteConversation(conversationId, token);
    },
    onSuccess: (_void, conversationId) => {
      qc.setQueriesData<ConversationListResponse>({ queryKey: listKey() }, (prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          conversations: prev.conversations.filter((c) => c.thread_id !== conversationId),
        };
      });
    },
  });
}

export function useOlderMessages() {
  return useMutation<OlderMessagesResponse, Error, { conversationId: string; before: number; limit?: number }>({
    mutationKey: ['orchestrator', 'conversations', 'older-messages'],
    mutationFn: async ({ conversationId, before, limit }) => {
      const { token } = await getAuth();
      return orchestratorApi.getOlderMessages(conversationId, before, token, limit);
    },
  });
}

export function useInvalidateConversations() {
  const qc = useQueryClient();
  return useCallback(() => qc.invalidateQueries({ queryKey: listKey() }), [qc]);
}

export type { ConversationSummary };
