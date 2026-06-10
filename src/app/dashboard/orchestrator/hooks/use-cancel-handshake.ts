'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { useAuthStore } from '@/lib/stores/auth-store';
import { orchestratorApi } from '@/app/api/orchestrator';

/**
 * Soft timeout for the cancellation handshake.
 *
 * The backend's cancellation flow can take 10-20s end-to-end:
 *  1. Current batch step completes (2-5s)
 *  2. Remaining commands flipped to cancelled + summary AIMessage (instant)
 *  3. Batch-summary LLM call (5-10s)
 *  4. Done event with interrupt_type='cancelled' arrives
 *
 * 30s gives the backend time to deliver the full summary; in pathological
 * cases the safety valve still fires.
 */
const CANCEL_HANDSHAKE_TIMEOUT_MS = 30_000;

export interface UseCancelHandshakeReturn {
  isCancelling: boolean;
  cancelRef: React.RefObject<AbortController | null>;
  stopStreaming: () => void;
  clearCancelState: () => void;
  onDoneCancelled: () => void;
}

/**
 * Manages the cancellation handshake between frontend and backend.
 *
 * When the user hits Stop/Esc:
 *  1. Marks the streaming bubble as interrupted (via setMessages callback)
 *  2. POSTs /chat/{conversation_id}/cancel
 *  3. Waits up to CANCEL_HANDSHAKE_TIMEOUT_MS for done(cancelled)
 *  4. On timeout, force-aborts the local SSE connection
 */
export function useCancelHandshake(
  conversationIdRef: React.RefObject<string | null>,
  isStreamingRef: React.RefObject<boolean>,
  setIsStreaming: (v: boolean) => void,
  onInterruptBubble: () => void,
  onForceAbort: () => void,
  activeRunIdRef?: React.RefObject<string | null>,
): UseCancelHandshakeReturn {
  const [isCancelling, setIsCancelling] = useState(false);
  const isCancellingRef = useRef(false);
  const cancelRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCancelState = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    isCancellingRef.current = false;
    setIsCancelling(false);
  }, []);

  const onDoneCancelled = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    isCancellingRef.current = false;
    setIsCancelling(false);
  }, []);

  const stopStreaming = useCallback(() => {
    if (isCancellingRef.current) return;
    if (!isStreamingRef.current && timerRef.current === null) return;

    isCancellingRef.current = true;
    setIsCancelling(true);

    const convId = conversationIdRef.current;

    onInterruptBubble();

    if (convId) {
      (async () => {
        try {
          const { token } = useAuthStore.getState();
          if (!token) return;
          await orchestratorApi.cancelBatch(convId, token, activeRunIdRef?.current);
        } catch (err) {
          console.warn('[orchestrator] cancel request failed:', err);
        }
      })();
    }

    if (timerRef.current) clearTimeout(timerRef.current);

    const forceAbort = () => {
      timerRef.current = null;
      isCancellingRef.current = false;
      setIsCancelling(false);
      console.warn('[orchestrator] cancel handshake timed out — force-aborting local stream');
      cancelRef.current?.abort();
      cancelRef.current = null;
      onForceAbort();
      setIsStreaming(false);
    };

    if (!convId) {
      forceAbort();
      return;
    }

    timerRef.current = setTimeout(forceAbort, CANCEL_HANDSHAKE_TIMEOUT_MS);
  }, [conversationIdRef, isStreamingRef, setIsStreaming, onInterruptBubble, onForceAbort]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, []);

  return { isCancelling, cancelRef, stopStreaming, clearCancelState, onDoneCancelled };
}
