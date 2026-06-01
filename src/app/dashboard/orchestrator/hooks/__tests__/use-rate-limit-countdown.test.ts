import { renderHook, act } from '@testing-library/react';
import { useRateLimitCountdown } from '../use-rate-limit-countdown';

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('useRateLimitCountdown', () => {
  it('starts with rateLimitRetryAfter at 0', () => {
    const { result } = renderHook(() => useRateLimitCountdown());
    expect(result.current.rateLimitRetryAfter).toBe(0);
  });

  it('sets rateLimitRetryAfter to the given seconds on start', () => {
    const { result } = renderHook(() => useRateLimitCountdown());
    act(() => {
      result.current.startRateLimitCountdown(10);
    });
    expect(result.current.rateLimitRetryAfter).toBe(10);
  });

  it('counts down by 1 each second', () => {
    const { result } = renderHook(() => useRateLimitCountdown());
    act(() => {
      result.current.startRateLimitCountdown(3);
    });
    expect(result.current.rateLimitRetryAfter).toBe(3);

    act(() => { jest.advanceTimersByTime(1000); });
    expect(result.current.rateLimitRetryAfter).toBe(2);

    act(() => { jest.advanceTimersByTime(1000); });
    expect(result.current.rateLimitRetryAfter).toBe(1);

    act(() => { jest.advanceTimersByTime(1000); });
    expect(result.current.rateLimitRetryAfter).toBe(0);
  });

  it('stops the timer when countdown reaches 0', () => {
    const { result } = renderHook(() => useRateLimitCountdown());
    act(() => {
      result.current.startRateLimitCountdown(1);
    });

    act(() => { jest.advanceTimersByTime(1000); });
    expect(result.current.rateLimitRetryAfter).toBe(0);

    act(() => { jest.advanceTimersByTime(5000); });
    expect(result.current.rateLimitRetryAfter).toBe(0);
  });

  it('clears the timer and resets to 0 via clearRateLimitTimer', () => {
    const { result } = renderHook(() => useRateLimitCountdown());
    act(() => {
      result.current.startRateLimitCountdown(10);
    });
    expect(result.current.rateLimitRetryAfter).toBe(10);

    act(() => {
      result.current.clearRateLimitTimer();
    });
    expect(result.current.rateLimitRetryAfter).toBe(0);

    act(() => { jest.advanceTimersByTime(5000); });
    expect(result.current.rateLimitRetryAfter).toBe(0);
  });

  it('restarts the countdown when called again while already counting', () => {
    const { result } = renderHook(() => useRateLimitCountdown());
    act(() => {
      result.current.startRateLimitCountdown(5);
    });

    act(() => { jest.advanceTimersByTime(2000); });
    expect(result.current.rateLimitRetryAfter).toBe(3);

    act(() => {
      result.current.startRateLimitCountdown(10);
    });
    expect(result.current.rateLimitRetryAfter).toBe(10);

    act(() => { jest.advanceTimersByTime(1000); });
    expect(result.current.rateLimitRetryAfter).toBe(9);
  });

  it('cleans up the interval on unmount', () => {
    const clearIntervalSpy = jest.spyOn(global, 'clearInterval');
    const { result, unmount } = renderHook(() => useRateLimitCountdown());
    act(() => {
      result.current.startRateLimitCountdown(10);
    });
    unmount();
    expect(clearIntervalSpy).toHaveBeenCalled();
    clearIntervalSpy.mockRestore();
  });
});
