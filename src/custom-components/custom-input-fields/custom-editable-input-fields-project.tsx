'use client';

import React, { useState, useEffect } from 'react';
import {
  TextField,
  Skeleton,
  Autocomplete,
  InputAdornment,
  SvgIcon,
  IconButton,
  Chip,
  AvatarGroup,
  Avatar,
  Tooltip,
  Stack,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch } from '@fortawesome/pro-light-svg-icons';
import { faTimes } from '@fortawesome/pro-regular-svg-icons';
import { AvatarBackgroundColor } from 'src/custom-components/avatar-background-color/avatarBgColor';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

interface User {
  id: number;
  name: string;
}
export interface CustomEditableInputFieldProjectProps {
  loadingState?: boolean;
  inputLabel: string;
  value?: string | string[]; // Value can be string or string array
  inputFieldName: string;
  required?: boolean;
  readOnly?: boolean;
  gridWidthLG?: number;
  gridWidthMD?: number;
  gridWidthXS?: number;
  display?: boolean;
  onEnterPress?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  // onChange: (event: any, newValue: any) => void; // Change to handle user objects
  onChange: (event: any) => void;
  error: any;
  onBlur: (event: any) => void;
  options?: string[]; // Options for autocomplete
  freeSolo?: boolean; // Allow free input for autocomplete
  onInputChange?: (event: any, newInputValue: string) => void;
  onClearInput?: () => void;
  helperText?: string;
  isMaxLength?: boolean;
  maxLength?: number;
  assignees?: User[];
  avatarBackgroundColors?: { id: number; color: string }[];
  isDate?: boolean;
  assigneeCount?: User[];
  setAssigneeCount?: (assignees: User[]) => void;
  handleFieldBlur?: (
    label: string,
    value: any,
    index: number,
    freeSolo: boolean | undefined,
    assigneeCount: any | null
  ) => void;
}

