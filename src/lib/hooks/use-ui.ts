import { useContext } from 'react';

import type { UiContextType } from 'src/contexts/ui';
import { UiContext } from 'src/contexts/ui';

export const useUI = <T = UiContextType>() => useContext(UiContext) as T;
