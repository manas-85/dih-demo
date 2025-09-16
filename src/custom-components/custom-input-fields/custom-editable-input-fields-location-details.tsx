'use client';

import React, { useState, useEffect } from 'react';
import { TextField, Skeleton } from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';

export interface CustomEditableInputFieldProps {
  loadingState?: boolean;
  inputLabel: string;
  value?: string;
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
}

export const CustomEditableInputFieldsLocationDetails: React.FC<CustomEditableInputFieldProps> = ({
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
          ) : (
            <TextField
              fullWidth
              label={inputLabel}
              required={required}
              defaultValue={value}
              name={inputFieldName}
              error={required && !value ? error : false}
              onChange={handleChange}
              onBlur={handleBlur}
              onKeyDown={handleKeyPress}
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
              }}
            />
          )}
        </Grid>
      )}
    </>
  );
};