export const CustomEditableInputFieldsProject: React.FC<CustomEditableInputFieldProjectProps> = ({
  loadingState = true,
  inputLabel,
  value,
  inputFieldName,
  required = false,
  readOnly = false,
  gridWidthLG = 4,
  gridWidthMD = 6,
  gridWidthXS = 12,
  display = true,
  onEnterPress,
  onChange,
  error,
  onBlur,
  options,
  freeSolo = false,
  onInputChange,
  onClearInput,
  helperText,
  isMaxLength,
  maxLength,
  assignees = [],
  avatarBackgroundColors,
  isDate = false,
  assigneeCount = [],
  setAssigneeCount = () => {},
  handleFieldBlur,
}) => {
  const handleBlur = (event: any) => {
    onBlur(event);
  };

  const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && onEnterPress) {
      onEnterPress(event); // Call the onEnterPress function when Enter key is pressed
    }
  };

  const handleChange = (event: any) => {
    onChange(event);
  };

  const handleAutocompleteChange = (_: any, newValue: string | string[] | any[]| null) => {
    console.log('newval', newValue);
    onChange({
      target: {
        name: inputFieldName,
        value: newValue ?? '',
      },
    });
  };

  const handleInputClear = () => {
    console.log('clear');
    if (onClearInput) onClearInput();
    handleAutocompleteChange(null, '');
  };

  const generateAvatarInitials = (name: string) => {
    const nameParts = name?.split(' ');
    return nameParts?.map((part) => part[0].toUpperCase()).join('');
  };
  const renderOption = ({ key, ...props }: any, option: any) => (
    <li
      key={key}
      {...props}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
      >
        <Avatar
          sx={{
            width: 24,
            height: 24,
            backgroundColor:
              avatarBackgroundColors?.find((color) => color.id === option.id)?.color || '#FFFFFF',
          }}
        >
          {generateAvatarInitials(option.name)}
        </Avatar>
        <Typography variant="body2">{option.name}</Typography>
      </Stack>
    </li>
  );
  return (
    <>
      {display && !freeSolo && !isDate && (
        <Grid
          lg={isMaxLength ? 12 : gridWidthLG}
          md={isMaxLength ? 12 : gridWidthMD}
          xs={gridWidthXS}
        >
          {loadingState ? (
            <Skeleton
              width="100%"
              height={52}
            />
          ) : options ? (
            <Autocomplete
              multiple={Array.isArray(value)}
              options={options}
              value={Array.isArray(value) ? value : value ? [value] : ''}
              onChange={handleAutocompleteChange}
              filterSelectedOptions
              // isOptionEqualToValue={(option, value) => option === value || value === ''}
              sx={{
                '& .MuiFilledInput-root': {
                  pt: 1,
                  pb: 0,
                },
                '& .MuiInputBase-input': { marginTop: '8px' },
                '& .MuiAutocomplete-clearIndicator': { display: 'none' },
              }}
              ChipProps={{
                size: 'small',
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  fullWidth
                  label={inputLabel}
                  required={required}
                  error={required && !value ? error : false}
                  helperText={helperText}
                  onBlur={handleBlur}
                  onKeyDown={handleKeyPress}
                  InputProps={{
                    ...params.InputProps,
                    readOnly: !readOnly,
                    endAdornment:
                      value && value.length > 0 ? (
                        <InputAdornment
                          position="end"
                          sx={{ position: 'relative', left: '24px' }}
                        >
                          <IconButton
                            sx={{ position: 'absolute', left: '2px' }}
                            onClick={handleInputClear}
                          >
                            <SvgIcon
                              sx={{ mb: 0.5 }}
                              fontSize="small"
                            >
                              <FontAwesomeIcon icon={faTimes} />
                            </SvgIcon>
                          </IconButton>
                        </InputAdornment>
                      ) : (
                        params.InputProps.endAdornment
                      ),
                  }}
                />
              )}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    key={index}
                    label={option}
                    size="small"
                    onDelete={() =>
                      handleAutocompleteChange(
                        null,
                        value.filter((v) => v !== option)
                      )
                    }
                  />
                ))
              }
            />
          ) : (
            <>
              <TextField
                fullWidth
                label={inputLabel}
                required={required}
                defaultValue={value}
                name={inputFieldName}
                error={required && !value ? error : false}
                helperText={helperText}
                onChange={handleChange}
                onBlur={handleBlur}
                onKeyDown={handleKeyPress}
                inputProps={isMaxLength ? { maxLength: maxLength } : { maxLength: 50 }}
                {...(isMaxLength ? { multiline: true, rows: 3 } : { multiline: false, rows: 0 })} // Set rows to control height
                InputProps={{ readOnly: !readOnly }}
                sx={{
                  flexGrow: 1,
                  '&.MuiFormControl-root': {
                    pointerEvents: readOnly ? 'auto' : 'none',
                  },
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderStyle: readOnly ? 'solid' : 'dashed',
                  },
                  '&.MuiTextField-root .MuiInputBase-root': {
                    borderColor: readOnly ? '' : 'transparent',
                  },
                  '&.MuiTextField-root .MuiInputBase-root:hover': {
                    borderColor: 'neutral.200',
                  },
                  '& .MuiFormLabel-asterisk': {
                    color: 'error.main',
                  },
                  '& .MuiInputBase-root': {
                    overflow: 'hidden', // Prevent scrollbar from appearing
                  },
                }}
              />
            </>
          )}
        </Grid>
      )}
      {display && freeSolo && !isDate && (
        <Grid
          lg={isMaxLength ? 12 : gridWidthLG}
          md={gridWidthMD}
          xs={gridWidthXS}
        >
          {loadingState ? (
            <Skeleton
              width="100%"
              height={52}
            />
          ) : (
            <Autocomplete
              className="selectAssigneeAutocomplete"
              multiple
              options={assignees}
              sx={{ width: '100%' }}
              getOptionLabel={(assignees) => assignees.name}
              value={assigneeCount}
              onChange={(event: any, newValue: any | null) => {
                setAssigneeCount(newValue);
                if (handleFieldBlur) {
                  handleFieldBlur(inputLabel, newValue, -1, true, newValue);
                }
              }}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              renderOption={renderOption}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={assigneeCount.length ? '' : inputLabel}
                  onKeyDown={handleKeyPress}
                  required={required}
                  //helperText={assigneeCount.length}
                  helperText="Select the project owner with advanced project permissions. Max. 10 users"
                  error={required && !assigneeCount.length ? error : false}
                />
              )}
              renderTags={(value, getTagProps) => (
                <div
                  style={{ display: 'flex', alignItems: 'center' }}
                  className="avatarContainer"
                >
                  {assigneeCount.length > 1 ? (
                    <AvatarGroup max={6}>
                      {value.map((user, index) => (
                        <Tooltip
                          title={user.name}
                          key={index}
                        >
                          <Avatar
                            key={index}
                            sx={{
                              width: 24,
                              height: 24,
                              marginRight: '0 !important',
                              backgroundColor:
                                avatarBackgroundColors?.find((color) => color.id === user.id)
                                  ?.color || '#FFFFFF',
                            }}
                          >
                            {generateAvatarInitials(user.name)}
                          </Avatar>
                        </Tooltip>
                      ))}
                    </AvatarGroup>
                  ) : (
                    value.map((user, index) => (
                      <>
                        <Avatar
                          key={index}
                          sx={{
                            width: 24,
                            height: 24,
                            backgroundColor:
                              avatarBackgroundColors?.find((color) => color.id === user.id)
                                ?.color || '#FFFFFF',
                          }}
                        >
                          {generateAvatarInitials(user.name)}
                        </Avatar>
                        {user.name}
                      </>
                    ))
                  )}
                </div>
              )}
            />
          )}
        </Grid>
      )}
    </>
  );
};
