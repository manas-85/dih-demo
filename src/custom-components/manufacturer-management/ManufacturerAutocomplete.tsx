import React, {useCallback} from 'react';
import {Stack, Autocomplete, TextField, Link} from '@mui/material';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faCirclePlus} from '@fortawesome/pro-light-svg-icons';
import {Manufacturer, ManufacturerAutocompleteProps} from '@/types/manufacturer-management';

interface ManufacturerAutocompleteInternalProps extends ManufacturerAutocompleteProps {
    /** List of manufacturers - provided by parent or ManufacturerSelector */
    manufacturers: Manufacturer[];
    /** Whether manufacturers are loading */
    isLoading?: boolean;
    /** Callback to open the add manufacturer drawer */
    onAddClick?: () => void;
}

export const ManufacturerAutocomplete: React.FC<ManufacturerAutocompleteInternalProps> = ({
                                                                                              value,
                                                                                              onChange,
                                                                                              manufacturers,
                                                                                              isLoading = false,
                                                                                              disabled = false,
                                                                                              placeholder = 'Manufacturer',
                                                                                              showAddButton = true,
                                                                                              onAddClick,
                                                                                              sx,
                                                                                          }) => {
    const handleChange = useCallback(
        (_event: React.SyntheticEvent, newValue: string | null) => {
            onChange(newValue || '');
        },
        [onChange]
    );

    const manufacturerOptions = manufacturers.map((m) => m.manufacturerName);

    return (
        <Stack
            direction="row"
            spacing={2}
            alignItems="center"
            sx={{width: '100%', ...sx}}
        >
            <Autocomplete
                options={manufacturerOptions}
                className="no-label-autocomplete-field"
                value={value || null}
                onChange={handleChange}
                disabled={disabled}
                loading={isLoading}
                sx={{flexGrow: 1}}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        placeholder={placeholder}
                        sx={{flexGrow: 1}}
                    />
                )}
            />

            {showAddButton && (
                <Link
                    color="primary"
                    sx={{
                        cursor: disabled ? 'not-allowed' : 'pointer',
                        whiteSpace: 'nowrap',
                        fontSize: '30px',
                        opacity: disabled ? 0.5 : 1,
                    }}
                    onClick={disabled ? undefined : onAddClick}
                >
                    <FontAwesomeIcon icon={faCirclePlus}/>
                </Link>
            )}
        </Stack>
    );
};

export default ManufacturerAutocomplete;
