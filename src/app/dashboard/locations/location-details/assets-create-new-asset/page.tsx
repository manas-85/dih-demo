'use client';

import React, { useCallback, useEffect, useState, useRef, RefObject } from 'react';
import * as Yup from 'yup';
import { useFormik, FormikHelpers, FormikValues } from 'formik';
import { useRouter } from 'src/hooks/use-router';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import Grid from '@mui/material/Unstable_Grid2';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { paths } from 'src/paths';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/contexts/ui';
import type { File } from 'src/components/file-dropzone';
import { FileDropzone } from 'src/components/file-dropzone';
import { alpha } from '@mui/system/colorManipulator';
import {
  faBadgeCheck,
  faChevronLeft,
  faChevronRight,
  faLocationCheck,
  faTriangleExclamation,
} from '@fortawesome/pro-light-svg-icons';
import {
  Autocomplete,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  Link,
  Stack,
  SvgIcon,
  TextField,
  Typography,
} from '@mui/material';
import toast from 'react-hot-toast';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomRouterLink } from 'src/custom-components/reusable-functions/functions';
import { CustomEditableInputFields } from 'src/custom-components/custom-input-fields/custom-editable-input-fields';

const Part = [
  {
    id: 0,
    name: 'BBU-4729',
  },
  {
    id: 1,
    name: 'BBU-5252',
  },
  {
    id: 2,
    name: 'GEN-47293',
  },
  {
    id: 3,
    name: 'PN-8375',
  },
  {
    id: 4,
    name: 'GEN-7447',
  },
  {
    id: 5,
    name: 'MM-38372',
  },
  {
    id: 6,
    name: 'NP-37362',
  },
  {
    id: 7,
    name: 'REC-4726',
  },
  {
    id: 8,
    name: 'RAU-48272',
  },
  {
    id: 9,
    name: 'BBU-5854',
  },
  {
    id: 10,
    name: 'GEN-41415',
  },
  {
    id: 11,
    name: 'PN-8744',
  },
  {
    id: 12,
    name: 'GEN-7488',
  },
  {
    id: 13,
    name: 'RAU-48272',
  },
  {
    id: 14,
    name: 'RAU-48273',
  },
  {
    id: 15,
    name: 'RAU-48274',
  },
];

const PartName = [
  {
    id: 0,
    name: 'Baseband Unit',
  },
  {
    id: 1,
    name: 'DuroMax',
  },
  {
    id: 2,
    name: 'RF Antenna',
  },
  {
    id: 3,
    name: 'Modem Unit',
  },
  {
    id: 4,
    name: 'NPU 2C',
  },
  {
    id: 5,
    name: 'Eltek Rectifier',
  },
  {
    id: 6,
    name: 'Radio Unit 38GHZ',
  },
  {
    id: 7,
    name: 'Radio Unit 40GHZ',
  },
  {
    id: 8,
    name: 'Radio Unit 85GHZ',
  },
];

const Project = [
  {
    id: 0,
    name: '5G RAN Deployment',
  },
  {
    id: 1,
    name: 'Capacity Enhancement',
  },
  {
    id: 2,
    name: 'Fiber Deployment',
  },
  {
    id: 3,
    name: 'Power System Upgrade',
  },
  {
    id: 4,
    name: 'Antenna Installation',
  },
  {
    id: 5,
    name: 'Asset Audit',
  },
  {
    id: 6,
    name: 'EV Charger Deployment',
  },
];

const Location = [
  {
    id: 0,
    name: 'MD100A',
  },
  {
    id: 1,
    name: 'CT100A',
  },
  {
    id: 2,
    name: 'VA100A',
  },
  {
    id: 3,
    name: 'PA102B',
  },
  {
    id: 4,
    name: 'OH102A',
  },
  {
    id: 5,
    name: 'NY100B',
  },
  {
    id: 6,
    name: 'NY08E',
  },
  {
    id: 7,
    name: 'MI104G',
  },
  {
    id: 8,
    name: 'IN04B',
  },
];

