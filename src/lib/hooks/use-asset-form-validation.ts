import { useMemo, useRef, useEffect } from 'react';
import { CreateAssetRequest, FieldResponse, AssetDefaultQuestionsType, AssetTypeFormConfiguration } from '@/types/assets';
import { DataTypeEnum } from '@/types/dataTypeEnum';

interface UseAssetFormValidationProps {
  assetDefinedQuestion: CreateAssetRequest;
  selectedLocation: { id: string; name: string; address: string } | null;
  selectedCategory: string | null;
  formConfiguration: AssetTypeFormConfiguration | null;
  assetId?: string;
}

interface ValidationResult {
  isDirty: boolean;
  isValid: boolean;
}

/**
 * Deep comparison helper for objects
 */
function deepEqual(obj1: unknown, obj2: unknown): boolean {
  if (obj1 === obj2) return true;
  if (obj1 == null || obj2 == null) return false;
  if (typeof obj1 !== 'object' || typeof obj2 !== 'object') return obj1 === obj2;

  const record1 = obj1 as Record<string, unknown>;
  const record2 = obj2 as Record<string, unknown>;
  const keys1 = Object.keys(record1);
  const keys2 = Object.keys(record2);

  if (keys1.length !== keys2.length) return false;

  for (const key of keys1) {
    if (!keys2.includes(key)) return false;
    if (!deepEqual(record1[key], record2[key])) return false;
  }

  return true;
}

/**
 * Deep clone helper
 */
function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Check if a field value is valid based on its type and requirements
 */
function isFieldValueValid(field: FieldResponse, assetDefinedQuestion: CreateAssetRequest): boolean {
  const { isRequired, dataTypeId, value, dropdownSelections, mediaFiles, fieldTemplateId } = field;

  // If field is not required, it's always valid
  if (!isRequired) return true;

  // Check conditional fields visibility first
  if (field.defaultFieldId === AssetDefaultQuestionsType.serial_number) {
    // Serial Number is only required if Serialized = "Yes"
    const serializedField = assetDefinedQuestion.fieldResponses?.find(f => f.defaultFieldId === AssetDefaultQuestionsType.serialized);
    const serializedOption = serializedField?.initialOptions?.find(opt => opt.value === serializedField.value);
    const serializedLabel = serializedOption?.label || '';
    if (serializedLabel !== 'Yes') {
      return true; // Field is not required if serialized is not "Yes" (e.g., "No" or "Auto-generate")
    }
  }

  if (field.defaultFieldId === AssetDefaultQuestionsType.quantity) {
    // Quantity is only required if Serialized = "No"
    const serializedField = assetDefinedQuestion.fieldResponses?.find(f => f.defaultFieldId === AssetDefaultQuestionsType.serialized);
    const serializedOption = serializedField?.initialOptions?.find(opt => opt.value === serializedField.value);
    const serializedLabel = serializedOption?.label || '';
    if (serializedLabel !== 'No') {
      return true; // Field is not required if serialized is not "No" (e.g., "Yes" or "Auto-generate")
    }
  }

  // Validate based on data type
  switch (dataTypeId) {
    case DataTypeEnum.Dropdown:
      // Dropdown: must have at least one selection
      return !!(dropdownSelections && dropdownSelections.length > 0);

    case DataTypeEnum.Document:
    case DataTypeEnum.Media:
    case DataTypeEnum.Image:
      // File fields: must have at least one non-deleted file
      return !!(mediaFiles && mediaFiles.filter(f => !f.isDeleted).length > 0);

    case DataTypeEnum.Text:
    case DataTypeEnum.Notes:
    case DataTypeEnum.PhoneNumber:
      // Text fields: must have non-empty string value
      return !!(value && typeof value === 'string' && value.trim().length > 0);

    case DataTypeEnum.WholeNumber:
    case DataTypeEnum.Decimal:
      // Number fields: must have a valid number
      return value !== null && value !== undefined && value !== '';

    case DataTypeEnum.Date:
    case DataTypeEnum.DateTime:
      // Date fields: must have a value
      return !!(value && value.trim().length > 0);

    default:
      // Default: check if value exists
      return value !== null && value !== undefined && value !== '';
  }
}

