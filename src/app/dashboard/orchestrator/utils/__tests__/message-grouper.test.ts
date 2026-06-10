import type { HistoryMessageEntry } from '@/app/api/orchestrator';
import { MessageGrouper, convertHistoryEntries } from '../message-grouper';

// ---------------------------------------------------------------------------
// MessageGrouper — class API
// ---------------------------------------------------------------------------

describe('MessageGrouper', () => {
  let grouper: MessageGrouper;

  beforeEach(() => {
    grouper = new MessageGrouper();
  });

  // ---- Basic message types ------------------------------------------------

  it('groups a single user_message', () => {
    grouper.push({ type: 'user_message', content: 'Hello' });
    const result = grouper.flush();
    expect(result).toHaveLength(1);
    expect(result[0].role).toBe('user');
    expect(result[0].content).toBe('Hello');
  });
  it('groups a single assistant_message', () => {
    grouper.push({ type: 'assistant_message', content: 'Reply', message_id: 'msg-1' });
    const result = grouper.flush();
    expect(result).toHaveLength(1);
    expect(result[0].role).toBe('assistant');
    expect(result[0].content).toBe('Reply');
  });

  it('handles a basic user → assistant conversation', () => {
    grouper.push({ type: 'user_message', content: 'Question' });
    grouper.push({ type: 'assistant_message', content: 'Answer', message_id: 'msg-1' });
    const result = grouper.flush();
    expect(result).toHaveLength(2);
    expect(result[0].role).toBe('user');
    expect(result[1].role).toBe('assistant');
  });

  // ---- Thinking + message grouping by message_id -------------------------

  it('merges thinking and message with same message_id into one bubble', () => {
    grouper.push({ type: 'assistant_thinking', content: 'thinking...', message_id: 'msg-1' });
    grouper.push({ type: 'assistant_message', content: 'answer', message_id: 'msg-1' });
    const result = grouper.flush();
    expect(result).toHaveLength(1);
    expect(result[0].thinking).toBe('thinking...');
    expect(result[0].content).toBe('answer');
  });

  it('accumulates multiple thinking chunks with the same message_id', () => {
    grouper.push({ type: 'assistant_thinking', content: 'first ', message_id: 'msg-1' });
    grouper.push({ type: 'assistant_thinking', content: 'second', message_id: 'msg-1' });
    grouper.push({ type: 'assistant_message', content: 'answer', message_id: 'msg-1' });
    const result = grouper.flush();
    expect(result).toHaveLength(1);
    expect(result[0].thinking).toBe('first second');
  });

  it('creates separate bubbles for different message_ids', () => {
    grouper.push({ type: 'assistant_message', content: 'first', message_id: 'msg-1' });
    grouper.push({ type: 'assistant_message', content: 'second', message_id: 'msg-2' });
    const result = grouper.flush();
    expect(result).toHaveLength(2);
  });

  // ---- Tool calls & tool results ------------------------------------------

  it('attaches tool_call and tool_result to the same bubble by call_id', () => {
    grouper.push({
      type: 'tool_call',
      name: 'search',
      args: { q: 'test' },
      call_id: 'call-1',
      message_id: 'msg-1',
    });
    grouper.push({
      type: 'tool_result',
      name: 'search',
      call_id: 'call-1',
      content: '{"results": []}',
    });
    const result = grouper.flush();
    expect(result).toHaveLength(1);
    expect(result[0].toolCalls).toHaveLength(1);
    expect(result[0].toolResults).toHaveLength(1);
    expect(result[0].toolCalls![0].call_id).toBe('call-1');
    expect(result[0].toolResults![0].call_id).toBe('call-1');
  });

  it('drops orphan tool_result with no matching tool_call', () => {
    grouper.push({
      type: 'tool_result',
      name: 'search',
      call_id: 'orphan',
      content: '{}',
    });
    const result = grouper.flush();
    expect(result).toHaveLength(0);
  });

  it('attaches multiple tool_calls to the same bubble when message_id matches', () => {
    grouper.push({
      type: 'tool_call',
      name: 'search',
      args: {},
      call_id: 'call-1',
      message_id: 'msg-1',
    });
    grouper.push({
      type: 'tool_result',
      name: 'search',
      call_id: 'call-1',
      content: '{}',
    });
    grouper.push({
      type: 'tool_call',
      name: 'fetch',
      args: {},
      call_id: 'call-2',
      message_id: 'msg-1',
    });
    grouper.push({
      type: 'tool_result',
      name: 'fetch',
      call_id: 'call-2',
      content: '{}',
    });
    const result = grouper.flush();
    expect(result).toHaveLength(1);
    expect(result[0].toolCalls).toHaveLength(2);
    expect(result[0].toolResults).toHaveLength(2);
  });

  // ---- Components ---------------------------------------------------------

  it('attaches a component to the bubble that owns the last tool_result', () => {
    grouper.push({
      type: 'tool_call',
      name: 'render',
      args: {},
      call_id: 'call-1',
      message_id: 'msg-1',
    });
    grouper.push({
      type: 'tool_result',
      name: 'render',
      call_id: 'call-1',
      content: '{}',
    });
    grouper.push({
      type: 'component',
      block_id: 'blk-1',
      name: 'DataTableCard',
      props: { title: 'Data' },
    });
    const result = grouper.flush();
    expect(result).toHaveLength(1);
    expect(result[0].blocks).toHaveLength(1);
    expect(result[0].blocks![0]).toMatchObject({
      type: 'component',
      name: 'DataTableCard',
    });
  });

  it('creates a new assistant bubble for a component with no prior tool_result', () => {
    grouper.push({
      type: 'component',
      block_id: 'blk-1',
      name: 'DataTableCard',
      props: { title: 'Standalone' },
    });
    const result = grouper.flush();
    expect(result).toHaveLength(1);
    expect(result[0].role).toBe('assistant');
    expect(result[0].blocks).toHaveLength(1);
  });

  // ---- Attachments --------------------------------------------------------

  it('attaches pending attachments to the next user_message', () => {
    grouper.push({ type: 'attachment', filename: 'data.csv', doc_type: 'Spreadsheet' });
    grouper.push({ type: 'user_message', content: 'Check this file' });
    const result = grouper.flush();
    expect(result).toHaveLength(1);
    expect(result[0].attachments).toEqual([{ filename: 'data.csv', doc_type: 'Spreadsheet' }]);
  });

  it('handles multiple attachments before a user_message', () => {
    grouper.push({ type: 'attachment', filename: 'a.csv', doc_type: 'Spreadsheet' });
    grouper.push({ type: 'attachment', filename: 'b.pdf', doc_type: 'PDF' });
    grouper.push({ type: 'user_message', content: 'Check these' });
    const result = grouper.flush();
    expect(result[0].attachments).toHaveLength(2);
  });

  it('does not attach files to messages that arrive before them', () => {
    grouper.push({ type: 'user_message', content: 'No attachments here' });
    grouper.push({ type: 'attachment', filename: 'late.csv', doc_type: 'Spreadsheet' });
    grouper.push({ type: 'user_message', content: 'Has attachment' });
    const result = grouper.flush();
    expect(result[0].attachments).toBeUndefined();
    expect(result[1].attachments).toHaveLength(1);
  });

  it('derives attachment from document_filename on user_message (doc-QA replay)', () => {
    grouper.push({
      type: 'user_message',
      content: 'What was net revenue?',
      document_filename: 'report.pdf',
    });
    const result = grouper.flush();
    expect(result[0].attachments).toEqual([
      { filename: 'report.pdf', doc_type: 'PDF' },
    ]);
  });

  it('prefers legacy attachment events over document_filename', () => {
    grouper.push({ type: 'attachment', filename: 'data.csv', doc_type: 'Spreadsheet' });
    grouper.push({
      type: 'user_message',
      content: 'Analyze this',
      document_filename: 'data.csv',
    });
    const result = grouper.flush();
    expect(result[0].attachments).toEqual([
      { filename: 'data.csv', doc_type: 'Spreadsheet' },
    ]);
  });

  // ---- Plan actions (confirm/cancel) --------------------------------------

  it('maps confirm_plan_button source to planAction=confirmed', () => {
    grouper.push({
      type: 'user_message',
      content: 'Confirmed',
      source: 'confirm_plan_button',
    });
    const result = grouper.flush();
    expect(result[0].planAction).toBe('confirmed');
  });

  it('maps cancel_plan_button source to planAction=cancelled', () => {
    grouper.push({
      type: 'user_message',
      content: 'Cancelled',
      source: 'cancel_plan_button',
    });
    const result = grouper.flush();
    expect(result[0].planAction).toBe('cancelled');
  });

  it('does not set planAction for keyboard-sourced messages', () => {
    grouper.push({ type: 'user_message', content: 'Regular message' });
    const result = grouper.flush();
    expect(result[0].planAction).toBeUndefined();
  });

  // ---- [Stopped] handling -------------------------------------------------

  it('treats [Stopped] assistant_message as interrupted with empty content', () => {
    grouper.push({ type: 'assistant_thinking', content: 'analyzing', message_id: 'msg-1' });
    grouper.push({ type: 'assistant_message', content: '[Stopped]', message_id: 'msg-1' });
    grouper.push({ type: 'assistant_message', content: 'visible text', message_id: 'msg-2' });
    const result = grouper.flush();
    const stoppedBubble = result.find(m => m.interrupted);
    expect(stoppedBubble).toBeUndefined();

    grouper.reset();
    grouper.push({
      type: 'tool_call',
      name: 'search',
      args: {},
      call_id: 'call-1',
      message_id: 'msg-3',
    });
    grouper.push({
      type: 'tool_result',
      name: 'search',
      call_id: 'call-1',
      content: '{}',
    });
    grouper.push({ type: 'assistant_message', content: '[Stopped]', message_id: 'msg-3' });
    const result2 = grouper.flush();
    expect(result2).toHaveLength(1);
    expect(result2[0].interrupted).toBe(true);
    expect(result2[0].content).toBe('');
  });

  // ---- Truncated flag -----------------------------------------------------

  it('preserves truncated flag on user_message', () => {
    grouper.push({ type: 'user_message', content: 'truncated text', truncated: true });
    const result = grouper.flush();
    expect(result[0].truncated).toBe(true);
  });

  it('preserves truncated flag on assistant_message', () => {
    grouper.push({
      type: 'assistant_message',
      content: 'text',
      message_id: 'msg-1',
      truncated: true,
    });
    const result = grouper.flush();
    expect(result[0].truncated).toBe(true);
  });

  // ---- Visibility filtering -----------------------------------------------

  it('filters out assistant bubbles with only thinking (no visible surface)', () => {
    grouper.push({ type: 'assistant_thinking', content: 'hidden', message_id: 'msg-1' });
    const result = grouper.flush();
    expect(result).toHaveLength(0);
  });

  it('filters out assistant bubbles with only an orphan tool_call (no result)', () => {
    grouper.push({
      type: 'tool_call',
      name: 'search',
      args: {},
      call_id: 'call-1',
      message_id: 'msg-1',
    });
    const result = grouper.flush();
    expect(result).toHaveLength(0);
  });

  // ---- reset() ------------------------------------------------------------

  it('resets state for reuse', () => {
    grouper.push({ type: 'user_message', content: 'first batch' });
    grouper.flush();
    grouper.reset();
    grouper.push({ type: 'user_message', content: 'second batch' });
    const result = grouper.flush();
    expect(result).toHaveLength(1);
    expect(result[0].content).toBe('second batch');
  });

  // ---- Complex scenario ---------------------------------------------------

  it('handles a full conversation with interleaved events', () => {
    grouper.push({ type: 'attachment', filename: 'data.csv', doc_type: 'Spreadsheet' });
    grouper.push({ type: 'user_message', content: 'Analyze this file' });
    grouper.push({ type: 'assistant_thinking', content: 'analyzing...', message_id: 'msg-1' });
    grouper.push({
      type: 'tool_call',
      name: 'analyze',
      args: {},
      call_id: 'call-1',
      message_id: 'msg-1',
    });
    grouper.push({
      type: 'tool_result',
      name: 'analyze',
      call_id: 'call-1',
      content: '{"rows": 100}',
    });
    grouper.push({
      type: 'component',
      block_id: 'blk-1',
      name: 'DataTableCard',
      props: { title: 'Results' },
    });
    grouper.push({ type: 'assistant_message', content: 'Found 100 rows', message_id: 'msg-1' });

    const result = grouper.flush();
    expect(result).toHaveLength(2);

    const user = result[0];
    expect(user.role).toBe('user');
    expect(user.attachments).toHaveLength(1);

    const assistant = result[1];
    expect(assistant.role).toBe('assistant');
    expect(assistant.toolCalls).toHaveLength(1);
    expect(assistant.toolResults).toHaveLength(1);
    expect(assistant.blocks).toHaveLength(1);
    expect(assistant.content).toBe('Found 100 rows');
  });

  // ---- assistant_message after tool_call with no content ------------------

  it('merges assistant_message into existing tool_call bubble with empty content', () => {
    grouper.push({
      type: 'tool_call',
      name: 'search',
      args: {},
      call_id: 'call-1',
      message_id: 'msg-1',
    });
    grouper.push({
      type: 'tool_result',
      name: 'search',
      call_id: 'call-1',
      content: '{}',
    });
    grouper.push({
      type: 'assistant_message',
      content: 'Here are the results',
      message_id: 'msg-2',
    });
    const result = grouper.flush();
    expect(result).toHaveLength(1);
    expect(result[0].content).toBe('Here are the results');
    expect(result[0].toolCalls).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// convertHistoryEntries (convenience wrapper)
// ---------------------------------------------------------------------------

describe('convertHistoryEntries', () => {
  it('converts an empty array to an empty result', () => {
    expect(convertHistoryEntries([])).toEqual([]);
  });

  it('produces the same output as manual push/flush', () => {
    const entries: HistoryMessageEntry[] = [
      { type: 'user_message', content: 'Hello' },
      { type: 'assistant_message', content: 'Hi', message_id: 'msg-1' },
    ];
    const result = convertHistoryEntries(entries);
    expect(result).toHaveLength(2);
    expect(result[0].role).toBe('user');
    expect(result[1].role).toBe('assistant');
  });
});
