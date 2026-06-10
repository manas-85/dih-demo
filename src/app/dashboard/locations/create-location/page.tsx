'use client';
import { uuidv7 } from 'uuidv7';
import React, { useCallback, useEffect, useState, useRef, RefObject, useMemo } from 'react';
import * as Yup from 'yup';
import { useFormik, FormikHelpers, FormikValues } from 'formik';
import { useRouter } from 'src/lib/hooks/use-router';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import Grid from '@mui/material/Unstable_Grid2';
import { paths } from 'src/paths';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/providers/ui';
import type { File } from 'src/components/file-dropzone';
import { faLocationCheck, faTriangleExclamation, faChevronLeft, faChevronRight } from '@fortawesome/pro-light-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  Autocomplete,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  InputAdornment,
  Link,
  Stack,
  TextField,
  Typography,
  IconButton,
  SvgIcon,
  Drawer,
} from '@mui/material';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { Scrollbar } from 'src/components/scrollbar';
import { useTheme } from '@mui/material/styles';
import { CustomEditableInputFields } from 'src/custom-components/custom-input-fields/custom-editable-input-fields';
import { alpha } from '@mui/system/colorManipulator';
import { locationsApi } from 'src/app/api/locations';
import {
  LocationType,
  LocationTypeCategory,
  CategoryConfigurationDTO,
  FieldsMapper,
  Field,
  Section,
  LocationSection,
  CreateLocationRequest,
  CreateLocationResponse,
  EmptyFieldInfo,
  FieldsMapperWithInstance,
} from '@/types/location-types';
import { LocationTypeAPI } from 'src/app/api/locations/types';
import { DropdownSelection, MediaFile, FilterOperator, FilterOption } from '@/types/common';

import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import { HttpStatusCode } from 'axios';
import { DataTypeEnum } from '@/types/dataTypeEnum';
import { ApiSearchOption, ApiSearchResponse, CustomApiSearchDropdown } from '@/custom-components/custom-api-search-dropdown';

/**
 * Module: CreateLocation
 *
 * Location creation page with a template-driven form system. Users select a
 * Location Type and Category, which loads a dynamic field configuration
 * (system-defined + user-defined sections) from the backend. Implements a
 * progressive "soft lock" mechanism that guards template changes based on
 * whether the user has entered data, preventing accidental data loss.
 *
 * @see {@link @/types/location-types} for DTO shapes (CategoryConfigurationDTO, CreateLocationRequest)
 * @see {@link @/app/api/locations} for the creation API (`locationsApi.createLocation`)
 */

// ── Formik Initial Values & Validation ────────────────────

// Initial values for the system defined fields
const systemDefinedInitialValues = {
  locationID: '',
  latitude: null as any,
  longitude: null as any,
  state: {},
  city: {},
  address: {},
  region: {},
  fieldEngineer: {},
  locationType: {},
  locationManager: {},
};

const systemDefinedValidationSchema = Yup.object().shape({
  locationID: Yup.string().required('Location ID is required').max(40),
  latitude: Yup.number()
      .required('Latitude is required')
      .min(-90, 'Latitude must be greater than or equal to -90')
      .max(90, 'Latitude must be less than or equal to 90'),
  longitude: Yup.number()
      .required('Longitude is required')
      .min(-180, 'Longitude must be greater than or equal to -180')
      .max(180, 'Longitude must be less than or equal to 180'),
});

const userDefinedInitialValues = {
  siteAccessCombo: '',
  siteDrivingDirections: '',
  rfProposedRadHeight: '',
  CoUtilityCompanyName: '',
  NdUtilityAccountNumber: '',
  NdUtilityPhone: '',
  CoZoningJurisdiction: '',
  CoZoningNotes: '',
  submit: null as any,
};

type FieldRefs = {
  locationID: RefObject<HTMLInputElement>;
  latitude: RefObject<HTMLInputElement>;
  longitude: RefObject<HTMLInputElement>;
};

interface FormikValuesExtended extends FormikValues {
  [key: string]: any;
}

/**
 * SOFT LOCK MECHANISM - Lock State Types
 *
 * Purpose: Implements a progressive locking system that allows users to change Location Type/Category
 * until they commit data, preventing forced data loss while maintaining data integrity.
 *
 * States:
 * - 'unlocked': No category selected, users can freely change Type/Category
 * - 'soft-locked': Category selected, fields loaded but no data entered. Change requires confirmation.
 * - 'hard-locked': User has entered data. Change shows warning with field list.
 * - 'permanently-locked': Form saved successfully. Fields disabled permanently.
 *
 * Testing:
 * 1. UNLOCKED: Select Location Type → verify Category dropdown enables → change Type freely
 * 2. SOFT-LOCKED: Select Category → verify info message appears → try changing Type → confirm dialog shows
 * 3. HARD-LOCKED: Enter data in any field → try changing Type/Category → warning dialog with field list appears
 * 4. PERMANENTLY-LOCKED: Create location successfully → verify both fields are disabled
 */
type LockState = 'unlocked' | 'soft-locked' | 'hard-locked' | 'permanently-locked';

/**
 * LOCATION CREATION PAGE - SOFT LOCK IMPLEMENTATION
 *
 * This component implements a progressive soft lock mechanism for Location Type and Category selection.
 *
 * Key Features:
 * - Users can freely change Type/Category until data is entered
 * - Confirmation dialogs prevent accidental data loss
 * - Visual indicators show current lock state
 * - Fields permanently lock after successful form submission
 *
 * Related Linear Task: AUG-325
 * https://linear.app/augmentgroup/issue/AUG-325/allow-users-to-change-location-type-and-category-on-location-creation
 *
 * Testing Checklist:
 * See individual function comments for detailed testing instructions.
 * Quick test: Select Type → Select Category → Enter data → Try changing Type → Verify warning dialog
 */
