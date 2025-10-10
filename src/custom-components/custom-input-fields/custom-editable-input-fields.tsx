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
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSearch } from '@fortawesome/pro-light-svg-icons';
import { faTimes } from '@fortawesome/pro-regular-svg-icons';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';

export interface CustomEditableInputFieldProps {
  loadingState?: boolean;
  inputLabel: string;
  value?: string | string[]; // Value can be string or string array
  inputFieldName?: string;
  required?: boolean;
  readOnly?: boolean;
  gridWidthLG?: number;
  gridWidthMD?: number;
  gridWidthXS?: number;
  display?: boolean;
  onEnterPress?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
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
  type?: any;
  isDisable?: boolean;
}

export const CustomEditableInputFields: React.FC<CustomEditableInputFieldProps> = ({
  loadingState = true,
  inputLabel,
  value,
  inputFieldName,
  required = false,
  readOnly = false,
  gridWidthLG = 6,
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
  type = 'text', // Default type is 'text'
  isDisable = false,
}) => {
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const mobileSize = useMediaQuery(theme.breakpoints.down(431));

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

  const handleAutocompleteChange = (_: any, newValue: string | string[] | any[] | null) => {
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

  const getValueLength = (value: string | string[]) => {
    if (Array.isArray(value)) {
      return value.join(', ').length;
    }
    return value?.length || 0;
  };

  return (
    <>
      {display && (
        <Grid
          lg={gridWidthLG}
          md={gridWidthMD}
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
              freeSolo={freeSolo}
              options={options}
              value={Array.isArray(value) ? value : value ? [value] : ''}
              onChange={handleAutocompleteChange}
              onInputChange={freeSolo ? onInputChange : undefined}
              filterSelectedOptions
              readOnly={isDisable}
              isOptionEqualToValue={(option, value) => option === value || value === '' || !value}
              sx={{
                '& .MuiFilledInput-root': {
                  pt: 1,
                  pb: 0,
                  '& .MuiAutocomplete-endAdornment': { display: readOnly ? 'unset' : 'none' },
                },
                '&.MuiAutocomplete-root': {
                  '&.Mui-focused': {
                    '& .MuiFormLabel-root.Mui-focused': {
                      color: readOnly ? 'primary.main' : 'neutral.500',
                    },
                    '& .MuiFilledInput-root.Mui-focused': {
                      boxShadow: readOnly ? '' : 'none',
                    },
                  },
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
                    endAdornment: freeSolo ? (
                      <InputAdornment
                        position="end"
                        sx={{ position: 'relative', left: '24px' }}
                      >
                        {(value && value.length > 0) || params.inputProps.value ? (
                          !isDisable ? (
                            <IconButton
                              sx={{ position: 'relative', left: '8px' }}
                              onClick={handleInputClear}
                            >
                              <SvgIcon
                                sx={{ mb: 0.5 }}
                                fontSize="small"
                              >
                                <FontAwesomeIcon icon={faTimes} />
                              </SvgIcon>
                            </IconButton>
                          ) : (
                            params.InputProps.endAdornment
                          )
                        ) : (
                          <SvgIcon
                            sx={{ mb: 0.5 }}
                            fontSize="small"
                          >
                            <FontAwesomeIcon icon={faSearch} />
                          </SvgIcon>
                        )}
                      </InputAdornment>
                    ) : value && value.length > 0 && !isDisable ? (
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
                value={value || ''}
                name={inputFieldName}
                error={required && !value ? error : false}
                helperText={helperText}
                onChange={handleChange}
                onBlur={handleBlur}
                onKeyDown={handleKeyPress}
                type={type} // Pass the type prop here
                inputProps={isMaxLength ? { maxLength: maxLength } : { maxLength: 20 }}
                {...(isMaxLength
                  ? { multiline: true, rows: tabletSize && !mobileSize ? 1 : 2 }
                  : { multiline: false, rows: 0 })} // Set rows to control height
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
              {isMaxLength && (
                <div
                  style={{
                    textAlign: 'right',
                    margin: '5px 10px -10px auto',
                    fontSize: '0.75em',
                    fontWeight: 300,
                    display: readOnly ? 'unset' : 'none',
                  }}
                >{`${getValueLength(value || '')}/${maxLength}`}</div>
              )}
            </>
          )}
        </Grid>
      )}
    </>
  );
};
