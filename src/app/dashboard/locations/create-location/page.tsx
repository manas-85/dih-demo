z'use client';
import {ulid} from 'ulid';
import React, {useCallback, useEffect, useState, useRef, RefObject} from 'react';
import * as Yup from 'yup';
import {useFormik, FormikHelpers, FormikValues} from 'formik';
import {useRouter} from 'src/lib/hooks/use-router';
import {useMounted} from 'src/lib/hooks/use-mounted';
import {useUI} from 'src/lib/hooks/use-ui';
import Grid from '@mui/material/Unstable_Grid2';
import {DatePicker} from '@mui/x-date-pickers/DatePicker/DatePicker';
import {paths} from 'src/paths';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import {RouterLink} from 'src/components/router-link';
import {UiContextType} from 'src/providers/ui';
import type {File} from 'src/components/file-dropzone';
import {FileDropzone} from 'src/components/file-dropzone';
import {
    faLocationCheck,
    faTriangleExclamation,
    faSearch,
    faTimes,
    faChevronLeft,
    faChevronRight,
} from '@fortawesome/pro-light-svg-icons';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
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
import toast from 'react-hot-toast';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import {Scrollbar} from 'src/components/scrollbar';
import {CustomRouterLink} from 'src/custom-components/reusable-functions/functions';
import {useLoadingDelay} from 'src/custom-hooks/useLoadingDelay';
import {useTheme} from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import {CustomEditableInputFields} from 'src/custom-components/custom-input-fields/custom-editable-input-fields';
import {alpha} from '@mui/system/colorManipulator';
import {locationsApi} from 'src/app/api/locations';
import {
    LocationType,
    LocationTypeCategory,
    CategoryConfigurationDTO,
    FieldsMapper,
    Field,
    Section,
    CreateLocationRequest,
    CreateLocationResponse,
    EmptyFieldInfo,
    FieldsMapperWithInstance,
    MediaFile,
} from '@/types/location-types';
import {LocationTypeAPI} from 'src/app/api/locations/types';
import AddIcon from '@mui/icons-material/Add';

import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import { HttpStatusCode } from 'axios';
import { FieldType } from '@/types/field-types';
import { ApiSearchOption, CustomApiSearchDropdown } from '@/custom-components/custom-api-search-dropdown';
import { FireplaceRounded } from '@mui/icons-material';

// Initial values for the system defined fields
const systemDefinedInitialValues = {
    locationID: '',
    latitude: null,
    longitude: null,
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
    submit: null,
};

type FieldRefs = {
    locationID: RefObject<HTMLInputElement>;
    latitude: RefObject<HTMLInputElement>;
    longitude: RefObject<HTMLInputElement>;
};

const userDefinedValidationSchema = Yup.object({
    siteAccessCombo: Yup.string().max(500),
    siteDrivingDirections: Yup.string().max(500),
    rfProposedRadHeight: Yup.string().max(500),
    CoUtilityCompanyName: Yup.string().max(500),
    NdUtilityAccountNumber: Yup.string().max(500),
    NdUtilityPhone: Yup.string().max(500),
    CoZoningJurisdiction: Yup.string().max(500),
    CoZoningNotes: Yup.string().max(500),
});

interface FormikValuesExtended extends FormikValues {
    [key: string]: any;
}

