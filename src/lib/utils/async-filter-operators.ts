import { GridFilterOperator, getGridSingleSelectOperators } from '@mui/x-data-grid-premium';
import { AsyncSearchFilterInput } from '@/custom-components/async-search-filter-input';
import { GridColumn } from '@/types/location-types';
import { FilterOption } from '@/types/common';

/**
 * Options for creating async search filter operators
 */
interface CreateAsyncSearchFilterOperatorsOptions {
  /** Column configuration from grid filter options API */
  columnConfig?: GridColumn | null;
  /** Entity name for API calls (default: 'locations') */
  entity?: string;
  /** Override static options (uses columnConfig.filterOptions if not provided) */
  staticOptions?: FilterOption[];
}

/**
 * Creates custom filter operators with async search support for a column.
 *
 * If the column has `supportsSearch: true` and a valid `searchEndpoint`,
 * returns operators with AsyncSearchFilterInput as the InputComponent.
 *
 * Otherwise, returns standard MUI DataGrid singleSelect operators.
 *
 * @param options - Configuration options
 * @returns Array of GridFilterOperator for the column
 *
 * @example
 * // In column definition:
 * {
 *   field: 'managerName',
 *   headerName: 'Manager',
 *   type: 'singleSelect',
 *   valueOptions: getFilterOptions('managerName'),
 *   filterOperators: createAsyncSearchFilterOperators({
 *     columnConfig: gridFilterOptions?.columns?.find(c => c.field === 'managerName'),
 *     entity: 'locations',
 *   }),
 * }
 */
export function createAsyncSearchFilterOperators(options: CreateAsyncSearchFilterOperatorsOptions): GridFilterOperator[] {
  const { columnConfig, entity = 'locations', staticOptions } = options;

  // If no column config or search not supported, use default operators
  if (!columnConfig?.supportsSearch || !columnConfig?.searchEndpoint) {
    return getGridSingleSelectOperators();
  }

  const { searchEndpoint, filterOptions } = columnConfig;
  const baseStaticOptions = staticOptions || filterOptions || [];

  // Common props for all operators
  const commonInputProps = {
    searchEndpoint,
    entity,
    staticOptions: baseStaticOptions,
    minSearchLength: 2,
    debounceMs: 300,
    maxResults: 50,
  };

  return [
    {
      value: 'is',
      getApplyFilterFn: filterItem => {
        if (!filterItem.value) {
          return null;
        }
        return (value): boolean => {
          return value === filterItem.value;
        };
      },
      InputComponent: AsyncSearchFilterInput,
      InputComponentProps: {
        ...commonInputProps,
        multiple: false,
        placeholder: 'Search...',
      },
    },
    {
      value: 'not',
      getApplyFilterFn: filterItem => {
        if (!filterItem.value) {
          return null;
        }
        return (value): boolean => {
          return value !== filterItem.value;
        };
      },
      InputComponent: AsyncSearchFilterInput,
      InputComponentProps: {
        ...commonInputProps,
        multiple: false,
        placeholder: 'Search to exclude...',
      },
    },
    {
      value: 'isAnyOf',
      getApplyFilterFn: filterItem => {
        if (!filterItem.value || !Array.isArray(filterItem.value) || filterItem.value.length === 0) {
          return null;
        }
        const filterValues = filterItem.value;
        return (value): boolean => {
          return filterValues.includes(value);
        };
      },
      InputComponent: AsyncSearchFilterInput,
      InputComponentProps: {
        ...commonInputProps,
        multiple: true,
        placeholder: 'Search multiple...',
      },
    },
  ];
}

/**
 * Helper to conditionally apply async search operators to a column definition.
 *
 * Use this in useMemo when building column definitions to avoid
 * recreating operators on every render.
 *
 * @param baseColumn - The base column definition
 * @param columnConfig - Column configuration from grid filter options API
 * @param entity - Entity name for API calls
 * @returns Column definition with appropriate filter operators
 *
 * @example
 * const columns = useMemo(() => {
 *   return [
 *     applyAsyncSearchToColumn(
 *       {
 *         field: 'managerName',
 *         headerName: 'Manager',
 *         type: 'singleSelect',
 *         valueOptions: getFilterOptions('managerName'),
 *       },
 *       gridFilterOptions?.columns?.find(c => c.field === 'managerName'),
 *       'locations'
 *     ),
 *   ];
 * }, [gridFilterOptions]);
 */
export function applyAsyncSearchToColumn<T extends { field: string }>(
  baseColumn: T,
  columnConfig?: GridColumn | null,
  entity: string = 'locations'
): T & { filterOperators?: GridFilterOperator[] } {
  if (!columnConfig?.supportsSearch || !columnConfig?.searchEndpoint) {
    return baseColumn;
  }

  return {
    ...baseColumn,
    filterOperators: createAsyncSearchFilterOperators({
      columnConfig,
      entity,
    }),
  };
}
