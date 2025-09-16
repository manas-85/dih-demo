'use client';

import React, { useCallback, useEffect, useState, useRef, RefObject } from 'react';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
import * as Yup from 'yup';
import { useFormik, FormikHelpers, FormikValues } from 'formik';
import { useRouter } from 'src/hooks/use-router';
import { paths } from 'src/paths';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import Grid from '@mui/material/Unstable_Grid2';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/contexts/ui';
import SearchIcon from '@mui/icons-material/Search';
import { alpha } from '@mui/system/colorManipulator';
import {
  Autocomplete,
  Box,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Chip,
  Link,
  Skeleton,
  Stack,
  TextField,
  Typography,
  AvatarGroup,
  Avatar,
  Tooltip,
  SvgIcon,
  IconButton,
} from '@mui/material';
import toast from 'react-hot-toast';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import {
  faFileCircleCheck,
  faMemoCircleCheck,
  faTriangleExclamation,
  faChevronLeft,
  faChevronRight,
} from '@fortawesome/pro-light-svg-icons';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import {
  AvatarBackgroundColor,
  getColorByIndex,
  getLighterColorByIndex,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { CustomEditableInputFieldsProject } from 'src/custom-components/custom-input-fields/custom-editable-input-fields-project';
import { CustomRouterLink } from 'src/custom-components/reusable-functions/functions';
import { Scrollbar } from 'src/components/scrollbar';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import CustomDateInputFields from 'src/custom-components/custom-input-fields/custom-date-input-fields';

interface User {
  id: number;
  name: string;
}

interface ProjectInformationField {
  label: string;
  value: string | User[]; // Adjust the type as needed
  required?: boolean;
  name: keyof Values;
  hintText?: string;
  options?: string[]; // Optional property for fields with options
  assignees?: User[]; // Optional property for fields with assignees
  freeSolo?: boolean; // Optional property for freeSolo
  isDate?: boolean; // Optional property for date fields
  maxLength?: number; // Optional property for fields with maxLength
}

const Type = [
  {
    id: 0,
    name: 'Deployment',
  },
  {
    id: 1,
    name: 'Enhancement',
  },
  {
    id: 2,
    name: 'Equipment Upgrade',
  },
  {
    id: 3,
    name: 'Site Safety',
  },
  {
    id: 4,
    name: 'Wi-fi Networks',
  },
  {
    id: 5,
    name: 'Energy',
  },
  {
    id: 6,
    name: 'Decommission',
  },
  {
    id: 7,
    name: 'Operations',
  },
];

const Plan = [
  {
    id: 0,
    name: '5G Deployment',
  },
  {
    id: 1,
    name: 'Asset Audit',
  },
  {
    id: 2,
    name: 'Power Infrastructure Framework',
  },
  {
    id: 3,
    name: 'Network Capacity Enhancement',
  },
  {
    id: 4,
    name: 'Telecom Safety Plan',
  },
  {
    id: 5,
    name: 'Built to Suit',
  },
];

const Status = [
  {
    id: 0,
    name: 'Not Started',
  },
  {
    id: 1,
    name: 'In Progress',
  },
  {
    id: 2,
    name: 'On Hold',
  },
  {
    id: 3,
    name: 'Completed',
  },
];

const Technology = [
  {
    id: 0,
    name: '4G',
  },
  {
    id: 1,
    name: '5G',
  },
  {
    id: 2,
    name: 'IoT',
  },
  {
    id: 3,
    name: 'LTE',
  },
  {
    id: 4,
    name: 'MVDDS',
  },
];

const users: User[] = [
  { id: 1, name: 'David Taylor' },
  { id: 2, name: 'Olivia Thomas' },
  { id: 3, name: 'Max Harris' },
  { id: 4, name: 'Simon Moore' },
  { id: 5, name: 'Zoe Jackson' },
  { id: 6, name: 'Eva Wilson' },
  { id: 7, name: 'Sara Miller' },
  { id: 8, name: 'Zoe Jackson' },
  { id: 9, name: 'Max Harris' },
  { id: 10, name: 'Amy Clark' },
  { id: 11, name: 'Grace Russell' },
];

interface Values {
  startDate: Date | null;
  dueDate: Date | null;
  projectName: string;
  projectOwner: User[];
  type: string;
  technology: string;
  projectPlan: string;
  status: string;
  selectGroup: string;
  description: string;
  submit: null;
}

const initialValues: Values = {
  projectName: '',
  projectOwner: [],
  type: '',
  technology: '',
  projectPlan: '',
  status: '',
  selectGroup: '',
  description: '',
  startDate: null,
  dueDate: null,
  submit: null,
};

const validationSchema = Yup.object({
  projectName: Yup.string().required('Project name is required').max(20),
  projectOwner: Yup.array()
    .of(Yup.string())
    .min(1, 'Project Owner is required')
    .required('Project Owner is required'),
  type: Yup.string().required('Type is required').max(20),
  technology: Yup.string().required('Technology is required').max(20),
  projectPlan: Yup.string().required('Project Plan is required').max(20),
  status: Yup.string().required('Status is required').max(20),
  selectGroup: Yup.string().required('Group is required').max(20),
  description: Yup.string().max(500),
  startDate: Yup.date().required('Start Date is required'),
  dueDate: Yup.date().required('Due Date is required'),
});
interface FormikValuesExtended extends FormikValues {
  [key: string]: any;
}

const Page = () => {
  const loading = useLoadingDelay(1000);
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const { showSnackbar } = useUI();
  const router = useRouter();
  const theme = useTheme();
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const MacSize = useMediaQuery(theme.breakpoints.down(1451));
  const projectNameRef = useRef<HTMLInputElement>(null);
  const typeRef = useRef<HTMLInputElement>(null);
  const technologyRef = useRef<HTMLInputElement>(null);
  const projectplanRef = useRef<HTMLInputElement>(null);
  const statusRef = useRef<HTMLInputElement>(null);
  const [isDialogOpen, setDialogOpen] = React.useState<boolean>(false);
  const [isCancelDialogOpen, setCancelDialogOpen] = React.useState<boolean>(false);
  const selectGroupRef = useRef<HTMLInputElement>(null);
  const [isProjectOwner, setProjectOwner] = useState<string[]>([]);

  const [assigneeCount, setAssigneeCount] = React.useState<any | null>([]);
  //const [assigneeCount, setAssigneeCount] = useState<User[]>([]);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);

  const [emptyFields, setEmptyFields] = React.useState<string[]>([]);
  const [onEmptySave, setOnEmptySave] = useState<boolean>(false);
  const [filledFields, setFilledFields] = useState<string[]>([]);
  const hasEmptyFields = emptyFields.length > 0;
  const [projectInformationFields, setProjectInformationFields] = useState<
    ProjectInformationField[]
  >([
    {
      label: 'Project Name',
      value: '',
      required: true,
      name: 'projectName',
      hintText: 'Enter a unique project name. Max. 50 characters',
    },
    {
      label: 'Type',
      value: '',
      required: true,
      name: 'type',
      options: Type.map((type) => type.name),
      hintText: 'Select the type of project',
    },
    {
      label: 'Project Plan',
      value: '',
      required: true,
      name: 'projectPlan',
      options: Plan.map((type) => type.name),
      hintText: "Choose the project plan that aligns with the project's objectives",
    },
    {
      label: 'Project Owner(s)',
      value: [],
      required: true,
      name: 'projectOwner',
      assignees: users,
      freeSolo: true,
      hintText: 'Select the project owner with advanced project permissions. Max. 10 users',
    },
    {
      label: 'Start Date',
      value: '',
      required: false,
      name: 'startDate',
      isDate: true,
      hintText: 'Enter date in MM/DD/YYYY format or select from calendar',
    },
    {
      label: 'End Date',
      value: '',
      required: false,
      name: 'dueDate',
      isDate: true,
      hintText: 'End date in MM/DD/YYYY format or select from calendar',
    },
    {
      label: 'Description',
      value: '',
      required: false,
      name: 'description',
      maxLength: 500,
      hintText: 'Provide a brief description of the project. Max. 500 characters',
    },
  ]);
  // Function to generate avatar initials
  const generateAvatarInitials = (name: any) => {
    const nameParts = name.split(' ');
    return nameParts
      .map((part: any) => {
        if (part.trim()) {
          return part[0].toUpperCase();
        }
        return '';
      })
      .join('');
  };

  const renderOption = ({ key, ...props }: any, option: any) => (
    <li
      key={key}
      {...props}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={1}
      >
        <Avatar
          sx={{
            width: 24,
            height: 24,
            backgroundColor:
              avatarBackgroundColors.find((color) => color.id === option.id)?.color || '#FFFFFF',
          }}
        >
          {generateAvatarInitials(option.name)}
        </Avatar>
        <Typography>{option.name}</Typography>
      </Stack>
    </li>
  );

  const isFormDirty = () => {
    return formik.dirty || Object.keys(formik.touched).length > 0;
  };
  const handleCreate = () => {
    if (hasEmptyFields) {
      console.log('Some required fields are still empty.');

      // Mark empty fields as touched to show validation errors
      setAllFieldsTouched(projectInformationFields, formik);

      setOnEmptySave(true);
    } else {
      setOnEmptySave(false);
      setDialogOpen(true);
      console.log('All required fields are filled. Proceeding to save.');
    }
  };
  const onSubmit = async (values: Values, helpers: FormikHelpers<Values>) => {
    if (!values.projectName || !values.type) {
      if (!values.projectName) {
        projectNameRef.current?.focus();
      } else if (!values.selectGroup) {
        selectGroupRef.current?.focus();
      } else if (!values.type) {
        typeRef.current?.focus();
      } else if (!values.status) {
        statusRef.current?.focus();
      } else if (!values.technology) {
        technologyRef.current?.focus();
      }
      return;
    }
    try {
      console.error('success');
      toast.success('Project Successfully Created');
      router.push(paths.dashboard.myprojects.index);
    } catch (err) {
      console.error('err');
      toast.error('Something went wrong!');
      helpers.setStatus({ success: false });
      helpers.setErrors({ submit: err.message });
      helpers.setSubmitting(false);
    }
  };

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit,
  });

  // const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
  //   if (event.key === 'Enter' && inputValue.trim() !== '') {
  //     event.preventDefault();
  //     const newOwners = [...isProjectOwner, inputValue.trim()];
  //     setProjectOwner(newOwners);
  //     formik.setFieldValue('projectOwner', newOwners);
  //     setInputValue('');
  //   }
  // };

  const handleDeleteAssignee = (index: number) => {
    const newOwners = isProjectOwner.filter((_, i) => i !== index);
    setProjectOwner(newOwners);
    formik.setFieldValue('projectOwner', newOwners);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setCancelDialogOpen(false);
  };
  // const handleInputChange = (_event: React.ChangeEvent<{}>, newInputValue: string) => {
  //   setInputValue(newInputValue);
  // };
  // const handleClearInput = () => {
  //   setInputValue('');
  //   //setSelectedCity([]);
  // };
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
  const handleFieldFilled = (label: string) => {
    setEmptyFields((prevEmptyFields) => prevEmptyFields.filter((field) => field !== label));
    setFilledFields((prevFilledFields) => [...prevFilledFields, label]);
  };
  const handleEnterPress =
    (label: string, value: any, index: number, freeSolo: boolean | undefined) =>
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter') {
        if (freeSolo) {
          if (label === 'Project Owner(s)') {
            let updatedFields = [...projectInformationFields];
            const index1 = updatedFields.findIndex((field) => field.label === label);
            updatedFields[index1].value = assigneeCount; // Ensure the type is correct
            setProjectInformationFields(updatedFields);
          }
        } else {
          if (value && value != 'Invalid Date') {
            console.log('val', value);
            handleFieldFilled(label);
            let fieldsArray = projectInformationFields;
            const updatedFields = [...projectInformationFields];
            updatedFields[index].value = value;
            setProjectInformationFields(updatedFields);

            let nextEmptyIndex = fieldsArray.findIndex(
              (field, i) =>
                i > index &&
                (!field.value || (typeof field.value === 'string' && field.value.trim() === ''))
            );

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
            const updatedFields = [...projectInformationFields];
            if (value == 'Invalid Date') {
              updatedFields[index].value = '';
            } else {
              updatedFields[index].value = value;
            }
            //updatedFields[index].value = value;
            setProjectInformationFields(updatedFields);

            // If value does not exist, remove the last index from the filled fields array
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
  const handleFieldBlur = (
    label: string,
    value: any,
    index: number,
    freeSolo: boolean | undefined,
    assigneeCount: any | null
  ) => {
    if (freeSolo) {
      if (label === 'Project Owner(s)') {
        let updatedFields = [...projectInformationFields];
        const index1 = updatedFields.findIndex((field) => field.label === label);
        updatedFields[index1].value = assigneeCount; // Ensure the type is correct
        setProjectInformationFields(updatedFields);
      }
    } else {
      if (value && value != 'Invalid Date') {
        console.log('val', value);
        handleFieldFilled(label);
        const updatedFields = [...projectInformationFields];
        updatedFields[index].value = value;
        setProjectInformationFields(updatedFields);
      } else {
        // If value does not exist, set the updated array values
        const updatedFields = [...projectInformationFields];
        if (value == 'Invalid Date') {
          updatedFields[index].value = '';
        } else {
          updatedFields[index].value = value;
        }
        //updatedFields[index].value = value;
        setProjectInformationFields(updatedFields);

        // If value does not exist, remove the last index from the filled fields array
        setFilledFields((prevFilledFields) => {
          if (prevFilledFields.length > 0) {
            return prevFilledFields.slice(0, prevFilledFields.length - 1);
          }
          return prevFilledFields;
        });
      }
    }
  };
  useEffect(() => {
    const initialColors = users.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);

    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.myprojects.index}
                    variant="h2"
                  >
                    Projects
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    Create Project
                  </Link>
                </Breadcrumbs>
              </Stack>
            </>
          }
          showProjectInfo={true}
          subTitle="Enter the necessary information to set up a new project. Complete all mandatory fields before proceeding"
        />
      );
    }
    const emptyProjectInformationFields = projectInformationFields
      .filter((field) => {
        const value = field.value;
        if (field.required) {
          if (typeof value === 'string' || Array.isArray(value)) {
            return value.length === 0;
          }
          if (value === null || value === undefined) {
            return true;
          }
        }
        return false;
      })
      .map((field) => field.label);

    setEmptyFields(emptyProjectInformationFields);
    console.log('emptyProjectInformationFields', emptyProjectInformationFields);
    if (hasEmptyFields && onEmptySave) {
      setOnEmptySave(true);
    } else {
      setOnEmptySave(false);
    }
  }, [isMounted, setComponent, hasEmptyFields, onEmptySave, projectInformationFields]);
  return (
    <>
      <Box
        sx={(theme) => ({
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          paddingTop: '8px',
          backdropFilter: 'blur(6px)',
          backgroundColor: (theme) => alpha(theme.palette.background.default, 0.8),
          position: 'sticky',
          top: MacSize ? '98px' : '76px',
          zIndex: (theme) => theme.zIndex.appBar,
        })}
      />
      <Grid
        container
        mt={2}
      >
        <Grid
          xl={12}
          lg={12}
          xs={12}
          md={12}
          sx={{ margin: '0 auto' }}
        >
          <Box>
            <Stack gap={1}>
              <Stack>
                <Typography variant="body1">{loading ? <Skeleton /> : 'Template'}</Typography>
                <Typography variant="h6">{loading ? <Skeleton /> : '5G RAN Deployment'}</Typography>
              </Stack>
              <Typography variant="body1">
                {loading ? (
                  <Skeleton
                    variant="rounded"
                    height={80}
                  />
                ) : (
                  'This project aims to enhance mobile network capacity, speed, and connectivity through cutting-edge 5G services, covering site surveys, equipment installation, testing, and integration for improved coverage and user experience.'
                )}
              </Typography>
            </Stack>
          </Box>
        </Grid>
      </Grid>
      <Grid
        container
        spacing={2}
        my={2}
        sx={{
          minHeight: loading
            ? 'calc(100vh - 326px)'
            : laptopSize
            ? 'calc(100vh - 326px)'
            : 'calc(100vh - 304px)',
        }}
      >
        <Grid lg={onEmptySave ? 9 : 12}>
          <Grid
            container
            //mt={3}
          >
            <Grid
              xl={11}
              lg={12}
              sx={{ margin: '0 auto' }}
            >
              <Card>
                {loading ? (
                  <Skeleton
                    variant="rounded"
                    height={laptopSize ? 'calc(100vh - 250px)' : 'calc(100vh - 450px)'}
                  />
                ) : (
                  <CardContent sx={{ padding: 3, paddingBottom: '24px !important' }}>
                    <Grid
                      container
                      spacing={2}
                    >
                      <Grid
                        xs={12}
                        md={12}
                      >
                        <Stack gap={1}>
                          <Typography variant="h6">Project Information</Typography>
                          <Typography variant="body2">
                            Fill in all required fields to create the project
                          </Typography>
                        </Stack>
                      </Grid>
                    </Grid>
                    <Grid
                      mt={1}
                      container
                      spacing={2}
                    >
                      {/* <Stack spacing={2}> */}
                      <Stack>
                        <Grid
                          container
                          spacing={2}
                        >
                          {projectInformationFields.map((field, index) => {
                            const isDateField = !!field.isDate;
                            return isDateField ? (
                              <CustomDateInputFields
                                loadingState={false}
                                key={index}
                                inputLabel={field.label}
                                value={(formik.values as FormikValuesExtended)[field.name]}
                                inputFieldName={field.name}
                                required={field.required}
                                gridWidthLG={4}
                                gridWidthMD={6}
                                onEnterPress={handleEnterPress(
                                  field.label,
                                  (formik.values as FormikValuesExtended)[field.name],
                                  index,
                                  field.freeSolo
                                )}
                                //  onChange={formik.handleChange}
                                onChange={(event) => {
                                  formik.handleChange(event);
                                  handleFieldBlur(
                                    field.label,
                                    event.target.value,
                                    index,
                                    field.freeSolo,
                                    assigneeCount
                                  );
                                }}
                                onBlur={formik.handleBlur}
                                error={(formik.touched as FormikValuesExtended)[field.name]}
                                helperText={field.hintText}
                              />
                            ) : (
                              <CustomEditableInputFieldsProject
                                loadingState={false}
                                key={index}
                                inputLabel={field.label}
                                value={(formik.values as FormikValuesExtended)[field.name]}
                                inputFieldName={field.name}
                                required={field.required}
                                readOnly={true}
                                gridWidthLG={4}
                                onEnterPress={handleEnterPress(
                                  field.label,
                                  (formik.values as FormikValuesExtended)[field.name],
                                  index,
                                  field.freeSolo
                                )}
                                // onChange={formik.handleChange}
                                onChange={(event) => {
                                  formik.handleChange(event);
                                  handleFieldBlur(
                                    field.label,
                                    event.target.value,
                                    index,
                                    field.freeSolo,
                                    assigneeCount
                                  );
                                }}
                                onBlur={formik.handleBlur}
                                error={(formik.touched as FormikValuesExtended)[field.name]}
                                options={field.options} // Add this line to pass options
                                helperText={field.hintText}
                                isMaxLength={!!field.maxLength} // This will be true if field.maxLength exists, false otherwise
                                maxLength={field.maxLength}
                                freeSolo={field.freeSolo} // Optional: Add this line to allow free input
                                assignees={field.assignees}
                                avatarBackgroundColors={avatarBackgroundColors}
                                assigneeCount={assigneeCount}
                                setAssigneeCount={setAssigneeCount}
                                isDate={!!field.isDate}
                                handleFieldBlur={handleFieldBlur} // Pass the handleFieldBlur function as a prop
                              />
                            );
                          })}
                        </Grid>
                      </Stack>
                    </Grid>
                  </CardContent>
                )}
              </Card>
            </Grid>
          </Grid>
        </Grid>
        {onEmptySave && (
          <Grid lg={3}>
            <Card
              sx={{
                width: '100%',
                height: '98%',
                backgroundColor: (theme) =>
                  theme.palette.mode === 'dark' ? theme.palette.neutral[800] : '#FFF8E8',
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
      <Box
        sx={{
          width: 'calc(100% + 32px)',
          marginLeft: '-16px',
          position: 'sticky',
          bottom: 0,
          backgroundColor: (theme) => theme.palette.background.default,
          zIndex: 1,
          marginBottom: loading ? '0px' : '-24px',
        }}
      >
        <Grid
          container
          px={2}
          pt={1.5}
          pb={1}
          xl={12}
          lg={12}
          sx={{
            margin: '0 auto',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Stack
            mb={1}
            display="flex"
            direction="row"
            width={laptopSize ? '100%' : '100%'}
            spacing={2}
            justifyContent="flex-end"
            alignItems="center"
          >
            {loading ? (
              <Skeleton
                variant="rounded"
                width={85}
                height={40}
              />
            ) : (
              <Button
                variant="text"
                color="inherit"
                onClick={() => {
                  if (isFormDirty()) {
                    setCancelDialogOpen(true);
                  } else {
                    router.push(paths.dashboard.myprojects.createProject.index);
                  }
                }}
              >
                Cancel
              </Button>
            )}

            {loading ? (
              <Skeleton
                variant="rounded"
                width={85}
                height={40}
              />
            ) : (
              <Button
                type="submit"
                variant="contained"
                // disabled={!formik.isValid || !formik.dirty}
                onClick={() => {
                  handleCreate();
                  // setDialogOpen(true);
                }}
              >
                Create
              </Button>
            )}
          </Stack>
        </Grid>
      </Box>
      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faMemoCircleCheck}
        iconBackgroundColor="#10B981"
        title={'Success'}
        content={
          'The project has been created successfully. Continue to customize and configure project settings.'
        }
        button1Text={'Go to Projects Listing Page'}
        button2Text={'Continue to Setup'}
        Button1={() => {
          router.push(paths.dashboard.myprojects.index);
          //showSnackbar('success', 'Project Created Successfully!');
          localStorage.setItem('Switch', 'false');
          setDialogOpen(false);
        }}
        Button2={() => {
          router.push(paths.dashboard.myprojects.createProject.projectCompletion);
          // showSnackbar('success', 'Project Created Successfully!');
          localStorage.setItem('Switch', 'true');
          setDialogOpen(false);
        }}
      />

      <CustomDialog
        isOpen={isCancelDialogOpen}
        onClose={handleDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor="#F79009"
        title={'Confirm Discard'}
        content={
          'Are you sure you want to discard the project creation. All entered information will be lost.		'
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDialogOpen(false);
        }}
        Button2={() => {
          router.push(paths.dashboard.myprojects.createProject.index);
          //showSnackbar('error', 'Project Creation Failed!');
          setDialogOpen(false);
        }}
      />
    </>
  );
};

export default Page;