const Category = [
  {
    id: 0,
    name: 'Base Band Unit',
  },
  {
    id: 1,
    name: 'GSM',
  },
  {
    id: 2,
    name: 'Generator',
  },
  {
    id: 3,
    name: 'GSM Antenna',
  },
  {
    id: 4,
    name: 'Rectifier',
  },
  {
    id: 5,
    name: 'Microwave',
  },
  {
    id: 6,
    name: 'Remote Radio Unit',
  },
  {
    id: 7,
    name: 'Router',
  },
  {
    id: 8,
    name: 'Pandhandle',
  },
];

const Manufacturer = [
  {
    id: 0,
    name: 'Nokia',
  },
  {
    id: 1,
    name: 'Ericsson',
  },
  {
    id: 2,
    name: 'Perkins',
  },
  {
    id: 3,
    name: 'Eltek',
  },
  {
    id: 4,
    name: 'Excide',
  },
  {
    id: 5,
    name: 'EnerSys',
  },
];

const AssetLabel = [
  {
    id: 0,
    name: '222525',
  },
  {
    id: 1,
    name: '222525',
  },
  {
    id: 2,
    name: '855252',
  },
  {
    id: 3,
    name: '252155',
  },
  {
    id: 4,
    name: '352524',
  },
  {
    id: 5,
    name: '122455',
  },
  {
    id: 6,
    name: '352528',
  },
  {
    id: 7,
    name: '988554',
  },
  {
    id: 8,
    name: '988854',
  },
  {
    id: 9,
    name: '222527',
  },
  {
    id: 10,
    name: '855282',
  },
  {
    id: 11,
    name: '252177',
  },
  {
    id: 12,
    name: '352588',
  },
  {
    id: 13,
    name: '988854',
  },
  {
    id: 14,
    name: '988855',
  },
  {
    id: 15,
    name: '988856',
  },
  {
    id: 16,
    name: '222525',
  },
];

const Serialized = [
  {
    id: 0,
    name: 'Yes',
  },
  {
    id: 1,
    name: 'No',
  },
  {
    id: 2,
    name: 'Auto-generate',
  },
];

interface AssetCreationField {
  label: string;
  value: string;
  required?: boolean;
  name: string;
  hintText?: string;
  options?: string[]; // Optional property for fields with options
  maxLength?: number; // Optional property for fields with maxLength
}

// Initial values for the system defined fields
const assetCreationInitialValues = {
  project: '',
  location: '',
  category: '',
  partNumber: '',
  partName: '',
  serialized: '',
  serialNumber: '',
  manufacturer: '',
  assetLabel: '',
  description: '',
};

const assetCreationValidationSchema = Yup.object({
  project: Yup.string().required('Project is required').max(20),
  location: Yup.string().required('Location is required').max(20),
  category: Yup.string().required('Category is required').max(20),
  partNumber: Yup.string().required('Part Number is required').max(20),
  serialized: Yup.string().required('Serialized is required').max(20),
  serialNumber: Yup.string().required('Serial Number is required').max(20),
  manufacturer: Yup.string().required('manufacturer is required').max(20),
  assetLabel: Yup.string().required('Asset Label is required').max(20),
  description: Yup.string().max(500),
});

const otherDetailsInitialValues = {
  powerConsumption: '',
  capacity: '',
  currentTemperature: '',
};

const otherDetailsnValidationSchema = Yup.object({
  powerConsumption: Yup.string().required('Power Consumption is required').max(20),
  capacity: Yup.string().required('Capacity is required').max(20),
  currentTemperature: Yup.string().required('Current Temperature is required').max(20),
});

interface FormikValuesExtended extends FormikValues {
  [key: string]: any;
}

