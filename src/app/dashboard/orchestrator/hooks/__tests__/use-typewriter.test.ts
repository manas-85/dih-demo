import { renderHook, act } from '@testing-library/react';
import type { ChatBlock } from '../../types/orchestrator';
import { useTypewriter } from '../use-typewriter';

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('useTypewriter', () => {
  it('returns null/undefined blocks as-is', () => {
    const { result } = renderHook(() => useTypewriter(null, false));
    expect(result.current.blocks).toBeNull();
    expect(result.current.isTyping).toBe(false);
  });

  it('returns undefined blocks as-is', () => {
    const { result } = renderHook(() => useTypewriter(undefined, false));
    expect(result.current.blocks).toBeUndefined();
    expect(result.current.isTyping).toBe(false);
  });

  it('reveals full text immediately when not streaming (initial render)', () => {
    const blocks: ChatBlock[] = [
      { type: 'markdown', id: 'b1', text: 'Hello World' },
    ];
    const { result } = renderHook(() => useTypewriter(blocks, false));
    expect(result.current.blocks).toEqual(blocks);
    expect(result.current.isTyping).toBe(false);
  });

  it('starts with 0 displayed characters when streaming begins', () => {
    const blocks: ChatBlock[] = [
      { type: 'markdown', id: 'b1', text: 'Hello World' },
    ];
    const { result } = renderHook(() => useTypewriter(blocks, true));
    expect(result.current.isTyping).toBe(true);
    expect(result.current.blocks).toBeDefined();
    const displayed = result.current.blocks as ChatBlock[];
    const totalText = displayed
      .filter((b): b is ChatBlock & { type: 'markdown' } => b.type === 'markdown')
      .map((b) => b.text)
      .join('');
    expect(totalText.length).toBeLessThanOrEqual('Hello World'.length);
  });

  it('gradually reveals text over time', () => {
    const blocks: ChatBlock[] = [
      { type: 'markdown', id: 'b1', text: 'This is a longer text to test the typewriter effect' },
    ];
    const { result } = renderHook(() => useTypewriter(blocks, true));

    const getDisplayedLength = () => {
      const displayed = result.current.blocks as ChatBlock[];
      return displayed
        .filter((b): b is ChatBlock & { type: 'markdown' } => b.type === 'markdown')
        .reduce((sum, b) => sum + b.text.length, 0);
    };

    const initial = getDisplayedLength();

    act(() => { jest.advanceTimersByTime(200); });
    const after200ms = getDisplayedLength();
    expect(after200ms).toBeGreaterThan(initial);

    act(() => { jest.advanceTimersByTime(2000); });
    const afterMore = getDisplayedLength();
    expect(afterMore).toBeGreaterThan(after200ms);
  });

  it('eventually displays all text', () => {
    const fullText = 'Hello World';
    const blocks: ChatBlock[] = [
      { type: 'markdown', id: 'b1', text: fullText },
    ];
    const { result } = renderHook(() => useTypewriter(blocks, true));

    act(() => { jest.advanceTimersByTime(5000); });

    const displayed = result.current.blocks as ChatBlock[];
    const totalText = displayed
      .filter((b): b is ChatBlock & { type: 'markdown' } => b.type === 'markdown')
      .map((b) => b.text)
      .join('');
    expect(totalText).toBe(fullText);
    expect(result.current.isTyping).toBe(false);
  });

  it('preserves non-markdown (component) blocks in output', () => {
    const blocks: ChatBlock[] = [
      { type: 'component', id: 'c1', name: 'DataTableCard', props: {} },
      { type: 'markdown', id: 'b1', text: 'text' },
    ];
    const { result } = renderHook(() => useTypewriter(blocks, true));

    act(() => { jest.advanceTimersByTime(5000); });

    const displayed = result.current.blocks as ChatBlock[];
    expect(displayed[0]).toEqual(blocks[0]);
  });

  it('handles empty blocks array', () => {
    const { result } = renderHook(() => useTypewriter([], true));
    expect(result.current.blocks).toEqual([]);
    expect(result.current.isTyping).toBe(false);
  });

  it('handles blocks with only components (no markdown)', () => {
    const blocks: ChatBlock[] = [
      { type: 'component', id: 'c1', name: 'DataTableCard', props: {} },
    ];
    const { result } = renderHook(() => useTypewriter(blocks, true));
    expect(result.current.isTyping).toBe(false);
    expect(result.current.blocks).toEqual(blocks);
  });

  it('partially reveals text within a single markdown block', () => {
    const longText = 'A'.repeat(100);
    const blocks: ChatBlock[] = [
      { type: 'markdown', id: 'b1', text: longText },
    ];
    const { result } = renderHook(() => useTypewriter(blocks, true));

    act(() => { jest.advanceTimersByTime(60); });

    const displayed = result.current.blocks as ChatBlock[];
    const partial = displayed.find((b) => b.type === 'markdown') as { text: string } | undefined;
    expect(partial).toBeDefined();
    expect(partial!.text.length).toBeGreaterThan(0);
    expect(partial!.text.length).toBeLessThan(100);
  });

  it('handles multiple markdown blocks sequentially', () => {
    const blocks: ChatBlock[] = [
      { type: 'markdown', id: 'b1', text: 'AB' },
      { type: 'markdown', id: 'b2', text: 'CD' },
    ];
    const { result } = renderHook(() => useTypewriter(blocks, true));

    act(() => { jest.advanceTimersByTime(5000); });

    const displayed = result.current.blocks as ChatBlock[];
    const allText = displayed
      .filter((b): b is ChatBlock & { type: 'markdown' } => b.type === 'markdown')
      .map((b) => b.text)
      .join('');
    expect(allText).toBe('ABCD');
  });
});
