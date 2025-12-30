import { createContext } from 'react';

export interface UnsavedChangesState {
  hasUnsavedChanges: boolean;
  pendingNavigation: string | null;
}

export interface UnsavedChangesContextType extends UnsavedChangesState {
  setHasUnsavedChanges: (hasChanges: boolean) => void;
  setPendingNavigation: (path: string | null) => void;
  confirmNavigation: () => void;
  cancelNavigation: () => void;
  saveAndNavigate: () => Promise<void>;
  registerSaveHandler: (handler: () => Promise<void>) => void;
  registerDiscardHandler: (handler: () => void) => void;
  discardChanges: () => void;
}

export const initialState: UnsavedChangesState = {
  hasUnsavedChanges: false,
  pendingNavigation: null,
};

export const UnsavedChangesContext = createContext<UnsavedChangesContextType>({
  ...initialState,
  setHasUnsavedChanges: () => {},
  setPendingNavigation: () => {},
  confirmNavigation: () => {},
  cancelNavigation: () => {},
  saveAndNavigate: async () => {},
  registerSaveHandler: () => {},
  registerDiscardHandler: () => {},
  discardChanges: () => {},
});
