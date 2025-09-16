import { useContext } from 'react';

import type { UiContextType } from 'src/providers/ui';
import { UiContext } from 'src/providers/ui';

export { UiContext };
export const useUI = <T = UiContextType>() => useContext(UiContext) as T;
