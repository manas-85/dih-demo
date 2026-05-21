'use client';

import { useCallback, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'orchestrator-starred-conversations';

function getSnapshot(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    return new Set(JSON.parse(raw) as string[]);
  } catch {
    return new Set();
  }
}

let cached = typeof window !== 'undefined' ? getSnapshot() : new Set<string>();
const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => { listeners.delete(cb); };
}

function emitChange() {
  cached = getSnapshot();
  listeners.forEach((cb) => cb());
}

function persist(ids: Set<string>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
  emitChange();
}

export function useStarredConversations() {
  const starredIds = useSyncExternalStore(subscribe, () => cached, () => new Set<string>());

  const toggleStar = useCallback((threadId: string) => {
    const next = new Set(getSnapshot());
    if (next.has(threadId)) next.delete(threadId);
    else next.add(threadId);
    persist(next);
  }, []);

  const isStarred = useCallback((threadId: string) => starredIds.has(threadId), [starredIds]);

  return { starredIds, toggleStar, isStarred };
}
