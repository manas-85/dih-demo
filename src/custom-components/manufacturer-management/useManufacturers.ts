import {useState, useCallback, useEffect} from 'react';
import {manufacturersApi} from '@/app/api/assets/asset-types/manufacturers';
import {useUI} from 'src/lib/hooks/use-ui';
import {
    Manufacturer,
    ManufacturerFormData,
    UseManufacturersOptions,
    UseManufacturersReturn
} from "@/types/manufacturer-management";


const initialFormData: ManufacturerFormData = {
    manufacturerName: '',
    identifierNo: '',
    phoneNo: '',
    email: '',
    address: '',
};

export const useManufacturers = (options: UseManufacturersOptions = {}): UseManufacturersReturn => {
    const {autoFetch = true, includeInactive = false} = options;
    const {showSnackbar} = useUI();

    const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isCreating, setIsCreating] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const fetchManufacturers = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const data = await manufacturersApi.getAllManufacturers(includeInactive);
            setManufacturers(data);
        } catch (err: any) {
            const errorMessage = err?.message || 'Failed to load manufacturers';
            setError(errorMessage);
            console.error('Error fetching manufacturers:', err);
            showSnackbar('error', errorMessage);
        } finally {
            setIsLoading(false);
        }
    }, [includeInactive, showSnackbar]);

    const createManufacturer = useCallback(
        async (formData: ManufacturerFormData): Promise<Manufacturer | null> => {
            if (!formData.manufacturerName?.trim()) {
                showSnackbar('error', 'Manufacturer name is required');
                return null;
            }

            try {
                setIsCreating(true);
                setError(null);

                const request = {
                    manufacturerName: formData.manufacturerName.trim(),
                    phoneNo: formData.phoneNo || null,
                    email: formData.email || null,
                    address: formData.address || null,
                    identifierNo: formData.identifierNo || null,
                };

                const response = await manufacturersApi.createManufacturer(request);

                // Convert response to Manufacturer type
                const newManufacturer: Manufacturer = {
                    id: response.id,
                    manufacturerName: response.manufacturerName,
                    description: response.description,
                    email: response.email,
                    phoneNo: response.phoneNo,
                    address: response.address,
                    identifierNo: response.identifierNo,
                    isActive: response.isActive,
                    createdAt: response.createdAt,
                    updatedAt: null,
                };

                // Update local state with new manufacturer
                setManufacturers((prev) => [...prev, newManufacturer]);

                showSnackbar('success', 'Manufacturer created successfully');
                return newManufacturer;
            } catch (err: any) {
                const errorMessage = err?.error?.message || 'Failed to create manufacturer';
                setError(errorMessage);
                console.error('Error creating manufacturer:', err);
                showSnackbar('error', errorMessage);
                return null;
            } finally {
                setIsCreating(false);
            }
        },
        [showSnackbar]
    );

    const getManufacturerById = useCallback(
        (id: number): Manufacturer | undefined => {
            return manufacturers.find((m) => m.id === id);
        },
        [manufacturers]
    );

    const getManufacturerByName = useCallback(
        (name: string): Manufacturer | undefined => {
            return manufacturers.find(
                (m) => m.manufacturerName.toLowerCase() === name.toLowerCase()
            );
        },
        [manufacturers]
    );

    // Auto-fetch on mount if enabled
    useEffect(() => {
        if (autoFetch) {
            fetchManufacturers().then(r => console.log(r));
        }
    }, [autoFetch, fetchManufacturers]);

    return {
        manufacturers,
        isLoading,
        isCreating,
        error,
        fetchManufacturers,
        createManufacturer,
        getManufacturerById,
        getManufacturerByName,
    };
};

// Export initial form data for use in components
export {initialFormData};
