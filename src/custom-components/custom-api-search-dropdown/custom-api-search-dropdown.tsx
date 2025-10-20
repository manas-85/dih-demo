import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Autocomplete, TextField, CircularProgress, Box, Typography, Chip, Paper, InputAdornment, IconButton } from '@mui/material';
import { Search as SearchIcon, Clear as ClearIcon } from '@mui/icons-material';
import { debounce } from '@/lib/utils/helpers';
import { env } from '@/lib/utils/environment';
import { handleApiCall, handleApiError } from '@/lib/utils/axios-error-handler';
import { getHeaders } from '@/lib/utils/api-url-create';
import axios from 'axios';

// Generic interfaces for the dropdown
export interface ApiSearchOption {
  id: string | number;
  label: string;
  value: any;
  [key: string]: any; // Allow additional properties
}

export interface ApiSearchResponse<T = ApiSearchOption> {
  data: T[];
  meta?: {
    pagination?: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    timestamp: string;
  };
  errors?: Array<{
    code: string;
    message: string;
    field?: string;
  }>;
}

export interface CustomApiSearchDropdownProps {
  // API Configuration
  apiEndpoint: string;
  searchParam?: string; // Query parameter name for search (default: 'search')
  additionalParams?: Record<string, any>; // Additional query parameters

  // Component Configuration
  label?: string;
  placeholder?: string;
  multiple?: boolean;
  disabled?: boolean;
  required?: boolean;
  error?: boolean;
  helperText?: string;

  // Value Management
  value?: ApiSearchOption | ApiSearchOption[] | null;
  onChange?: (value: ApiSearchOption | ApiSearchOption[] | null) => void;
  onInputChange?: (inputValue: string) => void;
  onBlur?: () => void;

  // Default Options
  defaultOptions?: ApiSearchOption[]; // Options to show when no search is initiated

  // Search Configuration
  minSearchLength?: number; // Minimum characters before triggering search
  debounceMs?: number; // Debounce delay in milliseconds
  maxResults?: number; // Maximum number of results to display

  // Display Configuration
  getOptionLabel?: (option: ApiSearchOption) => string;
  renderOption?: (props: any, option: ApiSearchOption) => React.ReactNode;
  renderTags?: (value: ApiSearchOption[], getTagProps: any) => React.ReactNode;

  // Styling
  sx?: any;
  size?: 'small' | 'medium';
  variant?: 'outlined' | 'filled' | 'standard';

  // API Request Configuration
  headers?: Record<string, string>;
  transformResponse?: (response: any) => ApiSearchResponse;
  onError?: (error: Error) => void;

  // UI Configuration
  showSearchIcon?: boolean; // Whether to show search icon in the input
}

