'use client';

import { useCallback, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'orchestrator-starred-conversations';
const EMPTY_SET = new Set<string>();

function getSnapshot(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_SET;
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return EMPTY_SET;
  }
}

let cached = typeof window !== 'undefined' ? getSnapshot() : EMPTY_SET;
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

function emitChange() {
  cached = getSnapshot();
  for (const cb of listeners) {
    try { cb(); } catch { /* prevent one listener from blocking others */ }
  }
}

function persist(ids: Set<string>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
  } catch { /* quota exceeded — operate in-memory only */ }
  emitChange();
}

export function useStarredConversations() {
  const starredIds = useSyncExternalStore(subscribe, () => cached, () => EMPTY_SET);

  const toggleStar = useCallback((threadId: string) => {
    const next = new Set(getSnapshot());
    if (next.has(threadId)) next.delete(threadId);
    else next.add(threadId);
    persist(next);
  }, []);

  const isStarred = useCallback((threadId: string) => starredIds.has(threadId), [starredIds]);

  return { starredIds, toggleStar, isStarred };
}
