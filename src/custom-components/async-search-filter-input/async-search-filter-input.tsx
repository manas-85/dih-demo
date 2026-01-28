import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Autocomplete, TextField, CircularProgress, Box, Typography, Chip } from '@mui/material';
import { AsyncSearchFilterInputProps } from './async-search-filter-input.types';
import { FilterOption } from '@/types/common';
import { debounce } from '@/lib/utils/helpers';
import { locationsApi } from '@/app/api/locations';
import { ticketsApi } from '@/app/api/tickets';

/**
 * Custom filter input component for MUI DataGrid that supports async search
 * for filter values. Used when a column has supportsSearch: true.
 *
 * LABEL PERSISTENCE:
 * When a user selects an option, we store both `value` and `_label` in the filter item.
 * The `_label` is persisted alongside `value` in usePersistentDataGridState.
 * On page reload, we read `_label` from the persisted filter item to display the correct label.
 *
 * @example
 * // In filter operator definition:
 * {
 *   value: 'is',
 *   InputComponent: AsyncSearchFilterInput,
 *   InputComponentProps: {
 *     searchEndpoint: 'grid/filter-values/managerName',
 *     entity: 'locations',
 *     staticOptions: [...],
 *     multiple: false,
 *   },
 * }
 */
const AsyncSearchFilterInput: React.FC<AsyncSearchFilterInputProps> = ({
  // MUI DataGrid props
  item,
  applyValue,
  focusElementRef,
  // Custom props
  searchEndpoint,
  entity = 'locations',
  staticOptions = [],
  minSearchLength = 2,
  debounceMs = 300,
  placeholder = 'Type to search...',
  multiple = false,
  maxResults = 50,
}) => {
  // State
  const [inputValue, setInputValue] = useState('');
  const [options, setOptions] = useState<FilterOption[]>(staticOptions);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Refs for request cancellation
  const abortControllerRef = useRef<AbortController | null>(null);

  // Extract field name from searchEndpoint (e.g., "grid/filter-values/managerName" -> "managerName")
  const fieldName = useMemo(() => {
    const parts = searchEndpoint.split('/');
    return parts[parts.length - 1];
  }, [searchEndpoint]);

  // Get current value from filter item
  // Uses _label from persisted filter item if available, otherwise falls back to searching options
  const currentValue = useMemo(() => {
    if (!item.value) return multiple ? [] : null;

    // Access persisted labels from the filter item
    // These are stored as _label (single) or _labels (multiple) when saving
    const persistedLabel = (item as any)._label;
    const persistedLabels = (item as any)._labels as Record<string, string> | undefined;

    if (multiple) {
      // For isAnyOf, value is an array
      const values = Array.isArray(item.value) ? item.value : [item.value];
      return values
        .map(v => {
          // 1. First, check if we have a persisted label for this value
          if (persistedLabels && persistedLabels[v]) {
            return { value: v, label: persistedLabels[v] };
          }
          // 2. Then, try to find matching option in current options or staticOptions
          const option = [...options, ...staticOptions].find(opt => opt.value === v || opt.label === v);
          if (option) return option;
          // 3. Fallback: use value as label (not ideal, but at least shows something)
          return { value: v, label: String(v) };
        })
        .filter(Boolean) as FilterOption[];
    } else {
      // For is/not, value is a single string
      // 1. First, check if we have a persisted label
      if (persistedLabel) {
        return { value: item.value, label: persistedLabel };
      }
      // 2. Then, try to find matching option in current options or staticOptions
      const option = [...options, ...staticOptions].find(opt => opt.value === item.value || opt.label === item.value);
      if (option) return option;
      // 3. Fallback: use value as label
      return item.value ? { value: item.value, label: String(item.value) } : null;
    }
  }, [item, options, staticOptions, multiple]);

  // API search function
  const searchApi = useCallback(
    async (searchTerm: string) => {
      if (!searchTerm || searchTerm.length < minSearchLength) {
        setOptions(staticOptions);
        setHasSearched(false);
        setLoading(false);
        return;
      }

      // Cancel previous request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();

      setLoading(true);
      setError(null);

      try {
        // Call the appropriate API based on entity
        let response;
        switch (entity) {
          case 'tickets':
            response = await ticketsApi.searchFilterValues(fieldName, searchTerm, maxResults);
            break;
          case 'locations':
          default:
            response = await locationsApi.searchFilterValues(fieldName, searchTerm, maxResults);
            break;
        }

        setOptions(response.values);
        setHasSearched(true);
      } catch (err: any) {
        // Ignore abort errors
        if (err.name === 'AbortError' || err.message?.includes('cancelled')) {
          return;
        }
        console.error('Filter values search error:', err);
        setError('Failed to search. Try again.');
        setOptions(staticOptions);
      } finally {
        setLoading(false);
      }
    },
    [fieldName, minSearchLength, maxResults, staticOptions, entity]
  );

  // Debounced search
  const debouncedSearch = useMemo(() => debounce(searchApi, debounceMs), [searchApi, debounceMs]);

  // Handle input change
  const handleInputChange = useCallback(
    (_event: any, newInputValue: string, reason: string) => {
      setInputValue(newInputValue);

      // Only search if user is typing, not when selecting
      if (reason === 'input') {
        debouncedSearch(newInputValue);
      }
    },
    [debouncedSearch]
  );

  // Handle value change (selection)
  // IMPORTANT: We store _label alongside value so it persists across page reloads
  const handleChange = useCallback(
    (_event: any, newValue: FilterOption | FilterOption[] | null) => {
      if (multiple) {
        // For isAnyOf operator - store multiple values with their labels
        const values = (newValue as FilterOption[] | null) || [];
        // Create a map of value -> label for persistence
        const labelsMap: Record<string, string> = {};
        values.forEach(v => {
          labelsMap[v.value] = v.label;
        });
        applyValue({
          ...item,
          value: values.map(v => v.value),
          _labels: labelsMap, // Store labels map for multiple values
        } as any);
      } else {
        // For is/not operators - store single value with its label
        const selectedOption = newValue as FilterOption | null;
        applyValue({
          ...item,
          value: selectedOption?.value ?? '',
          _label: selectedOption?.label ?? '', // Store label for single value
        } as any);
      }
    },
    [applyValue, item, multiple]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Initialize with static options
  useEffect(() => {
    if (staticOptions.length > 0 && !hasSearched) {
      setOptions(staticOptions);
    }
  }, [staticOptions, hasSearched]);

  return (
    <Autocomplete
      multiple={multiple}
      options={options}
      value={currentValue}
      onChange={handleChange}
      inputValue={inputValue}
      onInputChange={handleInputChange}
      getOptionLabel={(option: FilterOption) => option.label || ''}
      isOptionEqualToValue={(option: FilterOption, value: FilterOption | FilterOption[]) => {
        // Handle both single and multiple value comparison
        if (!value) return false;
        // Type guard: in isOptionEqualToValue, value is always a single item, not array
        if (Array.isArray(value)) return false;
        return option.value === value.value;
      }}
      loading={loading}
      size="small"
      sx={{ width: '100%', minWidth: 150 }}
      clearOnBlur={false}
      filterOptions={x => x} // Disable client-side filtering (server handles it)
      renderInput={params => (
        <TextField
          {...params}
          inputRef={focusElementRef}
          placeholder={placeholder}
          variant="standard"
          error={!!error}
          helperText={error}
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <>
                {loading && <CircularProgress color="inherit" size={16} />}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
        />
      )}
      renderOption={(props, option: FilterOption) => (
        <Box component="li" {...props} key={option.value}>
          <Typography variant="body2">{option.label}</Typography>
        </Box>
      )}
      renderTags={(value: FilterOption[], getTagProps) =>
        value.map((option, index) => (
          <Chip {...getTagProps({ index })} key={option.value} label={option.label} size="small" />
        ))
      }
      noOptionsText={loading ? 'Searching...' : hasSearched ? 'No results found' : inputValue.length < minSearchLength ? `Type at least ${minSearchLength} characters` : 'Start typing to search'}
    />
  );
};

export default AsyncSearchFilterInput;
