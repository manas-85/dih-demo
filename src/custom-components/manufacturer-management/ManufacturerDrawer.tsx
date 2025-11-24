import React, {useState, useCallback, ChangeEvent} from 'react';
import {Stack, TextField, Button} from '@mui/material';
import MuiPhoneNumber from 'mui-phone-number';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import {useManufacturers, initialFormData} from './useManufacturers';
import {ManufacturerDrawerProps, ManufacturerFormData, ManufacturerFormErrors} from "@/types/manufacturer-management";

const MAX_ADDRESS_LENGTH = 500;

export const ManufacturerDrawer: React.FC<ManufacturerDrawerProps> = ({
                                                                          isOpen,
                                                                          onClose,
                                                                          onManufacturerCreated,
                                                                          drawerWidth = '50vw',
                                                                      }) => {
    const {createManufacturer, isCreating} = useManufacturers({autoFetch: false});

    const [formData, setFormData] = useState<ManufacturerFormData>(initialFormData);
    const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
    const [errors, setErrors] = useState<ManufacturerFormErrors>({});

    const resetForm = useCallback(() => {
        setFormData(initialFormData);
        setTouchedFields({});
        setErrors({});
    }, []);

    const handleClose = useCallback(() => {
        resetForm();
        onClose();
    }, [onClose, resetForm]);

    const handleFieldChange = useCallback(
        (field: keyof ManufacturerFormData) =>
            (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
                let value = event.target.value;

                // Apply max length for address
                if (field === 'address') {
                    value = value.slice(0, MAX_ADDRESS_LENGTH);
                }

                setFormData((prev) => ({...prev, [field]: value}));
                setTouchedFields((prev) => ({...prev, [field]: true}));

                // Clear error when user starts typing
                if (errors[field as keyof ManufacturerFormErrors]) {
                    setErrors((prev) => ({...prev, [field]: undefined}));
                }
            },
        [errors]
    );

    const handlePhoneChange = useCallback(
        (value: string | ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            const phoneValue = typeof value === 'string' ? value : value.target.value;
            setFormData((prev) => ({...prev, phoneNo: phoneValue}));
        },
        []
    );

    const validateForm = useCallback((): boolean => {
        const newErrors: ManufacturerFormErrors = {};

        if (!formData.manufacturerName?.trim()) {
            newErrors.manufacturerName = 'Manufacturer name is required';
        }

        // Basic email validation if provided
        if (formData.email?.trim()) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(formData.email.trim())) {
                newErrors.email = 'Please enter a valid email address';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [formData]);

    const handleSubmit = useCallback(async () => {
        if (!validateForm()) {
            return;
        }

        const newManufacturer = await createManufacturer(formData);

        if (newManufacturer) {
            onManufacturerCreated?.(newManufacturer);
            handleClose();
        }
    }, [formData, validateForm, createManufacturer, onManufacturerCreated, handleClose]);

    const isSubmitDisabled = !formData.manufacturerName?.trim() || isCreating;

    return (
        <CustomDrawer
            isOpen={isOpen}
            onClose={handleClose}
            title="Manufacturer"
            subTitle="Add Manufacturer"
            contentPadding={0}
            drawerWidth={drawerWidth}
            actionButton={
                <>
                    <Button
                        onClick={handleClose}
                        variant="text"
                        sx={{color: 'inherit'}}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        variant="contained"
                        disabled={isSubmitDisabled}
                    >
                        {isCreating ? 'Adding...' : 'Add'}
                    </Button>
                </>
            }
            content={
                <Stack spacing={2} sx={{p: 5}}>
                    <TextField
                        label="Name"
                        required
                        fullWidth
                        value={formData.manufacturerName}
                        onChange={handleFieldChange('manufacturerName')}
                        error={touchedFields.manufacturerName && !!errors.manufacturerName}
                        helperText={
                            touchedFields.manufacturerName && errors.manufacturerName
                                ? errors.manufacturerName
                                : ''
                        }
                    />
                    <TextField
                        label="Identity #"
                        fullWidth
                        value={formData.identifierNo}
                        onChange={handleFieldChange('identifierNo')}
                    />
                    <MuiPhoneNumber
                        defaultCountry="us"
                        value={formData.phoneNo}
                        onChange={handlePhoneChange}
                        disableAreaCodes={true}
                        dropdownClass="phone-dropdown"
                        label="Phone Number"
                        variant="filled"
                        fullWidth
                    />
                    <TextField
                        label="Email"
                        fullWidth
                        value={formData.email}
                        onChange={handleFieldChange('email')}
                        error={touchedFields.email && !!errors.email}
                        helperText={touchedFields.email && errors.email ? errors.email : ''}
                    />
                    <TextField
                        label="Address"
                        value={formData.address}
                        onChange={handleFieldChange('address')}
                        multiline
                        rows={4}
                        fullWidth
                        helperText={`${formData.address.length}/${MAX_ADDRESS_LENGTH}`}
                        inputProps={{
                            maxLength: MAX_ADDRESS_LENGTH,
                        }}
                    />
                </Stack>
            }
        />
    );
};

export default ManufacturerDrawer;
