import { renderHook, act } from '@testing-library/react';
import { useMessageQueue } from '../use-message-queue';

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('useMessageQueue', () => {
  it('starts with an empty queue', () => {
    const sendMessage = jest.fn();
    const { result } = renderHook(() => useMessageQueue(false, sendMessage));
    expect(result.current.queuedMessages).toEqual([]);
  });

  it('exposes the max queue size', () => {
    const sendMessage = jest.fn();
    const { result } = renderHook(() => useMessageQueue(false, sendMessage));
    expect(result.current.maxQueueSize).toBe(3);
  });

  it('enqueues a message and returns true', () => {
    const sendMessage = jest.fn();
    const { result } = renderHook(() => useMessageQueue(true, sendMessage));
    let accepted: boolean;
    act(() => {
      accepted = result.current.enqueue('hello');
    });
    expect(accepted!).toBe(true);
    expect(result.current.queuedMessages).toEqual(['hello']);
  });

  it('enqueues multiple messages in FIFO order', () => {
    const sendMessage = jest.fn();
    const { result } = renderHook(() => useMessageQueue(true, sendMessage));
    act(() => {
      result.current.enqueue('first');
      result.current.enqueue('second');
      result.current.enqueue('third');
    });
    expect(result.current.queuedMessages).toEqual(['first', 'second', 'third']);
  });

  it('rejects enqueue when the queue is full (3 messages)', () => {
    const sendMessage = jest.fn();
    const { result } = renderHook(() => useMessageQueue(true, sendMessage));
    act(() => {
      result.current.enqueue('1');
      result.current.enqueue('2');
      result.current.enqueue('3');
    });

    let accepted: boolean;
    act(() => {
      accepted = result.current.enqueue('4');
    });
    expect(accepted!).toBe(false);
    expect(result.current.queuedMessages).toHaveLength(3);
  });

  it('drains the oldest message when streaming ends', () => {
    const sendMessage = jest.fn();
    const { result, rerender } = renderHook(
      ({ isStreaming }) => useMessageQueue(isStreaming, sendMessage),
      { initialProps: { isStreaming: true } },
    );

    act(() => {
      result.current.enqueue('queued-1');
      result.current.enqueue('queued-2');
    });

    rerender({ isStreaming: false });

    act(() => { jest.advanceTimersByTime(100); });

    expect(sendMessage).toHaveBeenCalledWith('queued-1');
    expect(result.current.queuedMessages).toEqual(['queued-2']);
  });

  it('does not drain when the queue is empty', () => {
    const sendMessage = jest.fn();
    const { rerender } = renderHook(
      ({ isStreaming }) => useMessageQueue(isStreaming, sendMessage),
      { initialProps: { isStreaming: true } },
    );
    rerender({ isStreaming: false });
    act(() => { jest.advanceTimersByTime(100); });
    expect(sendMessage).not.toHaveBeenCalled();
  });

  it('clears the entire queue via clearQueue', () => {
    const sendMessage = jest.fn();
    const { result } = renderHook(() => useMessageQueue(true, sendMessage));
    act(() => {
      result.current.enqueue('a');
      result.current.enqueue('b');
    });
    act(() => {
      result.current.clearQueue();
    });
    expect(result.current.queuedMessages).toEqual([]);
  });

  it('does not fire sendMessage while still streaming', () => {
    const sendMessage = jest.fn();
    const { result } = renderHook(() => useMessageQueue(true, sendMessage));
    act(() => {
      result.current.enqueue('hello');
    });
    act(() => { jest.advanceTimersByTime(1000); });
    expect(sendMessage).not.toHaveBeenCalled();
  });

  it('accepts new messages after clearing', () => {
    const sendMessage = jest.fn();
    const { result } = renderHook(() => useMessageQueue(true, sendMessage));
    act(() => {
      result.current.enqueue('a');
      result.current.enqueue('b');
      result.current.enqueue('c');
    });
    act(() => {
      result.current.clearQueue();
    });
    let accepted: boolean;
    act(() => {
      accepted = result.current.enqueue('new');
    });
    expect(accepted!).toBe(true);
    expect(result.current.queuedMessages).toEqual(['new']);
  });
});
