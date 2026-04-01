'use client';

import { useState } from 'react';
import { GridDensity } from '@mui/x-data-grid-pro';
import { useLocalStorageValue } from '@/lib/hooks/use-local-storage-value';

/**
 * SSR-safe hook for DataGrid density state.
 * Reads persisted density from localStorage and provides a setter.
 *
 * Replaces the duplicated pattern:
 *   const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase();
 *   const [density, setDensity] = useState<GridDensity>(storedGridDensity as GridDensity);
 *
 * @returns [density, setDensity] tuple
 *
 * @example
 * ```tsx
 * const [density, setDensity] = useGridDensity();
 * <StyledDataGrid density={density} onDensityChange={setDensity} />
 * ```
 */
export function useGridDensity(): [GridDensity, (d: GridDensity) => void] {
  const stored = useLocalStorageValue<string>('gridDensity', 'standard');
  const [density, setDensity] = useState<GridDensity>(stored.toLowerCase() as GridDensity);
  return [density, setDensity];
}

export default useGridDensity;
