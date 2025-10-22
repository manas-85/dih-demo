# Custom API Search Dropdown

A highly customizable dropdown component that provides real-time search functionality through API calls with support for default values, debouncing, and
comprehensive error handling.

## Features

- 🔍 **Real-time API Search**: Search through API endpoints with debounced input
- 📋 **Default Values**: Display default options when no search is initiated
- ⚡ **Debounced Search**: Configurable debounce delay to optimize API calls
- 🔄 **Loading States**: Built-in loading indicators during API calls
- ❌ **Error Handling**: Comprehensive error handling with user feedback
- 🎨 **Customizable**: Extensive styling and rendering customization options
- 📱 **Responsive**: Works seamlessly across different screen sizes
- 🔧 **TypeScript**: Full TypeScript support with comprehensive type definitions

## Installation

The component is already included in the project. Import it from the custom components directory:

```typescript
import { CustomApiSearchDropdown, ApiSearchOption } from 'src/custom-components/custom-api-search-dropdown';
```

## Basic Usage

### With Custom API Function (Recommended)

```typescript
import React, { useState } from 'react';
import { CustomApiSearchDropdown, ApiSearchOption } from 'src/custom-components/custom-api-search-dropdown';
import { locationsApi } from 'src/app/api/locations';

const MyComponent = () => {
  const [selectedValue, setSelectedValue] = useState<ApiSearchOption | null>(null);

  return (
    <CustomApiSearchDropdown
      apiEndpoint="/api/v1/locations/grid/filter-values/city"
      apiFunction={locationsApi.getFilterValues}
      label="Select City"
      placeholder="Search for cities..."
      value={selectedValue}
      onChange={setSelectedValue}
      transformResponse={response => ({
        data: response.values?.map((item: any) => ({
          id: item.value,
          label: item.label,
          value: item.value,
        })) || [],
        meta: { totalCount: response.totalCount, hasMore: response.hasMore },
        errors: response.errors,
      })}
    />
  );
};
```

### With Native Fetch (Backward Compatibility)

```typescript
import React, { useState } from 'react';
import { CustomApiSearchDropdown, ApiSearchOption } from 'src/custom-components/custom-api-search-dropdown';

const MyComponent = () => {
  const [selectedValue, setSelectedValue] = useState<ApiSearchOption | null>(null);
  const [inputValue, setInputValue] = useState('');

  return (
    <CustomApiSearchDropdown
      apiEndpoint="/api/users/search"
      label="Select User"
      placeholder="Search for users..."
      value={selectedValue}
      onChange={setSelectedValue}
      onInputChange={setInputValue}
      defaultOptions={[
        { id: 1, label: 'John Doe', value: { id: 1, name: 'John Doe' } },
        { id: 2, label: 'Jane Smith', value: { id: 2, name: 'Jane Smith' } },
      ]}
    />
  );
};
```

### With Input Value Tracking

```typescript
import React, { useState } from 'react';
import { CustomApiSearchDropdown, ApiSearchOption } from 'src/custom-components/custom-api-search-dropdown';

const MyComponent = () => {
  const [selectedValue, setSelectedValue] = useState<ApiSearchOption | null>(null);
  const [inputValue, setInputValue] = useState('');

  const handleInputChange = (newInputValue: string) => {
    setInputValue(newInputValue);
    console.log('User is typing:', newInputValue);

    // You can perform additional actions based on input value
    if (newInputValue.length > 0) {
      // Show some UI feedback
    }
  };

  return (
    <CustomApiSearchDropdown
      apiEndpoint="/api/users/search"
      label="Select User"
      placeholder="Search for users..."
      value={selectedValue}
      onChange={setSelectedValue}
      onInputChange={handleInputChange}
    />
  );
};
```

## Props

### Required Props

| Prop          | Type     | Description                              |
| ------------- | -------- | ---------------------------------------- |
| `apiEndpoint` | `string` | The API endpoint URL for search requests |

### Optional Props

