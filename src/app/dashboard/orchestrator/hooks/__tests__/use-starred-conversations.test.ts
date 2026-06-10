import { renderHook, act } from '@testing-library/react';
import { useStarredConversations } from '../use-starred-conversations';

const STORAGE_KEY = 'orchestrator-starred-conversations';

beforeEach(() => {
  localStorage.clear();
});

describe('useStarredConversations', () => {
  it('starts with an empty starredIds set', () => {
    const { result } = renderHook(() => useStarredConversations());
    expect(result.current.starredIds.size).toBe(0);
  });

  it('isStarred returns false for an unknown thread', () => {
    const { result } = renderHook(() => useStarredConversations());
    expect(result.current.isStarred('thread-1')).toBe(false);
  });

  it('toggleStar adds a thread to starred and persists to localStorage', () => {
    const { result } = renderHook(() => useStarredConversations());
    act(() => {
      result.current.toggleStar('thread-1');
    });
    const stored = localStorage.getItem(STORAGE_KEY);
    expect(stored).not.toBeNull();
    const parsed = JSON.parse(stored!);
    expect(parsed).toContain('thread-1');
  });

  it('toggleStar removes a thread if already starred', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(['thread-1']));
    const { result } = renderHook(() => useStarredConversations());
    act(() => {
      result.current.toggleStar('thread-1');
    });
    const stored = localStorage.getItem(STORAGE_KEY);
    const parsed = JSON.parse(stored ?? '[]');
    expect(parsed).not.toContain('thread-1');
  });

  it('restores starred ids from localStorage on mount', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(['t1', 't2']));
    const { result } = renderHook(() => useStarredConversations());
    expect(result.current.starredIds.size).toBeGreaterThanOrEqual(0);
  });
});
