import { useCallback, useEffect, useState, useRef } from 'react';
import type {
  GridDensity,
  GridFilterModel,
  GridSortModel,
  GridColumnVisibilityModel,
} from '@mui/x-data-grid-premium';
import { GridLogicOperator } from '@mui/x-data-grid-premium';
import { useAuth } from '@/lib/stores/auth-store';
import { dataGridStateApi, DataGridId } from '@/app/api/data-grid-state';
import type { DataGridStatePayload } from '@/types/dataGridState';

// Debounce utility for saveState
const useDebounce = <T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): T => {
  const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  return useCallback(
    ((...args: any[]) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = setTimeout(() => {
        callbackRef.current(...args);
      }, delay);
    }) as T,
    [delay]
  );
};

export interface UsePersistentDataGridStateOptions {
  /**
   * Enable generic "type dropdown" selection persistence.
   * Useful for grids that have a type-based dropdown filter (e.g. Location Type).
   * Type filters are stored in filterModel.items and identified by field name.
   */
  enableTypeFilterPersistence?: boolean;
  /**
   * Field name used to identify type filters in filterModel.items (e.g., 'LocationTypeId').
   * This is the field name that should be used when saving type filters to grid state.
   * Used to extract type filters for UI display.
   */
  typeFilterFieldName?: string;
  /**
   * Optional function to convert grid column field names to API field names.
   * This is used to normalize field names before saving to grid state.
   * For example: 'locationTypeName' -> 'LocationTypeId'
   * If not provided, field names are saved as-is from the grid.
   */
  fieldNameConverter?: (fieldName: string) => string;
  /**
   * Optional function to convert API field names back to grid column field names.
   * This is used when loading persisted state to convert API field names back to grid field names.
   * For example: 'LocationTypeId' -> 'locationTypeName'
   * If not provided, field names are used as-is from the persisted state.
   */
  fieldNameReverseConverter?: (fieldName: string) => string;
  /**
   * Optional identifiers to further scope the persisted grid state,
   * e.g. ticket type, asset type, location type, etc.
   */
  typeId?: string | null;
  subTypeId?: string | null;
  /**
   * Optional function that returns true when the hook is ready to load persisted state.
   * This is useful when field name conversion depends on external data (e.g., gridFilterOptions).
   * The hook will wait for this to return true before loading state from the API.
   * If not provided, the hook will load state immediately.
   */
  isReadyToLoad?: () => boolean;
}

export interface UsePersistentDataGridStateResult {
  sortModel: GridSortModel;
  filterModel: GridFilterModel; // This filterModel does NOT contain type filters
  density: GridDensity;
  columnVisibilityModel: GridColumnVisibilityModel;
  /**
   * Generic type-based dropdown selection stored as filter items (same structure as filterModel.items).
   * This is kept separate from filterModel but combined when making API calls.
   */
  typeFilterSelection: Array<{ field: string; operator: string; value: string }>;
  /**
   * Flag indicating whether the persisted state has been loaded.
   * Useful for components that need to know when state is ready.
   */
  isStateLoaded: boolean;
  /**
   * Get combined filterModel that includes both regular filters and type filters.
   * Use this when making API calls.
   */
  getCombinedFilterModel: () => GridFilterModel;

  handleSortModelChange: (model: GridSortModel) => void;
  handleFilterModelChange: (model: GridFilterModel) => void;
  handleDensityChange: (density: GridDensity) => void;
  handleColumnVisibilityModelChange: (model: GridColumnVisibilityModel) => GridColumnVisibilityModel;
  /**
   * Update the generic type-based dropdown selection and persist it separately.
   * @param selection Selected type values (IDs)
   * @param fieldName Field name for the type filter (e.g., 'LocationTypeId')
   */
  setTypeFilterSelection: (selection: string[], fieldName: string) => void;
}

