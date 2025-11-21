// Main compound component - use this for most cases
export {ManufacturerSelector, default as ManufacturerSelectorDefault} from './ManufacturerSelector';

// Individual components for advanced use cases
export {ManufacturerDrawer} from './ManufacturerDrawer';
export {ManufacturerAutocomplete} from './ManufacturerAutocomplete';

// Custom hook for full control over manufacturer management
export {useManufacturers, initialFormData} from './useManufacturers';

// Types
export type {
    Manufacturer,
    CreateManufacturerRequest,
    CreateManufacturerResponse,
    ManufacturerFormData,
    ManufacturerFormErrors,
    UseManufacturersOptions,
    UseManufacturersReturn,
    ManufacturerDrawerProps,
    ManufacturerAutocompleteProps,
    ManufacturerSelectorProps,
} from '../../types/manufacturer-management';
