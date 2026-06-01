import type { OrchestratorSSEEvent } from '@/app/api/orchestrator';
import type { ChatBlock, ComponentEventData } from '../../types/orchestrator';
import {
  toSSEEvent,
  SSE_EVENT_TYPES,
  generateId,
  docTypeFromFilename,
  appendTokenToBlocks,
  appendComponentToBlocks,
  hasVisibleReplayedAssistantSurface,
  planActionFromSource,
  buildAttachmentList,
  CONFIRMATION_TTL_MS,
  ASSISTANT_ROLE,
  USER_ROLE,
  YES_WORDS,
  NO_WORDS,
} from '../sse-helpers';

// ---------------------------------------------------------------------------
// toSSEEvent
// ---------------------------------------------------------------------------

describe('toSSEEvent', () => {
  it('returns a typed SSEEvent for every valid event type', () => {
    for (const eventType of SSE_EVENT_TYPES) {
      const raw: OrchestratorSSEEvent = { event: eventType, data: { content: 'x' } };
      const result = toSSEEvent(raw);
      expect(result).not.toBeNull();
      expect(result!.event).toBe(eventType);
    }
  });

  it('returns null for an unknown event type', () => {
    const raw = { event: 'unknown_event', data: { content: 'x' } } as OrchestratorSSEEvent;
    expect(toSSEEvent(raw)).toBeNull();
  });

  it('returns null when data is null', () => {
    const raw = { event: 'token', data: null } as unknown as OrchestratorSSEEvent;
    expect(toSSEEvent(raw)).toBeNull();
  });

  it('returns null when data is undefined', () => {
    const raw = { event: 'token', data: undefined } as unknown as OrchestratorSSEEvent;
    expect(toSSEEvent(raw)).toBeNull();
  });

  it('returns null when data is a string (not an object)', () => {
    const raw = { event: 'token', data: 'hello' } as unknown as OrchestratorSSEEvent;
    expect(toSSEEvent(raw)).toBeNull();
  });

  it('returns null when data is a number', () => {
    const raw = { event: 'token', data: 42 } as unknown as OrchestratorSSEEvent;
    expect(toSSEEvent(raw)).toBeNull();
  });

  it('accepts an empty object as data payload', () => {
    const raw: OrchestratorSSEEvent = { event: 'done', data: {} as any };
    expect(toSSEEvent(raw)).not.toBeNull();
  });
});

// ---------------------------------------------------------------------------
// SSE_EVENT_TYPES completeness
// ---------------------------------------------------------------------------

describe('SSE_EVENT_TYPES', () => {
  it('contains no duplicates', () => {
    const unique = new Set(SSE_EVENT_TYPES);
    expect(unique.size).toBe(SSE_EVENT_TYPES.length);
  });

  it('has at least the core event types', () => {
    const core = ['token', 'done', 'error', 'confirmation', 'disambiguation'];
    for (const t of core) {
      expect(SSE_EVENT_TYPES).toContain(t);
    }
  });
});

// ---------------------------------------------------------------------------
// generateId
// ---------------------------------------------------------------------------

describe('generateId', () => {
  it('returns a non-empty string', () => {
    expect(generateId().length).toBeGreaterThan(0);
  });

  it('returns unique IDs on successive calls', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateId()));
    expect(ids.size).toBe(100);
  });
});

// ---------------------------------------------------------------------------
// docTypeFromFilename
// ---------------------------------------------------------------------------

describe('docTypeFromFilename', () => {
  it.each([
    ['report.xlsx', 'Spreadsheet'],
    ['data.csv', 'Spreadsheet'],
    ['invoice.pdf', 'PDF'],
    ['letter.docx', 'Document'],
    ['slides.pptx', 'Presentation'],
    ['notes.txt', 'Text'],
    ['readme.md', 'Text'],
    ['config.json', 'Data'],
    ['schema.yaml', 'Data'],
    ['page.html', 'Data'],
  ])('maps %s to %s', (filename, expected) => {
    expect(docTypeFromFilename(filename)).toBe(expected);
  });

  it('returns File for unknown extensions', () => {
    expect(docTypeFromFilename('photo.png')).toBe('File');
  });

  it('returns File for files without an extension', () => {
    expect(docTypeFromFilename('Makefile')).toBe('File');
  });

  it('is case-insensitive for extensions', () => {
    expect(docTypeFromFilename('REPORT.XLSX')).toBe('Spreadsheet');
    expect(docTypeFromFilename('data.CSV')).toBe('Spreadsheet');
  });

  it('handles files with multiple dots', () => {
    expect(docTypeFromFilename('my.report.final.pdf')).toBe('PDF');
  });
});

