// Manufacturer Types (for reference)
export interface Manufacturer {
    id: number;
    manufacturerName: string;
    description?: string | null;
    email?: string | null;
    phoneNo?: string | null;
    address?: string | null;
    identifierNo?: string | null;
    isActive: boolean;
    createdAt: string; // ISO 8601 date-time
    updatedAt?: string | null; // ISO 8601 date-time
}

// Create Manufacturer Request
export interface CreateManufacturerRequest {
    manufacturerName: string; // Required
    description?: string | null;
    email?: string | null;
    phoneNo?: string | null;
    address?: string | null;
    identifierNo?: string | null;
}

// Create Manufacturer Response
export interface CreateManufacturerResponse {
    id: number;
    manufacturerName: string;
    description?: string | null;
    email?: string | null;
    phoneNo?: string | null;
    address?: string | null;
    identifierNo?: string | null;
    isActive: boolean;
    createdAt: string; // ISO 8601 date-time
}

// Component-specific types
export interface ManufacturerFormData {
    manufacturerName: string;
    identifierNo: string;
    phoneNo: string;
    email: string;
    address: string;
}

export interface ManufacturerFormErrors {
    manufacturerName?: string;
    email?: string;
    phoneNo?: string;
}

export interface UseManufacturersOptions {
    /** Auto-fetch manufacturers on mount */
    autoFetch?: boolean;
    /** Include inactive manufacturers in the list */
    includeInactive?: boolean;
}

export class UseManufacturersReturn {
    /** List of manufacturers */
    manufacturers: Manufacturer[];
    /** Loading state for fetching manufacturers */
    isLoading: boolean;
    /** Loading state for creating manufacturer */
    isCreating: boolean;
    /** Error message if any */
    error: string | null;
    /** Fetch/refresh manufacturers list */
    fetchManufacturers: () => Promise<void>;
    /** Create a new manufacturer */
    createManufacturer: (data: ManufacturerFormData) => Promise<Manufacturer | null>;
    /** Get manufacturer by ID */
    getManufacturerById: (id: number) => Manufacturer | undefined;
    /** Get manufacturer by name */
    getManufacturerByName: (name: string) => Manufacturer | undefined;
}

export interface ManufacturerDrawerProps {
    /** Whether the drawer is open */
    isOpen: boolean;
    /** Callback when drawer is closed */
    onClose: () => void;
    /** Callback when manufacturer is successfully created */
    onManufacturerCreated?: (manufacturer: Manufacturer) => void;
    /** Custom drawer width */
    drawerWidth?: string;
}

export interface ManufacturerAutocompleteProps {
    /** Selected manufacturer name */
    value: string;
    /** Callback when selection changes */
    onChange: (manufacturerName: string) => void;
    /** Callback when a new manufacturer is created */
    onManufacturerCreated?: (manufacturer: Manufacturer) => void;
    /** Whether the autocomplete is disabled */
    disabled?: boolean;
    /** Placeholder text */
    placeholder?: string;
    /** Whether to show the add button */
    showAddButton?: boolean;
    /** Custom sx props for the autocomplete */
    sx?: object;
}

export interface ManufacturerSelectorProps {
    /** Selected manufacturer name */
    value: string;
    /** Callback when selection changes */
    onChange: (manufacturerName: string) => void;
    /** Callback when a new manufacturer is created */
    onManufacturerCreated?: (manufacturer: Manufacturer) => void;
    /** Whether the selector is disabled */
    disabled?: boolean;
    /** Placeholder text */
    placeholder?: string;
    /** Whether to show the add button */
    showAddButton?: boolean;
    /** Custom sx props for the autocomplete */
    sx?: object;
    /** Custom drawer width */
    drawerWidth?: string;
}