const Page = () => {
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const { showSnackbar } = useUI();
  const router = useRouter();
  const locationIDRef = useRef<HTMLInputElement>(null);
  const latitudeRef = useRef<HTMLInputElement>(null);
  const longitudeRef = useRef<HTMLInputElement>(null);
  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [isCancelDialogOpen, setCancelDialogOpen] = React.useState(false);
  const [selectedPart, setSelectedPart] = useState<string[]>([]);
  const [selectedSerialized, setSelectedSerialized] = useState<string[]>([]);
  const [selectedPartName, setSelectedPartName] = useState<string[]>([]);
  const [selectedProject, setSelectedProject] = useState<string[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string[]>([]);
  const [selectedFieldEngineer, setSelectedFieldEngineer] = useState<string[]>([]);
  const [selectedLocationType, setSelectedLocationType] = useState<string[]>([]);
  const [selectedLocationManager, setSelectedLocationManager] = useState<string[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<string[]>([]);
  const [selectedSiteStatus, setSelectedSiteStatus] = useState<string[]>([]);
  const [selectedStructureType, setSelectedStructureType] = useState<string[]>([]);
  const [selectedNDSSNPM, setSelectedNDSSNPM] = useState<string[]>([]);
  const [selectedCOACPowerSource, setSelectedCOACPowerSource] = useState<string[]>([]);
  const [selectedBHCFNBackhaulSolution, setSelectedBHCFNBackhaulSolution] = useState<string[]>([]);
  const [selectedPowerInverterInstalled, setSelectedPowerInverterInstalled] = useState<string[]>(
    []
  );
  const [selectedFireHazard, setSelectedFireHazard] = useState<string[]>([]);
  const [selectedAssignee, setSelectedAssignee] = useState<string[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState<string>('');
  const [files, setFiles] = useState<File[]>([]);

  const [emptyFields, setEmptyFields] = React.useState<string[]>([]);
  const [onEmptySave, setOnEmptySave] = useState<boolean>(false);
  const [filledFields, setFilledFields] = useState<string[]>([]);
  const [emptyOtherDetailsFields, setEmptyOtherDetailsFields] = useState<string[]>([]);
  const [filledOtherDetailFields, setFilledOtherDetailFields] = useState<string[]>([]);
  const hasEmptyFields = emptyFields.length > 0;
  const [assetCreationFields, setAssetCreationFields] = useState<AssetCreationField[]>([
    {
      label: 'Project',
      value: '',
      required: false,
      name: 'project',
      options: Project.map((type) => type.name),
    },
    {
      label: 'Location',
      value: '',
      required: true,
      name: 'location',
      options: Location.map((type) => type.name),
    },
    {
      label: 'Category',
      value: '',
      required: false,
      name: 'category',
      options: Category.map((type) => type.name),
    },
    {
      label: 'Part Number',
      value: '',
      required: false,
      name: 'partNumber',
      options: Part.map((type) => type.name),
    },
    {
      label: 'Part Name',
      value: '',
      required: false,
      name: 'partName',
      options: PartName.map((type) => type.name),
    },
    {
      label: 'Serialized',
      value: '',
      required: false,
      name: 'serialized',
      options: Serialized.map((type) => type.name),
    },
    {
      label: 'Serial Number',
      value: '',
      required: true,
      name: 'serialNumber',
    },
    {
      label: 'Manufacturer',
      value: '',
      required: false,
      name: 'manufacturer',
      options: Manufacturer.map((type) => type.name),
    },
    {
      label: 'Assets Label(s)',
      value: '',
      required: false,
      name: 'assetLabel',
      options: AssetLabel.map((type) => type.name),
    },
    {
      label: 'Description',
      value: '',
      required: false,
      name: 'description',
      maxLength: 500,
    },
  ]);

  const [otherDetailFields, setOtherDetailFields] = useState<AssetCreationField[]>([
    {
      label: 'Power Consumption',
      value: '',
      required: false,
      name: 'powerConsumption',
    },
    {
      label: 'Capacity',
      value: '',
      required: false,
      name: 'capacity',
    },
    {
      label: 'Current Temperature',
      value: '',
      required: false,
      name: 'currentTemperature',
    },
  ]);

  const handleCreateAnother = () => {
    handleDialogClose();
    window.location.reload();
  };

  const handleYesOnCancel = () => {
    // showSnackbar('error', 'User information has been discarded!');
    router.push(paths.dashboard.locations.locationAssets.index);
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
    router.push(paths.dashboard.locations.locationAssets.index);
  };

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
  const handleFieldFilled = (label: string, isOtherDetail: boolean) => {
    if (isOtherDetail) {
      setEmptyOtherDetailsFields((prevEmptyFields) =>
        prevEmptyFields.filter((field) => field !== label)
      );
      setFilledOtherDetailFields((prevFilledFields) => [...prevFilledFields, label]);
    } else {
      setEmptyFields((prevEmptyFields) => prevEmptyFields.filter((field) => field !== label));
      setFilledFields((prevFilledFields) => [...prevFilledFields, label]);
    }
  };
  const handleEnterPress =
    (label: string, value: any, index: number, isOtherDetail: boolean) =>
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        if (value) {
          handleFieldFilled(label, isOtherDetail);
          let fieldsArray = isOtherDetail ? otherDetailFields : assetCreationFields;
          if (isOtherDetail) {
            const updatedFields = [...otherDetailFields];

            updatedFields[index].value = value;
            setOtherDetailFields(updatedFields);
          } else {
            const updatedFields = [...assetCreationFields];
            updatedFields[index].value = value;
            setAssetCreationFields(updatedFields);
          }

          let nextEmptyIndex = fieldsArray.findIndex(
            (field, i) =>
              i > index &&
              (!field.value || (typeof field.value === 'string' && field.value.trim() === ''))
          );

          // If it's assetCreationFields and there's no next empty field in the current array,
          // look for the first empty field in otherDetailFields.
          if (nextEmptyIndex === -1 && !isOtherDetail) {
            fieldsArray = otherDetailFields;
            nextEmptyIndex = fieldsArray.findIndex(
              (field) => !field.value || field.value?.trim() === ''
            );
            isOtherDetail = true;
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
          if (isOtherDetail) {
            const updatedFields = [...otherDetailFields];

            updatedFields[index].value = value;
            setOtherDetailFields(updatedFields);
          } else {
            const updatedFields = [...assetCreationFields];
            updatedFields[index].value = value;
            setAssetCreationFields(updatedFields);
          }
          // If value does not exist, remove the last index from the filled fields array
          if (isOtherDetail) {
            setFilledOtherDetailFields((prevFilledFields) => {
              if (prevFilledFields.length > 0) {
                return prevFilledFields.slice(0, prevFilledFields.length - 1);
              }
              return prevFilledFields;
            });
          } else {
            setFilledFields((prevFilledFields) => {
              if (prevFilledFields.length > 0) {
                return prevFilledFields.slice(0, prevFilledFields.length - 1);
              }
              return prevFilledFields;
            });
          }
        }
      }
    };

  const handleFieldBlur = (label: string, value: any, index: number, isOtherDetail: boolean) => {
    if (value) {
      handleFieldFilled(label, isOtherDetail);
      if (isOtherDetail) {
        const updatedFields = [...otherDetailFields];

        updatedFields[index].value = value;
        setOtherDetailFields(updatedFields);
      } else {
        const updatedFields = [...assetCreationFields];
        updatedFields[index].value = value;
        setAssetCreationFields(updatedFields);
      }
    } else {
      // If value does not exist, set the updated array values
      if (isOtherDetail) {
        const updatedFields = [...otherDetailFields];

        updatedFields[index].value = value;
        setOtherDetailFields(updatedFields);
      } else {
        const updatedFields = [...assetCreationFields];
        updatedFields[index].value = value;
        setAssetCreationFields(updatedFields);
      }
      // If value does not exist, remove the last index from the filled fields array
      if (isOtherDetail) {
        setFilledOtherDetailFields((prevFilledFields) => {
          if (prevFilledFields.length > 0) {
            return prevFilledFields.slice(0, prevFilledFields.length - 1);
          }
          return prevFilledFields;
        });
      } else {
        setFilledFields((prevFilledFields) => {
          if (prevFilledFields.length > 0) {
            return prevFilledFields.slice(0, prevFilledFields.length - 1);
          }
          return prevFilledFields;
        });
      }
    }
  };

  const handleCreate = () => {
    if (hasEmptyFields) {
      console.log('Some required fields are still empty.');

      // Mark empty fields as touched to show validation errors
      setAllFieldsTouched(assetCreationFields, formikAssetCreation);
      setAllFieldsTouched(otherDetailFields, formikOtherDetails);

      setOnEmptySave(true);
    } else {
      setOnEmptySave(false);
      setDialogOpen(true);
      console.log('All required fields are filled. Proceeding to save.');
    }
  };

  const onSubmit = async (values: any, helpers: FormikHelpers<any>) => {
    if (!values.locationID || values.latitude === null || values.longitude === null) {
      if (!values.locationID) {
        locationIDRef.current?.focus();
      } else if (values.latitude === null) {
        latitudeRef.current?.focus();
      } else if (values.longitude === null) {
        longitudeRef.current?.focus();
      }
      return;
    }
    try {
      console.error('success');
      toast.success('Location Successfully Created');
      router.push(paths.dashboard.locations.index);
    } catch (err) {
      console.error('err');
      toast.error('Something went wrong!');
      helpers.setStatus({ success: false });
      helpers.setErrors({ submit: err.message });
      helpers.setSubmitting(false);
    }
  };

  const formikAssetCreation = useFormik({
    initialValues: assetCreationInitialValues,
    validationSchema: assetCreationValidationSchema,
    onSubmit,
  });

  const formikOtherDetails = useFormik({
    initialValues: otherDetailsInitialValues,
    validationSchema: otherDetailsnValidationSchema,
    onSubmit,
  });

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim() !== '') {
      e.preventDefault();

      if (selectedAssignee.length < 5 && !selectedAssignee.includes(inputValue.trim())) {
        setSelectedAssignee((prevAssignee) => [...prevAssignee, inputValue.trim()]);
        setInputValue('');
      }
    }
  };

  const handleDelete = (index: number) => {
    const newAssignee = [...selectedAssignee];
    newAssignee.splice(index, 1);
    setSelectedAssignee(newAssignee);
  };

  const handleFilesDrop = useCallback((newFiles: File[]): void => {
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
  }, []);

  const handleFileRemove = useCallback((file: File): void => {
    setFiles((prevFiles) => prevFiles.filter((_file) => _file.path !== file.path));
  }, []);

  const handleFilesRemoveAll = useCallback((): void => {
    setFiles([]);
  }, []);

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                justifyItems="center"
                alignItems="center"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.locations.index}
                    variant="h2"
                  >
                    Locations
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    component={RouterLink}
                    href={paths.dashboard.locations.summary.index}
                  >
                    FL04A
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    component={RouterLink}
                    href={paths.dashboard.locations.locationAssets.index}
                  >
                    Assets
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 500,
                    }}
                  >
                    Create Asset
                  </Link>
                </Breadcrumbs>
              </Stack>
            </>
          }
          showProjectInfo={true}
          subTitle="Provide the details below to create a location Asset within the location"
        />
      );
    }
    const emptyAssetCreationFields = assetCreationFields
      .filter(
        (field) =>
          (field.value === '' || field.value === null || field.value === undefined) &&
          field.required
      ) // Filter based on both conditions
      .map((field) => field.label); // Map each filtered field to its label

    setEmptyFields(emptyAssetCreationFields);
    console.log('emptyAssetCreationFields', emptyAssetCreationFields);
    const emptyOtherDetailFields = otherDetailFields
      .filter(
        (field) =>
          (field.value === '' || field.value === null || field.value === undefined) &&
          field.required
      )
      .map((field) => field.label);
    setEmptyOtherDetailsFields(emptyOtherDetailFields);
    console.log('emptyOtherDetailFields', emptyOtherDetailFields);
    if (hasEmptyFields && onEmptySave) {
      setOnEmptySave(true);
    } else {
      setOnEmptySave(false);
    }
  }, [
    isMounted,
    setComponent,
    hasEmptyFields,
    onEmptySave,
    assetCreationFields,
    otherDetailFields,
  ]);

  return (
    <>
      <Box
        sx={(theme) => ({
          borderBottom: 1,
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          backdropFilter: 'blur(6px)',
          backgroundColor: (theme) => alpha(theme.palette.background.default, 0.8),
          position: 'sticky',
          paddingTop: '8px',
          top: '76px',
          zIndex: (theme) => theme.zIndex.appBar,
        })}
      ></Box>
      <Grid
        container
        spacing={2}
        //  mt={2}
      >
        <Grid lg={onEmptySave ? 9 : 12}>
          <Stack>
            <Grid
              container
              mt={2}
            >
              <Grid
                xl={12}
                lg={12}
                sx={{ margin: '0 auto' }}
              >
                <Card>
                  <CardContent sx={{ padding: 3, paddingBottom: '24px !important' }}>
                    <Stack>
                      <Typography variant="h6">Asset Information</Typography>
                      <Typography variant="body2">
                        Fill in all required fields to create the asset
                      </Typography>
                    </Stack>
                    <Grid
                      mt={1}
                      container
                      spacing={2}
                    >
                      <Stack spacing={2}>
                        <Grid
                          container
                          spacing={3}
                        >
                          {assetCreationFields.map((field, index) => {
                            return (
                              <CustomEditableInputFields
                                loadingState={false}
                                key={index}
                                inputLabel={field.label}
                                value={
                                  (formikAssetCreation.values as FormikValuesExtended)[field.name]
                                }
                                inputFieldName={field.name}
                                required={field.required}
                                readOnly={true}
                                gridWidthLG={4}
                                gridWidthMD={6}
                                onEnterPress={handleEnterPress(
                                  field.label,
                                  (formikAssetCreation.values as FormikValuesExtended)[field.name],
                                  index,
                                  false
                                )}
                                onChange={(event) => {
                                  formikAssetCreation.handleChange(event);
                                  handleFieldBlur(field.label, event.target.value, index, false);
                                }}
                                onBlur={formikAssetCreation.handleBlur}
                                error={
                                  (formikAssetCreation.touched as FormikValuesExtended)[field.name]
                                }
                                options={field.options} // Add this line to pass options
                                isMaxLength={!!field.maxLength} // This will be true if field.maxLength exists, false otherwise
                                maxLength={field.maxLength}
                              />
                            );
                          })}
                        </Grid>
                      </Stack>
                    </Grid>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            <Grid
              container
              mt={2}
            >
              <Grid
                xl={12}
                lg={12}
                xs={12}
                sx={{ margin: '0 auto' }}
              >
                <Card>
                  <CardContent sx={{ padding: 3, paddingBottom: '24px !important' }}>
                    <Stack>
                      <Typography variant="h6">Other Details</Typography>
                      <Typography variant="body2">
                        Customized asset details based on specific requirements
                      </Typography>
                    </Stack>
                    <Grid
                      mt={1}
                      container
                      spacing={2}
                    >
                      <Stack
                        spacing={2}
                        width={'100%'}
                      >
                        <Grid
                          container
                          spacing={3}
                        >
                          {otherDetailFields.map((field, index) => {
                            return (
                              <CustomEditableInputFields
                                loadingState={false}
                                key={index}
                                inputLabel={field.label}
                                value={
                                  (formikOtherDetails.values as FormikValuesExtended)[field.name]
                                }
                                inputFieldName={field.name}
                                required={field.required}
                                readOnly={true}
                                gridWidthLG={4}
                                gridWidthMD={6}
                                onEnterPress={handleEnterPress(
                                  field.label,
                                  (formikOtherDetails.values as FormikValuesExtended)[field.name],
                                  index,
                                  false
                                )}
                                onChange={(event) => {
                                  formikOtherDetails.handleChange(event);
                                  handleFieldBlur(field.label, event.target.value, index, false);
                                }}
                                onBlur={formikOtherDetails.handleBlur}
                                error={
                                  (formikOtherDetails.touched as FormikValuesExtended)[field.name]
                                }
                              />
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
        </Grid>

        {onEmptySave && (
          <Grid lg={3}>
            <Card
              sx={{
                width: '100%',
                height: 'calc(100% - 16px)',
                backgroundColor: (theme) =>
                  theme.palette.mode === 'dark' ? theme.palette.neutral[800] : '#FFF8E8',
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
                      <Typography
                        variant="h6"
                        color={'#F04438'}
                      >
                        Required Data
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          color: (theme) =>
                            theme.palette.mode === 'dark'
                              ? theme.palette.text.secondary
                              : theme.palette.common.black,
                        }}
                      >
                        Please complete all mandatory fields to proceed.
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{ mt: '5px' }}
                      >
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
                      {emptyFields.map((field) => (
                        <CustomRouterLink
                          key={field}
                          href={`#${field}`}
                        >
                          <Stack
                            direction="row"
                            gap={1}
                            justifyItems="center"
                            alignItems="center"
                          >
                            <Typography
                              variant="body1"
                              sx={{
                                //fontWeight: filledFields.includes(field) ? 300 : 500,
                                fontWeight: 500,
                                textDecoration: 'none !important',
                                color: (theme) =>
                                  theme.palette.mode === 'dark'
                                    ? theme.palette.neutral[200]
                                    : theme.palette.common.black,
                                '& .MuiTypography-root': { textDecoration: 'none !important' },
                              }}
                            >
                              {' '}
                              {field}
                            </Typography>
                          </Stack>
                        </CustomRouterLink>
                      ))}
                      {emptyOtherDetailsFields.map((field) => (
                        <CustomRouterLink
                          key={field}
                          href={`#${field}`}
                        >
                          <Stack
                            direction="row"
                            gap={1}
                            justifyItems="center"
                            alignItems="center"
                          >
                            <Typography
                              variant="body1"
                              sx={{
                                fontWeight: 500,
                                textDecoration: 'none !important',
                                color: (theme) =>
                                  theme.palette.mode === 'dark'
                                    ? theme.palette.neutral[200]
                                    : theme.palette.common.black,
                                '& .MuiTypography-root': { textDecoration: 'none !important' },
                              }}
                            >
                              {' '}
                              {field}
                            </Typography>
                          </Stack>
                        </CustomRouterLink>
                      ))}
                    </Stack>
                  </Scrollbar>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Box
                      sx={{
                        cursor: 'pointer',
                        color: (theme) =>
                          theme.palette.mode === 'dark'
                            ? theme.palette.text.secondary
                            : theme.palette.common.black,
                      }}
                    >
                      <Stack
                        direction="row"
                        gap={0}
                        justifyContent="center"
                        alignItems="center"
                      >
                        <IconButton>
                          <FontAwesomeIcon
                            icon={faChevronLeft}
                            fontSize="18px"
                          />
                        </IconButton>
                        <Typography
                          variant="caption"
                          sx={{
                            color: (theme) =>
                              theme.palette.mode === 'dark'
                                ? theme.palette.text.secondary
                                : theme.palette.common.black,
                          }}
                        >
                          Previous
                        </Typography>
                      </Stack>
                    </Box>
                    <Box
                      sx={{
                        cursor: 'pointer',
                        color: (theme) =>
                          theme.palette.mode === 'dark'
                            ? theme.palette.text.secondary
                            : theme.palette.common.black,
                      }}
                    >
                      <Stack
                        direction="row"
                        gap={0}
                        justifyContent="center"
                        alignItems="center"
                      >
                        <Typography
                          variant="caption"
                          sx={{
                            color: (theme) =>
                              theme.palette.mode === 'dark'
                                ? theme.palette.text.secondary
                                : theme.palette.common.black,
                          }}
                        >
                          Next
                        </Typography>
                        <IconButton>
                          <FontAwesomeIcon
                            icon={faChevronRight}
                            fontSize="18px"
                          />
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
        mt={2}
        py={2}
        md={11}
        xl={12}
        lg={12}
        sx={{
          mx: 'auto',
          bottom: '0px',
          marginBottom: '-24px',
          position: 'sticky',
          backgroundColor: (theme) => (theme.palette.mode === 'dark' ? '#0B0F19' : 'neutral.50'),
          zIndex: 1,
        }}
      >
        <Stack
          display="flex"
          direction="row"
          width="100%"
          spacing={2}
          justifyContent="flex-end"
        >
          <Button
            variant="text"
            color="inherit"
            onClick={() => {
              setCancelDialogOpen(true);
            }}
          >
            Discard
          </Button>
          <Button
            type="submit"
            variant="contained"
            onClick={() => {
              handleCreate();
              // setDialogOpen(true);
            }}
          >
            Create
          </Button>
        </Stack>
      </Grid>

      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faBadgeCheck}
        iconBackgroundColor="#16B364"
        title="Success"
        content="The asset has been successfully created. Would you like to view the details or return to the listing page?"
        button1Text="Create Another Asset"
        button2Text="OK"
        Button1={handleCreateAnother}
        Button2={handleOnOK}
      />
      <CustomDialog
        isOpen={isCancelDialogOpen}
        onClose={handleDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor="#f79009"
        title="Confirm Discard"
        content="Are you sure you want to discard this asset creation? All entered information will be lost."
        button1Text="No"
        button2Text="Yes"
        Button1={handleDialogClose}
        Button2={handleYesOnCancel}
      />
    </>
  );
};

export default Page;
