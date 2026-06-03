/**
 * Module: MessageGrouper — pure utility for grouping SSE events into chat
 * message bubbles. Used by both the live SSE handler and conversation replay
 * to eliminate duplicated grouping logic.
 *
 * The grouper tracks which bubble is "current" based on message_id continuity.
 * Events sharing the same non-null message_id merge into one bubble; a new
 * message_id (or null) starts a new bubble.
 */

import type {
  ChatBlock,
  ChatMessage,
  ChatMessageAttachment,
  ToolCallEventData,
  ToolResultEventData,
} from '../types/orchestrator';
import type { HistoryMessageEntry } from '@/app/api/orchestrator';
import { generateId, hasVisibleReplayedAssistantSurface, planActionFromSource, buildAttachmentList, docTypeFromFilename } from './sse-helpers';
import { STOPPED_CONTENT_MARKER } from '../constants';

// ---------------------------------------------------------------------------
// Group state — tracks the current bubble for message_id-based grouping
// ---------------------------------------------------------------------------

export interface GroupState {
  bubbleId: string | null;
  messageId: string | null;
}

/**
 * Stateful message grouper that converts a flat stream of SSE-style events
 * into grouped ChatMessage bubbles.
 *
 * Usage:
 *   const grouper = new MessageGrouper();
 *   for (const entry of entries) grouper.push(entry);
 *   const messages = grouper.flush();
 */
export class MessageGrouper {
  private result: ChatMessage[] = [];
  private bubble: ChatMessage | null = null;
  private groupMid: string | null = null;
  private toolCallBubbleIds = new Map<string, string>();
  private lastToolResultBubbleId: string | null = null;
  private pendingAttachments: ChatMessageAttachment[] = [];

  /** Flush the current bubble to the result list (if visible). */
  private flushBubble(): void {
    if (this.bubble && hasVisibleReplayedAssistantSurface(this.bubble)) {
      this.result.push(this.bubble);
    }
    this.bubble = null;
    this.groupMid = null;
  }

  private findAssistantBubble(id: string | null): ChatMessage | null {
    if (!id) return null;
    if (this.bubble?.id === id && this.bubble.role === 'assistant') return this.bubble;
    return this.result.find((m) => m.id === id && m.role === 'assistant') ?? null;
  }

  private ensureAssistantBubble(): ChatMessage {
    if (!this.bubble) {
      this.bubble = {
        id: generateId(),
        role: 'assistant',
        content: '',
        timestamp: new Date(),
      };
      this.groupMid = null;
    }
    return this.bubble;
  }

