/**
 * Grid State Persistence Helpers
 * 
 * Shared utilities for grid state persistence functionality used across
 * locations and tickets pages. This file contains common code patterns
 * for field name conversion, filter validation, type filter handling,
 * and field name conversion hooks.
 */

import { useCallback, useEffect, useMemo } from 'react';
import { GridFilterModel, GridLogicOperator } from '@mui/x-data-grid-premium';
import { FilterModel } from '@/types/mui-grid-types';

// ============================================================================
// Section 1: Field Name Conversion Utilities
// ============================================================================

/**
 * Converts grid column field names to API field names using gridFilterOptions
 * @param gridFilterOptions - The grid filter options response containing column configurations
 * @param columnField - The grid column field name to convert
 * @returns The API field name (filterField) or the original field name if not found
 */
export const getApiFieldName = (
  gridFilterOptions: { columns?: Array<{ field?: string; filterField?: string }> } | null,
  columnField: string
): string => {
  const filterData = gridFilterOptions?.columns?.find(
    col => col.field?.toLowerCase() === columnField.toLowerCase() || col.filterField?.toLowerCase() === columnField.toLowerCase()
  );
  // Return filterField if found, otherwise fallback to original field name
  return filterData?.filterField || columnField;
};

/**
 * Converts API field names back to grid column field names
 * This is used when loading persisted state to convert API field names back to grid field names
 * @param gridFilterOptions - The grid filter options response containing column configurations
 * @param apiField - The API field name to convert
 * @returns The grid column field name or the original field name if not found
 */
export const getGridFieldName = (
  gridFilterOptions: { columns?: Array<{ field?: string; filterField?: string }> } | null,
  apiField: string
): string => {
  if (!gridFilterOptions?.columns) {
    // If gridFilterOptions not loaded yet, return as-is (will be converted later)
    return apiField;
  }
  const filterData = gridFilterOptions.columns.find(
    col => col.filterField?.toLowerCase() === apiField.toLowerCase()
  );
  // Return grid field (column field) if found, otherwise fallback to original field name
  return filterData?.field || apiField;
};

/**
 * Gets the API value from grid filter options by matching the column field and item value
 * @param gridFilterOptions - The grid filter options response containing column configurations
 * @param columnField - The grid column field name
 * @param itemValue - The filter item value (can be value or label)
 * @returns The API value or the original value if not found
 */
export const getApiValue = (
  gridFilterOptions: { columns?: Array<{ field?: string; filterField?: string; filterOptions?: Array<{ value: string; label: string }> }> } | null,
  columnField: string,
  itemValue: string
): string => {
  const filterData = gridFilterOptions?.columns?.find(
    col => col.field?.toLowerCase() === columnField.toLowerCase() || col.filterField?.toLowerCase() === columnField.toLowerCase()
  );

  // Find the matching filter option value
  const matchingOption = filterData?.filterOptions?.find(option => option.value === itemValue || option.label === itemValue);

  return matchingOption?.value || itemValue || '';
};

/**
 * Gets filter options for a column by matching field name
 * @param gridFilterOptions - The grid filter options response containing column configurations
 * @param fieldName - The field name to get filter options for
 * @returns The filter options array or undefined if not found
 */
export const getFilterOptions = (
  gridFilterOptions: { columns?: Array<{ field?: string; filterField?: string; filterOptions?: Array<{ value: string; label: string }> }> } | null,
  fieldName: string
) => {
  const filterData = gridFilterOptions?.columns?.find(
    col => col.field?.toLowerCase() === fieldName.toLowerCase() || col.filterField?.toLowerCase() === fieldName.toLowerCase()
  );
  return filterData?.filterOptions;
};

// ============================================================================
// Section 2: Filter Conversion Utilities
// ============================================================================

/**
 * Converts MUI Grid filter model to API filter format
 * @param gridFilter - The MUI Grid filter model
 * @param getApiFieldNameFn - Function to convert grid field names to API field names
 * @param getApiValueFn - Function to get API values from grid filter options
 * @returns The API filter model
 */
export const convertGridFilterToApiFilter = (
  gridFilter: GridFilterModel,
  getApiFieldNameFn: (columnField: string) => string,
  getApiValueFn: (columnField: string, itemValue: string) => string
): FilterModel => {
  return {
    items: gridFilter.items.map(item => ({
      field: getApiFieldNameFn(item.field),
      operator: item.operator,
      value: getApiValueFn(item.field, item.value),
    })),
    linkOperator: (gridFilter.logicOperator === GridLogicOperator.Or ? 'Or' : 'And') as 'And' | 'Or',
  };
};

/**
 * Creates separated filter models for column filters and global filters
 * Column filters use AND logic, global filters use OR logic
 * @param columnFilterModel - The column-level filter model from the data grid
 * @param globalFilterItems - The global filter items (e.g., type filter selection)
 * @param getApiFieldNameFn - Function to convert grid field names to API field names
 * @param getApiValueFn - Function to get API values from grid filter options
 * @returns Object containing separated filterModel and globalFilterModel
 */
