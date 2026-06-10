'use client';

import { useCallback } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/lib/stores/auth-store';
import { tenantKey } from '@/lib/utils/query-keys';
import {
  orchestratorApi,
  type ConversationListResponse,
  type ConversationSummary,
  type PatchConversationBody,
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

interface PatchConversationVars {
  conversationId: string;
  title?: string;
  is_favorite?: boolean;
}

export function usePatchConversation() {
  const qc = useQueryClient();
  return useMutation<void, Error, PatchConversationVars, { prev: [unknown, ConversationListResponse | undefined][] }>({
    mutationFn: async ({ conversationId, title, is_favorite }) => {
      const { token } = await getAuth();
      const body: PatchConversationBody = {};
      if (title !== undefined) body.title = title;
      if (is_favorite !== undefined) body.is_favorite = is_favorite;
      await orchestratorApi.patchConversation(conversationId, token, body);
    },
    onMutate: async (vars) => {
      await qc.cancelQueries({ queryKey: listKey() });
      const prev = qc.getQueriesData<ConversationListResponse>({ queryKey: listKey() });
      qc.setQueriesData<ConversationListResponse>({ queryKey: listKey() }, (old) => {
        if (!old) return old;
        return {
          ...old,
          conversations: old.conversations.map((c) =>
            c.thread_id === vars.conversationId
              ? {
                  ...c,
                  ...(vars.title !== undefined ? { display_title: vars.title } : {}),
                  ...(vars.is_favorite !== undefined ? { is_favorite: vars.is_favorite } : {}),
                }
              : c
          ),
        };
      });
      return { prev };
    },
    onError: (_err, _vars, context) => {
      if (context?.prev) {
        for (const [key, data] of context.prev) {
          qc.setQueryData(key as readonly unknown[], data);
        }
      }
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: listKey() });
    },
  });
}

export function useInvalidateConversations() {
  const qc = useQueryClient();
  return useCallback(() => qc.invalidateQueries({ queryKey: listKey() }), [qc]);
}

export type { ConversationSummary };
