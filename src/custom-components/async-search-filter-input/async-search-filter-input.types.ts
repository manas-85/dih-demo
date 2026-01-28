import { GridFilterItem } from '@mui/x-data-grid-premium';
import { FilterOption } from '@/types/common';

/**
 * Props passed by MUI DataGrid to custom filter input components
 */
export interface MuiDataGridFilterInputProps {
  /** Current filter item state */
  item: GridFilterItem;
  /** Callback to apply filter value changes */
  applyValue: (value: GridFilterItem) => void;
  /** Ref for focus management */
  focusElementRef?: React.Ref<any>;
  /** Operator value (e.g., 'is', 'not', 'isAnyOf') */
  operator?: string;
}

/**
 * Custom props passed via InputComponentProps in filter operator definition
 */
export interface AsyncSearchFilterInputCustomProps {
  /** API endpoint for searching filter values (relative to base URL) */
  searchEndpoint: string;
  /** Entity name for API calls (e.g., 'locations', 'users', 'tickets') */
  entity?: string;
  /** Static options to show before search (fallback) */
  staticOptions?: FilterOption[];
  /** Minimum characters before triggering search (default: 2) */
  minSearchLength?: number;
  /** Debounce delay in milliseconds (default: 300) */
  debounceMs?: number;
  /** Placeholder text for the input */
  placeholder?: string;
  /** Whether to allow multiple selections (for isAnyOf operator) */
  multiple?: boolean;
  /** Maximum number of results to fetch (default: 50) */
  maxResults?: number;
}

/**
 * Combined props for AsyncSearchFilterInput component
 */
export type AsyncSearchFilterInputProps = MuiDataGridFilterInputProps & AsyncSearchFilterInputCustomProps;

/**
 * Internal state for the async search filter
 */
export interface AsyncSearchFilterState {
  /** Current input value */
  inputValue: string;
  /** Available options (from search or static) */
  options: FilterOption[];
  /** Whether a search is in progress */
  loading: boolean;
  /** Error message if search failed */
  error: string | null;
  /** Whether user has performed a search */
  hasSearched: boolean;
}