export const createSeparatedFilterModels = (
  columnFilterModel: GridFilterModel,
  globalFilterItems: Array<{ field: string; operator: string; value: string }> | null | undefined,
  getApiFieldNameFn: (columnField: string) => string,
  getApiValueFn: (columnField: string, itemValue: string) => string
): { filterModel: FilterModel; globalFilterModel: FilterModel } => {
  // Column filters with AND logic
  const filterModel: FilterModel = {
    items: columnFilterModel.items.map(item => ({
      field: getApiFieldNameFn(item.field),
      operator: item.operator,
      value: getApiValueFn(item.field, item.value),
    })),
    linkOperator: 'And',
  };

  // Global filters with OR logic
  const globalFilterModel: FilterModel = {
    items: (globalFilterItems || []).map(item => ({
      field: getApiFieldNameFn(item.field),
      operator: item.operator,
      value: getApiValueFn(item.field, item.value),
    })),
    linkOperator: 'Or',
  };

  return { filterModel, globalFilterModel };
};

// ============================================================================
// Section 3: Filter Validation Utilities
// ============================================================================

/**
 * Checks if a filter item has all three required properties (field, operator, value)
 * @param item - The filter item to check
 * @returns True if the item has all three properties, false otherwise
 */
export const hasAllThreeProperties = (item: { field?: string; operator?: string; value?: unknown }): boolean => {
  const hasField = item.field !== undefined && item.field !== null && item.field !== '';
  const hasOperator = item.operator !== undefined && item.operator !== null && item.operator !== '';
  const hasValue = item.value !== undefined && item.value !== null && item.value !== '' && item.value !== 0;
  return hasField && hasOperator && hasValue;
};

/**
 * Factory function that creates a filter change handler with validation logic
 * @param options - Configuration options for the filter change handler
 * @returns A callback function for handling filter changes
 */
export const createFilterChangeHandler = (options: {
  handleFilterModelChange: (newFilterModel: GridFilterModel) => void;
  gridFilterModel: GridFilterModel;
  debouncedFilterChange: (newFilterModel: GridFilterModel) => void;
}) => {
  const { handleFilterModelChange, gridFilterModel, debouncedFilterChange } = options;

  return useCallback(
    (newFilterModel: GridFilterModel) => {
      // Always update the grid UI state so filter changes are reflected immediately
      handleFilterModelChange(newFilterModel);

      // For multiple filters: check if ALL filters have all 3 properties
      // For single filter: check if it has all 3 properties
      const allFiltersComplete = newFilterModel.items.length === 0
        ? true // No filters means "cleared" state is valid
        : newFilterModel.items.every(item => hasAllThreeProperties(item));

      // Check if any filter in the OLD model had all 3 properties (i.e. was actually applied)
      const hadCompleteFilters = gridFilterModel.items.length > 0 &&
        gridFilterModel.items.some(item => hasAllThreeProperties(item));

      // Check if filters have actually changed (deep comparison via JSON)
      const hasFiltersChanged = JSON.stringify(newFilterModel) !== JSON.stringify(gridFilterModel);

      // Only trigger API call if:
      // 1. Filters changed AND all filters have all 3 properties (field, operator, value) → Apply filters
      // 2. Filters changed, no filters now, but had complete or incomplete filters before → Clear filters
      if (hasFiltersChanged) {
        if (allFiltersComplete && newFilterModel.items.length > 0) {
          // Scenario 1: All filters have all 3 properties → Apply filters
          debouncedFilterChange(newFilterModel);
        } else if (gridFilterModel.items.length > 0 && newFilterModel.items.length === 0) {
          // Scenario 2: All filters were removed (Remove All / clear) → Re-fetch unfiltered
          debouncedFilterChange(newFilterModel);
        }
        // If filters changed but:
        // - Not all filters have all 3 properties AND
        // - New model still has items (user is still configuring filters)
        // → Don't trigger API call (wait until all filters are complete)
        // Note: handleFilterModelChange was already called above to update UI, but saveState will be gated in the hook
      }
    },
    [debouncedFilterChange, gridFilterModel, handleFilterModelChange]
  );
};

// ============================================================================
// Section 4: Type Filter Utilities
// ============================================================================

/**
 * Extracts type filter IDs from typeFilterSelection array
 * @param typeFilterSelection - Array of type filter items with { field, operator, value }
 * @returns Array of type filter IDs (values)
 */
export const extractTypeFilterIds = (typeFilterSelection: Array<{ field: string; operator: string; value: string }> | null | undefined): string[] => {
  return (typeFilterSelection || []).map(item => item.value);
};

/**
 * Creates a stable string representation of selected type IDs for dependency tracking
 * This is used in useMemo to create a stable key for dependency arrays
 * @param selectedTypeIds - Array of selected type IDs
 * @returns A memoized string representation of the sorted IDs
 */
export const createTypeFilterIdsKey = (selectedTypeIds: string[]): string => {
  return JSON.stringify(selectedTypeIds.sort());
};

