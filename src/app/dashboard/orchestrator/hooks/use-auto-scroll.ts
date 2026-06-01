'use client';

import { useRef, useCallback, useEffect } from 'react';
import type { ChatMessage } from '../types/orchestrator';

const SCROLL_TOP_THRESHOLD = 100;
const SCROLL_BOTTOM_GAP = 100;
const SCROLL_RESUME_DELAY_MS = 10_000;

export interface UseAutoScrollReturn {
  /** Ref for the scroll container element. */
  containerRef: React.RefObject<HTMLDivElement | null>;
  /** Ref for an empty div at the bottom of the messages list (scroll-to target). */
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  /** Ref for the scroll-to-bottom button (manipulated via style for performance). */
  scrollBtnRef: React.RefObject<HTMLDivElement | null>;
  /** Attach as the container's `onScroll` handler. */
  handleScroll: () => void;
  /** Smoothly scroll to the bottom and reset user-scrolled state. */
  scrollToBottom: () => void;
  /** Reset user-scrolled flag (call after the user sends a message). */
  resetUserScrolled: () => void;
}

/**
 * Manages auto-scrolling behavior for the chat message list.
 *
 * - Scrolls to bottom on new messages unless the user manually scrolled up.
 * - Preserves scroll position when older messages are prepended at the top.
 * - Shows/hides a scroll-to-bottom FAB via direct style manipulation (no re-renders).
 * - Triggers `fetchOlderMessages` when scrolled near the top.
 */
export function useAutoScroll(
  messages: ChatMessage[],
  fetchOlderMessages: () => void,
  hasOlderMessages: boolean,
  isLoadingOlder: boolean,
): UseAutoScrollReturn {
  const containerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollBtnRef = useRef<HTMLDivElement>(null);

  const userScrolledRef = useRef(false);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const scrollRafRef = useRef<number | null>(null);
  const prevScrolledUpRef = useRef(false);
  const prevMessageCountRef = useRef(0);

  const fetchOlderRef = useRef(fetchOlderMessages);
  fetchOlderRef.current = fetchOlderMessages;
  const hasOlderRef = useRef(hasOlderMessages);
  hasOlderRef.current = hasOlderMessages;
  const isLoadingOlderRef = useRef(isLoadingOlder);
  isLoadingOlderRef.current = isLoadingOlder;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const prevCount = prevMessageCountRef.current;
    const currentCount = messages.length;
    prevMessageCountRef.current = currentCount;

    if (currentCount > prevCount && prevCount > 0 && el.scrollTop < 50) {
      const prevHeight = el.scrollHeight;
      requestAnimationFrame(() => {
        el.scrollTop = el.scrollHeight - prevHeight;
      });
    } else if (!userScrolledRef.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages]);

  const updateScrollBtn = useCallback((scrolledUp: boolean) => {
    const btn = scrollBtnRef.current;
    if (!btn) return;
    btn.style.opacity = scrolledUp ? '1' : '0';
    btn.style.pointerEvents = scrolledUp ? 'auto' : 'none';
    btn.style.transform = scrolledUp ? 'translate(-50%, -8px)' : 'translate(-50%, 4px)';
  }, []);

  const handleScroll = useCallback(() => {
    if (scrollRafRef.current) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const el = containerRef.current;
      if (!el) return;

      if (el.scrollTop < SCROLL_TOP_THRESHOLD && hasOlderRef.current && !isLoadingOlderRef.current) {
        fetchOlderRef.current();
      }

      const gap = el.scrollHeight - el.scrollTop - el.clientHeight;
      const scrolledUp = gap > SCROLL_BOTTOM_GAP;
      userScrolledRef.current = scrolledUp;
      if (scrolledUp !== prevScrolledUpRef.current) {
        prevScrolledUpRef.current = scrolledUp;
        updateScrollBtn(scrolledUp);
      }
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
      if (userScrolledRef.current) {
        scrollTimeoutRef.current = setTimeout(() => {
          userScrolledRef.current = false;
        }, SCROLL_RESUME_DELAY_MS);
      }
    });
  }, [updateScrollBtn]);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, []);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    userScrolledRef.current = false;
    prevScrolledUpRef.current = false;
    updateScrollBtn(false);
  }, [updateScrollBtn]);

  const resetUserScrolled = useCallback(() => {
    userScrolledRef.current = false;
  }, []);

  return {
    containerRef,
    messagesEndRef,
    scrollBtnRef,
    handleScroll,
    scrollToBottom,
    resetUserScrolled,
  };
}