| Prop                | Type                                                                                     | Default                    | Description                                 |
| ------------------- | ---------------------------------------------------------------------------------------- | -------------------------- | ------------------------------------------- |
| `apiFunction`       | `(field: string, search?: string, limit?: number, signal?: AbortSignal) => Promise<any>` | -                          | Custom API function to use instead of fetch |
| `searchParam`       | `string`                                                                                 | `'search'`                 | Query parameter name for search term        |
| `additionalParams`  | `Record<string, any>`                                                                    | `{}`                       | Additional query parameters                 |
| `label`             | `string`                                                                                 | -                          | Label for the input field                   |
| `placeholder`       | `string`                                                                                 | `'Search...'`              | Placeholder text                            |
| `multiple`          | `boolean`                                                                                | `false`                    | Allow multiple selections                   |
| `disabled`          | `boolean`                                                                                | `false`                    | Disable the component                       |
| `required`          | `boolean`                                                                                | `false`                    | Mark field as required                      |
| `error`             | `boolean`                                                                                | `false`                    | Show error state                            |
| `helperText`        | `string`                                                                                 | -                          | Helper text below the input                 |
| `value`             | `ApiSearchOption \| ApiSearchOption[] \| null`                                           | -                          | Current selected value(s)                   |
| `onChange`          | `(value: ApiSearchOption \| ApiSearchOption[] \| null) => void`                          | -                          | Change handler                              |
| `onInputChange`     | `(inputValue: string) => void`                                                           | -                          | Input value change handler                  |
| `onBlur`            | `() => void`                                                                             | -                          | Blur event handler                          |
| `defaultOptions`    | `ApiSearchOption[]`                                                                      | `[]`                       | Default options to show when no search      |
| `minSearchLength`   | `number`                                                                                 | `2`                        | Minimum characters before triggering search |
| `debounceMs`        | `number`                                                                                 | `300`                      | Debounce delay in milliseconds              |
| `maxResults`        | `number`                                                                                 | `50`                       | Maximum number of results to display        |
| `getOptionLabel`    | `(option: ApiSearchOption) => string`                                                    | `(option) => option.label` | Function to get option label                |
| `renderOption`      | `(props: any, option: ApiSearchOption) => React.ReactNode`                               | -                          | Custom option renderer                      |
| `renderTags`        | `(value: ApiSearchOption[], getTagProps: any) => React.ReactNode`                        | -                          | Custom tag renderer for multiple selection  |
| `sx`                | `any`                                                                                    | -                          | Custom styling                              |
| `size`              | `'small' \| 'medium'`                                                                    | `'medium'`                 | Input size                                  |
| `variant`           | `'outlined' \| 'filled' \| 'standard'`                                                   | `'outlined'`               | Input variant                               |
| `headers`           | `Record<string, string>`                                                                 | `{}`                       | Additional HTTP headers                     |
| `transformResponse` | `(response: any) => ApiSearchResponse`                                                   | -                          | Custom response transformer                 |
| `onError`           | `(error: Error) => void`                                                                 | -                          | Error handler                               |
| `showSearchIcon`    | `boolean`                                                                                | `false`                    | Whether to show search icon in the input    |

## API Response Format

The component expects your API to return data in one of these formats:

### Standard Format

```json
{
  "data": [
    {
      "id": 1,
      "label": "John Doe",
      "value": { "id": 1, "name": "John Doe", "email": "john@example.com" }
    }
  ],
  "meta": {
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10
    }
  }
}
```

### Simple Array Format

```json
[
  {
    "id": 1,
    "label": "John Doe",
    "value": { "id": 1, "name": "John Doe" }
  }
]
```

## Advanced Examples

### Multiple Selection with Custom Tags

```typescript
<CustomApiSearchDropdown
  apiEndpoint="/api/users/search"
  label="Select Users"
  multiple
  value={selectedUsers}
  onChange={setSelectedUsers}
  renderTags={(value, getTagProps) =>
    value.map((option, index) => (
      <Chip
        {...getTagProps({ index })}
        key={option.id}
        label={option.label}
        variant="outlined"
      />
    ))
  }
/>
```

### Custom Response Transformation

```typescript
const transformUserResponse = (response: any) => {
  return {
    data: response.users?.map((user: any) => ({
      id: user.id,
      label: `${user.firstName} ${user.lastName}`,
      value: user,
      email: user.email,
    })) || [],
    meta: response.meta,
    errors: response.errors,
  };
};

<CustomApiSearchDropdown
  apiEndpoint="/api/users/search"
  transformResponse={transformUserResponse}
  // ... other props
/>
```

### Custom Option Rendering

```typescript
<CustomApiSearchDropdown
  apiEndpoint="/api/users/search"
  renderOption={(props, option) => (
    <Box component="li" {...props}>
      <Box>
        <Typography variant="body2" fontWeight="medium">
          {option.label}
        </Typography>
        {option.email && (
          <Typography variant="caption" color="text.secondary">
            {option.email}
          </Typography>
        )}
      </Box>
    </Box>
  )}
  // ... other props
/>
```

### With Additional API Parameters

```typescript
<CustomApiSearchDropdown
  apiEndpoint="/api/users/search"
  additionalParams={{
    status: 'active',
    department: 'engineering',
  }}
  searchParam="q"
  headers={{
    'X-Custom-Header': 'custom-value',
  }}
  // ... other props
/>
```

## Error Handling

The component includes comprehensive error handling:

- **Network Errors**: Displays error messages for failed API calls
- **HTTP Errors**: Handles different HTTP status codes
- **Request Cancellation**: Automatically cancels previous requests when new ones are made
- **Custom Error Handler**: Optional `onError` prop for custom error handling

## Performance Considerations

- **Debouncing**: Built-in debouncing prevents excessive API calls
- **Request Cancellation**: Previous requests are cancelled when new ones are made
- **Result Limiting**: Configurable `maxResults` to limit response size
- **Client-side Filtering Disabled**: Uses server-side filtering for better performance

## Accessibility

The component is built on top of Material-UI's Autocomplete component and includes:

- Proper ARIA labels and descriptions
- Keyboard navigation support
- Screen reader compatibility
- Focus management

## Browser Support

Supports all modern browsers that support:

- ES6+ features
- Fetch API
- AbortController API

## Dependencies

- React 18+
- Material-UI (MUI) 5+
- Lodash (for debouncing)
- TypeScript 4+

## License

This component is part of the Augment-UI project and follows the same licensing terms.
