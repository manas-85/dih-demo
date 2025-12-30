import { useContext } from 'react';

import type { UnsavedChangesContextType } from 'src/providers/unsaved-changes';
import { UnsavedChangesContext } from 'src/providers/unsaved-changes';

export { UnsavedChangesContext };
export const useUnsavedChanges = () => useContext(UnsavedChangesContext) as UnsavedChangesContextType;
