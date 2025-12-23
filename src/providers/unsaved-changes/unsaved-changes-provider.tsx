'use client';

import type { FC, PropsWithChildren } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import { UnsavedChangesContext, initialState } from './unsaved-changes-context';

export const UnsavedChangesProvider: FC<PropsWithChildren> = ({ children }) => {
  const router = useRouter();
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(null);

  // Handlers registered by the page component
  const saveHandlerRef = useRef<(() => Promise<void>) | null>(null);
  const discardHandlerRef = useRef<(() => void) | null>(null);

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
      setHasUnsavedChanges(false);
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
          setHasUnsavedChanges(false);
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
    setHasUnsavedChanges(false);
  }, []);

  // Handle browser beforeunload event
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        // Modern browsers require returnValue to be set
        e.returnValue = '';
        return '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [hasUnsavedChanges]);

  return (
    <UnsavedChangesContext.Provider
      value={{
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
      }}
    >
      {children}
    </UnsavedChangesContext.Provider>
  );
};