// ---------------------------------------------------------------------------
// appendTokenToBlocks
// ---------------------------------------------------------------------------

describe('appendTokenToBlocks', () => {
  it('creates a new markdown block from null blocks', () => {
    const result = appendTokenToBlocks(null, 'hello');
    expect(result).toHaveLength(1);
    expect(result[0].type).toBe('markdown');
    expect((result[0] as { text: string }).text).toBe('hello');
  });

  it('creates a new markdown block from empty array', () => {
    const result = appendTokenToBlocks([], 'hello');
    expect(result).toHaveLength(1);
  });

  it('creates a new markdown block from undefined', () => {
    const result = appendTokenToBlocks(undefined, 'hello');
    expect(result).toHaveLength(1);
  });

  it('appends text to the last markdown block', () => {
    const existing: ChatBlock[] = [
      { type: 'markdown', id: 'b1', text: 'Hello ' },
    ];
    const result = appendTokenToBlocks(existing, 'World');
    expect(result).toHaveLength(1);
    expect((result[0] as { text: string }).text).toBe('Hello World');
  });

  it('creates a new block when the last block is a component', () => {
    const existing: ChatBlock[] = [
      { type: 'component', id: 'c1', name: 'DataTableCard', props: {} },
    ];
    const result = appendTokenToBlocks(existing, 'After component');
    expect(result).toHaveLength(2);
    expect(result[1].type).toBe('markdown');
  });

  it('does not mutate the original blocks array', () => {
    const existing: ChatBlock[] = [
      { type: 'markdown', id: 'b1', text: 'original' },
    ];
    const result = appendTokenToBlocks(existing, ' added');
    expect(existing[0]).toEqual({ type: 'markdown', id: 'b1', text: 'original' });
    expect(result).not.toBe(existing);
  });
});

// ---------------------------------------------------------------------------
// appendComponentToBlocks
// ---------------------------------------------------------------------------