/**
 * Custom hook for asset form validation
 * Tracks form dirty state and validates required fields
 */
export function useAssetFormValidation({
  assetDefinedQuestion,
  selectedLocation,
  selectedCategory,
  formConfiguration,
  assetId,
}: UseAssetFormValidationProps): ValidationResult {
  const initialFormStateRef = useRef<CreateAssetRequest | null>(null);
  const initialLocationRef = useRef<{ id: string; name: string; address: string } | null>(null);
  const initialCategoryRef = useRef<string | null>(null);

  // Track the last asset type ID to detect when it changes
  const lastAssetTypeIdRef = useRef<string | null>(null);
  const lastAssetIdRef = useRef<string | undefined>(undefined);

  // Reset initial state when switching between create and edit modes or asset types
  useEffect(() => {
    const currentAssetTypeId = formConfiguration?.assetTypeId || null;
    if (lastAssetTypeIdRef.current !== currentAssetTypeId || lastAssetIdRef.current !== assetId) {
      initialFormStateRef.current = null;
      initialLocationRef.current = null;
      initialCategoryRef.current = null;
      lastAssetTypeIdRef.current = currentAssetTypeId;
      lastAssetIdRef.current = assetId;
    }
  }, [formConfiguration?.assetTypeId, assetId]);

  // Set initial state when form is first loaded or when editing starts
  useEffect(() => {
    // Only set initial state if we have form configuration and field responses
    // This ensures the form is fully initialized before we start tracking changes
    // Location is now optional, so we only require selectedCategory
    if (
      formConfiguration &&
      assetDefinedQuestion.fieldResponses &&
      assetDefinedQuestion.fieldResponses.length > 0 &&
      selectedCategory &&
      !initialFormStateRef.current // Only set if not already set
    ) {
      // Deep clone to avoid reference issues
      initialFormStateRef.current = deepClone(assetDefinedQuestion);
      initialLocationRef.current = deepClone(selectedLocation);
      initialCategoryRef.current = selectedCategory;
    }
  }, [formConfiguration, assetDefinedQuestion.fieldResponses, selectedLocation, selectedCategory]);

  // Reset initial state when form is reset (when category is cleared)
  useEffect(() => {
    if (!selectedCategory) {
      initialFormStateRef.current = null;
      initialLocationRef.current = null;
      initialCategoryRef.current = null;
    }
  }, [selectedCategory]);

  return useMemo(() => {
    // If form is not initialized yet, return default values
    if (!initialFormStateRef.current || !formConfiguration || !assetDefinedQuestion.fieldResponses) {
      return { isDirty: false, isValid: false };
    }

    // Check if form is dirty
    const isDirty =
      !deepEqual(assetDefinedQuestion, initialFormStateRef.current) ||
      !deepEqual(selectedLocation, initialLocationRef.current) ||
      selectedCategory !== initialCategoryRef.current;

    // Validate required fields
    let isValid = true;

    // Check static required fields
    // Location is now optional, so we only check for selectedCategory
    if (!selectedCategory) {
      isValid = false;
    }

    // Check dynamic required fields
    if (assetDefinedQuestion.fieldResponses && assetDefinedQuestion.fieldResponses.length > 0) {
      for (const field of assetDefinedQuestion.fieldResponses) {
        if (!isFieldValueValid(field, assetDefinedQuestion)) {
          console.log('❌ Validation failed for field:', {
            fieldName: field.fieldName,
            displayName: field.displayName,
            isRequired: field.isRequired,
            dataTypeId: field.dataTypeId,
            value: field.value,
            dropdownSelections: field.dropdownSelections,
            mediaFiles: field.mediaFiles,
            defaultFieldId: field.defaultFieldId,
          });
          isValid = false;
          break; // Early exit for performance
        }
      }
    }

    if (isValid) {
      console.log('✅ Form validation passed');
    }

    return { isDirty, isValid };
  }, [assetDefinedQuestion, selectedLocation, selectedCategory, formConfiguration]);
}