const CustomApiSearchDropdown: React.FC<CustomApiSearchDropdownProps> = ({
  apiEndpoint,
  searchParam = 'search',
  additionalParams = {},
  label,
  placeholder = 'Search...',
  multiple = false,
  disabled = false,
  required = false,
  error = false,
  helperText,
  value,
  onChange,
  onInputChange,
  onBlur,
  defaultOptions = [],
  minSearchLength = 2,
  debounceMs = 300,
  maxResults = 50,
  getOptionLabel = option => option.label,
  renderOption,
  renderTags,
  sx,
  size = 'medium',
  variant = 'outlined',
  headers = {},
  transformResponse,
  onError,
  showSearchIcon = false,
}) => {
  const [options, setOptions] = useState<ApiSearchOption[]>(defaultOptions);
  const [loading, setLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [errorState, setErrorState] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const loadingRef = useRef<boolean>(false);

  // Transform response data
  const transformApiResponse = useCallback(
    (response: any): ApiSearchResponse => {
      if (transformResponse) {
        return transformResponse(response);
      }

      // Default transformation
      if (response.data && Array.isArray(response.data)) {
        return {
          data: response.data.map((item: any) => ({
            id: item.id || item.value || item.key,
            label: item.label || item.name || item.title || String(item.id || item.value),
            value: item.value || item,
            ...item,
          })),
          meta: response.meta,
          errors: response.errors,
        };
      }

      // If response is directly an array
      if (Array.isArray(response)) {
        return {
          data: response.map((item: any) => ({
            id: item.id || item.value || item.key,
            label: item.label || item.name || item.title || String(item.id || item.value),
            value: item.value || item,
            ...item,
          })),
        };
      }

      return { data: [] };
    },
    [transformResponse]
  );

  // API search function
  const searchApi = useCallback(
    async (searchTerm: string) => {
      if (!searchTerm || searchTerm.length < minSearchLength) {
        setOptions(defaultOptions);
        setHasSearched(false);
        setLoading(false);
        loadingRef.current = false;
        return;
      }

      // Cancel previous request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Create new abort controller
      abortControllerRef.current = new AbortController();

      // Set loading state
      setLoading(true);
      loadingRef.current = true;
      setErrorState(null);

      try {
        console.log('🔄 Getting dropdown values...');

        const environmentPassing = env.api().baseUrl;
        const environmentTimeout = env.config().timeout;
        const apiVersion = env.config().apiVersion;

        const apiURL = `${environmentPassing}/api/${apiVersion}/${apiEndpoint}`;

        // Build query params with search term and any additional params
        const queryParams: Record<string, any> = {
          ...additionalParams,
          [searchParam]: searchTerm,
        };

        const response = await handleApiCall<any>(() =>
          axios.get(apiURL, {
            timeout: parseInt(environmentTimeout),
            headers: { ...getHeaders(), ...headers },
            params: queryParams,
            signal: abortControllerRef.current.signal,
          })
        );

        const transformedData = transformApiResponse(response);

        setOptions(transformedData.data);
        setHasSearched(true);

        if (transformedData.errors && transformedData.errors.length > 0) {
          setErrorState(transformedData.errors[0].message);
        }
      } catch (err: any) {
        const apiError = handleApiError(err);

        // If request was cancelled, don't show error or change loading state
        if (apiError.status === 0 && apiError.message === 'Request was cancelled') {
          return;
        }

        console.error('API search error:', apiError);
        setErrorState(apiError.message || 'Failed to fetch search results');
        if (onError) {
          onError(new Error(apiError.message || 'Failed to fetch search results'));
        }
      } finally {
        // Only set loading to false if this is still the current request
        if (loadingRef.current) {
          setLoading(false);
          loadingRef.current = false;
        }
      }
    },
    [apiEndpoint, searchParam, additionalParams, minSearchLength, maxResults, defaultOptions, transformApiResponse, headers, onError]
  );

  // Debounced search function
  const debouncedSearch = useCallback(debounce(searchApi, debounceMs), [searchApi, debounceMs]);

  // Handle input change
  const handleInputChange = useCallback(
    (event: any, newInputValue: string) => {
      setInputValue(newInputValue);

      // Check if the new input value matches any of the current options
      // If it does, it means the user selected an option, so don't search
      const isOptionSelected = options.some(option => option.label === newInputValue);

      // Only search if the input doesn't match a selected option
      if (!isOptionSelected) {
        debouncedSearch(newInputValue);
      }

      // Call the onInputChange callback if provided
      if (onInputChange) {
        onInputChange(newInputValue);
      }
    },
    [debouncedSearch, onInputChange, options]
  );

  // Handle value change
  const handleChange = useCallback(
    (event: any, newValue: ApiSearchOption | ApiSearchOption[] | null) => {
      if (onChange) {
        onChange(newValue);
      }
    },
    [onChange]
  );

  // Clear search
  const handleClear = useCallback(() => {
    setInputValue('');
    setOptions(defaultOptions);
    setHasSearched(false);
    setErrorState(null);
  }, [defaultOptions]);

  // Load default options on mount
  useEffect(() => {
    if (defaultOptions.length > 0 && !hasSearched) {
      setOptions(defaultOptions);
    }
  }, [defaultOptions, hasSearched]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return (
    <Autocomplete
      multiple={multiple}
      options={options}
      value={value}
      onChange={handleChange}
      inputValue={inputValue}
      onInputChange={handleInputChange}
      onBlur={onBlur}
      getOptionLabel={getOptionLabel}
      loading={loading}
      disabled={disabled}
      size={size}
      sx={sx}
      renderInput={params => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          required={required}
          error={error || !!errorState}
          helperText={errorState || helperText}
          variant={variant}
          InputProps={{
            ...params.InputProps,
            startAdornment: showSearchIcon ? (
              <InputAdornment position='start'>
                <SearchIcon color='action' />
              </InputAdornment>
            ) : undefined,
            endAdornment: (
              <>
                {loading && <CircularProgress color='inherit' size={20} />}
                {inputValue && !loading && (
                  <InputAdornment position='end'>
                    <IconButton aria-label='clear search' onClick={handleClear} edge='end' size='small'>
                      <ClearIcon />
                    </IconButton>
                  </InputAdornment>
                )}
                {/* Don't include params.InputProps.endAdornment to prevent double clear icons */}
              </>
            ),
          }}
        />
      )}
      renderOption={
        renderOption ||
        ((props, option) => (
          <Box component='li' {...props}>
            <Typography variant='body2'>{getOptionLabel(option as ApiSearchOption)}</Typography>
          </Box>
        ))
      }
      renderTags={renderTags}
      PaperComponent={({ children, ...other }) => <Paper {...other}>{children}</Paper>}
      noOptionsText={
        loading ? 'Searching...' : hasSearched ? 'No results found' : defaultOptions.length === 0 ? 'Start typing to search' : 'No default options available'
      }
      filterOptions={options => options} // Disable client-side filtering since we're using API
    />
  );
};

export default CustomApiSearchDropdown;