describe('appendComponentToBlocks', () => {
  const componentData: ComponentEventData = {
    name: 'DataTableCard',
    props: { title: 'Test' },
    block_id: 'blk-1',
  };

  it('creates a component block from null blocks', () => {
    const result = appendComponentToBlocks(null, componentData);
    expect(result).toHaveLength(1);
    expect(result[0]).toEqual({
      type: 'component',
      id: 'blk-1',
      name: 'DataTableCard',
      props: { title: 'Test' },
    });
  });

  it('appends after existing blocks', () => {
    const existing: ChatBlock[] = [
      { type: 'markdown', id: 'b1', text: 'text' },
    ];
    const result = appendComponentToBlocks(existing, componentData);
    expect(result).toHaveLength(2);
    expect(result[1].type).toBe('component');
  });

  it('does not mutate the original array', () => {
    const existing: ChatBlock[] = [];
    const result = appendComponentToBlocks(existing, componentData);
    expect(existing).toHaveLength(0);
    expect(result).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// hasVisibleReplayedAssistantSurface
// ---------------------------------------------------------------------------

describe('hasVisibleReplayedAssistantSurface', () => {
  it('returns true for user messages regardless of content', () => {
    expect(
      hasVisibleReplayedAssistantSurface({
        id: '1',
        role: 'user',
        content: '',
        timestamp: new Date(),
      }),
    ).toBe(true);
  });

  it('returns true for assistant with text content', () => {
    expect(
      hasVisibleReplayedAssistantSurface({
        id: '1',
        role: 'assistant',
        content: 'Hello',
        timestamp: new Date(),
      }),
    ).toBe(true);
  });

  it('returns false for empty assistant bubble', () => {
    expect(
      hasVisibleReplayedAssistantSurface({
        id: '1',
        role: 'assistant',
        content: '',
        timestamp: new Date(),
      }),
    ).toBe(false);
  });

  it('returns true for assistant with blocks', () => {
    expect(
      hasVisibleReplayedAssistantSurface({
        id: '1',
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        blocks: [{ type: 'markdown', id: 'b1', text: 'hi' }],
      }),
    ).toBe(true);
  });

  it('returns true for assistant with paired toolCalls + toolResults', () => {
    expect(
      hasVisibleReplayedAssistantSurface({
        id: '1',
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        toolCalls: [{ name: 'tool', args: {}, call_id: 'c1' }],
        toolResults: [{ name: 'tool', call_id: 'c1', content: '{}' }],
      }),
    ).toBe(true);
  });

  it('returns false for assistant with only toolCalls (no results)', () => {
    expect(
      hasVisibleReplayedAssistantSurface({
        id: '1',
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        toolCalls: [{ name: 'tool', args: {}, call_id: 'c1' }],
      }),
    ).toBe(false);
  });

  it('returns true for assistant with confirmation', () => {
    expect(
      hasVisibleReplayedAssistantSurface({
        id: '1',
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        confirmation: { prompt: 'Confirm?', tool_calls: [] },
      }),
    ).toBe(true);
  });

  it('returns true for assistant with resultCard', () => {
    expect(
      hasVisibleReplayedAssistantSurface({
        id: '1',
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        resultCard: { label: 'Tickets', total: 1, entities: [] },
      }),
    ).toBe(true);
  });

  it('returns true for assistant with error', () => {
    expect(
      hasVisibleReplayedAssistantSurface({
        id: '1',
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        error: { message: 'Something broke' },
      }),
    ).toBe(true);
  });

  it('returns true for assistant with progress', () => {
    expect(
      hasVisibleReplayedAssistantSurface({
        id: '1',
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        progress: { title: 'Working', steps: [], active_step: 0 },
      }),
    ).toBe(true);
  });

  it('returns true for assistant with disambiguation', () => {
    expect(
      hasVisibleReplayedAssistantSurface({
        id: '1',
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        disambiguation: { prompt: 'Which?', options: [], total_matches: 2 },
      }),
    ).toBe(true);
  });

  it('returns true for assistant with formData', () => {
    expect(
      hasVisibleReplayedAssistantSurface({
        id: '1',
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        formData: { title: 'Form', fields: [], submitLabel: 'Submit' },
      }),
    ).toBe(true);
  });

  it('returns true for assistant with status', () => {
    expect(
      hasVisibleReplayedAssistantSurface({
        id: '1',
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        status: { state: 'calling_tool' },
      }),
    ).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// planActionFromSource
// ---------------------------------------------------------------------------

describe('planActionFromSource', () => {
  it('returns confirmed for confirm_plan_button', () => {
    expect(planActionFromSource('confirm_plan_button')).toBe('confirmed');
  });

  it('returns cancelled for cancel_plan_button', () => {
    expect(planActionFromSource('cancel_plan_button')).toBe('cancelled');
  });

  it('returns undefined for other sources', () => {
    expect(planActionFromSource('keyboard')).toBeUndefined();
  });

  it('returns undefined for null', () => {
    expect(planActionFromSource(null)).toBeUndefined();
  });

  it('returns undefined for undefined', () => {
    expect(planActionFromSource(undefined)).toBeUndefined();
  });
});

// ---------------------------------------------------------------------------
// buildAttachmentList
// ---------------------------------------------------------------------------

describe('buildAttachmentList', () => {
  it('returns undefined for empty array', () => {
    expect(buildAttachmentList([])).toBeUndefined();
  });

  it('returns the array when non-empty', () => {
    const attachments = [{ filename: 'a.csv', doc_type: 'Spreadsheet' }];
    expect(buildAttachmentList(attachments)).toEqual(attachments);
  });
});

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

describe('constants', () => {
  it('CONFIRMATION_TTL_MS is 5 minutes', () => {
    expect(CONFIRMATION_TTL_MS).toBe(300_000);
  });

  it('ASSISTANT_ROLE is "assistant"', () => {
    expect(ASSISTANT_ROLE).toBe('assistant');
  });

  it('USER_ROLE is "user"', () => {
    expect(USER_ROLE).toBe('user');
  });

  it('YES_WORDS contains common affirmative responses', () => {
    expect(YES_WORDS).toContain('yes');
    expect(YES_WORDS).toContain('confirm');
    expect(YES_WORDS).toContain('proceed');
  });

  it('NO_WORDS contains common negative responses', () => {
    expect(NO_WORDS).toContain('no');
    expect(NO_WORDS).toContain('cancel');
    expect(NO_WORDS).toContain('stop');
  });

  it('YES_WORDS and NO_WORDS have no overlap', () => {
    const overlap = YES_WORDS.filter((w) => NO_WORDS.includes(w));
    expect(overlap).toHaveLength(0);
  });
});