  /** Process a single history entry. */
  push(entry: HistoryMessageEntry): void {
    switch (entry.type) {
      case 'attachment': {
        this.pendingAttachments.push({
          filename: entry.filename ?? '',
          doc_type: entry.doc_type ?? 'File',
        });
        break;
      }
      case 'user_message': {
        this.flushBubble();
        const planAction = planActionFromSource(entry.source);
        let attachments = buildAttachmentList(this.pendingAttachments);
        this.pendingAttachments = [];
        if (!attachments && entry.document_filename) {
          attachments = [{
            filename: entry.document_filename,
            doc_type: docTypeFromFilename(entry.document_filename),
          }];
        }
        this.result.push({
          id: generateId(),
          role: 'user',
          content: entry.content ?? '',
          timestamp: new Date(),
          truncated: entry.truncated,
          planAction,
          attachments,
        });
        this.lastToolResultBubbleId = null;
        break;
      }
      case 'assistant_thinking': {
        const mid = entry.message_id ?? null;
        if (mid && mid === this.groupMid && this.bubble) {
          this.bubble.thinking = `${this.bubble.thinking ?? ''}${entry.content ?? ''}`;
          this.bubble.truncated = entry.truncated || this.bubble.truncated;
        } else {
          this.flushBubble();
          this.groupMid = mid;
          this.bubble = {
            id: generateId(),
            role: 'assistant',
            content: '',
            thinking: entry.content ?? '',
            timestamp: new Date(),
            truncated: entry.truncated,
          };
          this.lastToolResultBubbleId = null;
        }
        break;
      }
      case 'assistant_message': {
        const mid = entry.message_id ?? null;
        const rawContent = entry.content ?? '';
        const stopped = rawContent === STOPPED_CONTENT_MARKER;
        const content = stopped ? '' : rawContent;
        if (mid && mid === this.groupMid && this.bubble) {
          this.bubble.content = content;
          this.bubble.truncated = entry.truncated || this.bubble.truncated;
          if (stopped) this.bubble.interrupted = true;
        } else if (this.bubble && this.bubble.role === 'assistant' && !this.bubble.content && this.bubble.toolCalls?.length) {
          this.groupMid = mid;
          this.bubble.content = content;
          this.bubble.truncated = entry.truncated || this.bubble.truncated;
          if (stopped) this.bubble.interrupted = true;
        } else {
          this.flushBubble();
          this.groupMid = mid;
          this.bubble = {
            id: generateId(),
            role: 'assistant',
            content,
            timestamp: new Date(),
            truncated: entry.truncated,
            ...(stopped && { interrupted: true }),
          };
          this.lastToolResultBubbleId = null;
        }
        break;
      }
      case 'tool_call': {
        const mid = entry.message_id ?? null;
        const tc: ToolCallEventData = {
          name: entry.name ?? '',
          args: entry.args ?? {},
          call_id: entry.call_id ?? '',
          message_id: mid,
        };
        if (mid && mid === this.groupMid && this.bubble) {
          this.bubble.toolCalls = [...(this.bubble.toolCalls || []), tc];
        } else {
          if (!this.bubble || this.bubble.role !== 'assistant' || this.groupMid !== mid) {
            this.flushBubble();
          }
          this.groupMid = mid;
          if (!this.bubble) {
            this.bubble = { id: generateId(), role: 'assistant', content: '', timestamp: new Date() };
          }
          this.bubble.toolCalls = [...(this.bubble.toolCalls || []), tc];
        }
        if (tc.call_id && this.bubble) this.toolCallBubbleIds.set(tc.call_id, this.bubble.id);
        break;
      }
      case 'tool_result': {
        const tr: ToolResultEventData = {
          name: entry.name ?? '',
          call_id: entry.call_id ?? '',
          content: entry.content ?? '',
        };
        const target = this.findAssistantBubble(this.toolCallBubbleIds.get(tr.call_id) ?? null);
        if (!target) break;
        target.toolResults = [...(target.toolResults || []), tr];
        this.lastToolResultBubbleId = target.id;
        break;
      }
      case 'component': {
        const target = this.findAssistantBubble(this.lastToolResultBubbleId) ?? this.ensureAssistantBubble();
        const block: ChatBlock = {
          type: 'component',
          id: entry.block_id ?? generateId(),
          name: entry.name ?? '',
          props: entry.props ?? {},
        };
        target.blocks = [...(target.blocks || []), block];
        break;
      }
    }
  }

  /** Flush any pending bubble and return the complete message list. */
  flush(): ChatMessage[] {
    this.flushBubble();
    return this.result;
  }

  /** Reset all internal state for reuse. */
  reset(): void {
    this.result = [];
    this.bubble = null;
    this.groupMid = null;
    this.toolCallBubbleIds.clear();
    this.lastToolResultBubbleId = null;
    this.pendingAttachments = [];
  }
}

/**
 * Convenience function — converts history entries to ChatMessages using
 * the MessageGrouper. Drop-in replacement for the old convertHistoryEntries.
 */
export function convertHistoryEntries(entries: HistoryMessageEntry[]): ChatMessage[] {
  const grouper = new MessageGrouper();
  for (const entry of entries) grouper.push(entry);
  return grouper.flush();
}
