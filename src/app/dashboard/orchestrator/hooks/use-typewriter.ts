'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import type { ChatBlock } from '../types/orchestrator';
import {
  TYPEWRITER_FRAME_MS,
  TYPEWRITER_STREAMING_DIVISOR,
  TYPEWRITER_DRAINING_DIVISOR,
  TYPEWRITER_MIN_STEP,
} from '../constants';

/**
 * Gradually reveals markdown text in chat blocks character by character,
 * creating a live typing effect. Speed adapts to buffer size — faster when
 * more text is queued, slower for a natural cadence when keeping up.
 *
 * When streaming ends the animation continues draining at a faster rate
 * instead of snapping to full, so post-tool-call text still types out.
 */
export function useTypewriter(
  blocks: ChatBlock[] | undefined | null,
  isStreaming: boolean,
): { blocks: ChatBlock[] | undefined | null; isTyping: boolean } {
  const totalLength = useMemo(() => {
    if (!blocks) return 0;
    return blocks.reduce(
      (sum, b) => sum + (b.type === 'markdown' ? b.text.length : 0),
      0,
    );
  }, [blocks]);

  const [displayedLength, setDisplayedLength] = useState(() =>
    isStreaming ? 0 : totalLength,
  );

  const targetRef = useRef(totalLength);
  targetRef.current = totalLength;

  const isStreamingRef = useRef(isStreaming);
  isStreamingRef.current = isStreaming;

  // Single long-lived interval — types when there's unrevealed text,
  // idles (no-op setState) when caught up. Drains faster once streaming
  // ends so the tail doesn't lag after the response completes.
  useEffect(() => {
    const timer = setInterval(() => {
      setDisplayedLength((prev) => {
        const target = targetRef.current;
        if (prev >= target) return prev;
        const gap = target - prev;
        const divisor = isStreamingRef.current ? TYPEWRITER_STREAMING_DIVISOR : TYPEWRITER_DRAINING_DIVISOR;
        const step = Math.max(TYPEWRITER_MIN_STEP, Math.ceil(gap / divisor));
        return Math.min(prev + step, target);
      });
    }, TYPEWRITER_FRAME_MS);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps — refs and
    // stable setState keep the closure current; restarting on every
    // isStreaming flip would reset the drain mid-animation.
  }, []);

  const isTyping = displayedLength < totalLength;

  const revealedBlocks = useMemo(() => {
    if (!blocks) return blocks;
    if (displayedLength >= totalLength) return blocks;

    let budget = displayedLength;
    const result: ChatBlock[] = [];

    for (const block of blocks) {
      if (block.type !== 'markdown') {
        result.push(block);
        continue;
      }
      if (budget <= 0) break;
      if (budget >= block.text.length) {
        result.push(block);
        budget -= block.text.length;
      } else {
        result.push({ ...block, text: block.text.slice(0, budget) });
        budget = 0;
      }
    }

    return result;
  }, [blocks, displayedLength, totalLength]);

  return { blocks: revealedBlocks, isTyping };
}
