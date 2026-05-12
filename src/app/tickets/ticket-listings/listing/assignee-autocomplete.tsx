import React from 'react';
import { Autocomplete, Avatar, AvatarGroup, Stack, TextField, Tooltip } from '@mui/material';

interface User {
  id: number;
  name: string;
}

interface AssigneeAutocompleteProps {
  options: User[];
  value: User[];
  onChange: (newValue: User[]) => void;
  placeholder: string;
  colorMap: Map<number | string, string>;
  renderOption: (
    props: React.HTMLAttributes<HTMLLIElement> & { key: string },
    option: User
  ) => React.ReactNode;
  generateAvatarInitials: (name: string | string[]) => string;
}

export const AssigneeAutocomplete = ({
  options,
  value,
  onChange,
  placeholder,
  colorMap,
  renderOption,
  generateAvatarInitials,
}: AssigneeAutocompleteProps) => {
  return (
    <Autocomplete
      className='selectAssigneeAutocomplete'
      multiple
      options={options}
      sx={{ width: '100%' }}
      getOptionLabel={user => user.name}
      value={value}
      onChange={(_event, newValue) => {
        onChange(newValue);
      }}
      isOptionEqualToValue={(option, val) => option.id === val.id}
      renderOption={renderOption}
      renderInput={params => (
        <TextField {...params} placeholder={value.length === 0 ? placeholder : ''} />
      )}
      renderTags={(tagValue) => (
        <div style={{ display: 'flex', alignItems: 'center' }} className='avatarContainer'>
          {value.length > 3 ? (
            <AvatarGroup max={6}>
              {tagValue.map((user) => (
                <Tooltip title={user.name} key={user.id}>
                  <Avatar
                    sx={{
                      width: 24,
                      height: 24,
                      marginRight: '0 !important',
                      backgroundColor: colorMap.get(user.id) ?? 'background.paper',
                    }}
                  >
                    {generateAvatarInitials(user.name)}
                  </Avatar>
                </Tooltip>
              ))}
            </AvatarGroup>
          ) : (
            tagValue.map((user) => (
              <Stack key={user.id} mr={2} flexDirection='row' alignItems='center'>
                <Avatar
                  sx={{
                    width: 24,
                    height: 24,
                    marginRight: '6px !important',
                    backgroundColor: colorMap.get(user.id) ?? 'background.paper',
                  }}
                >
                  {generateAvatarInitials(user.name)}
                </Avatar>
                {user.name}
              </Stack>
            ))
          )}
        </div>
      )}
    />
  );
};