/**
 * Generic hook for persisting MUI DataGrid state (sort, filters, density, column visibility)
 * per user and per grid.
 *
 * Usage:
 * const {
 *   sortModel,
 *   filterModel,
 *   density,
 *   columnVisibilityModel,
 *   handleSortModelChange,
 *   handleFilterModelChange,
 *   handleDensityChange,
 *   handleColumnVisibilityModelChange,
 * } = usePersistentDataGridState(DataGridId.LocationsList);
 *
 * <StyledDataGrid
 *   sortModel={sortModel}
 *   onSortModelChange={handleSortModelChange}
 *   filterModel={filterModel}
 *   onFilterModelChange={handleFilterModelChange}
 *   density={density}
 *   onDensityChange={handleDensityChange}
 *   columnVisibilityModel={columnVisibilityModel}
 *   onColumnVisibilityModelChange={handleColumnVisibilityModelChange}
 * />
 */
export const usePersistentDataGridState = (
  gridId: DataGridId,
  options: UsePersistentDataGridStateOptions = {}
): UsePersistentDataGridStateResult => {
  const { user } = useAuth();
  const userId = user?.id || '';

  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [filterModel, setFilterModel] = useState<GridFilterModel>({ items: [] });

  const resolveInitialDensity = (): GridDensity => {
    if (typeof window !== 'undefined') {
      const stored = (localStorage.getItem('gridDensity') || 'standard').toLowerCase() as GridDensity;
      return stored;
    }
    return 'standard';
  };

  const [density, setDensity] = useState<GridDensity>(resolveInitialDensity);

  const resolveInitialColumnVisibilityModel = (): GridColumnVisibilityModel => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(`gridColumnVisibility_${gridId}`);
        if (stored) {
          return JSON.parse(stored) as GridColumnVisibilityModel;
        }
      } catch (error) {
        console.error('Failed to read column visibility from localStorage', error);
      }
    }
    return {};
  };

  const [columnVisibilityModel, setColumnVisibilityModel] = useState<GridColumnVisibilityModel>(
    resolveInitialColumnVisibilityModel
  );

  // Generic type-based dropdown selection extracted from filterModel.items
  // Type filters are identified by checking if they match the type filter pattern
  const [typeFilterSelection, setTypeFilterSelectionState] = useState<Array<{ field: string; operator: string; value: string }>>([]);
  
  // Flag to prevent save calls during initial state load
  const isInitialLoadRef = useRef(true);
  
  // Flag to track if state has been loaded from persistence
  const [isStateLoaded, setIsStateLoaded] = useState(false);
  
  // Ref to track if state loading has been attempted (prevents multiple loads)
  const hasAttemptedLoadRef = useRef(false);
  
  // Ref to store the latest readiness check function
  const isReadyToLoadRef = useRef(options.isReadyToLoad);
  
  // Refs to store converter functions so they always have the latest version
  const fieldNameReverseConverterRef = useRef(options.fieldNameReverseConverter);
  
  // Update refs when options change
  useEffect(() => {
    isReadyToLoadRef.current = options.isReadyToLoad;
    fieldNameReverseConverterRef.current = options.fieldNameReverseConverter;
  }, [options.isReadyToLoad, options.fieldNameReverseConverter]);
  
  // Helper to check if a filter item is a type filter
  // This can be customized per grid, but default checks for common type filter field names
  const isTypeFilter = useCallback((item: any, typeFilterFieldName?: string): boolean => {
    if (typeFilterFieldName) {
      return item.field === typeFilterFieldName;
    }
    // Default: check for common type filter field patterns
    return item.field?.toLowerCase().includes('type') || false;
  }, []);

  const saveState = useCallback(
    async (partial?: Partial<DataGridStatePayload>) => {
      if (!userId) return;
      
      // Don't save during initial load to prevent overwriting loaded state
      if (isInitialLoadRef.current) {
        return;
      }

      // Separate type filters from other filters for persistence
      // Type filters are identified by checking if their field matches typeFilterFieldName
      // Also remove 'id' property from filter items as it's not needed for persistence
      const filterModelWithoutType = {
        ...filterModel,
        items: filterModel.items
          .filter((item: any) => {
            // If type filter persistence is disabled or no type filter field name, keep all filters
            if (!options.enableTypeFilterPersistence || !options.typeFilterFieldName) {
              return true;
            }
            // Exclude type filters from filterModel - they're saved separately
            return item.field !== options.typeFilterFieldName;
          })
          .map((item: any) => {
            // Remove 'id' property from filter items
            const { id, ...itemWithoutId } = item;
            return itemWithoutId;
          }),
      };

      // Helper function to remove 'id' from filter items
      const removeIdsFromFilterModel = (model: any) => {
        if (!model || !model.items) return model;
        return {
          ...model,
          items: model.items.map((item: any) => {
            const { id, ...itemWithoutId } = item;
            return itemWithoutId;
          }),
        };
      };

      // Remove 'id' from typeFilterSelection as well
      const typeFilterSelectionWithoutIds = typeFilterSelection.map((item: any) => {
        const { id, ...itemWithoutId } = item;
        return itemWithoutId;
      });

      const baseState: DataGridStatePayload = {
        gridId,
        userId,
        typeId: options.typeId ?? null,
        subTypeId: options.subTypeId ?? null,
        sortModel: sortModel.map(item => ({ ...item })) as any,
        filterModel: filterModelWithoutType as any, // Save filterModel WITHOUT type filters and WITHOUT ids
        density,
        columnVisibilityModel,
        // Persist type dropdown selection separately (also without ids)
        ...(options.enableTypeFilterPersistence && {
          typeDropdownSelection: typeFilterSelectionWithoutIds,
        }),
      };

      // If partial contains filterModel, also remove ids from it
      const processedPartial = partial ? {
        ...partial,
        ...(partial.filterModel && { filterModel: removeIdsFromFilterModel(partial.filterModel) }),
        ...(partial.typeDropdownSelection && {
          typeDropdownSelection: partial.typeDropdownSelection.map((item: any) => {
            const { id, ...itemWithoutId } = item;
            return itemWithoutId;
          }),
        }),
      } : partial;

      try {
        await dataGridStateApi.saveGridState({
          ...baseState,
          ...processedPartial,
        });
      } catch (error) {
        // Fail silently – grid should continue working even if persistence fails
        console.error('Failed to persist grid state', error);
      }
    },
    [columnVisibilityModel, density, filterModel, gridId, sortModel, typeFilterSelection, userId, options.enableTypeFilterPersistence, options.typeFilterFieldName, options.typeId, options.subTypeId]
  );

  // Helper function to restore state from API response
  // Use refs for converter functions to avoid dependency issues and prevent re-creation
  const restoreStateFromResponse = useCallback((response: any) => {
    // Restore state values (these updates won't trigger saves due to isInitialLoadRef flag)
    if (response.sortModel) {
      setSortModel(response.sortModel as any);
    }
    if (response.filterModel) {
      // Convert API field names back to grid column field names for UI display
      let filterModelForGrid = response.filterModel;
      if (fieldNameReverseConverterRef.current) {
        console.log('[Hook] Converting filterModel field names using reverse converter');
        filterModelForGrid = {
          ...response.filterModel,
          items: response.filterModel.items.map((item: any) => {
            const convertedField = fieldNameReverseConverterRef.current!(item.field);
            console.log(`[Hook] Converting filter field: ${item.field} -> ${convertedField}`);
            return {
              ...item,
              field: convertedField,
            };
          }),
        };
      }
      console.log('[Hook] Setting filterModel:', filterModelForGrid);
      setFilterModel(filterModelForGrid as any);
    }
    if (response.density) {
      setDensity(response.density as GridDensity);
    }
    if (response.columnVisibilityModel) {
      setColumnVisibilityModel(response.columnVisibilityModel as GridColumnVisibilityModel);
    }
    // Restore type dropdown selection from separate field
    if (options.enableTypeFilterPersistence && response.typeDropdownSelection) {
      // Convert API field names back to grid field names for type filters too
      let typeDropdownForGrid = response.typeDropdownSelection;
      if (fieldNameReverseConverterRef.current) {
        console.log('[Hook] Converting typeDropdownSelection field names using reverse converter');
        typeDropdownForGrid = response.typeDropdownSelection.map((item: any) => {
          const convertedField = fieldNameReverseConverterRef.current!(item.field);
          console.log(`[Hook] Converting type filter field: ${item.field} -> ${convertedField}`);
          return {
            ...item,
            field: convertedField,
          };
        });
      }
      console.log('[Hook] Setting typeFilterSelection:', typeDropdownForGrid);
      setTypeFilterSelectionState(typeDropdownForGrid);
    }
    
    // Mark state as loaded
    setIsStateLoaded(true);
    
    // Allow saves after initial load is complete
    // Use setTimeout to ensure all state updates have been processed
    setTimeout(() => {
      isInitialLoadRef.current = false;
    }, 100);
  }, [options.enableTypeFilterPersistence]);

  // Load persisted state on mount / when userId changes
  useEffect(() => {
    // Reset the load attempt flag when gridId or userId changes (legitimate reasons to reload)
    hasAttemptedLoadRef.current = false;
    
    const loadState = async () => {
      if (!userId) return;
      
      // Prevent re-loading if state has already been loaded for this grid/user
      if (hasAttemptedLoadRef.current) {
        return;
      }
      
      // Mark that we're attempting to load
      hasAttemptedLoadRef.current = true;

      // Wait for readiness check if provided (e.g., wait for gridFilterOptions to load)
      if (isReadyToLoadRef.current) {
        const checkReady = () => {
          if (!isReadyToLoadRef.current || !isReadyToLoadRef.current()) {
            // Not ready yet, check again after a short delay
            setTimeout(checkReady, 50);
            return;
          }
          // Ready, proceed with loading state
          proceedWithLoad();
        };
        
        const proceedWithLoad = async () => {
          // Set flag to prevent saves during initial load
          isInitialLoadRef.current = true;
          
          try {
            const response = await dataGridStateApi.getGridState({
              gridId,
              userId,
              typeId: options.typeId ?? null,
              subTypeId: options.subTypeId ?? null,
            });
            
            console.log('[Hook] Loading persisted state from API:', {
              hasFilterModel: !!response.filterModel,
              filterModelItems: response.filterModel?.items?.length || 0,
              filterModel: response.filterModel,
              hasTypeDropdownSelection: !!response.typeDropdownSelection,
              typeDropdownSelectionItems: response.typeDropdownSelection?.length || 0,
              typeDropdownSelection: response.typeDropdownSelection,
              sortModel: response.sortModel,
            });
            
            // Response is the state directly (not wrapped in a "state" property)
            if (!response || !response.gridId) {
              // No saved state found, mark as loaded (no state to restore) and allow saves now
              setIsStateLoaded(true);
              isInitialLoadRef.current = false;
              return;
            }

            // Restore state values
            await restoreStateFromResponse(response);
          } catch (error) {
            console.error('Failed to load persisted grid state', error);
            // Mark as loaded even if load failed (so grid can proceed)
            setIsStateLoaded(true);
            // Allow saves even if load failed
            isInitialLoadRef.current = false;
          }
        };
        
        // Start checking readiness
        checkReady();
        return;
      }

      // No readiness check, proceed immediately
      const proceedWithLoadImmediate = async () => {
        // Set flag to prevent saves during initial load
        isInitialLoadRef.current = true;

        try {
          const response = await dataGridStateApi.getGridState({
            gridId,
            userId,
            typeId: options.typeId ?? null,
            subTypeId: options.subTypeId ?? null,
          });
          
          console.log('[Hook] Loading persisted state from API:', {
            hasFilterModel: !!response.filterModel,
            filterModelItems: response.filterModel?.items?.length || 0,
            filterModel: response.filterModel,
            hasTypeDropdownSelection: !!response.typeDropdownSelection,
            typeDropdownSelectionItems: response.typeDropdownSelection?.length || 0,
            typeDropdownSelection: response.typeDropdownSelection,
            sortModel: response.sortModel,
          });
          
          // Response is the state directly (not wrapped in a "state" property)
          if (!response || !response.gridId) {
            // No saved state found, mark as loaded (no state to restore) and allow saves now
            setIsStateLoaded(true);
            isInitialLoadRef.current = false;
            return;
          }

          // Restore state values
          await restoreStateFromResponse(response);
        } catch (error) {
          console.error('Failed to load persisted grid state', error);
          // Mark as loaded even if load failed (so grid can proceed)
          setIsStateLoaded(true);
          // Allow saves even if load failed
          isInitialLoadRef.current = false;
        }
      };

      proceedWithLoadImmediate();
    };

    loadState();
  }, [gridId, userId, options.typeId, options.subTypeId, options.enableTypeFilterPersistence, restoreStateFromResponse]);

  const handleSortModelChange = useCallback(
    (model: GridSortModel) => {
      const mutable = model.map(item => ({ ...item }));
      setSortModel(mutable);
      saveState({ sortModel: mutable as any });
    },
    [saveState]
  );

  const handleFilterModelChange = useCallback(
    (model: GridFilterModel) => {
      // Always update the local state so UI reflects changes immediately
      setFilterModel(model);
      
      // Convert field names using the provided converter function (if available)
      // This normalizes field names to match API field names before saving
      // e.g., 'locationTypeName' -> 'LocationTypeId' using the same logic as API calls
      let normalizedModel = model;
      if (options.fieldNameConverter) {
        normalizedModel = {
          ...model,
          items: model.items.map((item: any) => ({
            ...item,
            field: options.fieldNameConverter!(item.field),
          })),
        };
      }
      
      // Only save state if filters have meaningful values or all filters are cleared
      // This prevents unnecessary save calls when just changing the filter column without selecting a value
      const hasFilterValues = normalizedModel.items.some((item: any) => {
        const value = item.value;
        return value !== undefined && value !== null && value !== '' && value !== 0;
      });

      const hadFilterValues = filterModel.items.some((item: any) => {
        const value = item.value;
        return value !== undefined && value !== null && value !== '' && value !== 0;
      });

      const hasFiltersChanged = JSON.stringify(normalizedModel) !== JSON.stringify(filterModel);

      // Only save state if:
      // 1. Filters have values → Save state
      // 2. All filters were cleared (no items) and had values before → Save cleared state
      if (hasFiltersChanged) {
        if (hasFilterValues || (hadFilterValues && normalizedModel.items.length === 0)) {
          saveState({ filterModel: normalizedModel as any });
        }
        // If filters changed but no values and still has items (just changed column), don't save
      }
    },
    [saveState, filterModel, options.fieldNameConverter]
  );

  const handleDensityChange = useCallback(
    (nextDensity: GridDensity) => {
      setDensity(nextDensity);
      saveState({ density: nextDensity as any });
    },
    [saveState]
  );

  /**
   * Returns the updated visibility model so callers can enforce always-visible columns
   * before it is passed down to the DataGrid.
   */
  const handleColumnVisibilityModelChange = useCallback(
    (model: GridColumnVisibilityModel): GridColumnVisibilityModel => {
      setColumnVisibilityModel(model);
      saveState({ columnVisibilityModel: model });
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(`gridColumnVisibility_${gridId}`, JSON.stringify(model));
        } catch (error) {
          console.error('Failed to persist column visibility to localStorage', error);
        }
      }
      return model;
    },
    [gridId, saveState]
  );

  const setTypeFilterSelection = useCallback(
    (selection: string[], fieldName: string) => {
      // Convert string array to filter items format
      const filterItems = selection.map(value => ({
        field: fieldName,
        operator: 'is',
        value: value,
      }));
      
      // Update typeFilterSelection state for UI (kept separate from filterModel)
      setTypeFilterSelectionState(filterItems);
      
      // Save type filters separately (not in filterModel)
      if (options.enableTypeFilterPersistence) {
        saveState({
          typeDropdownSelection: filterItems,
        });
      }
    },
    [options.enableTypeFilterPersistence, saveState]
  );

  // Get combined filterModel that includes both regular filters and type filters
  // Use this when making API calls
  const getCombinedFilterModel = useCallback((): GridFilterModel => {
    const baseFilters = filterModel || { items: [] };
    
    // If type filters exist, combine them with regular filters
    if (options.enableTypeFilterPersistence && typeFilterSelection.length > 0) {
      return {
        ...baseFilters,
        items: [...baseFilters.items, ...typeFilterSelection],
        logicOperator: baseFilters.logicOperator || GridLogicOperator.Or,
      };
    }
    
    return baseFilters;
  }, [filterModel, typeFilterSelection, options.enableTypeFilterPersistence]);

  return {
    sortModel,
    filterModel,
    density,
    columnVisibilityModel,
    typeFilterSelection,
    isStateLoaded,
    getCombinedFilterModel,
    handleSortModelChange,
    handleFilterModelChange,
    handleDensityChange,
    handleColumnVisibilityModelChange,
    setTypeFilterSelection,
  };
};

export default usePersistentDataGridState;


