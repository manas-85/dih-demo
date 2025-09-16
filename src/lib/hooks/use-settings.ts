import { useContext } from 'react';

import { SettingsContext } from 'src/providers/settings';

export const useSettings = () => useContext(SettingsContext);
