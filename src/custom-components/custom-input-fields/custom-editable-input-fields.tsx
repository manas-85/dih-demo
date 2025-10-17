'use client';

import React, {useState} from 'react';
import {
    Autocomplete,
    Button,
    Chip,
    CircularProgress,
    Skeleton,
    styled,
    TextField,
    Typography,
    IconButton,
    Collapse,
    Box,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import {useTheme} from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import {FieldType} from '@/types/field-types';

import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import {storageApi} from '@/app/api/storage';
import {useUI} from '@/hooks/use-ui';
import {DateTimePicker} from '@mui/x-date-pickers/DateTimePicker/DateTimePicker';
import {DesktopDatePicker, DateTimeField} from '@mui/x-date-pickers';
import {LocalizationProvider} from '@mui/x-date-pickers/LocalizationProvider';
import {AdapterDayjs} from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, {Dayjs} from 'dayjs';
import {MediaFile} from '@/types/location-types';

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
    fileExtension?: string;
    maxFileSize?: number;
    validationPattern?: string;
    inputLabel: string;
    locationFieldTemplateId?: string;
    value?: string | string[] | any; // Value for simple text/number fields only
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
    id?: string | number;
    maxValue?: any;
    minValue?: any;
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
                                                                                       fileExtension,
                                                                                       maxFileSize,
                                                                                       validationPattern,
                                                                                       id,
                                                                                       locationFieldTemplateId,
                                                                                       maxValue,
                                                                                       minValue,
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
    const [regexValidationError, setRegexValidationError] = useState<string>('');
    const [showAllFiles, setShowAllFiles] = useState<boolean>(false);

    const {showSnackbar, clearComponent} = useUI();

    // Function to validate input against regex pattern
    const validateRegexPattern = (inputValue: string): boolean => {
        if (!validationPattern || !inputValue) {
            setRegexValidationError('');
            return true;
        }

        try {
            const regex = new RegExp(validationPattern);
            const isValid = regex.test(inputValue);

            if (!isValid) {
                setRegexValidationError(`Input does not match the required pattern`);
            } else {
                setRegexValidationError('');
            }

            return isValid;
        } catch (error) {
            console.error('Invalid regex pattern:', validationPattern, error);
            setRegexValidationError('');
            return true; // Don't block input if regex is invalid
        }
    };

    const handleBlur = (event: any) => {
        // Validate regex pattern on blur
        if (validationPattern && event.target.value) {
            validateRegexPattern(event.target.value);
        }
        onBlur(event);
    };

    const handleKeyPress = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter' && onEnterPress) {
            onEnterPress(event); // Call the onEnterPress function when Enter key is pressed
        }
    };

    const handleChange = (event: any) => {
        // Validate regex pattern on change
        if (validationPattern && event.target.value) {
            validateRegexPattern(event.target.value);
        }
        onChange(event);
    };

    const handleAutocompleteChange = (_: any, newValue: string | string[] | any[] | any) => {
        console.log('newval', newValue);

        // Validate regex pattern for dropdown values
        if (validationPattern && newValue) {
            let valueToValidate = '';
            if (typeof newValue === 'string') {
                valueToValidate = newValue;
            } else if (Array.isArray(newValue)) {
                valueToValidate = newValue.map(item =>
                    typeof item === 'string' ? item : item?.name || '',
                ).join(', ');
            } else if (newValue && typeof newValue === 'object' && newValue.name) {
                valueToValidate = newValue.name;
            }

            if (valueToValidate) {
                validateRegexPattern(valueToValidate);
            }
        }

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
            const uploadedFiles: Array<MediaFile> = [];

            // Process each file
            for (let i = 0; i < files.length; i++) {
                const file = files[i];

                // Upload file to storage
                const uploadResponse = await storageApi.uploadFile(file);
                debugger;

                // Collect uploaded file objects with isDeleted flag
                if (uploadResponse && uploadResponse.objectPath) {
                    uploadedFiles.push({
                        fileUrl: uploadResponse?.objectPath,
                        fileName: uploadResponse?.fileName,
                        objectName: uploadResponse?.objectName,
                        fileSizeBytes: uploadResponse?.fileSizeBytes,
                        fileSize: uploadResponse?.fileSizeBytes,
                        mimeType: uploadResponse?.contentType,
                        contentType: uploadResponse?.contentType,
                        storagePath: uploadResponse?.objectPath,
                        description: '',
                        filePath: uploadResponse?.objectPath,
                        uploadedAt: uploadResponse?.uploadedAt,
                        id: null,
                        locationFieldTemplateId: locationFieldTemplateId as string,
                        locationFieldResponseId: id as string,
                        isDeleted: false,
                    });
                }
            }

            // Update field value with all uploaded file objects
            if (uploadedFiles.length > 0) {
                const currentValue = Array.isArray(value) ? value : (value ? [value] : []);
                // Convert existing string values to MediaFile objects if needed
                const normalizedCurrentValue = currentValue.map(item =>
                    typeof item === 'string' ? {
                        fileUrl: item,
                        locationFieldTemplateId: locationFieldTemplateId as string,
                        locationFieldResponseId: id as string,
                        fileName: item.split('/').pop() || 'Unknown File',
                        storagePath: item,
                        filePath: item,
                        isDeleted: false,
                        
                    } : item,
                );
                const newValue = [...normalizedCurrentValue, ...uploadedFiles];

                onChange({
                    target: {
                        locationFieldResponseId: id as string,
                        locationFieldTemplateId: locationFieldTemplateId as string,
                        name: inputFieldName,
                        value: newValue,
                       
                    },
                });

                showSnackbar('success', `${uploadedFiles.length} file(s) uploaded successfully.`);
            }

            setUploadingState(false);
        } catch (error) {
            console.error('File upload failed:', error);
            showSnackbar('error', 'File upload failed');
            setUploadingState(false);
        }
    };

    const handleFileDelete = (indexToDelete: number) => {
        if (!Array.isArray(value)) return;

        const updatedFiles = value.map((file, index) => {
            if (index === indexToDelete) {
                // If it's already an object, update isDeleted, otherwise convert to object
                return typeof file === 'string'
                    ? {path: file, isDeleted: true}
                    : {...file, isDeleted: true};
            }
            return file;
        });

        onChange({
            target: {
                
                locationFieldTemplateId: locationFieldTemplateId as string,
                locationFieldResponseId: id as string,
                name: inputFieldName,
                value: updatedFiles,
            },
        });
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
                        <Skeleton width="100%" height={52}/>
                    ) : typeId == FieldType.Dropdown ? (
                        <>
                            <>{JSON.stringify(id)}</>
                            <>{JSON.stringify(locationFieldTemplateId)}</>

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
                                noOptionsText="No options available"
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
                                        error={required && !value ? error : false || !!regexValidationError}
                                        helperText={regexValidationError || helperText}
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
                                            size="small"
                                            {...getTagProps({index})}
                                            onDelete={!isDisable ? getTagProps({index}).onDelete : undefined}
                                        />
                                    ))
                                }
                            />
                        </>
                    ) : (
                        <>

                            {(typeId == FieldType.Number || typeId == FieldType.Latitude || typeId == FieldType.Longitude) && (
                                <>
                                    <TextField
                                        fullWidth
                                        label={inputLabel}
                                        required={required}
                                        value={value || ''}

                                        name={inputFieldName}

                                        error={required && !value ? error : false || !!regexValidationError}
                                        helperText={regexValidationError || helperText}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        onKeyDown={handleKeyPress}
                                        type={'number'} // Pass the type prop here
                                        inputProps={isMaxLength ? {maxLength: maxLength} : {maxLength: 40}}
                                        {...(isMaxLength ? {
                                            multiline: false,
                                            rows: tabletSize && !mobileSize ? 1 : 2,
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
                                        error={required && !value ? error : false || !!regexValidationError}
                                        helperText={regexValidationError || helperText}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        onKeyDown={handleKeyPress}
                                        type={'text'} // Pass the type prop here
                                        inputProps={isMaxLength ? {maxLength: maxLength} : {maxLength: 40}}
                                        {...(isMaxLength ? {
                                            multiline: false,
                                            rows: tabletSize && !mobileSize ? 1 : 2,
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


                            {typeId == FieldType.Email && (
                                <>
                                    <TextField
                                        fullWidth
                                        label={inputLabel}
                                        required={required}
                                        value={value || ''}
                                        name={inputFieldName}
                                        error={required && !value ? error : false || !!regexValidationError}
                                        helperText={regexValidationError || helperText}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        onKeyDown={handleKeyPress}
                                        type={'email'} // Pass the type prop here
                                        inputProps={isMaxLength ? {maxLength: maxLength} : {maxLength: 40}}
                                        {...(isMaxLength ? {
                                            multiline: false,
                                            rows: tabletSize && !mobileSize ? 1 : 2,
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
                                        error={required && !value ? error : false || !!regexValidationError}
                                        helperText={regexValidationError || helperText}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        onKeyDown={handleKeyPress}
                                        type={'tel'} // Pass the type prop here
                                        inputProps={isMaxLength ? {maxLength: maxLength} : {maxLength: 40}}
                                        {...(isMaxLength ? {
                                            multiline: false,
                                            rows: tabletSize && !mobileSize ? 1 : 2,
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
                                        component="label"
                                        role={undefined}
                                        variant="outlined"
                                        tabIndex={-1}
                                        startIcon={uploadingState ? <CircularProgress size={20}/> : <CloudUploadIcon/>}
                                        disabled={uploadingState || !readOnly}
                                    >
                                        {inputLabel} {required ? <span> * </span> : <></>}
                                        <VisuallyHiddenInput
                                            accept={fileExtension}
                                            type="file"
                                            multiple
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

                                    <>{JSON.stringify(id)}</>
                                    <>{JSON.stringify(locationFieldTemplateId)}</>
                                    {value && value.length ? (
                                        <Box mt={1} mb={1}>
                                            {Array.isArray(value) ? (
                                                (() => {
                                                    // Filter out deleted files
                                                    const activeFiles = value.filter(file => {
                                                        if (typeof file === 'string') return true; // Legacy string format
                                                        return !file.isDeleted;
                                                    });

                                                    if (activeFiles.length === 0) return null;

                                                    const maxVisibleFiles = 2;
                                                    const shouldShowToggle = activeFiles.length > maxVisibleFiles;
                                                    const filesToShow = showAllFiles ? activeFiles : activeFiles.slice(0, maxVisibleFiles);
                                                    const hiddenCount = activeFiles.length - maxVisibleFiles;

                                                    return (
                                                        <Box>
                                                            {/* File count summary */}
                                                            <Box display="flex" alignItems="center"
                                                                 justifyContent="space-between" mb={1}>
                                                                <Typography variant="subtitle2" color="text.secondary">
                                                                    {activeFiles.length} file(s) attached
                                                                </Typography>
                                                                {shouldShowToggle && (
                                                                    <Button
                                                                        size="small"
                                                                        onClick={() => setShowAllFiles(!showAllFiles)}
                                                                        endIcon={showAllFiles ? <ExpandLessIcon/> :
                                                                            <ExpandMoreIcon/>}
                                                                        sx={{
                                                                            minWidth: 'auto',
                                                                            padding: '4px 8px',
                                                                            fontSize: '0.75rem',
                                                                            textTransform: 'none',
                                                                        }}
                                                                    >
                                                                        {showAllFiles ? 'Show Less' : `+${hiddenCount} more`}
                                                                    </Button>
                                                                )}
                                                            </Box>

                                                            {/* File list */}
                                                            <Collapse in={true}>
                                                                <Box>
                                                                    {filesToShow.map((file, index) => {
                                                                        // Skip deleted files in rendering
                                                                        if (typeof file === 'object' && file.isDeleted) return null;

                                                                        const filePath = typeof file === 'string' ? file : (file.fileUrl || file.storagePath || '');
                                                                        const fileName = typeof file === 'string' ? filePath.split('/').pop() : (file.fileName || filePath.split('/').pop());
                                                                        const fileSize = typeof file === 'object' && file.fileSize ?
                                                                            `${(file.fileSize / 1024).toFixed(1)} KB` : '';

                                                                        return (
                                                                            <Box
                                                                                key={index}
                                                                                sx={{
                                                                                    display: 'flex',
                                                                                    alignItems: 'center',
                                                                                    justifyContent: 'space-between',
                                                                                    padding: '8px 12px',
                                                                                    marginBottom: '4px',
                                                                                    backgroundColor: 'grey.50',
                                                                                    borderRadius: '8px',
                                                                                    border: '1px solid',
                                                                                    borderColor: 'grey.200',
                                                                                    '&:hover': {
                                                                                        backgroundColor: 'grey.100',
                                                                                        borderColor: 'grey.300',
                                                                                    },
                                                                                }}
                                                                            >
                                                                                <Box display="flex" alignItems="center"
                                                                                     flex={1}>
                                                                                    <Box
                                                                                        sx={{
                                                                                            width: '32px',
                                                                                            height: '32px',
                                                                                            backgroundColor: 'primary.light',
                                                                                            borderRadius: '6px',
                                                                                            display: 'flex',
                                                                                            alignItems: 'center',
                                                                                            justifyContent: 'center',
                                                                                            marginRight: '12px',
                                                                                            color: 'primary.contrastText',
                                                                                        }}
                                                                                    >
                                                                                        📄
                                                                                    </Box>
                                                                                    <Box>
                                                                                        <Typography title={fileName}
                                                                                                    variant="body2"
                                                                                                    fontWeight={500}
                                                                                                    noWrap>
                                                                                            {fileName}
                                                                                        </Typography>
                                                                                        {fileSize && (
                                                                                            <Typography
                                                                                                variant="caption"
                                                                                                color="text.secondary">
                                                                                                {fileSize}
                                                                                            </Typography>
                                                                                        )}
                                                                                    </Box>
                                                                                </Box>
                                                                                {readOnly && (
                                                                                    <IconButton
                                                                                        size="small"
                                                                                        onClick={() => handleFileDelete(index)}
                                                                                        sx={{
                                                                                            padding: '4px',
                                                                                            marginLeft: '8px',
                                                                                            '&:hover': {
                                                                                                backgroundColor: 'error.light',
                                                                                                color: 'white',
                                                                                            },
                                                                                        }}
                                                                                    >
                                                                                        <CloseIcon fontSize="small"/>
                                                                                    </IconButton>
                                                                                )}
                                                                            </Box>
                                                                        );
                                                                    })}
                                                                </Box>
                                                            </Collapse>
                                                        </Box>
                                                    );
                                                })()
                                            ) : (
                                                <Typography variant="subtitle2" color="text.secondary">
                                                    File Attached: {value}
                                                </Typography>
                                            )}
                                        </Box>
                                    ) : null}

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
