import React, {useState, useCallback} from 'react';
import {useManufacturers} from './useManufacturers';
import {ManufacturerAutocomplete} from './ManufacturerAutocomplete';
import {ManufacturerDrawer} from './ManufacturerDrawer';
import {Manufacturer, ManufacturerSelectorProps} from "@/types/manufacturer-management";

/**
 * ManufacturerSelector - A self-contained compound component for selecting and creating manufacturers.
 *
 * This component combines:
 * - An autocomplete dropdown for selecting existing manufacturers
 * - A "+" button to add new manufacturers
 * - A drawer form for creating new manufacturers
 *
 * All state management and API calls are handled internally.
 *
 * @example
 * ```tsx
 * <ManufacturerSelector
 *   value={selectedManufacturer}
 *   onChange={(name) => setSelectedManufacturer(name)}
 *   onManufacturerCreated={(manufacturer) => console.log('Created:', manufacturer)}
 * />
 * ```
 */
export const ManufacturerSelector: React.FC<ManufacturerSelectorProps> = ({
                                                                              value,
                                                                              onChange,
                                                                              onManufacturerCreated,
                                                                              disabled = false,
                                                                              placeholder = 'Manufacturer',
                                                                              showAddButton = true,
                                                                              sx,
                                                                              drawerWidth = '50vw',
                                                                          }) => {
    const {manufacturers, isLoading} = useManufacturers({autoFetch: true});
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    const handleOpenDrawer = useCallback(() => {
        setIsDrawerOpen(true);
    }, []);

    const handleCloseDrawer = useCallback(() => {
        setIsDrawerOpen(false);
    }, []);

    const handleManufacturerCreated = useCallback(
        (manufacturer: Manufacturer) => {
            // Auto-select the newly created manufacturer
            onChange(manufacturer.manufacturerName);
            onManufacturerCreated?.(manufacturer);
        },
        [onChange, onManufacturerCreated]
    );

    return (
        <>
            <ManufacturerAutocomplete
                value={value}
                onChange={onChange}
                manufacturers={manufacturers}
                isLoading={isLoading}
                disabled={disabled}
                placeholder={placeholder}
                showAddButton={showAddButton}
                onAddClick={handleOpenDrawer}
                sx={sx}
            />

            <ManufacturerDrawer
                isOpen={isDrawerOpen}
                onClose={handleCloseDrawer}
                onManufacturerCreated={handleManufacturerCreated}
                drawerWidth={drawerWidth}
            />
        </>
    );
};

export default ManufacturerSelector;
