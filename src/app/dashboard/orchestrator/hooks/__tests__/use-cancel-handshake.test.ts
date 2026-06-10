import { renderHook, act } from '@testing-library/react';
import { useCancelHandshake } from '../use-cancel-handshake';

jest.mock('@/app/api/orchestrator', () => ({
  orchestratorApi: {
    cancelBatch: jest.fn().mockResolvedValue(undefined),
  },
}));

jest.mock('@/lib/stores/auth-store', () => ({
  useAuthStore: {
    getState: jest.fn(() => ({ token: 'test-token' })),
  },
}));

import { orchestratorApi } from '@/app/api/orchestrator';
import { useAuthStore } from '@/lib/stores/auth-store';

const mockedCancelBatch = orchestratorApi.cancelBatch as jest.MockedFunction<
  typeof orchestratorApi.cancelBatch
>;

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  (useAuthStore.getState as jest.Mock).mockReturnValue({ token: 'test-token' });
});

afterEach(() => {
  jest.useRealTimers();
});

function makeRefs() {
  const conversationIdRef = { current: 'conv-1' } as React.RefObject<string | null>;
  const isStreamingRef = { current: true } as React.RefObject<boolean>;
  return { conversationIdRef, isStreamingRef };
}

describe('useCancelHandshake', () => {
  it('starts with isCancelling = false', () => {
    const { conversationIdRef, isStreamingRef } = makeRefs();
    const { result } = renderHook(() =>
      useCancelHandshake(
        conversationIdRef,
        isStreamingRef,
        jest.fn(),
        jest.fn(),
        jest.fn(),
      ),
    );
    expect(result.current.isCancelling).toBe(false);
  });

  it('sets isCancelling to true when stopStreaming is called', () => {
    const { conversationIdRef, isStreamingRef } = makeRefs();
    const onInterruptBubble = jest.fn();
    const { result } = renderHook(() =>
      useCancelHandshake(
        conversationIdRef,
        isStreamingRef,
        jest.fn(),
        onInterruptBubble,
        jest.fn(),
      ),
    );

    act(() => {
      result.current.stopStreaming();
    });

    expect(result.current.isCancelling).toBe(true);
    expect(onInterruptBubble).toHaveBeenCalledTimes(1);
  });

  it('calls cancelBatch API on the backend', async () => {
    const { conversationIdRef, isStreamingRef } = makeRefs();
    const { result } = renderHook(() =>
      useCancelHandshake(
        conversationIdRef,
        isStreamingRef,
        jest.fn(),
        jest.fn(),
        jest.fn(),
      ),
    );

    await act(async () => {
      result.current.stopStreaming();
      await Promise.resolve();
    });

    expect(mockedCancelBatch).toHaveBeenCalledWith('conv-1', 'test-token', undefined);
  });

  it('does not call cancelBatch when conversation id is null', async () => {
    const conversationIdRef = { current: null } as React.RefObject<string | null>;
    const isStreamingRef = { current: true } as React.RefObject<boolean>;
    const onForceAbort = jest.fn();
    const setIsStreaming = jest.fn();

    const { result } = renderHook(() =>
      useCancelHandshake(
        conversationIdRef,
        isStreamingRef,
        setIsStreaming,
        jest.fn(),
        onForceAbort,
      ),
    );

    act(() => {
      result.current.stopStreaming();
    });

    expect(mockedCancelBatch).not.toHaveBeenCalled();
    expect(onForceAbort).toHaveBeenCalled();
    expect(setIsStreaming).toHaveBeenCalledWith(false);
  });

  it('ignores duplicate stopStreaming calls', () => {
    const { conversationIdRef, isStreamingRef } = makeRefs();
    const onInterruptBubble = jest.fn();
    const { result } = renderHook(() =>
      useCancelHandshake(
        conversationIdRef,
        isStreamingRef,
        jest.fn(),
        onInterruptBubble,
        jest.fn(),
      ),
    );

    act(() => {
      result.current.stopStreaming();
    });
    act(() => {
      result.current.stopStreaming();
    });

    expect(onInterruptBubble).toHaveBeenCalledTimes(1);
  });

  it('resets cancelling state when onDoneCancelled is called', () => {
    const { conversationIdRef, isStreamingRef } = makeRefs();
    const { result } = renderHook(() =>
      useCancelHandshake(
        conversationIdRef,
        isStreamingRef,
        jest.fn(),
        jest.fn(),
        jest.fn(),
      ),
    );

    act(() => {
      result.current.stopStreaming();
    });
    expect(result.current.isCancelling).toBe(true);

    act(() => {
      result.current.onDoneCancelled();
    });
    expect(result.current.isCancelling).toBe(false);
  });

  it('resets cancelling state via clearCancelState', () => {
    const { conversationIdRef, isStreamingRef } = makeRefs();
    const { result } = renderHook(() =>
      useCancelHandshake(
        conversationIdRef,
        isStreamingRef,
        jest.fn(),
        jest.fn(),
        jest.fn(),
      ),
    );

    act(() => {
      result.current.stopStreaming();
    });
    act(() => {
      result.current.clearCancelState();
    });
    expect(result.current.isCancelling).toBe(false);
  });

  it('force-aborts after 30s timeout if no done event arrives', () => {
    const { conversationIdRef, isStreamingRef } = makeRefs();
    const onForceAbort = jest.fn();
    const setIsStreaming = jest.fn();

    const { result } = renderHook(() =>
      useCancelHandshake(
        conversationIdRef,
        isStreamingRef,
        setIsStreaming,
        jest.fn(),
        onForceAbort,
      ),
    );

    act(() => {
      result.current.stopStreaming();
    });

    act(() => {
      jest.advanceTimersByTime(30_000);
    });

    expect(onForceAbort).toHaveBeenCalledTimes(1);
    expect(setIsStreaming).toHaveBeenCalledWith(false);
    expect(result.current.isCancelling).toBe(false);
  });

  it('does not force-abort if onDoneCancelled is called before timeout', () => {
    const { conversationIdRef, isStreamingRef } = makeRefs();
    const onForceAbort = jest.fn();

    const { result } = renderHook(() =>
      useCancelHandshake(
        conversationIdRef,
        isStreamingRef,
        jest.fn(),
        jest.fn(),
        onForceAbort,
      ),
    );

    act(() => {
      result.current.stopStreaming();
    });

    act(() => {
      result.current.onDoneCancelled();
    });

    act(() => {
      jest.advanceTimersByTime(30_000);
    });

    expect(onForceAbort).not.toHaveBeenCalled();
  });

  it('does not call stopStreaming when not streaming and no timer active', () => {
    const conversationIdRef = { current: 'conv-1' } as React.RefObject<string | null>;
    const isStreamingRef = { current: false } as React.RefObject<boolean>;
    const onInterruptBubble = jest.fn();

    const { result } = renderHook(() =>
      useCancelHandshake(
        conversationIdRef,
        isStreamingRef,
        jest.fn(),
        onInterruptBubble,
        jest.fn(),
      ),
    );

    act(() => {
      result.current.stopStreaming();
    });

    expect(onInterruptBubble).not.toHaveBeenCalled();
    expect(result.current.isCancelling).toBe(false);
  });

  it('cleans up timeout timer on unmount', () => {
    const clearTimeoutSpy = jest.spyOn(global, 'clearTimeout');
    const { conversationIdRef, isStreamingRef } = makeRefs();

    const { result, unmount } = renderHook(() =>
      useCancelHandshake(
        conversationIdRef,
        isStreamingRef,
        jest.fn(),
        jest.fn(),
        jest.fn(),
      ),
    );

    act(() => {
      result.current.stopStreaming();
    });

    unmount();
    expect(clearTimeoutSpy).toHaveBeenCalled();
    clearTimeoutSpy.mockRestore();
  });
});
