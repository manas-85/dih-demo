import React from 'react';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { TextField, Skeleton } from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';

interface CustomDateInputFieldsProps {
  loadingState?: boolean;
  value: Date | null;
  onChange: (event: { target: { name: string; value: any } }) => void; // Change type to handle date
  inputLabel: string;
  required?: boolean;
  inputFieldName: string;
  error?: boolean;
  helperText?: string;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  onEnterPress?: React.KeyboardEventHandler<HTMLInputElement>;
  gridWidthLG?: number;
  gridWidthMD?: number;
  gridWidthXS?: number;
}

const CustomDateInputFields: React.FC<CustomDateInputFieldsProps> = ({
  loadingState,
  value,
  onChange,
  gridWidthLG = 6,
  gridWidthMD = 12,
  gridWidthXS = 12,
  inputLabel,
  required,
  inputFieldName,
  error,
  helperText,
  onBlur,
  onEnterPress,
}) => {
  const handleDateChange = (date: Date | null) => {
    console.log('Selected date:', date);
    const event = {
      target: {
        name: inputFieldName,
        value: date,
      },
    };
    onChange(event);
  };

  return (
    <Grid
      lg={4}
      md={gridWidthMD}
      xs={gridWidthXS}
    >
      {loadingState ? (
        <Skeleton
          width="100%"
          height={52}
        />
      ) : (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <>
            <TextField
              fullWidth
              required={required}
              defaultValue={value as Date | null}
              name={inputFieldName}
              error={required && !value ? error : false}
              helperText={helperText}
              onBlur={onBlur}
              onKeyDown={onEnterPress}
              InputProps={{
                inputComponent: () => (
                  <DatePicker
                    onChange={handleDateChange}
                    value={value as Date | null}
                    label={inputLabel}
                    sx={{
                      width: '100%',
                      borderColor: 'inherit',
                      // '& .MuiInputBase-root': {
                      //   borderStyle: 'hidden',
                      // },
                    }}
                  />
                ),
              }}
            />
          </>
        </LocalizationProvider>
      )}
    </Grid>
  );
};

export default CustomDateInputFields;
