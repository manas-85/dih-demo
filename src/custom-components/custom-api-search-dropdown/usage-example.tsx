import React, { useState } from 'react';
import { Box, Typography, Paper, Stack, Chip } from '@mui/material';
import { CustomApiSearchDropdown, ApiSearchOption } from './index';

// Example usage of the CustomApiSearchDropdown component
const ApiSearchDropdownExample: React.FC = () => {
  const [selectedUser, setSelectedUser] = useState<ApiSearchOption | null>(null);
  const [selectedUsers, setSelectedUsers] = useState<ApiSearchOption[]>([]);

  // Example default options
  const defaultUsers: ApiSearchOption[] = [
    { id: 1, label: 'John Doe', value: { id: 1, name: 'John Doe', email: 'john@example.com' } },
    { id: 2, label: 'Jane Smith', value: { id: 2, name: 'Jane Smith', email: 'jane@example.com' } },
    { id: 3, label: 'Bob Johnson', value: { id: 3, name: 'Bob Johnson', email: 'bob@example.com' } },
  ];

  // Example API endpoint (replace with your actual API)
  const usersApiEndpoint = '/api/users/search';

  // Custom response transformer (optional)
  const transformUserResponse = (response: any) => {
    return {
      data:
        response.users?.map((user: any) => ({
          id: user.id,
          label: `${user.firstName} ${user.lastName}`,
          value: user,
          email: user.email,
          department: user.department,
        })) || [],
      meta: response.meta,
      errors: response.errors,
    };
  };

  return (
    <Box sx={{ p: 3, maxWidth: 600 }}>
      <Typography variant='h4' gutterBottom>
        API Search Dropdown Examples
      </Typography>

      <Stack spacing={3}>
        {/* Single Selection Example */}
        <Paper sx={{ p: 2 }}>
          <Typography variant='h6' gutterBottom>
            Single Selection
          </Typography>
          <CustomApiSearchDropdown
            apiEndpoint={usersApiEndpoint}
            label='Select User'
            placeholder='Search for users...'
            value={selectedUser}
            // onChange={setSelectedUser}
            defaultOptions={defaultUsers}
            minSearchLength={2}
            debounceMs={300}
            maxResults={20}
            transformResponse={transformUserResponse}
            onError={error => console.error('Search error:', error)}
          />
          {selectedUser && (
            <Typography variant='body2' sx={{ mt: 1, color: 'text.secondary' }}>
              Selected: {selectedUser.label}
            </Typography>
          )}
        </Paper>

        {/* Multiple Selection Example */}
        <Paper sx={{ p: 2 }}>
          <Typography variant='h6' gutterBottom>
            Multiple Selection
          </Typography>
          <CustomApiSearchDropdown
            apiEndpoint={usersApiEndpoint}
            label='Select Users'
            placeholder='Search for multiple users...'
            multiple
            value={selectedUsers}
            // onChange={setSelectedUsers}
            defaultOptions={defaultUsers}
            minSearchLength={2}
            debounceMs={300}
            maxResults={20}
            transformResponse={transformUserResponse}
            renderTags={(value, getTagProps) =>
              value.map((option, index) => <Chip {...getTagProps({ index })} key={option.id} label={option.label} variant='outlined' />)
            }
          />
          {selectedUsers.length > 0 && (
            <Typography variant='body2' sx={{ mt: 1, color: 'text.secondary' }}>
              Selected {selectedUsers.length} user(s)
            </Typography>
          )}
        </Paper>

        {/* Custom Styling Example */}
        <Paper sx={{ p: 2 }}>
          <Typography variant='h6' gutterBottom>
            Custom Styling
          </Typography>
          <CustomApiSearchDropdown
            apiEndpoint={usersApiEndpoint}
            label='Custom Styled Dropdown'
            placeholder='Search with custom styling...'
            value={selectedUser}
            // onChange={setSelectedUser}
            defaultOptions={defaultUsers}
            size='small'
            variant='filled'
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              },
            }}
            renderOption={(props, option) => (
              <Box component='li' {...props}>
                <Box>
                  <Typography variant='body2' fontWeight='medium'>
                    {option.label}
                  </Typography>
                  {option.email && (
                    <Typography variant='caption' color='text.secondary'>
                      {option.email}
                    </Typography>
                  )}
                </Box>
              </Box>
            )}
          />
        </Paper>

        {/* With Additional Parameters Example */}
        <Paper sx={{ p: 2 }}>
          <Typography variant='h6' gutterBottom>
            With Additional API Parameters
          </Typography>
          <CustomApiSearchDropdown
            apiEndpoint={usersApiEndpoint}
            label='Filtered Search'
            placeholder='Search active users only...'
            value={selectedUser}
            // onChange={setSelectedUser}
            defaultOptions={defaultUsers}
            additionalParams={{
              status: 'active',
              department: 'engineering',
            }}
            searchParam='q' // Custom search parameter name
            headers={{
              'X-Custom-Header': 'custom-value',
            }}
          />
        </Paper>
      </Stack>
    </Box>
  );
};

export default ApiSearchDropdownExample;