const Page = () => {
  // ── Hooks & Context ───────────────────────────────────────
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  // const loading = useLoadingDelay();
  const { showSnackbar } = useUI();
  const router = useRouter();
  const theme = useTheme();
  // const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  // const locationIDRef = useRef<HTMLInputElement>(null);
  // const latitudeRef = useRef<HTMLInputElement>(null);
  // const longitudeRef = useRef<HTMLInputElement>(null);

  // ── Dialog State ──────────────────────────────────────────
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [isCancelDialogOpen, setCancelDialogOpen] = React.useState(false);

  /**
   * SOFT LOCK STATE MANAGEMENT
   *
   * isChangeTemplateDialogOpen: Controls visibility of template change confirmation dialog
   * pendingTemplateChange: Stores the pending change (type/category) while user confirms
   * isFormSaved: Tracks if location was successfully created to permanently lock fields
   *
   * Testing:
   * - Change Type/Category when soft-locked → verify dialog opens
   * - Confirm change → verify data clears and new template loads
   * - Cancel change → verify dialog closes and current template remains
   * - Save form → verify isFormSaved=true and fields become permanently disabled
   */
  const [isChangeTemplateDialogOpen, setChangeTemplateDialogOpen] = React.useState(false);
  const [pendingTemplateChange, setPendingTemplateChange] = useState<{
    type: 'type' | 'category';
    value: LocationType | LocationTypeCategory | null;
  } | null>(null);
  const [isFormSaved, setIsFormSaved] = useState<boolean>(false);
  // const [selectedCity, setSelectedCity] = useState<string[]>([]);
  // const [selectedAssignee, setSelectedAssignee] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState<string>('');
  const [files, setFiles] = useState<File[]>([]);
  const [locationTypes, setLocationTypes] = useState<LocationType[]>([]);
  const [selectedType, setSelectedType] = useState<LocationType | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<LocationTypeCategory | null>(null);
  const [isLoadingTypes, setIsLoadingTypes] = useState<boolean>(false);
  const [categoryConfiguration, setCategoryConfiguration] = useState<CategoryConfigurationDTO | null>(null);
  const [isLoadingConfiguration, setIsLoadingConfiguration] = useState<boolean>(false);
  const [onEmptySave, setOnEmptySave] = useState<boolean>(false);
  const [emptyFields, setEmptyFields] = React.useState<string[]>([]);
  const [filledFields, setFilledFields] = useState<string[]>([]);
  const [emptyUserDefinedFields, setEmptyUserDefinedFields] = useState<EmptyFieldInfo[]>([]);
  const [filledUserDefinedFields, setFilledUserDefinedFields] = useState<string[]>([]);

  const [systemDefinedFields, setSystemDefinedFields] = useState<FieldsMapper[]>([]);

  const [userDefinedFields, setUserDefinedFields] = useState<FieldsMapperWithInstance[]>([]);
  const [userDefinedSections, setUserDefinedSections] = useState<Section[]>([]);
  const [newLocationId, setNewLocationId] = useState<string | null>(null);
  const [newLocationCode, setNewLocationCode] = useState<string | null>(null);
  const [isLoadingCreation, setIsLoadingCreation] = useState<boolean>(false);

  // Track section instances: { sectionId: number of instances }
  const [sectionInstances, setSectionInstances] = useState<{ [sectionId: string]: number }>({});

  // const [userDefinedFields, setUserDefinedFields] = useState([]);

  // ── Event Handlers ────────────────────────────────────────

  /**
   * SOFT LOCK - CREATE ANOTHER LOCATION
   *
   * Purpose: Resets form to allow creating another location after successful creation.
   * Currently uses page reload - could be optimized to use resetFormData instead.
   *
   * Testing:
   * 1. Create location successfully → click "Create Another" → verify form resets
   * 2. Verify isFormSaved resets to false
   * 3. Verify lockState returns to 'unlocked'
   * 4. Verify Type/Category fields become enabled again
   * 5. Verify all form data cleared
   */
  const handleCreateAnother = () => {
    handleDialogClose();
    // Full reload instead of state reset — ensures Formik, field config,
    // section instances, and file uploads all return to a clean slate
    window.location.reload();
  };

  // Full page reload to guarantee all nested state is cleared
  const resetPageData = () => {
    window.location.reload();
  };

  const handleTypeChange = useCallback((_event: any, newValue: LocationType | null) => {
    setSelectedType(newValue);
    // Auto-select category when the type has exactly one option,
    // saving the user an extra click; otherwise reset to force a choice
    if (newValue && newValue.categories.length === 1) {
      setSelectedCategory(newValue.categories[0]);
    } else {
      setSelectedCategory(null);
    }
  }, []);

  const handleCategoryChange = useCallback((_event: any, newValue: LocationTypeCategory | null) => {
    setSelectedCategory(newValue);
  }, []);

  const handleInputChange = (_event: React.ChangeEvent<{}>, newInputValue: string) => {
    setInputValue(newInputValue);
  };

  const handleClearInput = () => {
    setInputValue('');
  };

  const handleYesOnCancel = () => {
    // showSnackbar('error', 'User information has been discarded!');
    router.push(paths.dashboard.locations.index);
  };

  const handleCancelDialogOpen = () => {
    setCancelDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setCancelDialogOpen(false);
  };

  const handleOnOK = () => {
    handleDialogClose();
    router.push(paths.dashboard.locations.detailspages.index + '/' + newLocationId + '/' + newLocationCode + '/summary');
  };
  /** Marks every field in `fields` as touched so Formik displays validation errors immediately. */
  const setAllFieldsTouched = (fields: any, formikInstance: any) => {
    const touchedFields = fields.reduce(
        (acc: any, field: any) => ({
          ...acc,
          [field.name]: true,
        }),
        {}
    );
    formikInstance.setTouched(touchedFields);
  };
  /** Moves a field from the "empty" list to the "filled" list for the validation sidebar. */
  const handleFieldFilled = (label: string, isUserDefined: boolean) => {
    if (isUserDefined) {
      setEmptyUserDefinedFields(prevEmptyFields => prevEmptyFields.filter(field => field.label !== label));
      setFilledUserDefinedFields(prevFilledFields => [...prevFilledFields, label]);
    } else {
      setEmptyFields(prevEmptyFields => prevEmptyFields.filter(field => field !== label));
      setFilledFields(prevFilledFields => [...prevFilledFields, label]);
    }
  };
  /**
   * Returns a keydown handler that, on Enter, persists the current value and
   * advances focus to the next empty field — enabling rapid keyboard-only data entry.
   */
  const handleEnterPress = (label: string, value: any, index: number, isUserDefined: boolean) => (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      if (value) {
        handleFieldFilled(label, isUserDefined);
        let fieldsArray = isUserDefined ? userDefinedFields : systemDefinedFields;
        if (isUserDefined) {
          const updatedFields = [...userDefinedFields];

          updatedFields[index].value = value;
          setUserDefinedFields(updatedFields);
        } else {
          const updatedFields = [...systemDefinedFields];
          updatedFields[index].value = value;
          setSystemDefinedFields(updatedFields);
        }

        let nextEmptyIndex = fieldsArray.findIndex((field, i) => i > index && (!field.value || (typeof field.value === 'string' && field.value.trim() === '')));

        // If it's systemDefinedFields and there's no next empty field in the current array,
        // look for the first empty field in userDefinedFields.
        if (nextEmptyIndex === -1 && !isUserDefined) {
          fieldsArray = userDefinedFields;
          nextEmptyIndex = fieldsArray.findIndex(field => !field.value || field.value?.trim() === '');
          isUserDefined = true;
        }

        if (nextEmptyIndex !== -1) {
          const nextEmptyField = fieldsArray[nextEmptyIndex];
          const nextEmptyFieldName = nextEmptyField.name;

          // Defer focus to the next tick so React can flush the state
          // update above before we move DOM focus to the next empty field
          setTimeout(() => {
            const nextFieldInput = document.getElementsByName(nextEmptyFieldName!)[0];
            if (nextFieldInput) {
              nextFieldInput.focus();
            }
          }, 0);
        }
      } else {
        // If value does not exist, set the updated array values
        if (isUserDefined) {
          const updatedFields = [...userDefinedFields];

          updatedFields[index].value = value;
          setUserDefinedFields(updatedFields);
        } else {
          const updatedFields = [...systemDefinedFields];
          updatedFields[index].value = value;
          setSystemDefinedFields(updatedFields);
        }
        // If value does not exist, remove the last index from the filled fields array
        if (isUserDefined) {
          setFilledUserDefinedFields(prevFilledFields => {
            if (prevFilledFields.length > 0) {
              return prevFilledFields.slice(0, prevFilledFields.length - 1);
            }
            return prevFilledFields;
          });
        } else {
          setFilledFields(prevFilledFields => {
            if (prevFilledFields.length > 0) {
              return prevFilledFields.slice(0, prevFilledFields.length - 1);
            }
            return prevFilledFields;
          });
        }
      }
    }
  };

  /** Persists the field value on blur and updates the filled/empty field tracking. */
  const handleFieldBlur = (label: string, value: any, index: number, isUserDefined: boolean) => {
    if (value) {
      handleFieldFilled(label, isUserDefined);
      if (isUserDefined) {
        const updatedFields = [...userDefinedFields];

        updatedFields[index].value = value;
        setUserDefinedFields(updatedFields);
      } else {
        const updatedFields = [...systemDefinedFields];
        updatedFields[index].value = value;
        setSystemDefinedFields(updatedFields);
      }
    } else {
      // If value does not exist, set the updated array values
      if (isUserDefined) {
        const updatedFields = [...userDefinedFields];

        updatedFields[index].value = value;
        setUserDefinedFields(updatedFields);
      } else {
        const updatedFields = [...systemDefinedFields];
        updatedFields[index].value = value;
        setSystemDefinedFields(updatedFields);
      }
      // If value does not exist, remove the last index from the filled fields array
      if (isUserDefined) {
        setFilledUserDefinedFields(prevFilledFields => {
          if (prevFilledFields.length > 0) {
            return prevFilledFields.slice(0, prevFilledFields.length - 1);
          }
          return prevFilledFields;
        });
      } else {
        setFilledFields(prevFilledFields => {
          if (prevFilledFields.length > 0) {
            return prevFilledFields.slice(0, prevFilledFields.length - 1);
          }
          return prevFilledFields;
        });
      }
    }
  };

  // ── Memoized Derived Data ─────────────────────────────────

  // Memoize section fields grouping
  const sectionFieldsBySection = useMemo(() => {
    const map = new Map<string, FieldsMapperWithInstance[]>();

    userDefinedFields.forEach(field => {
      if (field.sectionId) {
        if (!map.has(field.sectionId)) {
          map.set(field.sectionId, []);
        }
        map.get(field.sectionId)!.push(field);
      }
    });

    return map;
  }, [userDefinedFields]);

  // Memoize instance groups per section
  const instanceGroupsBySection = useMemo(() => {
    const result = new Map<string, Map<number, FieldsMapperWithInstance[]>>();

    sectionFieldsBySection.forEach((fields, sectionId) => {
      const instanceGroups = new Map<number, FieldsMapperWithInstance[]>();

      fields.forEach(field => {
        const instanceNum = field.instanceNumber || 1;
        if (!instanceGroups.has(instanceNum)) {
          instanceGroups.set(instanceNum, []);
        }
        instanceGroups.get(instanceNum)!.push(field);
      });

      result.set(sectionId, instanceGroups);
    });

    return result;
  }, [sectionFieldsBySection]);

  /** Builds a name-keyed lookup map from a field array for O(1) access during payload construction. */
  const createFieldLookupMap = (fields: FieldsMapper[]) => {
    return fields.reduce(
        (map, field) => {
          map[field.name!] = field;
          return map;
        },
        {} as Record<string, FieldsMapper>
    );
  };

  /**
   * Extracts a displayable message from API error responses, which may
   * arrive as a string, an `errors` array, or a nested `message` field.
   */
  const extractErrorMessage = (error: any): string => {
    const errorData = error?.error || error?.message;

    if (errorData?.errors && Array.isArray(errorData.errors)) {
      return errorData.errors.join(', ');
    }
    if (errorData?.message) {
      return errorData.message;
    }
    if (typeof errorData === 'string') {
      return errorData;
    }
    if (typeof errorData?.error === 'string') {
      return errorData.error;
    }

    return 'Unknown error occurred';
  };

  /**
   * Maps system-defined field values into the flat payload keys expected by the
   * create-location API (e.g. `LocationCode` field -> `payload.locationCode`).
   */
  const populateSystemDefinedPayload = (payload: CreateLocationRequest, fieldMap: Record<string, FieldsMapper>) => {
    const fieldMappings = [
      {
        fieldName: 'LocationCode',
        payloadKey: 'locationCode',
        transform: (value: any) => value?.toString() || null,
      },
      {
        fieldName: 'Latitude',
        payloadKey: 'latitude',
        transform: (value: any) => {
          const numValue = parseFloat(value);
          return !isNaN(numValue) ? numValue : null;
        },
      },
      {
        fieldName: 'Longitude',
        payloadKey: 'longitude',
        transform: (value: any) => {
          const numValue = parseFloat(value);
          return !isNaN(numValue) ? numValue : null;
        },
      },
      {
        fieldName: 'Address',
        payloadKey: 'address',
        transform: (value: any) => value?.toString() || null,
      },
      {
        fieldName: 'Region',
        payloadKey: 'regionId',
        transform: (value: any) => value?.id?.toString() || null,
      },
      {
        fieldName: 'City',
        payloadKey: 'cityId',
        transform: (value: any) => value?.id?.toString() || null,
      },
      {
        fieldName: 'State',
        payloadKey: 'stateId',
        transform: (value: any) => value?.id?.toString() || null,
      },
      {
        fieldName: 'Manager',
        payloadKey: 'managerId',
        transform: (value: any) => value?.id?.toString() || null,
      },
      {
        fieldName: 'Status',
        payloadKey: 'statusId',
        transform: (value: any) => value?.id?.toString() || null,
      },
    ];

    fieldMappings.forEach(({ fieldName, payloadKey, transform }) => {
      const field = fieldMap[fieldName];
      const fieldValue = field?.value;

      // Dynamic key assignment — cast needed because payloadKey is computed at runtime
      (payload as any)[payloadKey] = fieldValue !== undefined && fieldValue !== null && fieldValue !== '' ? transform(fieldValue) : null;
    });
  };

  // ── Form Submission ────────────────────────────────────────

  const handleCreate = async () => {
    if (hasEmptyFields) {
      // Mark empty fields as touched to show validation errors
      setAllFieldsTouched(systemDefinedFields, formikSystemDefined);
      setAllFieldsTouched(userDefinedFields, formikUserDefined);

      setOnEmptySave(true);
      return;
    }

    setOnEmptySave(false);

    /**
     *
     * @param incomingFields
     */
    const createMediaLockup = (incomingFields: FieldsMapper[]) => {
      if (!incomingFields || !Array.isArray(incomingFields)) {
        return [];
      }

      const allMediaFiles = incomingFields
          .filter(x => x?.typeId === DataTypeEnum.Document.toString() || x?.typeId === DataTypeEnum.Image.toString())
          .map(x => x.value)
          .filter(value => value && typeof value != 'string' && typeof value == 'object');

      const concatenatedArray: MediaFile[] = allMediaFiles.flat().filter(Boolean);

      const filteredArray = concatenatedArray.filter(x => {
        if (x && typeof x == 'object') {
          // If isDeleted is true, only include if it has a valid id
          if (x.isDeleted === true) {
            return x.id != null && x.id !== undefined;
          }
          // For non-deleted items, set id to null and include them
          x.id = null as any;
          return true;
        }
        return false;
      });

      return filteredArray;
    };

    try {
      setIsLoadingCreation(true);

      // Create field lookup map for O(1) access instead of multiple array.find() calls
      const systemFieldMap = createFieldLookupMap(systemDefinedFields);

      const systemFieldMedia = createMediaLockup(systemDefinedFields);
      const userFieldMedia = createMediaLockup(userDefinedFields);

      let allFieldsMedia = [...systemFieldMedia, ...userFieldMedia];

      // Map form data to API payload format
      let payload: CreateLocationRequest = mapFormDataToPayload();

      // Create a lookup map: originalId -> new field id
      // O(n) complexity instead of O(n³)
      const createFieldIdLookupMap = (payload: CreateLocationRequest): Map<string, string> => {
        const lookupMap = new Map<string, string>();

        for (const section of payload.sections) {
          for (const instance of section.instances) {
            for (const field of instance.fields!) {
              const fieldWithIds = field as any;
              // Map originalId to new id for O(1) lookup
              // Match by locationFieldTemplateId and originalId
              if (fieldWithIds.originalId) {
                const key = `${fieldWithIds.locationFieldTemplateId}_${fieldWithIds.originalId}`;
                lookupMap.set(key, fieldWithIds.id);
              }
            }
          }
        }

        return lookupMap;
      };

      const fieldIdLookupMap = createFieldIdLookupMap(payload);

      // O(n) complexity - single pass through media files
      allFieldsMedia = allFieldsMedia.map(media => {
        if (media.locationFieldTemplateId && media.locationFieldResponseId) {
          const lookupKey = `${media.locationFieldTemplateId}_${media.locationFieldResponseId}`;
          const newFieldId = fieldIdLookupMap.get(lookupKey);
          if (newFieldId) {
            return {
              ...media,
              locationFieldResponseId: newFieldId,
            };
          }
        }
        return media;
      });

      // Populate system defined fields efficiently
      populateSystemDefinedPayload(payload, systemFieldMap);

      // Set category and type IDs
      payload.locationCategoryId = selectedCategory!.id;
      payload.locationTypeId = selectedType!.id;

      payload.locationMedia = allFieldsMedia;

      const locationCreationResponse = (await locationsApi.createLocation(payload)) as CreateLocationResponse;
      setNewLocationId(locationCreationResponse.id ?? '');
      setNewLocationCode(locationCreationResponse.locationCode ?? '');
      /**
       * SOFT LOCK - FORM SAVE INTEGRATION
       *
       * Purpose: Marks form as saved to transition to permanently-locked state.
       * This prevents any further template changes after successful location creation.
       *
       * Testing:
       * 1. Create location successfully → verify isFormSaved = true
       * 2. Verify Type and Category fields become disabled
       * 3. Verify lockState = 'permanently-locked'
       * 4. Verify visual indicators show locked state
       * 5. Test "Create Another" → verify form resets and unlocks
       */
      setIsFormSaved(true); // Mark form as saved to permanently lock fields
      setDialogOpen(true);
    } catch (error: any) {
      const statusCode = error?.status;
      const errorMessage = extractErrorMessage(error);

      if (statusCode == HttpStatusCode.BadRequest) {
        showSnackbar('error', errorMessage);
      } else {
        showSnackbar('warning', errorMessage);
      }
    } finally {
      setIsLoadingCreation(false);
    }
  };

  const onSubmit = async (values: any, helpers: FormikHelpers<any>) => {
    return;
  };

  // ── Formik Instances ───────────────────────────────────────

  const formikSystemDefined = useFormik({
    initialValues: systemDefinedInitialValues,
    validationSchema: systemDefinedValidationSchema,
    onSubmit,
  });

  const formikUserDefined = useFormik({
    initialValues: userDefinedInitialValues,
    onSubmit,
  });

  // ── Validation Logic ──────────────────────────────────────

  // Stable cache across renders — RegExp compilation is expensive and
  // patterns don't change, so we cache compiled instances for reuse
  const validationPatternCache = useMemo(() => new Map<string, RegExp>(), []);

  const getValidationRegex = useCallback(
      (pattern: string | undefined): RegExp | null => {
        if (!pattern || typeof pattern !== 'string' || pattern.trim() === '') {
          return null;
        }

        if (!validationPatternCache.has(pattern)) {
          try {
            validationPatternCache.set(pattern, new RegExp(pattern));
          } catch {
            return null;
          }
        }

        return validationPatternCache.get(pattern)!;
      },
      [validationPatternCache]
  );

  // Memoize empty field validation for system defined fields
  const emptySystemDefinedFields = useMemo(() => {
    return systemDefinedFields
        .filter(field => {
          const formikValue = (formikSystemDefined.values as FormikValuesExtended)[field.name!];

          const isEmpty = formikValue === '' || formikValue === null || formikValue === undefined;

          if (!field.required && isEmpty) {
            return false; // Non-required empty fields are valid
          }

          const isOutOfRange =
              !isEmpty &&
              typeof field.maxValue === 'number' &&
              typeof field.minValue === 'number' &&
              field.maxValue !== field.minValue &&
              (formikValue > field.maxValue || formikValue < field.minValue);

          const regex = getValidationRegex(field.validationPattern);
          const isInvalidPattern = !isEmpty && regex && !regex.test(String(formikValue));

          return (field.required && isEmpty) || isOutOfRange || isInvalidPattern;
        })
        .map(field => field.label!);
  }, [systemDefinedFields, formikSystemDefined.values, getValidationRegex]);

  // Memoize empty field validation for user defined fields
  const emptyUserDefinedFieldsMemo = useMemo(() => {
    return userDefinedFields
        .filter(field => {
          const formikValue = (formikUserDefined.values as FormikValuesExtended)[field.name!];

          const isEmpty = formikValue === '' || formikValue === null || formikValue === undefined;

          if (!field.required && isEmpty) {
            return false;
          }

          const isOutOfRange =
              !isEmpty &&
              typeof field.maxValue === 'number' &&
              typeof field.minValue === 'number' &&
              field.maxValue !== field.minValue &&
              (formikValue > field.maxValue || formikValue < field.minValue);

          const regex = getValidationRegex(field.validationPattern);
          const isInvalidPattern = !isEmpty && regex && !regex.test(String(formikValue));

          return (field.required && isEmpty) || isOutOfRange || isInvalidPattern;
        })
        .map(field => ({
          label: field.label ?? '',
          sectionName: field.sectionName,
          instanceNumber: field.instanceNumber,
        }));
  }, [userDefinedFields, formikUserDefined.values, getValidationRegex]);

  const hasEmptyFields = useMemo(
      () => emptySystemDefinedFields.length > 0 || emptyUserDefinedFieldsMemo.length > 0,
      [emptySystemDefinedFields.length, emptyUserDefinedFieldsMemo.length]
  );

  // ── Soft Lock Logic ────────────────────────────────────────

  /**
   * SOFT LOCK - DATA DETECTION LOGIC
   *
   * Purpose: Detects if user has entered any data in system-defined or user-defined fields
   * to determine if changing template would result in data loss.
   *
   * checkSystemFieldsData: Scans all system-defined fields for non-empty values
   * checkUserFieldsData: Scans all user-defined fields (including instances) for non-empty values
   * hasEnteredData: Combined check - true if ANY field has data
   *
   * Testing:
   * 1. No data entered → hasEnteredData = false → lockState = 'soft-locked'
   * 2. Enter value in any system field → hasEnteredData = true → lockState = 'hard-locked'
   * 3. Enter value in any user-defined field → hasEnteredData = true → lockState = 'hard-locked'
   * 4. Clear all fields → hasEnteredData = false → lockState = 'soft-locked'
   * 5. Test with partial data (some fields filled, some empty) → should detect correctly
   */
  const checkSystemFieldsData = useCallback(() => {
    return systemDefinedFields.some(field => {
      const value = (formikSystemDefined.values as FormikValuesExtended)[field.name!];
      return value !== '' && value !== null && value !== undefined;
    });
  }, [systemDefinedFields, formikSystemDefined.values]);

  const checkUserFieldsData = useCallback(() => {
    return userDefinedFields.some(field => {
      const value = (formikUserDefined.values as FormikValuesExtended)[field.name!];
      return value !== '' && value !== null && value !== undefined;
    });
  }, [userDefinedFields, formikUserDefined.values]);

  const hasEnteredData = useMemo(() => {
    return checkSystemFieldsData() || checkUserFieldsData();
  }, [checkSystemFieldsData, checkUserFieldsData]);

  /**
   * SOFT LOCK - STATE DETERMINATION
   *
   * Purpose: Dynamically determines the current lock state based on form progress.
   * State transitions: unlocked → soft-locked → hard-locked → permanently-locked
   *
   * Logic Flow:
   * 1. If form saved → 'permanently-locked' (fields disabled, cannot change)
   * 2. If no category selected → 'unlocked' (can change freely)
   * 3. If data entered → 'hard-locked' (show warning with field list)
   * 4. If fields loaded but no data → 'soft-locked' (show info confirmation)
   * 5. Default → 'unlocked'
   *
   * Testing Scenarios:
   * A. Initial load → lockState = 'unlocked' → verify Type/Category both enabled
   * B. Select Type → lockState = 'unlocked' → verify Category enables
   * C. Select Category → lockState = 'soft-locked' → verify info message appears
   * D. Enter data → lockState = 'hard-locked' → verify warning message appears
   * E. Save form → lockState = 'permanently-locked' → verify both fields disabled
   * F. Change Type when soft-locked → verify confirmation dialog (no data loss warning)
   * G. Change Type when hard-locked → verify warning dialog (shows field list)
   */
  const lockState = useMemo<LockState>(() => {
    if (isFormSaved) {
      return 'permanently-locked';
    }

    if (!selectedCategory) {
      return 'unlocked';
    }

    if (hasEnteredData) {
      return 'hard-locked';
    }

    if (systemDefinedFields.length > 0 || userDefinedFields.length > 0) {
      return 'soft-locked';
    }

    return 'unlocked';
  }, [isFormSaved, selectedCategory, hasEnteredData, systemDefinedFields.length, userDefinedFields.length]);

  /**
   * SOFT LOCK - FIELD DATA COLLECTION
   *
   * Purpose: Collects list of fields with entered data to display in warning dialog
   * when user attempts to change template with data present.
   *
   * Returns: Array of {label, value} objects for all fields with non-empty values
   * Includes section name and instance number for user-defined fields
   *
   * Testing:
   * 1. Enter data in 3 system fields → verify getFieldsWithData returns 3 items
   * 2. Enter data in user-defined fields with instances → verify section/instance info included
   * 3. Mix of system and user fields → verify all are collected correctly
   * 4. Empty form → verify returns empty array
   * 5. Test with >5 fields → verify dialog shows count instead of list
   */
  const getFieldsWithData = useCallback(() => {
    const fieldsWithData: Array<{ label: string; value: string }> = [];

    systemDefinedFields.forEach(field => {
      const value = (formikSystemDefined.values as FormikValuesExtended)[field.name!];
      if (value !== '' && value !== null && value !== undefined) {
        fieldsWithData.push({
          label: field.label ?? '',
          value: String(value),
        });
      }
    });

    userDefinedFields.forEach(field => {
      const value = (formikUserDefined.values as FormikValuesExtended)[field.name!];
      if (value !== '' && value !== null && value !== undefined) {
        const sectionInfo = field.sectionName
            ? ` (${field.sectionName}${field.instanceNumber && field.instanceNumber > 1 ? ` - Instance ${field.instanceNumber}` : ''})`
            : '';
        fieldsWithData.push({
          label: `${field.label}${sectionInfo}`,
          value: String(value),
        });
      }
    });

    return fieldsWithData;
  }, [systemDefinedFields, userDefinedFields, formikSystemDefined.values, formikUserDefined.values]);

  /**
   * SOFT LOCK - FORM RESET FUNCTION
   *
   * Purpose: Clears all form data and configuration when user confirms template change.
   * Called after user confirms template change in dialog.
   *
   * Actions:
   * - Resets both Formik forms (system and user-defined)
   * - Clears all field configurations and state
   * - Resets validation and error states
   * - Clears file uploads
   *
   * Testing:
   * 1. Enter data in multiple fields → change template → confirm → verify all data cleared
   * 2. Upload files → change template → confirm → verify files cleared
   * 3. Have validation errors → change template → confirm → verify errors cleared
   * 4. Cancel template change → verify resetFormData NOT called → data preserved
   */
  const resetFormData = useCallback(() => {
    // Reset Formik forms
    formikSystemDefined.resetForm();
    formikUserDefined.resetForm();

    // Reset component state
    setCategoryConfiguration(null);
    setSystemDefinedFields([]);
    setUserDefinedFields([]);
    setUserDefinedSections([]);
    setSectionInstances({});
    setEmptyFields([]);
    setFilledFields([]);
    setEmptyUserDefinedFields([]);
    setFilledUserDefinedFields([]);
    setOnEmptySave(false);
    setFiles([]);
  }, [formikSystemDefined, formikUserDefined]);

  /**
   * SOFT LOCK - TYPE CHANGE HANDLER WITH CONFIRMATION
   *
   * Purpose: Handles Location Type changes with appropriate confirmation based on lock state.
   *
   * Behavior:
   * - 'permanently-locked': No action (fields disabled in UI)
   * - 'unlocked': Direct change, no confirmation needed
   * - 'soft-locked'/'hard-locked': Show confirmation dialog
   *
   * Testing:
   * 1. Unlocked state → change Type → verify immediate change, no dialog
   * 2. Soft-locked → change Type → verify info dialog appears
   * 3. Hard-locked → change Type → verify warning dialog with field list
   * 4. Permanently-locked → try to change → verify no action (field disabled)
   * 5. Cancel dialog → verify Type remains unchanged
   * 6. Confirm dialog → verify Type changes and data clears
   */
  const handleTypeChangeWithConfirmation = useCallback(
      (_event: any, newValue: LocationType | null) => {
        if (lockState === 'permanently-locked') {
          return; // Cannot change
        }

        if (lockState === 'unlocked') {
          // No confirmation needed
          handleTypeChange(_event, newValue);
          return;
        }

        // Show confirmation dialog
        setPendingTemplateChange({ type: 'type', value: newValue });
        setChangeTemplateDialogOpen(true);
      },
      [lockState, handleTypeChange]
  );

  /**
   * SOFT LOCK - CATEGORY CHANGE HANDLER WITH CONFIRMATION
   *
   * Purpose: Handles Category changes with appropriate confirmation based on lock state.
   * Same logic as Type change handler.
   *
   * Testing:
   * 1. Unlocked state → change Category → verify immediate change, no dialog
   * 2. Soft-locked → change Category → verify info dialog appears
   * 3. Hard-locked → change Category → verify warning dialog with field list
   * 4. Permanently-locked → try to change → verify no action (field disabled)
   * 5. Test rapid Category switching → verify dialogs handle correctly
   * 6. Change Category when Type has single category → verify auto-selection works
   */
  const handleCategoryChangeWithConfirmation = useCallback(
      (_event: any, newValue: LocationTypeCategory | null) => {
        if (lockState === 'permanently-locked') {
          return; // Cannot change
        }

        if (lockState === 'unlocked') {
          // No confirmation needed
          handleCategoryChange(_event, newValue);
          return;
        }

        // Show confirmation dialog
        setPendingTemplateChange({ type: 'category', value: newValue });
        setChangeTemplateDialogOpen(true);
      },
      [lockState, handleCategoryChange]
  );

  /**
   * SOFT LOCK - TEMPLATE CHANGE CONFIRMATION HANDLER
   *
   * Purpose: Executes template change after user confirms in dialog.
   * Clears all form data and applies the pending template change.
   *
   * Flow:
   * 1. Validates pending change exists
   * 2. Resets all form data (via resetFormData)
   * 3. Applies the new Type or Category
   * 4. Closes dialog and clears pending state
   *
   * Testing:
   * 1. Enter data → change Type → confirm → verify data cleared, new Type applied
   * 2. Enter data → change Category → confirm → verify data cleared, new Category applied
   * 3. Verify new template fields load correctly after change
   * 4. Test with multiple rapid changes → verify state management works
   * 5. Verify form validation resets after template change
   */
  const handleTemplateChangeConfirm = useCallback(() => {
    if (!pendingTemplateChange) return;

    // Clear all data and configuration
    resetFormData();

    // Apply the change
    if (pendingTemplateChange.type === 'type') {
      handleTypeChange(null, pendingTemplateChange.value as LocationType | null);
    } else {
      handleCategoryChange(null, pendingTemplateChange.value as LocationTypeCategory | null);
    }

    // Close dialog and clear pending change
    setChangeTemplateDialogOpen(false);
    setPendingTemplateChange(null);
  }, [pendingTemplateChange, resetFormData, handleTypeChange, handleCategoryChange]);

  /**
   * SOFT LOCK - TEMPLATE CHANGE CANCELLATION HANDLER
   *
   * Purpose: Cancels template change and preserves current state.
   *
   * Testing:
   * 1. Open change dialog → cancel → verify dialog closes
   * 2. Verify current template remains selected
   * 3. Verify all form data preserved
   * 4. Verify can reopen dialog and change mind
   */
  const handleTemplateChangeCancel = useCallback(() => {
    setChangeTemplateDialogOpen(false);
    setPendingTemplateChange(null);
  }, []);

  // ── Payload Mapping ────────────────────────────────────────

  /** Transforms form state into the `CreateLocationRequest` shape expected by the API. */
  const mapFormDataToPayload = useCallback((): CreateLocationRequest => {
    const sections = userDefinedSections.map(section => {
      const instanceGroups = instanceGroupsBySection.get(section.id!);
      if (!instanceGroups) {
        return {
          locationSectionTemplateId: section.id!,
          id: uuidv7(),
          isNotApplicable: false,
          instances: [],
        };
      }

      const instances = Array.from(instanceGroups.entries())
          .sort(([a], [b]) => a - b)
          .map(([instanceNumber, instanceFields]) => {
            const fields = instanceFields.map(field => {
              const fieldValue = (formikUserDefined.values as FormikValuesExtended)[field.name!];
              const isDropdownField = field.options && field.options.length > 0;
              const isMediaField = field.typeId === DataTypeEnum.Document.toString() || field.typeId === DataTypeEnum.Image.toString();

              return {
                locationFieldTemplateId: field.locationFieldTemplateId,
                id: uuidv7(),
                originalId: uuidv7(),
                value: isDropdownField || isMediaField ? null : fieldValue || null,
                isNotApplicable: false,
                dropdownValueIds: isDropdownField && fieldValue ? [fieldValue.id] : null,
              };
            });

            return {
              instanceNumber,
              id: uuidv7(),
              instanceName: instanceNumber > 1 ? `Instance ${instanceNumber}` : null,
              isNotApplicable: false,
              fields,
            };
          });

      return {
        locationSectionTemplateId: section.id!,
        id: uuidv7(),
        isNotApplicable: false,
        instances,
      };
    });

    return {
      sections: sections as LocationSection[],
      locationCode: '',
      locationTypeId: '',
      locationCategoryId: '',
      latitude: 0,
      longitude: 0,
      address: '',
      regionId: undefined,
      cityId: undefined,
      stateId: undefined,
      ownerId: undefined,
      managerId: undefined,
      attachment: undefined,
      statusId: undefined,
    };
  }, [userDefinedSections, instanceGroupsBySection, formikUserDefined.values]);

  /**
   * Converts raw `Field[]` from the category configuration API into the
   * `FieldsMapperWithInstance[]` shape consumed by Formik and the input components.
   */
  const mapFieldsToFieldsMapper = (fields: Field[], instanceNumber?: number, instanceUlid?: string): FieldsMapperWithInstance[] => {
    return fields.map(field => ({
      id: instanceNumber ? instanceUlid : field.id,
      locationFieldTemplateId: field.id,
      label: field.fieldAlias || field.displayName || '',
      value: '', // Default empty value
      required: field.isRequired ?? false,
      isActive: field.isActive ?? false,
      name: instanceNumber ? field.fieldName! + field.id! || '' : field.fieldName || '',
      options: field.dropdownGroup?.values?.map((value, index) => ({
        id: value.id ? value.id : index,
        name: value.displayText || '',
      })),
      type: field.dataType?.displayName,
      fileExtension: field.dataType?.allowedMediaTypes ?? null,
      fileSize: field.dataType!.maxFileSizeMB,
      fieldName: field.dataType?.fieldName,
      maxValue: field.dataType?.maxValue,
      minValue: field.dataType?.minValue,
      typeId: field.dataType?.id,
      validationPattern: field.dataType?.validationRegex,
      maxLength: field.dataType?.maxLength,
      instanceNumber: instanceNumber,
      originalFieldId: field.id,
      isSearchable: field.isSearchable ?? false,
    })) as FieldsMapperWithInstance[];
  };

  const [searchInputValue, setSearchInputValue] = useState('');

  /** Normalises the dropdown search API response into the shape expected by `CustomApiSearchDropdown`. */
  const transformDropdownResponse = (response: any): ApiSearchResponse<ApiSearchOption> => {
    if (response.values && Array.isArray(response.values)) {
      return {
        data: response.values.map((item: any) => ({
          id: item.id,
          label: item.displayText,
          value: item.value,
          sortOrder: item.sortOrder,
          isActive: item.isActive,
          ...item,
        })),
        meta: {
          pagination: {
            page: 1,
            limit: response.values.length,
            total: response.values.length,
            totalPages: 1,
          },
          timestamp: new Date().toISOString(),
        },
        errors: response.errors,
      };
    }
    return { data: [] };
  };

  /** Duplicates a repeatable section's fields as a new instance and appends them to the form. */
  const createSectionInstance = (sectionId: string, section: Section) => {
    const currentInstanceCount = sectionInstances[sectionId] || 1;
    const newInstanceNumber = currentInstanceCount + 1;

    // Check repeat limit
    // if (section.repeatLimit && newInstanceNumber > section.repeatLimit) {
    //   showSnackbar('warning', `Maximum of ${section.repeatLimit} instances allowed for this section.`);
    //   return;
    // }

    // HACK: Hard-coded cap of 10 instances regardless of backend repeatLimit.
    // Backend repeatLimit values are unreliable — use a fixed ceiling until
    // the API contract is stabilised.
    // if (section.repeatLimit && newInstanceNumber > section.repeatLimit) {
    if (section.repeatLimit && newInstanceNumber > 10) {
      // showSnackbar('warning', `Maximum of ${section.repeatLimit} instances allowed for this section.`);
      showSnackbar('warning', `Maximum of 10 instances allowed for this section.`);
      return;
    }

    // Get the original fields for this section
    const sectionFields = section.fields?.filter(field => field.isActive) || [];
    const instanceId = uuidv7();
    const newInstanceFields = mapFieldsToFieldsMapper(sectionFields, newInstanceNumber, instanceId);

    // Add section information to each field
    newInstanceFields.forEach(field => {
      field.sectionId = section.id;
      field.sectionName = section.displayName || section.sectionName;
      // Make field name unique for this instance
      field.name = `${field.name}_instance_${newInstanceNumber}`;
    });

    // Update section instances count
    setSectionInstances(prev => ({
      ...prev,
      [sectionId]: newInstanceNumber,
    }));

    // Add new fields to userDefinedFields
    setUserDefinedFields(prev => [...prev, ...newInstanceFields]);
  };

  // ── Side Effects ───────────────────────────────────────────

  // Fetch location types on page load
  useEffect(() => {
    const fetchLocationTypes = async () => {
      try {
        setIsLoadingTypes(true);
        const types = await locationsApi.getAllLocationTypes();
        setLocationTypes(types);
      } catch (error) {
        showSnackbar('error', 'Failed to load location types');
      } finally {
        setIsLoadingTypes(false);
      }
    };

    fetchLocationTypes();
  }, []);

  // Fetch category configuration when a category is selected
  useEffect(() => {
    const fetchCategoryConfiguration = async () => {
      if (!selectedCategory?.id) {
        setCategoryConfiguration(null);
        return;
      }

      try {
        setIsLoadingConfiguration(true);
        const configData = (await LocationTypeAPI.FetchCategoryConfigurationData(selectedCategory.id, true)) as CategoryConfigurationDTO;
        setCategoryConfiguration(configData);

        const configSections = configData.sections || [];
        const systemDefinedSection = configSections.find(x => x.isSystemDefined == true);
        const systemDefinedFields = systemDefinedSection?.fields || [];
        const visibleSystemDefinedFields = systemDefinedFields.filter(x => x.isActive == true);
        setSystemDefinedFields(mapFieldsToFieldsMapper(visibleSystemDefinedFields));
        const userDefinedSections = configSections.filter(x => x.isSystemDefined != true);

        // Process user-defined sections and their fields
        const allUserDefinedFields: FieldsMapperWithInstance[] = [];
        const initialSectionInstances: { [sectionId: string]: number } = {};

        userDefinedSections.forEach(section => {
          if (section.isActive && section.fields) {
            const sectionFields = section.fields.filter(field => field.isActive);
            let copId = uuidv7();
            const mappedFields = mapFieldsToFieldsMapper(sectionFields, 1, copId); // Start with instance 1
            // Add section information to each field
            mappedFields.forEach(field => {
              field.sectionId = section.id;
              field.sectionName = section.displayName || section.sectionName;
            });
            allUserDefinedFields.push(...mappedFields);

            // Initialize section instance count
            if (section.id) {
              initialSectionInstances[section.id] = 1;
            }
          }
        });

        setUserDefinedSections(userDefinedSections);
        setUserDefinedFields(allUserDefinedFields);
        setSectionInstances(initialSectionInstances);

      } catch (error) {
        showSnackbar('error', 'Failed to load category configuration');
      } finally {
        setIsLoadingConfiguration(false);
      }
    };

    fetchCategoryConfiguration();
  }, [selectedCategory]);

  // Sync memoized validation results into state so the validation sidebar
  // can display the current list of empty/invalid fields
  useEffect(() => {
    setEmptyFields(emptySystemDefinedFields);
  }, [emptySystemDefinedFields]);

  useEffect(() => {
    setEmptyUserDefinedFields(emptyUserDefinedFieldsMemo);
  }, [emptyUserDefinedFieldsMemo]);

  useEffect(() => {
    if (hasEmptyFields && onEmptySave) {
      setOnEmptySave(true);
    } else {
      setOnEmptySave(false);
    }
  }, [hasEmptyFields, onEmptySave]);

  // Sets up the page breadcrumb header in the shared nav bar via useUI context
  useEffect(() => {
    if (isMounted()) {
      setComponent(
          <NavInfo
              title={
                <>
                  <Stack direction='row' gap={1}>
                    <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize='small' />}>
                      <Link color='text.primary' component={RouterLink} href={paths.dashboard.locations.index} variant='h2'>
                        Locations
                      </Link>
                      <Link
                          color='text.primary'
                          variant='h2'
                          sx={{
                            textDecoration: 'none !important',
                            fontWeight: 500,
                          }}
                      >
                        Create Location
                      </Link>
                    </Breadcrumbs>
                  </Stack>
                </>
              }
              showProjectInfo={true}
              subTitle='Provide the details below to create a location within the system'
          />
      );
    }
  }, [isMounted, setComponent]);

  // ── Render ─────────────────────────────────────────────────
  return (
      <>
        {/* Sticky sub-header divider — sits below the main app bar */}
        <Box
            sx={theme => ({
              borderBottom: 1,
              borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
              backdropFilter: 'blur(6px)',
              backgroundColor: theme => alpha(theme.palette.background.default, 0.8),
              position: 'sticky',
              paddingTop: '8px',
              top: '76px',
              zIndex: theme => theme.zIndex.appBar,
            })}
        />
        <Grid container mt={2}>
          <Grid xl={12} lg={12} xs={12} sx={{ margin: '0 auto' }}>
            <Card>
              <CardContent sx={{ padding: 3, paddingBottom: '24px !important' }}>
                <Stack>
                  <Typography variant='h6'>Select Location Template</Typography>
                  <Typography variant='body2'>Select the desired location template to proceed with location creation</Typography>
                </Stack>
                <Grid mt={1} container spacing={2}>
                  <Stack width='100%'>
                    <Grid xs={12} md={12}>
                      <Stack spacing={2}>
                        <Autocomplete
                            id='types'
                            fullWidth
                            loading={isLoadingTypes}
                            /**
                             * SOFT LOCK - LOCATION TYPE FIELD ENABLEMENT
                             *
                             * Disabled only when permanently-locked (form saved).
                             * In all other states, field is enabled and shows confirmation when needed.
                             *
                             * Testing:
                             * - Initial state: enabled
                             * - After category selection: enabled (soft-locked)
                             * - After data entry: enabled (hard-locked)
                             * - After form save: disabled (permanently-locked)
                             */
                            disabled={lockState === 'permanently-locked'}
                            options={locationTypes}
                            getOptionLabel={option => option.name}
                            onChange={handleTypeChangeWithConfirmation}
                            value={selectedType}
                            filterSelectedOptions
                            sx={{
                              '& .MuiFilledInput-root': {
                                pt: 1,
                                pb: 0,
                              },
                              '& .MuiInputBase-input': { marginTop: '8px' },
                            }}
                            renderInput={params => <TextField {...params} fullWidth label='Location Type' />}
                        />

                        <Autocomplete
                            id='categories'
                            fullWidth
                            loading={isLoadingConfiguration}
                            /**
                             * SOFT LOCK - CATEGORY FIELD ENABLEMENT
                             *
                             * Disabled when: no Type selected OR permanently-locked (form saved).
                             * Enabled in soft-locked and hard-locked states with confirmation dialogs.
                             *
                             * Testing:
                             * - No Type selected: disabled
                             * - Type selected: enabled
                             * - After category selection: enabled (soft-locked)
                             * - After data entry: enabled (hard-locked)
                             * - After form save: disabled (permanently-locked)
                             */
                            disabled={!selectedType || lockState === 'permanently-locked'}
                            options={selectedType?.categories || []}
                            getOptionLabel={option => option.name || ''}
                            onChange={handleCategoryChangeWithConfirmation}
                            value={selectedCategory}
                            filterSelectedOptions
                            sx={{
                              '& .MuiFilledInput-root': {
                                pt: 1,
                                pb: 0,
                              },
                              '& .MuiInputBase-input': { marginTop: '8px' },
                            }}
                            renderInput={params => <TextField {...params} fullWidth label='Category' />}
                        />
                        <Typography variant='caption' color='text.secondary' sx={{ mb: 1, ml: 1 }}>
                          Select the desired category to proceed with location creation.
                        </Typography>
                        {/**
                         * SOFT LOCK - VISUAL INDICATORS
                         *
                         * Purpose: Provides clear feedback about current lock state and consequences of changes.
                         *
                         * Soft-locked: Info message (blue) - fields loaded but no data loss risk
                         * Hard-locked: Warning message (orange) - data will be lost if changed
                         *
                         * Testing:
                         * 1. Select Category → verify info message appears below Category field
                         * 2. Enter data → verify warning message replaces info message
                         * 3. Clear all data → verify message changes back to info
                         * 4. Verify message styling (colors, icons) are correct
                         * 5. Test responsive behavior (mobile/tablet)
                         */}
                        {lockState === 'soft-locked' && (
                            <Typography variant='caption' color='info.main' sx={{ mb: 1, ml: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              💡 You can still change the template, but it will clear the field configuration.
                            </Typography>
                        )}
                        {lockState === 'hard-locked' && (
                            <Typography variant='caption' color='warning.main' sx={{ mb: 1, ml: 1, display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              ⚠️ Changing the template will clear all entered data. Use with caution.
                            </Typography>
                        )}
                      </Stack>
                    </Grid>
                  </Stack>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {isLoadingConfiguration ? (
            <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  minHeight: '50vh',
                  gap: 2,
                }}
            >
              <CircularProgress size={40} />
              <Typography variant='body2' color='text.secondary'>
                Please wait while we load the category configurations...
              </Typography>
            </Box>
        ) : (
            <>
              {selectedType && selectedCategory && systemDefinedFields.length > 0 && (
                  <>
                    <Grid container spacing={2}>
                      <Grid lg={onEmptySave ? 9 : 12}>
                        <Stack sx={{ width: '100%' }}>
                          <Grid container mt={2}>
                            <Grid xl={12} lg={12} sx={{ margin: '0 auto' }}>
                              <Card>
                                <CardContent sx={{ padding: 3, paddingBottom: '24px !important' }}>
                                  <Stack>
                                    <Typography variant='h6'>System Defined</Typography>
                                    <Typography variant='body2'>The system-defined fields containing essential location details</Typography>
                                  </Stack>
                                  <Grid mt={1} container spacing={2}>
                                    <Stack spacing={2} sx={{ width: '100%' }}>
                                      <Grid container spacing={3}>
                                        {/*<>{JSON.stringify(formikSystemDefined)}</>*/}
                                        {systemDefinedFields.map((field, index) => {
                                          const fieldName = field.name || '';
                                          const fieldLabel = field.label || '';
                                          return (
                                              <React.Fragment key={field.id || field.name || `system-field-${index}`}>
                                                {field.isSearchable ? (
                                                    <Grid xs={12} md={6} lg={4}>
                                                      <CustomApiSearchDropdown
                                                          apiEndpoint={`locations/types/fields/${field.id}/dropdown-values/search`}
                                                          searchParam='searchText'
                                                          label={field.label}
                                                          placeholder={field.hintText}
                                                          value={(formikSystemDefined.values as FormikValuesExtended)[fieldName]}
                                                          onChange={(value: ApiSearchOption | ApiSearchOption[] | null) => {
                                                            // Set the value in Formik for the specific field
                                                            formikSystemDefined.setFieldValue(fieldName, value, false);
                                                            handleFieldBlur(fieldLabel, value, index, false);
                                                          }}
                                                          onBlur={() => {
                                                            // Mark the field as touched when user leaves the dropdown
                                                            formikSystemDefined.setFieldTouched(fieldName, true);
                                                          }}
                                                          onInputChange={value => {
                                                            setSearchInputValue(value);
                                                          }}
                                                          defaultOptions={field.options?.map(option => ({
                                                            id: option.id,
                                                            label: option.name,
                                                            value: option.id,
                                                          }))}
                                                          minSearchLength={2}
                                                          debounceMs={500}
                                                          maxResults={20}
                                                          onError={error => console.error('Search error:', error)}
                                                          error={
                                                              !!(formikSystemDefined.touched as FormikValuesExtended)[fieldName] &&
                                                              !!(formikSystemDefined.errors as FormikValuesExtended)[fieldName]
                                                          }
                                                          required={field.required}
                                                          helperText={field.hintText}
                                                          showSearchIcon={true}
                                                          transformResponse={transformDropdownResponse}
                                                      />
                                                    </Grid>
                                                ) : (
                                                    <CustomEditableInputFields
                                                        id={field.id}
                                                        isSystemDefined={true}
                                                        locationFieldTemplateId={field.locationFieldTemplateId}
                                                        loadingState={false}
                                                        maxValue={field?.maxValue}
                                                        minValue={field?.minValue}
                                                        key={index}
                                                        inputLabel={fieldLabel}
                                                        value={(formikSystemDefined.values as FormikValuesExtended)[fieldName]}
                                                        inputFieldName={field.name}
                                                        required={field.required}
                                                        maxLength={field.maxLength}
                                                        isMaxLength={!!field.maxLength}
                                                        validationPattern={field?.validationPattern}
                                                        fileExtension={field?.fileExtension}
                                                        maxFileSize={field?.fileSize}
                                                        readOnly={true}
                                                        gridWidthLG={4}
                                                        gridWidthMD={6}
                                                        gridWidthXS={12}
                                                        onEnterPress={handleEnterPress(
                                                            fieldLabel,
                                                            (formikSystemDefined.values as FormikValuesExtended)[fieldName],
                                                            index,
                                                            false
                                                        )}
                                                        onChange={event => {
                                                          formikSystemDefined.handleChange(event);
                                                          handleFieldBlur(fieldLabel, event.target.value, index, false);
                                                        }}
                                                        onBlur={formikSystemDefined.handleBlur}
                                                        error={(formikSystemDefined.touched as FormikValuesExtended)[fieldName]}
                                                        options={field?.options} // Add this line to pass options
                                                        freeSolo={field?.freeSolo} // Optional: Add this line to allow free input
                                                        helperText={field?.hintText}
                                                        onInputChange={field?.freeSolo ? handleInputChange : undefined}
                                                        onClearInput={field?.freeSolo ? handleClearInput : undefined}
                                                        type={field.type}
                                                        typeId={field?.typeId}
                                                    />
                                                )}
                                              </React.Fragment>
                                          );
                                        })}
                                      </Grid>
                                    </Stack>
                                  </Grid>
                                </CardContent>
                              </Card>
                            </Grid>
                          </Grid>
                        </Stack>
                        {/* Render user-defined sections */}

                        {userDefinedSections.map((section, sectionIndex) => {
                          const instanceGroups = instanceGroupsBySection.get(section.id!);

                          if (!instanceGroups || instanceGroups.size === 0) return null;

                          const instances = Array.from(instanceGroups.keys()).sort((a, b) => a - b);

                          return (
                              <React.Fragment key={section.id}>
                                {instances.map((instanceNumber, instanceIndex) => {
                                  const instanceFields = instanceGroups.get(instanceNumber) || [];
                                  const isFirstInstance = instanceNumber === 1;

                                  return (
                                      <Grid container mt={2} key={`${section.id}-instance-${instanceNumber}`}>
                                        <Grid xl={12} lg={12} sx={{ margin: '0 auto' }}>
                                          <Card>
                                            <CardContent
                                                sx={{
                                                  padding: 3,
                                                  paddingBottom: '24px !important',
                                                }}
                                            >
                                              <Stack>
                                                <Typography variant='h6'>
                                                  {section.displayName || section.sectionName}
                                                  {instanceNumber > 1 && ` - Instance ${instanceNumber}`}
                                                  {section.isRepeatable && isFirstInstance ? (
                                                      <IconButton onClick={() => createSectionInstance(section.id!, section)} aria-label='add section' size='small'>
                                                        <AddCircleOutlineOutlinedIcon fontSize='inherit' />
                                                      </IconButton>
                                                  ) : null}
                                                </Typography>

                                                <Typography variant='body2'>
                                                  {section.description || 'Customized location details based on specific requirements'}
                                                </Typography>
                                              </Stack>
                                              <Grid mt={1} container spacing={2}>
                                                <Stack width='100%'>
                                                  <Grid xs={12} md={12}>
                                                    <Stack spacing={2}>
                                                      <Grid container spacing={3}>
                                                        {instanceFields.map((field, fieldIndex) => {
                                                          const fieldName = field.name || '';
                                                          const fieldLabel = field.label || '';
                                                          // Calculate the global index for this field
                                                          const globalIndex = userDefinedFields.findIndex(
                                                              f => f.name === field.name && f.instanceNumber === field.instanceNumber
                                                          );

                                                          return (
                                                              <React.Fragment key={`${section.id}-${field.id}-instance-${instanceNumber}-${fieldIndex}`}>
                                                                <CustomEditableInputFields
                                                                    loadingState={false}
                                                                    id={field.id}
                                                                    locationFieldTemplateId={field.locationFieldTemplateId}
                                                                    maxValue={field?.maxValue}
                                                                    minValue={field?.minValue}
                                                                    key={`${section.id}-${field.id}-instance-${instanceNumber}`}
                                                                    inputLabel={fieldLabel}
                                                                    value={(formikUserDefined.values as FormikValuesExtended)[fieldName]}
                                                                    inputFieldName={field.name}
                                                                    required={field.required}
                                                                    readOnly={true}
                                                                    gridWidthLG={4}
                                                                    gridWidthMD={6}
                                                                    gridWidthXS={12}
                                                                    onEnterPress={handleEnterPress(
                                                                        fieldLabel,
                                                                        (formikUserDefined.values as FormikValuesExtended)[fieldName],
                                                                        globalIndex,
                                                                        true
                                                                    )}
                                                                    onChange={event => {
                                                                      formikUserDefined.handleChange(event);
                                                                      handleFieldBlur(fieldLabel, event.target.value, globalIndex, true);
                                                                    }}
                                                                    onBlur={formikUserDefined.handleBlur}
                                                                    error={(formikUserDefined.touched as FormikValuesExtended)[fieldName]}
                                                                    options={field.options}
                                                                    maxLength={field.maxLength}
                                                                    isMaxLength={!!field.maxLength}
                                                                    validationPattern={field?.validationPattern}
                                                                    type={field.type}
                                                                    typeId={field?.typeId}
                                                                    fileExtension={field?.fileExtension}
                                                                    maxFileSize={field?.fileSize}
                                                                />
                                                              </React.Fragment>
                                                          );
                                                        })}
                                                      </Grid>
                                                    </Stack>
                                                  </Grid>
                                                </Stack>
                                              </Grid>
                                            </CardContent>
                                          </Card>
                                        </Grid>
                                      </Grid>
                                  );
                                })}
                              </React.Fragment>
                          );
                        })}
                      </Grid>

                      {onEmptySave && (
                          <Grid lg={3}>
                            <Card
                                sx={{
                                  width: '100%',
                                  height: 'calc(100% - 16px)',
                                  backgroundColor: theme => (theme.palette.mode === 'dark' ? theme.palette.neutral[800] : '#FFF8E8'),
                                  marginTop: 2,
                                }}
                            >
                              <CardContent sx={{ padding: 3 }}>
                                <Stack gap={3}>
                                  <Stack gap={1}>
                                    <SvgIcon sx={{ height: '54px', width: '66px', color: '#FF4242' }}>
                                      <FontAwesomeIcon icon={faTriangleExclamation} />
                                    </SvgIcon>
                                    <Stack>
                                      <Typography variant='h6' color={'#F04438'}>
                                        Required Data / Corrupt Data
                                      </Typography>
                                      <Typography
                                          variant='body2'
                                          sx={{
                                            color: theme => (theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black),
                                          }}
                                      >
                                        Please check all mandatory fields are filled and fields have correct data.
                                      </Typography>
                                      <Typography variant='body2' sx={{ mt: '5px' }}>
                                        Missing data:
                                      </Typography>
                                    </Stack>
                                  </Stack>
                                  <Scrollbar
                                      sx={{
                                        maxHeight: 'calc(100dvh - 400px)',
                                        overflowX: 'hidden',
                                      }}
                                      autoHide={true}
                                  >
                                    <Stack gap={1.5}>
                                      {emptyFields.map(field => (
                                          // <CustomRouterLink key={field} href={`#${field}`}>
                                          <Stack key={field} direction='row' gap={1} justifyItems='center' alignItems='center'>
                                            <Typography
                                                variant='body1'
                                                sx={{
                                                  //fontWeight: filledFields.includes(field) ? 300 : 500,
                                                  fontWeight: 500,
                                                  textDecoration: 'none !important',
                                                  color: theme => (theme.palette.mode === 'dark' ? theme.palette.neutral[200] : theme.palette.common.black),
                                                  '& .MuiTypography-root': { textDecoration: 'none !important' },
                                                }}
                                            >
                                              {' '}
                                              {field}
                                            </Typography>
                                          </Stack>
                                          // </CustomRouterLink>
                                      ))}
                                      {emptyUserDefinedFields.map((fieldInfo, index) => {
                                        const displayText = fieldInfo.sectionName
                                            ? `${fieldInfo.label} (${fieldInfo.sectionName}${fieldInfo.instanceNumber && fieldInfo.instanceNumber > 1 ? ` - Instance ${fieldInfo.instanceNumber}` : ''})`
                                            : fieldInfo.label;

                                        return (
                                            // <CustomRouterLink key={`${fieldInfo.label}-${index}`} href={`#${fieldInfo.label}`}>
                                            <Stack key={`${fieldInfo.label}-${index}`} direction='row' gap={1} justifyItems='center' alignItems='center'>
                                              <Typography
                                                  variant='body1'
                                                  sx={{
                                                    fontWeight: 500,
                                                    textDecoration: 'none !important',
                                                    color: theme => (theme.palette.mode === 'dark' ? theme.palette.neutral[200] : theme.palette.common.black),
                                                    '& .MuiTypography-root': { textDecoration: 'none !important' },
                                                  }}
                                              >
                                                {' '}
                                                {displayText}
                                              </Typography>
                                            </Stack>
                                            // </CustomRouterLink>
                                        );
                                      })}
                                    </Stack>
                                  </Scrollbar>
                                  <Stack direction='row' justifyContent='space-between' alignItems='center'>
                                    <Box
                                        sx={{
                                          cursor: 'pointer',
                                          color: theme => (theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black),
                                        }}
                                    >
                                      <Stack direction='row' gap={0} justifyContent='center' alignItems='center'>
                                        <IconButton>
                                          <FontAwesomeIcon icon={faChevronLeft} fontSize='18px' />
                                        </IconButton>
                                        <Typography
                                            variant='caption'
                                            sx={{
                                              color: theme => (theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black),
                                            }}
                                        >
                                          Previous
                                        </Typography>
                                      </Stack>
                                    </Box>
                                    <Box
                                        sx={{
                                          cursor: 'pointer',
                                          color: theme => (theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black),
                                        }}
                                    >
                                      <Stack direction='row' gap={0} justifyContent='center' alignItems='center'>
                                        <Typography
                                            variant='caption'
                                            sx={{
                                              color: theme => (theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black),
                                            }}
                                        >
                                          Next
                                        </Typography>
                                        <IconButton>
                                          <FontAwesomeIcon icon={faChevronRight} fontSize='18px' />
                                        </IconButton>
                                      </Stack>
                                    </Box>
                                  </Stack>
                                </Stack>
                              </CardContent>
                            </Card>
                          </Grid>
                      )}
                    </Grid>
                    {/* Sticky action bar pinned to the viewport bottom so Create/Cancel
                  buttons stay visible while scrolling long forms */}
                    <Grid
                        container
                        mt={1}
                        pt={1}
                        pb={2}
                        xl={12}
                        lg={12}
                        sx={{
                          margin: '8px auto',
                          position: 'sticky',
                          bottom: 0,
                          // width: '100%',
                          backgroundColor: theme => (theme.palette.mode === 'dark' ? '#0B0F19' : 'neutral.50'),
                          zIndex: 1,
                          // Negative margin compensates for CardContent padding so the
                          // bar stretches flush to the page edge
                          marginBottom: '-24px',
                        }}
                    >
                      <Stack mb={1} display='flex' direction='row' width='100%' spacing={2} justifyContent='flex-end'>
                        <Button
                            variant='text'
                            color='inherit'
                            onClick={() => {
                              resetPageData();
                            }}
                        >
                          Discard
                        </Button>

                        <Button
                            variant='text'
                            color='inherit'
                            onClick={() => {
                              setCancelDialogOpen(true);
                            }}
                        >
                          Cancel
                        </Button>
                        <Button
                            type='submit'
                            variant='contained'
                            disabled={isLoadingCreation}
                            onClick={() => {
                              handleCreate();
                              // setDialogOpen(true);
                            }}
                            startIcon={isLoadingCreation ? <CircularProgress size={20} color='inherit' /> : null}
                        >
                          {isLoadingCreation ? 'Creating...' : 'Create'}
                        </Button>
                      </Stack>
                    </Grid>

                    <CustomDialog
                        isOpen={isDialogOpen}
                        onClose={handleDialogClose}
                        icon={faLocationCheck}
                        iconBackgroundColor='#16B364'
                        title='Success'
                        content='The location has been successfully created.'
                        button1Text='Create Another Location'
                        button2Text='OK'
                        Button1={handleCreateAnother}
                        Button2={handleOnOK}
                    />
                    <CustomDialog
                        isOpen={isCancelDialogOpen}
                        onClose={handleDialogClose}
                        icon={faTriangleExclamation}
                        iconBackgroundColor='#f79009'
                        title='Discard'
                        content='Are you sure you want to discard this location creation? All entered information will be lost.'
                        button1Text='No'
                        button2Text='Yes'
                        Button1={handleDialogClose}
                        Button2={handleYesOnCancel}
                    />
                    {/**
                     * SOFT LOCK - TEMPLATE CHANGE CONFIRMATION DIALOG
                     *
                     * Purpose: Shows appropriate warning/info dialog based on lock state when user attempts
                     * to change Location Type or Category.
                     *
                     * Soft-locked Dialog (Info):
                     * - Blue icon, info message
                     * - Explains field configuration will clear
                     * - No data loss (no data entered yet)
                     *
                     * Hard-locked Dialog (Warning):
                     * - Orange warning icon
                     * - Shows list of fields with data (≤5 fields) or count (>5 fields)
                     * - Strong warning about data loss
                     * - Destructive action button
                     *
                     * Testing Scenarios:
                     * A. SOFT-LOCKED:
                     *    1. Select Category (no data) → change Type → verify info dialog appears
                     *    2. Verify dialog shows correct message about field configuration
                     *    3. Click "Cancel" → verify dialog closes, template unchanged
                     *    4. Click "Change Template" → verify data clears, new template loads
                     *
                     * B. HARD-LOCKED:
                     *    1. Enter data in 3 fields → change Type → verify warning dialog
                     *    2. Verify dialog lists all 3 fields with their values
                     *    3. Enter data in 10+ fields → verify shows count instead of list
                     *    4. Click "Keep Current Template" → verify data preserved
                     *    5. Click "Clear Data & Change Template" → verify data cleared, template changed
                     *    6. Verify dialog icon and colors are correct (orange for warning)
                     *
                     * C. EDGE CASES:
                     *    1. Rapid template switching → verify dialogs handle correctly
                     *    2. Change Type when Category has single option → verify auto-selection
                     *    3. Network error during change → verify error handling
                     *    4. Dialog keyboard navigation (Enter, Escape) → verify works
                     */}
                    {isChangeTemplateDialogOpen && (
                        <CustomDialog
                            isOpen={isChangeTemplateDialogOpen}
                            onClose={handleTemplateChangeCancel}
                            icon={lockState === 'hard-locked' ? faTriangleExclamation : undefined}
                            iconBackgroundColor={lockState === 'hard-locked' ? '#f79009' : '#1976d2'}
                            title={lockState === 'hard-locked' ? 'Warning: Data Will Be Lost' : 'Change Location Template?'}
                            content={
                              lockState === 'hard-locked'
                                  ? (() => {
                                    const fieldsWithData = getFieldsWithData();
                                    const fieldsList =
                                        fieldsWithData.length <= 5
                                            ? fieldsWithData.map(f => `• ${f.label}: "${f.value}"`).join('\n')
                                            : `${fieldsWithData.length} fields with data will be cleared.`;
                                    return `Changing the location type or category will clear all entered data. This action cannot be undone.\n\n${fieldsList}`;
                                  })()
                                  : "Changing the location type or category will clear the field configuration. You haven't entered any data yet, so no information will be lost. Do you want to continue?"
                            }
                            button1Text={lockState === 'hard-locked' ? 'Keep Current Template' : 'Cancel'}
                            button2Text={lockState === 'hard-locked' ? 'Clear Data & Change Template' : 'Change Template'}
                            Button1={handleTemplateChangeCancel}
                            Button2={handleTemplateChangeConfirm}
                        />
                    )}
                  </>
              )}
            </>
        )}
      </>
  );
};

export default Page;
