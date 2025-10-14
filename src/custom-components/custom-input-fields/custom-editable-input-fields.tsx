'use client';

import React, {useState} from 'react';
import {Autocomplete, Button, Chip, CircularProgress, Skeleton, styled, TextField, Typography} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import {useTheme} from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import {FieldType} from '@/types/field-types';

import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import {storageApi} from '@/app/api/storage';
import {useUI} from '@/hooks/use-ui';
import {DateTimePicker} from '@mui/x-date-pickers/DateTimePicker/DateTimePicker';
import {DesktopDatePicker, DateTimeField} from '@mui/x-date-pickers';
import {LocalizationProvider} from '@mui/x-date-pickers/LocalizationProvider';
import {AdapterDayjs} from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, {Dayjs} from 'dayjs';

const VisuallyHiddenInput = styled('input')({
    clip: 'rect(0 0 0 0)',
    clipPath: 'inset(50%)',
    height: 1,
    overflow: 'hidden',
    position: 'absolute',
    bottom: 0,
    left: 0,
    whiteSpace: 'nowrap',
    width: 1,
});

export interface CustomEditableInputFieldProps {
    loadingState?: boolean;
    typeId?: string;
    validationPattern?: string;
    inputLabel: string;
    value?: string | string[]; // Value for simple text/number fields only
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
    options?: string[] | any[]; // Options for autocomplete/dropdown
    freeSolo?: boolean; // Allow free input for autocomplete
    onInputChange?: (event: any, newInputValue: string) => void;
    onClearInput?: () => void;
    helperText?: string;
    isMaxLength?: boolean;
    maxLength?: number;
    type?: any;
    isDisable?: boolean;
    triggerDocumentUpload?: (files: FileList | null) => void;
    allowMultiSelect?: boolean; // For dropdown fields
    // Dropdown-specific props
    selectedOptions?: { id: string | number; name: string } | { id: string | number; name: string }[]; // Currently selected dropdown option(s)
    defaultSelectedOptions?: { id: string | number; name: string } | { id: string | number; name: string }[]; // Default/initial dropdown selection
    onDropdownChange?: (selectedOptions: any) => void; // Callback for dropdown changes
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
                                                                                       typeId,
                                                                                       validationPattern,
                                                                                       type = 'text', // Default type is 'text'
                                                                                       isDisable = false,
                                                                                       triggerDocumentUpload,
                                                                                       allowMultiSelect = false,
                                                                                       selectedOptions,
                                                                                       defaultSelectedOptions,
                                                                                       onDropdownChange,
                                                                                   }) => {
    const theme = useTheme();
    const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
    const mobileSize = useMediaQuery(theme.breakpoints.down(431));

    const [uploadingState, setUploadingState] = useState<boolean>(false);

    const {showSnackbar, clearComponent} = useUI();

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

    const handleAutocompleteChange = (_: any, newValue: string | string[] | any[] | any) => {
        console.log('newval', newValue);
        // For dropdown fields, don't extract the id - pass the full object
        // The onDropdownChange callback will handle it separately
        onChange({
            target: {
                name: inputFieldName,
                value: newValue, // Pass the full object/array, not just the id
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

    const handleDocumentUpload = async (files: FileList | null) => {
        setUploadingState(true);
        if (!files || files.length === 0) return;

        try {
            // Process each file
            for (let i = 0; i < files.length; i++) {
                const file = files[i];

                // Upload file to storage
                const uploadResponse = await storageApi.uploadFile(file);
                showSnackbar('success', 'Document/Picture uploaded successfully.');
                setUploadingState(false);

                // You can also update the field value with the upload response
                if (uploadResponse && uploadResponse.objectPath) {
                    onChange({
                        target: {
                            name: inputFieldName,
                            value: uploadResponse.objectPath,
                        },
                    });
                }
            }
        } catch (error) {
            console.error('File upload failed:', error);
            showSnackbar('error', 'File upload failed');
            setUploadingState(false);
        }
    };

    // Helper functions for date conversion
    const convertToDayjs = (value: string | string[]): Dayjs | null => {
        if (Array.isArray(value)) return null;
        if (!value || value === '') return null;
        return dayjs(value);
    };

    const convertToString = (date: Dayjs | null): string => {
        if (!date) return '';
        return date.format('YYYY-MM-DDTHH:mm');
    };

    const convertDateToString = (date: Dayjs | null): string => {
        if (!date) return '';
        return date.format('YYYY-MM-DD');
    };

    const handleDateChange = (newValue: Dayjs | null) => {
        const stringValue = convertToString(newValue);
        onChange({
            target: {
                name: inputFieldName,
                value: stringValue,
            },
        });
    };

    const handleDateOnlyChange = (newValue: Dayjs | null) => {
        const stringValue = convertDateToString(newValue);
        onChange({
            target: {
                name: inputFieldName,
                value: stringValue,
            },
        });
    };

    return (
        <>
            {display && (
                <Grid lg={gridWidthLG} md={gridWidthMD} xs={gridWidthXS} sx={{width: '100%'}}>
                    {loadingState ? (
                        <Skeleton width='100%' height={52}/>
                    ) : typeId == FieldType.Dropdown ? (
                        <>
                            {/* <>{JSON.stringify(selectedOptions)},{JSON.stringify(defaultSelectedOptions)},{JSON.stringify(value)}</> */}
                            <Autocomplete
                                freeSolo={freeSolo}
                                multiple={allowMultiSelect}
                                options={options || []}
                                value={value}
                                onChange={(event, newValue) => {
                                    console.log('🔹 Dropdown value changed:', newValue);
                                    // Call the dropdown-specific change handler if provided
                                    if (onDropdownChange) {
                                        onDropdownChange(newValue);
                                    }
                                    // Also call the standard handleAutocompleteChange for backward compatibility
                                    handleAutocompleteChange(event, newValue);
                                }}
                                onInputChange={freeSolo ? onInputChange : undefined}
                                filterSelectedOptions
                                readOnly={isDisable}
                                disabled={isDisable}
                                noOptionsText='No options available'
                                getOptionLabel={option => {
                                    if (typeof option === 'string') return option;
                                    if (option && typeof option === 'object' && option.name) return option.name;

                                    return '';
                                }}
                                // isOptionEqualToValue={(option, value) => {
                                //   if (typeof option === 'string' && typeof value === 'string') {
                                //     return option === value;
                                //   }
                                //   if (option && value && typeof option === 'object' && typeof value === 'object')
                                //   {
                                //     debugger;
                                //     return option.id === value.id;
                                //   }
                                //   return option === value || value === '' || !value;
                                // }}
                                sx={{
                                    '& .MuiFilledInput-root': {
                                        pt: 1,
                                        pb: 0,
                                        '& .MuiAutocomplete-endAdornment': {display: readOnly ? 'unset' : 'none'},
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
                                    '& .MuiInputBase-input': {marginTop: '8px'},
                                    '& .MuiAutocomplete-clearIndicator': {display: 'none'},
                                }}
                                ChipProps={{
                                    size: 'small',
                                }}
                                renderInput={params => (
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
                                                overflow: 'hidden',
                                            },
                                        }}
                                    />
                                )}
                                renderTags={(value, getTagProps) =>
                                    value.map((option: any, index: number) => (
                                        <Chip
                                            key={index}
                                            label={typeof option === 'string' ? option : option?.name || ''}
                                            size='small'
                                            {...getTagProps({index})}
                                            onDelete={!isDisable ? getTagProps({index}).onDelete : undefined}
                                        />
                                    ))
                                }
                            />
                        </>
                    ) : (
                        <>
                            {typeId == FieldType.Number && (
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
                                        type={'number'} // Pass the type prop here
                                        inputProps={isMaxLength ? {maxLength: maxLength} : {maxLength: 40}}
                                        {...(isMaxLength ? {
                                            multiline: true,
                                            rows: tabletSize && !mobileSize ? 1 : 2
                                        } : {multiline: false, rows: 0})} // Set rows to control height
                                        InputProps={{readOnly: !readOnly}}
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

                            {typeId == FieldType.Text && (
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
                                        type={'text'} // Pass the type prop here
                                        inputProps={isMaxLength ? {maxLength: maxLength} : {maxLength: 40}}
                                        {...(isMaxLength ? {
                                            multiline: true,
                                            rows: tabletSize && !mobileSize ? 1 : 2
                                        } : {multiline: false, rows: 0})} // Set rows to control height
                                        InputProps={{readOnly: !readOnly}}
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

                            {typeId == FieldType.Phone && (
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
                                        type={'tel'} // Pass the type prop here
                                        inputProps={isMaxLength ? {maxLength: maxLength} : {maxLength: 40}}
                                        {...(isMaxLength ? {
                                            multiline: true,
                                            rows: tabletSize && !mobileSize ? 1 : 2
                                        } : {multiline: false, rows: 0})} // Set rows to control height
                                        InputProps={{readOnly: !readOnly}}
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

                            {typeId == FieldType.DateTime && (
                                <>
                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                        <DateTimePicker
                                            label={inputLabel}
                                            value={convertToDayjs(value)}
                                            onChange={handleDateChange}
                                            readOnly={!readOnly}
                                            slotProps={{
                                                textField: {
                                                    fullWidth: true,
                                                    required: required,
                                                    error: required && !value ? error : false,
                                                    helperText: helperText,
                                                    onBlur: handleBlur,
                                                    onKeyDown: handleKeyPress,
                                                    sx: {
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
                                                            overflow: 'hidden',
                                                        },
                                                    },
                                                },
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
                                                    overflow: 'hidden',
                                                },
                                            }}
                                        />
                                    </LocalizationProvider>
                                </>
                            )}
                            {typeId == FieldType.Date && (
                                <>
                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                        <DesktopDatePicker
                                            label={inputLabel}
                                            value={convertToDayjs(value)}
                                            onChange={handleDateOnlyChange}
                                            readOnly={!readOnly}
                                            slotProps={{
                                                textField: {
                                                    fullWidth: true,
                                                    required: required,
                                                    error: required && !value ? error : false,
                                                    helperText: helperText,
                                                    onBlur: handleBlur,
                                                    onKeyDown: handleKeyPress,
                                                    sx: {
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
                                                            overflow: 'hidden',
                                                        },
                                                    },
                                                },
                                            }}
                                        />
                                    </LocalizationProvider>
                                </>
                            )}
                            {(typeId == FieldType.Document || typeId == FieldType.Picture) && (
                                <>
                                    <Button
                                        
                                        component='label'
                                        role={undefined}
                                        variant='outlined'
                                        tabIndex={-1}
                                        startIcon={uploadingState ? <CircularProgress size={20}/> : <CloudUploadIcon/>}
                                        disabled={uploadingState || !readOnly}
                                    >
                                        {inputLabel} {required ? <span> * </span> : <></>}
                                        <VisuallyHiddenInput
                                          
                                            type='file'
                                            onChange={event => {
                                                console.log(event.target.files);
                                                if (triggerDocumentUpload) {
                                                    triggerDocumentUpload(event.target.files);
                                                } else {
                                                    handleDocumentUpload(event.target.files);
                                                }
                                            }}
                                        />

                                    </Button>
                                    `
                                    {value && value.length ? <>
                                        <Typography variant='subtitle2' mt={1} mb={1}>
                                            File Attached: {value}
                                        </Typography>
                                    </> : <></>}

                                </>
                            )}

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
