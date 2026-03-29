import { useState } from 'react';
import { GridDensity } from '@mui/x-data-grid-pro';
import { useLocalStorageValue } from '@/lib/hooks/use-local-storage-value';

/**
 * SSR-safe hook for DataGrid density state.
 * Reads persisted density from localStorage and provides a setter.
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