/**
 * Helper function to determine if all types are selected
 * This should be used with useMemo in the component for memoization
 * @param types - Array of all available types
 * @param selectedTypeIds - Array of currently selected type IDs
 * @returns A boolean indicating if all types are selected
 */
export const isAllTypesSelected = (types: Array<{ id: string }> | null | undefined, selectedTypeIds: string[]): boolean => {
  const totalTypes = Array.isArray(types) ? types.length : 0;
  const selectedCount = Array.isArray(selectedTypeIds) ? selectedTypeIds.length : 0;
  return totalTypes > 0 && selectedCount === totalTypes;
};

/**
 * Factory function that creates a type filter handler with "All" option support
 * @param options - Configuration options for the type filter handler
 * @returns A function that handles type filter changes
 */
export const createTypeFilterHandler = (options: {
  setTypeFilterSelection: (typeIds: string[], fieldName: string) => void;
  typeFilterFieldName: string;
  allTypes: Array<{ id: string }>;
  selectedTypeIds: string[];
  setCurrentPage?: (page: number) => void;
  allTypesValue?: string;
}) => {
  const {
    setTypeFilterSelection,
    typeFilterFieldName,
    allTypes,
    selectedTypeIds,
    setCurrentPage,
    allTypesValue = 'All',
  } = options;

  return (idOrAll: string) => {
    // Reset to first page when filter changes
    if (setCurrentPage) {
      setCurrentPage(1);
    }

    // Handle "All" option
    if (idOrAll === allTypesValue) {
      const allTypeIds = allTypes.map(type => type.id);
      const nextSelected =
        selectedTypeIds.length === allTypeIds.length ? [] : allTypeIds;

      // Update type dropdown selection (this will trigger saveState)
      setTypeFilterSelection(nextSelected, typeFilterFieldName);
      return;
    }

    // Toggle individual type by ID
    let nextSelected: string[];

    if (selectedTypeIds.includes(idOrAll)) {
      nextSelected = selectedTypeIds.filter(value => value !== idOrAll);
    } else {
      nextSelected = [...selectedTypeIds, idOrAll];
    }

    // Update type dropdown selection (this will trigger saveState)
    setTypeFilterSelection(nextSelected, typeFilterFieldName);
  };
};

// ============================================================================
// Section 5: Field Name Conversion Hook
// ============================================================================

/**
 * Custom hook that handles field name conversion when gridFilterOptions loads
 * This ensures filters loaded from persisted state are converted to grid field names
 * @param gridFilterOptions - The grid filter options response
 * @param gridFilterModel - The current grid filter model
 * @param getGridFieldNameFn - Function to convert API field names to grid field names
 * @param handleFilterModelChange - Function to update the filter model
 */
export const useGridFieldNameConversion = (
  gridFilterOptions: { columns?: Array<{ field?: string; filterField?: string }> } | null,
  gridFilterModel: GridFilterModel,
  getGridFieldNameFn: (apiField: string) => string,
  handleFilterModelChange: (newFilterModel: GridFilterModel) => void
) => {
  useEffect(() => {
    if (gridFilterOptions && gridFilterModel && gridFilterModel.items.length > 0) {
      // Check if any filter items have API field names (need conversion)
      const needsConversion = gridFilterModel.items.some((item) => {
        const hasGridField = gridFilterOptions.columns?.some(
          col => col.field?.toLowerCase() === item.field?.toLowerCase()
        );
        return !hasGridField;
      });

      if (needsConversion) {
        const convertedFilterModel = {
          ...gridFilterModel,
          items: gridFilterModel.items.map((item) => {
            const gridFieldName = getGridFieldNameFn(item.field);
            return {
              ...item,
              field: gridFieldName,
            };
          }),
        };
        // Only update if conversion actually changed something
        if (JSON.stringify(convertedFilterModel) !== JSON.stringify(gridFilterModel)) {
          handleFilterModelChange(convertedFilterModel);
        }
      }
    }
  }, [gridFilterOptions, gridFilterModel, getGridFieldNameFn, handleFilterModelChange]);
};

// ============================================================================
// Section 6: Clear Filters Utility
// ============================================================================

/**
 * Factory function that creates a clear filters handler
 * @param options - Configuration options for the clear filters handler
 * @returns A function that clears all filters (both type filters and grid filters)
 */
export const createClearFiltersHandler = (options: {
  setTypeFilterSelection: (typeIds: string[], fieldName: string) => void;
  typeFilterFieldName: string;
  handleFilterModelChange: (newFilterModel: GridFilterModel) => void;
  setPaginationModel: (updater: (prev: { page: number; pageSize: number }) => { page: number; pageSize: number }) => void;
}) => {
  const { setTypeFilterSelection, typeFilterFieldName, handleFilterModelChange, setPaginationModel } = options;

  return () => {
    setTypeFilterSelection([], typeFilterFieldName);
    handleFilterModelChange({ items: [] });
    setPaginationModel(prev => ({ ...prev, page: 0 }));
  };
};

