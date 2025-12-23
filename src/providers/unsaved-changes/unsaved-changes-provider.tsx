'use client';

import type { FC, PropsWithChildren } from 'react';
import { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';

import { UnsavedChangesContext, initialState } from './unsaved-changes-context';

export const UnsavedChangesProvider: FC<PropsWithChildren> = ({ children }) => {
  const router = useRouter();
  const [hasUnsavedChanges, setHasUnsavedChangesState] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null);

  // Use ref to track current value without triggering re-renders for checks
  const hasUnsavedChangesRef = useRef(false);

  // Handlers registered by the page component
  const saveHandlerRef = useRef<(() => Promise<void>) | null>(null);
  const discardHandlerRef = useRef<(() => void) | null>(null);

  // Optimized setter that only updates state if value actually changed
  const setHasUnsavedChanges = useCallback((value: boolean) => {
    // Only update if value actually changed to prevent unnecessary re-renders
    if (hasUnsavedChangesRef.current !== value) {
      hasUnsavedChangesRef.current = value;
      setHasUnsavedChangesState(value);
    }
  }, []);

  // Register save handler from page component
  const registerSaveHandler = useCallback((handler: () => Promise<void>) => {
    saveHandlerRef.current = handler;
  }, []);

  // Register discard handler from page component
  const registerDiscardHandler = useCallback((handler: () => void) => {
    discardHandlerRef.current = handler;
  }, []);

  // Confirm navigation (proceed without saving)
  const confirmNavigation = useCallback(() => {
    if (pendingNavigation) {
      const path = pendingNavigation;
      setPendingNavigation(null);
      hasUnsavedChangesRef.current = false;
      setHasUnsavedChangesState(false);
      router.push(path);
    }
  }, [pendingNavigation, router]);

  // Cancel navigation (stay on page)
  const cancelNavigation = useCallback(() => {
    setPendingNavigation(null);
  }, []);

  // Save and then navigate
  const saveAndNavigate = useCallback(async () => {
    if (saveHandlerRef.current) {
      try {
        await saveHandlerRef.current();
        if (pendingNavigation) {
          const path = pendingNavigation;
          setPendingNavigation(null);
          hasUnsavedChangesRef.current = false;
          setHasUnsavedChangesState(false);
          router.push(path);
        }
      } catch (error) {
        console.error('Failed to save before navigation:', error);
        // Don't navigate if save failed
        setPendingNavigation(null);
      }
    }
  }, [pendingNavigation, router]);

  // Discard changes
  const discardChanges = useCallback(() => {
    if (discardHandlerRef.current) {
      discardHandlerRef.current();
    }
    hasUnsavedChangesRef.current = false;
    setHasUnsavedChangesState(false);
  }, []);

  // Handle browser beforeunload event - use ref to avoid re-subscribing
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChangesRef.current) {
        e.preventDefault();
        e.returnValue = '';
        return '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []); // Empty deps - only subscribe once, use ref for current value

  // Memoize the context value to prevent unnecessary re-renders
  // Only recreate when actual state values change
  const contextValue = useMemo(
    () => ({
      hasUnsavedChanges,
      pendingNavigation,
      setHasUnsavedChanges,
      setPendingNavigation,
      confirmNavigation,
      cancelNavigation,
      saveAndNavigate,
      registerSaveHandler,
      registerDiscardHandler,
      discardChanges,
    }),
    [
      hasUnsavedChanges,
      pendingNavigation,
      setHasUnsavedChanges,
      confirmNavigation,
      cancelNavigation,
      saveAndNavigate,
      registerSaveHandler,
      registerDiscardHandler,
      discardChanges,
    ]
  );

  return (
    <UnsavedChangesContext.Provider value={contextValue}>
      {children}
    </UnsavedChangesContext.Provider>
  );
};
