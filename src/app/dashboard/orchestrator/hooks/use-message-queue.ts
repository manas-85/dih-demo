'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { QUEUE_DRAIN_DELAY_MS } from '../constants';

const MAX_QUEUED_MESSAGES = 3;

export interface UseMessageQueueReturn {
  queuedMessages: string[];
  enqueue: (text: string) => boolean;
  clearQueue: () => void;
  maxQueueSize: number;
}

/**
 * FIFO message queue — buffers user messages while the chat is streaming.
 * Automatically drains the oldest queued message when streaming ends.
 *
 * @param isStreaming Whether the chat is currently streaming a response.
 * @param sendMessage Callback to dispatch the next queued message.
 */
export function useMessageQueue(
  isStreaming: boolean,
  sendMessage: (text: string) => void,
): UseMessageQueueReturn {
  const [queuedMessages, setQueuedMessages] = useState<string[]>([]);
  const queueRef = useRef<string[]>([]);

  const sendMessageRef = useRef(sendMessage);
  sendMessageRef.current = sendMessage;

  const enqueue = useCallback(
    (text: string): boolean => {
      if (queueRef.current.length >= MAX_QUEUED_MESSAGES) return false;
      queueRef.current = [...queueRef.current, text];
      setQueuedMessages([...queueRef.current]);
      return true;
    },
    [],
  );

  const clearQueue = useCallback(() => {
    queueRef.current = [];
    setQueuedMessages([]);
  }, []);

  useEffect(() => {
    if (isStreaming) return;
    if (queueRef.current.length === 0) return;
    const [next, ...rest] = queueRef.current;
    queueRef.current = rest;
    setQueuedMessages(rest);
    const t = setTimeout(() => sendMessageRef.current(next), QUEUE_DRAIN_DELAY_MS);
    return () => clearTimeout(t);
  }, [isStreaming]);

  return { queuedMessages, enqueue, clearQueue, maxQueueSize: MAX_QUEUED_MESSAGES };
}