const Page = () => {
    const isMounted = useMounted();
    const {setComponent} = useUI<UiContextType>();
    const loading = useLoadingDelay();
    const {showSnackbar} = useUI();
    const router = useRouter();
    const theme = useTheme();
    const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
    const locationIDRef = useRef<HTMLInputElement>(null);
    const latitudeRef = useRef<HTMLInputElement>(null);
    const longitudeRef = useRef<HTMLInputElement>(null);
    const [isDialogOpen, setDialogOpen] = React.useState(false);
    const [isCancelDialogOpen, setCancelDialogOpen] = React.useState(false);
    const [selectedCity, setSelectedCity] = useState<string[]>([]);
    const [selectedAssignee, setSelectedAssignee] = useState<string[]>([]);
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
    const hasEmptyFields = emptyFields.length > 0 || emptyUserDefinedFields.length > 0;
    console.log('hasEmptyFields', hasEmptyFields);

    const [systemDefinedFields, setSystemDefinedFields] = useState<FieldsMapper[]>([]);

    const [userDefinedFields, setUserDefinedFields] = useState<FieldsMapperWithInstance[]>([]);
    const [userDefinedSections, setUserDefinedSections] = useState<Section[]>([]);
    const [newLocationId, setNewLocationId] = useState<string | null>(null);
    const [newLocationCode, setNewLocationCode] = useState<string | null>(null);
    const [isLoadingCreation, setIsLoadingCreation] = useState<boolean>(false);

    // Track section instances: { sectionId: number of instances }
    const [sectionInstances, setSectionInstances] = useState<{ [sectionId: string]: number }>({});

    // const [userDefinedFields, setUserDefinedFields] = useState([]);

    const handleCreateAnother = () => {
        handleDialogClose();
        window.location.reload();
    };

    // Function to refresh/reset the page data
    const resetPageData = () => {
        window.location.reload();
    };

    const handleTypeChange = (_event: any, newValue: LocationType | null) => {
        setSelectedType(newValue);
        // Clear category when type changes
        setSelectedCategory(null);
    };

    const handleCategoryChange = (_event: any, newValue: LocationTypeCategory | null) => {
        setSelectedCategory(newValue);
    };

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
    const setAllFieldsTouched = (fields: any, formikInstance: any) => {
        const touchedFields = fields.reduce(
            (acc: any, field: any) => ({
                ...acc,
                [field.name]: true,
            }),
            {},
        );
        formikInstance.setTouched(touchedFields);
    };
    const handleFieldFilled = (label: string, isUserDefined: boolean) => {
        if (isUserDefined) {
            setEmptyUserDefinedFields(prevEmptyFields => prevEmptyFields.filter(field => field.label !== label));
            setFilledUserDefinedFields(prevFilledFields => [...prevFilledFields, label]);
        } else {
            setEmptyFields(prevEmptyFields => prevEmptyFields.filter(field => field !== label));
            setFilledFields(prevFilledFields => [...prevFilledFields, label]);
        }
    };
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

                    setTimeout(() => {
                        const nextFieldInput = document.getElementsByName(nextEmptyFieldName)[0];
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

    // Mapper function to transform form data to API payload format
    const mapFormDataToPayload = () => {
        const sections = userDefinedSections.map(section => {
            // Get all fields for this section
            const sectionFields = userDefinedFields.filter(field => field.sectionId === section.id);

            // Group fields by instance number
            const instanceGroups: { [instanceNumber: number]: FieldsMapperWithInstance[] } = {};
            sectionFields.forEach(field => {
                const instanceNum = field.instanceNumber || 1;
                if (!instanceGroups[instanceNum]) {
                    instanceGroups[instanceNum] = [];
                }
                instanceGroups[instanceNum].push(field);
            });

            debugger;
            // Create instances array
            const instances = Object.keys(instanceGroups)
                .map(Number)
                .sort((a, b) => a - b)
                .map(instanceNumber => {
                    const instanceFields = instanceGroups[instanceNumber];

                    // Map fields for this instance
                    const fields = instanceFields.map(field => {
                        const fieldValue = (formikUserDefined.values as FormikValuesExtended)[field.name];

                        // Determine if this is a dropdown field
                        const isDropdownField = field.options && field.options.length > 0;
                        const isMediaField = field.typeId == FieldType.Document || field.typeId == FieldType.Picture;

                        debugger;
                        return {
                            locationFieldTemplateId: field.locationFieldTemplateId,
                            id: ulid(),
                            originalId: field.id,
                            value: isDropdownField || isMediaField ? null : fieldValue || null,
                            isNotApplicable: false,
                            dropdownValueIds: isDropdownField && fieldValue ? [fieldValue.id] : null,
                        };
                    });

                    return {
                        instanceNumber: instanceNumber,
                        id: ulid(),
                        instanceName: instanceNumber > 1 ? `Instance ${instanceNumber}` : null,
                        isNotApplicable: false,
                        fields: fields,
                    };
                });

            return {
                locationSectionTemplateId: section.id,
                id: ulid(),
                isNotApplicable: false,
                instances: instances,
            };
        });

        return {
            sections: sections,
            locationCode: '',
            locationTypeId: '',
            locationCategoryId: '',
            latitude: 0,
            longitude: 0,
            address: '',
            regionId: null,
            cityId: null,
            stateId: null,
            ownerId: null,
            managerId: null,
            attachment: null,
            statusId: null,
        };
    };

    // Helper function to create field lookup map for O(1) access
    const createFieldLookupMap = (fields: FieldsMapper[]) => {
        return fields.reduce(
            (map, field) => {
                map[field.name] = field;
                return map;
            },
            {} as Record<string, FieldsMapper>,
        );
    };

    // Helper function to extract error message from error object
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

    // Helper function to populate payload with system defined fields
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

        fieldMappings.forEach(({fieldName, payloadKey, transform}) => {
            const field = fieldMap[fieldName];
            const fieldValue = field?.value;

            // Always set the payload key, either with transformed value or null
            (payload as any)[payloadKey] = fieldValue !== undefined && fieldValue !== null && fieldValue !== '' ? transform(fieldValue) : null;
        });
    };

    const handleCreate = async () => {
        if (hasEmptyFields) {
            console.log('Some required fields are still empty.');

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
                .filter(x => x?.typeId === FieldType.Document || x?.typeId === FieldType.Picture)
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
                    x.id = null;
                    return true;
                }
                return false;
            });

            return filteredArray;
        };

        try {
            debugger;
            setIsLoadingCreation(true);

            // Create field lookup map for O(1) access instead of multiple array.find() calls
            const systemFieldMap = createFieldLookupMap(systemDefinedFields);

            const systemFieldMedia = createMediaLockup(systemDefinedFields);
            const userFieldMedia = createMediaLockup(userDefinedFields);

            let allFieldsMedia = [...systemFieldMedia, ...userFieldMedia];

            // Map form data to API payload format
            let payload: CreateLocationRequest = mapFormDataToPayload();

            // Update allFieldsMedia with matching field IDs from payload
            allFieldsMedia = allFieldsMedia.map(media => {
                // Search through all sections, instances, and fields in payload
                for (const section of payload?.sections) {
                    for (const instance of section?.instances) {
                        for (const field of instance?.fields) {
                            // Type assertion: field has id and originalId properties added dynamically in mapFormDataToPayload
                            const fieldWithIds = field as any;

                            // Check if locationFieldTemplateId and locationFieldResponseId match
                            if (media.locationFieldTemplateId == fieldWithIds.locationFieldTemplateId && media.locationFieldResponseId == fieldWithIds.originalId) {
                                // Update locationFieldResponseId with the new field id
                                return {
                                    ...media,
                                    locationFieldResponseId: fieldWithIds.id,
                                };
                            }
                        }
                    }
                }
                // Return original media if no match found
                return media;
            });

            // Populate system defined fields efficiently
            populateSystemDefinedPayload(payload, systemFieldMap);

            // Set category and type IDs
            payload.locationCategoryId = selectedCategory.id;
            payload.locationTypeId = selectedType.id;

            payload.locationMedia = allFieldsMedia;

            console.log('Mapped payload:', JSON.stringify(payload, null, 2));

            const locationCreationResponse = (await locationsApi.createLocation(payload)) as CreateLocationResponse;
            setNewLocationId(locationCreationResponse.id ?? '');
            setNewLocationCode(locationCreationResponse.locationCode ?? '');
            setDialogOpen(true);
        } catch (error) {
            console.info(error);
            const statusCode = error?.status;
            const errorMessage = extractErrorMessage(error);

            if (statusCode == HttpStatusCode.BadRequest) {
                console.log(error);
                showSnackbar('error', errorMessage);
            } else {
                showSnackbar('warning', errorMessage);
            }
        } finally {
            setIsLoadingCreation(false);
        }

        console.log('All required fields are filled. Proceeding to save.');
    };

    const onSubmit = async (values: any, helpers: FormikHelpers<any>) => {
        return;
    };

    const formikSystemDefined = useFormik({
        initialValues: systemDefinedInitialValues,
        validationSchema: systemDefinedValidationSchema,
        onSubmit,
    });

    const formikUserDefined = useFormik({
        initialValues: userDefinedInitialValues,
        onSubmit,
    });

    // Mapper function to transform Field[] to FieldsMapper[]
    const mapFieldsToFieldsMapper = (fields: Field[], instanceNumber?: number, instanceUlid?: string): FieldsMapperWithInstance[] => {
        debugger;
        return fields.map(field => ({
            id: instanceNumber ? instanceUlid : field.id,
            locationFieldTemplateId: field.id,
            label: field.fieldAlias || field.displayName || '',
            value: '', // Default empty value
            required: field.isRequired ?? false,
            isActive: field.isActive ?? false,
            name: field.fieldName || '',
            options: field.dropdownGroup?.values?.map((value, index) => ({
                id: value.id ? value.id : index,
                name: value.displayText || '',
            })),
            type: field.dataType?.displayName,
            fileExtension: field.dataType?.allowedMediaTypes ?? null,
            fileSize: field.dataType.maxFileSizeMB,
            fieldName: field.dataType?.fieldName,
            maxValue: field.dataType?.maxValue,
            minValue: field.dataType?.minValue,
            typeId: field.dataType?.id,
            maxLength: field.dataType?.maxLength,
            instanceNumber: instanceNumber,
            originalFieldId: field.id,
        }));
    };

    // Function to create a new instance of a section
    const createSectionInstance = (sectionId: string, section: Section) => {
        const currentInstanceCount = sectionInstances[sectionId] || 1;
        const newInstanceNumber = currentInstanceCount + 1;

        // Check repeat limit
        // if (section.repeatLimit && newInstanceNumber > section.repeatLimit) {
        //   showSnackbar('warning', `Maximum of ${section.repeatLimit} instances allowed for this section.`);
        //   return;
        // }

        // Check repeat limit
        // if (section.repeatLimit && newInstanceNumber > section.repeatLimit) {
        if (section.repeatLimit && newInstanceNumber > 10) {
            // showSnackbar('warning', `Maximum of ${section.repeatLimit} instances allowed for this section.`);
            showSnackbar('warning', `Maximum of 10 instances allowed for this section.`);
            return;
        }

        // Get the original fields for this section
        const sectionFields = section.fields?.filter(field => field.isActive) || [];
        const instanceId = ulid();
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

        console.log(`Created instance ${newInstanceNumber} for section ${section.displayName}`);
    };

    // Fetch location types on page load
    useEffect(() => {
        const fetchLocationTypes = async () => {
            try {
                setIsLoadingTypes(true);
                const types = await locationsApi.getAllLocationTypes();
                setLocationTypes(types);
            } catch (error) {
                console.error('Error fetching location types:', error);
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
                const configData = (await LocationTypeAPI.FetchCategoryConfigurationData(selectedCategory.id)) as CategoryConfigurationDTO;
                setCategoryConfiguration(configData);

                const systemDefinedSection = configData.sections.find(x => x.isSystemDefined == true);
                const systemDefinedFields = systemDefinedSection.fields;
                const visibleSystemDefinedFields = systemDefinedFields.filter(x => x.isActive == true);
                setSystemDefinedFields(mapFieldsToFieldsMapper(visibleSystemDefinedFields));
                const userDefinedSections = configData.sections.filter(x => x.isSystemDefined != true);

                // Process user-defined sections and their fields
                const allUserDefinedFields: FieldsMapperWithInstance[] = [];
                const initialSectionInstances: { [sectionId: string]: number } = {};

                userDefinedSections.forEach(section => {
                    if (section.isActive && section.fields) {
                        const sectionFields = section.fields.filter(field => field.isActive);
                        let copId = ulid();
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

                debugger;
                setUserDefinedSections(userDefinedSections);
                setUserDefinedFields(allUserDefinedFields);
                setSectionInstances(initialSectionInstances);

                console.log('Category configuration data:', configData);
                console.log('User defined sections:', userDefinedSections);
                console.log('All user defined fields:', allUserDefinedFields);
            } catch (error) {
                console.error('Error fetching category configuration:', error);
                showSnackbar('error', 'Failed to load category configuration');
            } finally {
                setIsLoadingConfiguration(false);
            }
        };

        fetchCategoryConfiguration();
    }, [selectedCategory]);

    useEffect(() => {
        if (isMounted()) {
            setComponent(
                <NavInfo
                    title={
                        <>
                            <Stack direction="row" gap={1}>
                                <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize="small"/>}>
                                    <Link color="text.primary" component={RouterLink}
                                          href={paths.dashboard.locations.index} variant="h2">
                                        Locations
                                    </Link>
                                    <Link
                                        color="text.primary"
                                        variant="h2"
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
                    subTitle="Provide the details below to create a location within the system"
                />,
            );
        }
        const emptySystemDefinedFields = systemDefinedFields
            .filter(field => {
                const formikValue = field.value;

                const isEmpty = formikValue === '' || formikValue === null || formikValue === undefined;
                const isOutOfRange = formikValue !== '' && formikValue !== null && formikValue !== undefined &&
                    typeof field.maxValue === 'number' && typeof field.minValue === 'number' &&
                    field.maxValue !== field.minValue &&
                    (formikValue > field.maxValue || formikValue < field.minValue);

                return (field.required && isEmpty) || isOutOfRange;
            })
            .map(field => field.label); // Map each filtered field to its label

        setEmptyFields(emptySystemDefinedFields);


        console.log('emptyLocationFields', emptySystemDefinedFields);
        


        const emptyUserFields = userDefinedFields
            .filter(field => {
                const formikValue = field.value;

                const isEmpty = formikValue === '' || formikValue === null || formikValue === undefined;
                const isOutOfRange = formikValue !== '' && formikValue !== null && formikValue !== undefined &&
                    typeof field.maxValue === 'number' && typeof field.minValue === 'number' &&
                    field.maxValue !== field.minValue &&
                    (formikValue > field.maxValue || formikValue < field.minValue);

                return (field.required && isEmpty) || isOutOfRange;
            }).map(field => ({
                label: field.label,
                sectionName: field.sectionName,
                instanceNumber: field.instanceNumber,
            }));


        setEmptyUserDefinedFields(emptyUserFields);
        console.log('emptyUserFields', emptyUserFields);
        if (hasEmptyFields && onEmptySave) {
            setOnEmptySave(true);
        } else {
            setOnEmptySave(false);
        }
    }, [isMounted, setComponent, hasEmptyFields, onEmptySave, systemDefinedFields, userDefinedFields]);

    return (
        <>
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
                <Grid xl={12} lg={12} xs={12} sx={{margin: '0 auto'}}>
                    <Card>
                        <CardContent sx={{padding: 3, paddingBottom: '24px !important'}}>
                            <Stack>
                                <Typography variant="h6">Select Location Template</Typography>
                                <Typography variant="body2">Select the desired location template to proceed with
                                    location
                                    creation</Typography>
                            </Stack>
                            <Grid mt={1} container spacing={2}>
                                <Stack width="100%">
                                    <Grid xs={12} md={12}>
                                        <Stack spacing={2}>
                                            <Autocomplete
                                                id="types"
                                                fullWidth
                                                loading={isLoadingTypes}
                                                disabled={!!selectedCategory}
                                                options={locationTypes}
                                                getOptionLabel={option => option.name}
                                                onChange={handleTypeChange}
                                                value={selectedType}
                                                filterSelectedOptions
                                                sx={{
                                                    '& .MuiFilledInput-root': {
                                                        pt: 1,
                                                        pb: 0,
                                                    },
                                                    '& .MuiInputBase-input': {marginTop: '8px'},
                                                }}
                                                renderInput={params => <TextField {...params} fullWidth
                                                                                  label="Location Type"/>}
                                            />

                                            <Autocomplete
                                                id="categories"
                                                fullWidth
                                                loading={isLoadingConfiguration}
                                                disabled={!selectedType || !!selectedCategory}
                                                options={selectedType?.categories || []}
                                                getOptionLabel={option => option.name || ''}
                                                onChange={handleCategoryChange}
                                                value={selectedCategory}
                                                filterSelectedOptions
                                                sx={{
                                                    '& .MuiFilledInput-root': {
                                                        pt: 1,
                                                        pb: 0,
                                                    },
                                                    '& .MuiInputBase-input': {marginTop: '8px'},
                                                }}
                                                renderInput={params => <TextField {...params} fullWidth
                                                                                  label="Category"/>}
                                            />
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
                    <CircularProgress size={40}/>
                    <Typography variant="body2" color="text.secondary">
                        Please wait while we load the category configurations...
                    </Typography>
                </Box>
            ) : (
                <>
                    {selectedType && selectedCategory && systemDefinedFields.length > 0 && (
                        <>
                            <Grid container spacing={2}>
                                <Grid lg={onEmptySave ? 9 : 12}>
                                    <Grid container mt={2}>
                                        <Grid xl={11} lg={12} sx={{margin: '0 auto'}}>
                                            <Card>
                                                <CardContent sx={{padding: 3, paddingBottom: '24px !important'}}>
                                                    <Stack>
                                                        <Typography variant="h6">System Defined</Typography>
                                                        <Typography variant="body2">The system-defined fields containing
                                                            essential location
                                                            details</Typography>
                                                    </Stack>
                                                    <Grid mt={1} container spacing={2}>
                                                        <Stack spacing={2}>
                                                            <Grid container spacing={3}>
                                                                {/*<>{JSON.stringify(formikSystemDefined)}</>*/}
                                                                {systemDefinedFields.map((field, index) => {
                                                                    return (
                                                                        <>
                                                                            <CustomEditableInputFields
                                                                                id={field.id}
                                                                                isSystemDefined={true}
                                                                                locationFieldTemplateId={field.locationFieldTemplateId}
                                                                                loadingState={false}
                                                                                maxValue={field?.maxValue}
                                                                                minValue={field?.minValue}
                                                                                key={index}
                                                                                inputLabel={field.label}
                                                                                value={(formikSystemDefined.values as FormikValuesExtended)[field.name]}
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
                                                                                    field.label,
                                                                                    (formikSystemDefined.values as FormikValuesExtended)[field.name],
                                                                                    index,
                                                                                    false,
                                                                                )}
                                                                                onChange={event => {
                                                                                    formikSystemDefined.handleChange(event);
                                                                                    handleFieldBlur(field.label, event.target.value, index, false);
                                                                                }}
                                                                                onBlur={formikSystemDefined.handleBlur}
                                                                                error={(formikSystemDefined.touched as FormikValuesExtended)[field.name]}
                                                                                options={field?.options} // Add this line to pass options
                                                                                freeSolo={field?.freeSolo} // Optional: Add this line to allow free input
                                                                                helperText={field?.hintText}
                                                                                onInputChange={field?.freeSolo ? handleInputChange : undefined}
                                                                                onClearInput={field?.freeSolo ? handleClearInput : undefined}
                                                                                type={field.type}
                                                                                typeId={field?.typeId}
                                                                            />
                                                                        </>
                                                                    );
                                                                })}
                                                            </Grid>
                                                        </Stack>
                                                    </Grid>
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                    </Grid>
                                    {/* Render user-defined sections */}

                                    {userDefinedSections.map((section, sectionIndex) => {
                                        const sectionFields = userDefinedFields.filter(field => field.sectionId === section.id);

                                        if (sectionFields.length === 0) return null;

                                        // Group fields by instance number
                                        const instanceGroups: {
                                            [instanceNumber: number]: FieldsMapperWithInstance[]
                                        } = {};
                                        sectionFields.forEach(field => {
                                            const instanceNum = field.instanceNumber || 1;
                                            if (!instanceGroups[instanceNum]) {
                                                instanceGroups[instanceNum] = [];
                                            }
                                            instanceGroups[instanceNum].push(field);
                                        });

                                        const instances = Object.keys(instanceGroups)
                                            .map(Number)
                                            .sort((a, b) => a - b);

                                        return (
                                            <React.Fragment key={section.id}>
                                                {instances.map((instanceNumber, instanceIndex) => {
                                                    const instanceFields = instanceGroups[instanceNumber];
                                                    const isFirstInstance = instanceNumber === 1;

                                                    return (
                                                        <Grid container mt={2}
                                                              key={`${section.id}-instance-${instanceNumber}`}>
                                                            <Grid xl={12} lg={12} sx={{margin: '0 auto'}}>
                                                                <Card>
                                                                    <CardContent sx={{
                                                                        padding: 3,
                                                                        paddingBottom: '24px !important'
                                                                    }}>
                                                                        <Stack>
                                                                            <Typography variant="h6">
                                                                                {section.displayName || section.sectionName}
                                                                                {instanceNumber > 1 && ` - Instance ${instanceNumber}`}
                                                                                {section.isRepeatable && isFirstInstance ? (
                                                                                    <IconButton
                                                                                        onClick={() => createSectionInstance(section.id!, section)}
                                                                                        aria-label="add section"
                                                                                        size="small">
                                                                                        <AddCircleOutlineOutlinedIcon
                                                                                            fontSize="inherit"/>
                                                                                    </IconButton>
                                                                                ) : null}
                                                                            </Typography>

                                                                            <Typography variant="body2">
                                                                                {section.description || 'Customized location details based on specific requirements'}
                                                                            </Typography>
                                                                        </Stack>
                                                                        <Grid mt={1} container spacing={2}>
                                                                            <Stack width="100%">
                                                                                <Grid xs={12} md={12}>
                                                                                    <Stack spacing={2}>
                                                                                        <Grid container spacing={3}>
                                                                                            {instanceFields.map((field, fieldIndex) => {
                                                                                                // Calculate the global index for this field
                                                                                                const globalIndex = userDefinedFields.findIndex(
                                                                                                    f => f.name === field.name && f.instanceNumber === field.instanceNumber,
                                                                                                );

                                                                                                return (
                                                                                                    <>
                                                                                                        
                                                                                                        <CustomEditableInputFields
                                                                                                            loadingState={false}
                                                                                                            id={field.id}
                                                                                                            locationFieldTemplateId={field.locationFieldTemplateId}
                                                                                                            maxValue={field?.maxValue}
                                                                                                            minValue={field?.minValue}
                                                                                                            key={`${section.id}-${field.id}-instance-${instanceNumber}`}
                                                                                                            inputLabel={field.label}
                                                                                                            value={(formikUserDefined.values as FormikValuesExtended)[field.name]}
                                                                                                            inputFieldName={field.name}
                                                                                                            required={field.required}
                                                                                                            readOnly={true}
                                                                                                            gridWidthLG={4}
                                                                                                            gridWidthMD={6}
                                                                                                            gridWidthXS={12}
                                                                                                            onEnterPress={handleEnterPress(
                                                                                                                field.label,
                                                                                                                (formikUserDefined.values as FormikValuesExtended)[field.name],
                                                                                                                globalIndex,
                                                                                                                true,
                                                                                                            )}
                                                                                                            onChange={event => {
                                                                                                                formikUserDefined.handleChange(event);
                                                                                                                handleFieldBlur(field.label, event.target.value, globalIndex, true);
                                                                                                            }}
                                                                                                            onBlur={formikUserDefined.handleBlur}
                                                                                                            error={(formikUserDefined.touched as FormikValuesExtended)[field.name]}
                                                                                                            options={field.options}
                                                                                                            maxLength={field.maxLength}
                                                                                                            isMaxLength={!!field.maxLength}
                                                                                                            validationPattern={field?.validationPattern}
                                                                                                            type={field.type}
                                                                                                            typeId={field?.typeId}
                                                                                                            fileExtension={field?.fileExtension}
                                                                                                            maxFileSize={field?.fileSize}
                                                                                                        />
                                                                                                    </>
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
                                            <CardContent sx={{padding: 3}}>
                                                <Stack gap={3}>
                                                    <Stack gap={1}>
                                                        <SvgIcon sx={{height: '54px', width: '66px', color: '#FF4242'}}>
                                                            <FontAwesomeIcon icon={faTriangleExclamation}/>
                                                        </SvgIcon>
                                                        <Stack>
                                                            <Typography variant="h6" color={'#F04438'}>
                                                                Required Data / Corrupt Data
                                                            </Typography>
                                                            <Typography
                                                                variant="body2"
                                                                sx={{
                                                                    color: theme => (theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black),
                                                                }}
                                                            >
                                                                Please check all mandatory fields are filled and fields
                                                                have correct data.
                                                            </Typography>
                                                            <Typography variant="body2" sx={{mt: '5px'}}>
                                                                Missing data:
                                                            </Typography>
                                                        </Stack>
                                                    </Stack>
                                                    <Scrollbar
                                                        sx={{
                                                            maxHeight: 'calc(100vh - 400px)',
                                                            overflowX: 'hidden',
                                                        }}
                                                        autoHide={true}
                                                    >
                                                        <Stack gap={1.5}>
                                                            {emptyFields.map(field => (
                                                                // <CustomRouterLink key={field} href={`#${field}`}>
                                                                <Stack key={field} direction="row" gap={1}
                                                                       justifyItems="center" alignItems="center">
                                                                    <Typography
                                                                        variant="body1"
                                                                        sx={{
                                                                            //fontWeight: filledFields.includes(field) ? 300 : 500,
                                                                            fontWeight: 500,
                                                                            textDecoration: 'none !important',
                                                                            color: theme => (theme.palette.mode === 'dark' ? theme.palette.neutral[200] : theme.palette.common.black),
                                                                            '& .MuiTypography-root': {textDecoration: 'none !important'},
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
                                                                    <Stack key={`${fieldInfo.label}-${index}`}
                                                                           direction="row" gap={1}
                                                                           justifyItems="center" alignItems="center">
                                                                        <Typography
                                                                            variant="body1"
                                                                            sx={{
                                                                                fontWeight: 500,
                                                                                textDecoration: 'none !important',
                                                                                color: theme => (theme.palette.mode === 'dark' ? theme.palette.neutral[200] : theme.palette.common.black),
                                                                                '& .MuiTypography-root': {textDecoration: 'none !important'},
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
                                                    <Stack direction="row" justifyContent="space-between"
                                                           alignItems="center">
                                                        <Box
                                                            sx={{
                                                                cursor: 'pointer',
                                                                color: theme => (theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black),
                                                            }}
                                                        >
                                                            <Stack direction="row" gap={0} justifyContent="center"
                                                                   alignItems="center">
                                                                <IconButton>
                                                                    <FontAwesomeIcon icon={faChevronLeft}
                                                                                     fontSize="18px"/>
                                                                </IconButton>
                                                                <Typography
                                                                    variant="caption"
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
                                                            <Stack direction="row" gap={0} justifyContent="center"
                                                                   alignItems="center">
                                                                <Typography
                                                                    variant="caption"
                                                                    sx={{
                                                                        color: theme => (theme.palette.mode === 'dark' ? theme.palette.text.secondary : theme.palette.common.black),
                                                                    }}
                                                                >
                                                                    Next
                                                                </Typography>
                                                                <IconButton>
                                                                    <FontAwesomeIcon icon={faChevronRight}
                                                                                     fontSize="18px"/>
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
                                    marginBottom: '-24px',
                                }}
                            >
                                <Stack mb={1} display="flex" direction="row" width="100%" spacing={2}
                                       justifyContent="flex-end">
                                    <Button
                                        variant="text"
                                        color="inherit"
                                        onClick={() => {
                                            resetPageData();
                                        }}
                                    >
                                        Discard
                                    </Button>

                                    <Button
                                        variant="text"
                                        color="inherit"
                                        onClick={() => {
                                            setCancelDialogOpen(true);
                                        }}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        disabled={isLoadingCreation}
                                        onClick={() => {
                                            handleCreate();
                                            // setDialogOpen(true);
                                        }}
                                        startIcon={isLoadingCreation ?
                                            <CircularProgress size={20} color="inherit"/> : null}
                                    >
                                        {isLoadingCreation ? 'Creating...' : 'Create'}
                                    </Button>
                                </Stack>
                            </Grid>

                            <CustomDialog
                                isOpen={isDialogOpen}
                                onClose={handleDialogClose}
                                icon={faLocationCheck}
                                iconBackgroundColor="#16B364"
                                title="Success"
                                content="The location has been successfully created."
                                button1Text="Create Another Location"
                                button2Text="OK"
                                Button1={handleCreateAnother}
                                Button2={handleOnOK}
                            />
                            <CustomDialog
                                isOpen={isCancelDialogOpen}
                                onClose={handleDialogClose}
                                icon={faTriangleExclamation}
                                iconBackgroundColor="#f79009"
                                title="Discard"
                                content="Are you sure you want to discard this location creation? All entered information will be lost."
                                button1Text="No"
                                button2Text="Yes"
                                Button1={handleDialogClose}
                                Button2={handleYesOnCancel}
                            />
                        </>
                    )}
                </>
            )}
        </>
    );
};

export default Page;
