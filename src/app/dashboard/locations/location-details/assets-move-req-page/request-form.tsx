import React, { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'src/hooks/use-router';
import { paths } from 'src/paths';
import { useUI } from 'src/hooks/use-ui';
import * as Yup from 'yup';
import toast from 'react-hot-toast';
import SearchIcon from '@mui/icons-material/Search';
import type { File } from 'src/components/file-dropzone';
import { FileDropzone } from 'src/components/file-dropzone';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import Grid from '@mui/material/Unstable_Grid2';
import {
  Autocomplete,
  Button,
  Card,
  CardContent,
  Chip,
  Stack,
  Switch,
  TextField,
  Typography,
  Box,
  IconButton,
  SvgIcon,
} from '@mui/material';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import {
  faCheckToSlot,
  faChevronLeft,
  faChevronRight,
  faLocationCheck,
  faTriangleExclamation,
} from '@fortawesome/pro-light-svg-icons';
import { useFormik, FormikHelpers, FormikValues } from 'formik';
import {
  AvatarBackgroundColor,
  getColorByIndex,
  getLighterColorByIndex,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import CustomDateInputFields from 'src/custom-components/custom-input-fields/custom-date-input-fields';
import { CustomEditableInputFieldsMoveRequest } from 'src/custom-components/custom-input-fields/custom-editable-input-fields-move-request';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomRouterLink } from 'src/custom-components/reusable-functions/functions';
import { alpha } from '@mui/system/colorManipulator';

interface Values {
  designationLocation: string;
  reason: string;
  originLocation: string;
  submit: null;
}

const initialValues: Values = {
  designationLocation: '',
  reason: '',
  originLocation: 'FL04A',
  submit: null,
};

interface User {
  id: number;
  name: string;
}

const OriginLocationExamples = [
  {
    id: 1,
    name: 'Field',
  },
  {
    id: 2,
    name: 'Standard',
  },
  {
    id: 3,
    name: 'Advance',
  },
];

const LogisticProviderExamples = [
  {
    id: 1,
    name: 'FedEx',
  },
  {
    id: 2,
    name: 'DHL',
  },
  {
    id: 3,
    name: 'XPO Logistics',
  },
  {
    id: 4,
    name: 'GEODIS',
  },
];

const DesignationLocation = [
  {
    id: 1,
    name: 'FL04A',
  },
  {
    id: 2,
    name: 'MI101H',
  },
  {
    id: 3,
    name: 'GA103D',
  },
  {
    id: 4,
    name: 'SC100B',
  },
  {
    id: 5,
    name: 'NJ01C',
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

const validationSchema = Yup.object({
  designationLocation: Yup.string().max(40).required(),
  reason: Yup.string().max(500).required(),
});

interface FormikValuesExtended extends FormikValues {
  [key: string]: any;
}

const AssetRequestForm = () => {
  const router = useRouter();
  const { showSnackbar } = useUI();
  const [inputValue, setInputValue] = useState<string>('');
  const [inputReviewer, setInputReviewer] = useState<string>('');
  const [selectedAssignee, setSelectedAssignee] = useState<string[]>([]);
  const [selectedReviewers, setSelectedReviewers] = useState<string[]>([]);
  const [originLocation, setOriginLocation] = useState<string[]>([]);
  const [locationProvider, setLocationProvider] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [isCancelDialogOpen, setCancelDialogOpen] = React.useState(false);
  const [isDialogOpen, setDialogOpen] = React.useState(false);

  const [assigneeCount, setAssigneeCount] = React.useState<any | null>([]);
  const [reviewersCount, setReviewerCount] = React.useState<any | null>([]);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
    AvatarBackgroundColor[]
  >([]);
  const [emptyFields, setEmptyFields] = React.useState<string[]>([]);
  const [onEmptySave, setOnEmptySave] = useState<boolean>(false);
  const [filledFields, setFilledFields] = useState<string[]>([]);
  const hasEmptyFields = emptyFields.length > 0;

  const [assetMoveRequestFields, setAssetMoveRequestFields] = useState([
    {
      label: 'Assignee(s)',
      value: [],
      required: false,
      name: 'projectOwner',
      assignees: users,
      isAssignee: true,
      freeSolo: true,
      hintText: 'Persons responsible for moving asset(s) between locations. Max 5 Assignees',
    },
    {
      label: 'Origin Location',
      value: 'FL04A',
      required: true,
      name: 'originLocation',
      isDisable: true,
      options: ['FL04A', 'FL05B'],
    },
    {
      label: 'Designation Location',
      value: '',
      required: true,
      name: 'designationLocation',
      options: DesignationLocation.map((type) => type.name),
    },
    {
      label: 'Estimate Arrival',
      value: '',
      required: false,
      name: 'estimateArrival',
      isDate: true,
      hintText: 'Region(s) in which a task needs to be performed',
    },
    {
      label: 'Logistic Provider',
      value: '',
      required: false,
      name: 'logisticProvider',
      options: LogisticProviderExamples.map((type) => type.name),
    },
    {
      label: 'Reviewer(s)',
      value: [],
      required: false,
      name: 'reviewer',
      reviewers: users,
      freeSolo: true,
      hintText: 'Person(s) Responsible to approve or reject a move request. Max 5 Reviewers.',
    },
    {
      label: 'Reason for Movement',
      value: '',
      required: true,
      name: 'reason',
      maxLength: 500,
    },
  ]);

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
          if (label === 'Assignee(s)') {
            let updatedFields = [...assetMoveRequestFields];
            const index1 = updatedFields.findIndex((field) => field.label === label);
            updatedFields[index1].value = assigneeCount; // Ensure the type is correct
            setAssetMoveRequestFields(updatedFields);
          }
          if (label === 'Reviewer(s)') {
            let updatedFields = [...assetMoveRequestFields];
            const index1 = updatedFields.findIndex((field) => field.label === label);
            updatedFields[index1].value = reviewersCount; // Ensure the type is correct
            setAssetMoveRequestFields(updatedFields);
          }
        } else {
          if (value && value != 'Invalid Date') {
            console.log('val', value);
            handleFieldFilled(label);
            let fieldsArray = assetMoveRequestFields;
            const updatedFields = [...assetMoveRequestFields];
            updatedFields[index].value = value;
            setAssetMoveRequestFields(updatedFields);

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
            const updatedFields = [...assetMoveRequestFields];
            if (value == 'Invalid Date') {
              updatedFields[index].value = '';
            } else {
              updatedFields[index].value = value;
            }
            //updatedFields[index].value = value;
            setAssetMoveRequestFields(updatedFields);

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
    assigneeCount: any | null,
    reviewersCount: any | null
  ) => {
    if (freeSolo) {
      if (label === 'Assignee(s)') {
        let updatedFields = [...assetMoveRequestFields];
        const index1 = updatedFields.findIndex((field) => field.label === label);
        updatedFields[index1].value = assigneeCount; // Ensure the type is correct
        setAssetMoveRequestFields(updatedFields);
      }
      if (label === 'Reviewer(s)') {
        let updatedFields = [...assetMoveRequestFields];
        const index1 = updatedFields.findIndex((field) => field.label === label);
        updatedFields[index1].value = reviewersCount; // Ensure the type is correct
        setAssetMoveRequestFields(updatedFields);
      }
    } else {
      if (value && value != 'Invalid Date') {
        console.log('val', value);
        handleFieldFilled(label);
        const updatedFields = [...assetMoveRequestFields];
        updatedFields[index].value = value;
        setAssetMoveRequestFields(updatedFields);
      } else {
        // If value does not exist, set the updated array values
        const updatedFields = [...assetMoveRequestFields];
        if (value == 'Invalid Date') {
          updatedFields[index].value = '';
        } else {
          updatedFields[index].value = value;
        }
        //updatedFields[index].value = value;
        setAssetMoveRequestFields(updatedFields);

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

  const handleCreate = () => {
    if (hasEmptyFields) {
      console.log('Some required fields are still empty.');

      // Mark empty fields as touched to show validation errors
      setAllFieldsTouched(assetMoveRequestFields, formik);

      setOnEmptySave(true);
    } else {
      setOnEmptySave(false);
      setDialogOpen(true);
      console.log('All required fields are filled. Proceeding to save.');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim() !== '') {
      e.preventDefault();

      if (selectedAssignee.length < 5 && !selectedAssignee.includes(inputValue.trim())) {
        setSelectedAssignee((prevAssignee) => [...prevAssignee, inputValue.trim()]);
        setInputValue('');
      }
    }

    if (e.key === 'Enter' && inputReviewer.trim() !== '') {
      e.preventDefault();
      if (selectedReviewers.length < 5 && !selectedReviewers.includes(inputReviewer.trim())) {
        setSelectedReviewers((prevReviewers) => [...prevReviewers, inputReviewer.trim()]);
        setInputReviewer('');
      }
    }
  };

  const handleDeleteAssignee = (index: number) => {
    const newAssignee = [...selectedAssignee];
    newAssignee.splice(index, 1);
    setSelectedAssignee(newAssignee);
  };

  const handleDeleteReviewer = (index: number) => {
    const newReviewer = [...selectedReviewers];
    newReviewer.splice(index, 1);
    setSelectedReviewers(newReviewer);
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

  const handleDialogClose = () => {
    setDialogOpen(false);
  };

  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values, helpers): Promise<void> => {
      try {
        toast.success('Product created');
        router.push(paths.dashboard.products.index);
      } catch (err) {
        console.error(err);
        toast.error('Something went wrong!');
        helpers.setStatus({ success: false });
        helpers.setErrors({ submit: err.message });
        helpers.setSubmitting(false);
      }
    },
  });

  useEffect(() => {
    const initialColors = users.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);

    const emptyAssetMoveRequestFields = assetMoveRequestFields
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

    setEmptyFields(emptyAssetMoveRequestFields);
    console.log('emptyAssetMoveRequestFields', emptyAssetMoveRequestFields);
    if (hasEmptyFields && onEmptySave) {
      setOnEmptySave(true);
    } else {
      setOnEmptySave(false);
    }
  }, [hasEmptyFields, onEmptySave, assetMoveRequestFields]);

  return (
    <>
      <Box
        sx={(theme) => ({
          borderBottom: 1,
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          backdropFilter: 'blur(6px)',
          backgroundColor: (theme) => alpha(theme.palette.background.default, 0.8),
          position: 'sticky',
          paddingTop: '18px',
          top: '58px',
          zIndex: (theme) => theme.zIndex.appBar,
        })}
      ></Box>
      <Grid
        container
        spacing={2}
        mt={1}
      >
        <Grid lg={onEmptySave ? 9 : 12}>
          <Stack>
            <Grid container>
              <Grid
                xl={12}
                lg={12}
                sx={{ margin: '0 auto' }}
              >
                <Card>
                  <CardContent sx={{ padding: 3, paddingBottom: '24px !important' }}>
                    <Stack>
                      <Typography variant="h6">Assets Move Request</Typography>
                    </Stack>
                    <Grid
                      mt={1}
                      container
                      spacing={2}
                    >
                      <Stack>
                        <Grid
                          container
                          spacing={2}
                          mt={1}
                        >
                          {assetMoveRequestFields.map((field, index) => {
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
                                onChange={(event) => {
                                  formik.handleChange(event);
                                  handleFieldBlur(
                                    field.label,
                                    event.target.value,
                                    index,
                                    field.freeSolo,
                                    assigneeCount,
                                    reviewersCount
                                  );
                                }}
                                onBlur={formik.handleBlur}
                                error={(formik.touched as FormikValuesExtended)[field.name]}
                                helperText={field.hintText}
                              />
                            ) : (
                              <CustomEditableInputFieldsMoveRequest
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
                                onChange={(event) => {
                                  formik.handleChange(event);
                                  handleFieldBlur(
                                    field.label,
                                    event.target.value,
                                    index,
                                    field.freeSolo,
                                    assigneeCount,
                                    reviewersCount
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
                                reviewers={field.reviewers}
                                avatarBackgroundColors={avatarBackgroundColors}
                                assigneeCount={assigneeCount}
                                reviewersCount={reviewersCount}
                                setAssigneeCount={setAssigneeCount}
                                setReviewerCount={setReviewerCount}
                                isDate={!!field.isDate}
                                isAssignee={!!field.isAssignee}
                                handleFieldBlur={handleFieldBlur} // Pass the handleFieldBlur function as a prop
                                isDisable={!!field.isDisable}
                              />
                            );
                          })}

                          <Grid
                            xs={12}
                            md={12}
                            lg={12}
                            mt={2}
                          >
                            <FileDropzone
                              accept={{ 'image/*': [] }}
                              caption="(SVG, JPG, PNG, or gif maximum 900x400)"
                              files={files}
                              onDrop={handleFilesDrop}
                              onRemove={handleFileRemove}
                              onRemoveAll={handleFilesRemoveAll}
                            />
                            <div>
                              <Typography
                                variant="caption"
                                ml={2}
                                sx={{ fontWeight: 300 }}
                              >
                                Attach supporting documents, pictures, videos, and audio. Maximum
                                number of uploads at one time: 10
                              </Typography>
                            </div>
                          </Grid>
                          <Grid
                            xs={12}
                            md={12}
                            lg={12}
                          >
                            <Typography
                              variant="subtitle1"
                              sx={{ pb: 3 }}
                            >
                              Linkages
                            </Typography>
                            <Stack
                              spacing={2}
                              flexDirection={'row'}
                              justifyContent={'space-between'}
                              alignItems={'center'}
                            >
                              <Stack>
                                <Typography variant="body1">Link Tasks</Typography>
                              </Stack>
                              <Stack mt={'0 !important'}>
                                <Switch name="linkToggle" />
                              </Stack>
                            </Stack>
                          </Grid>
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
                height: '100%',
                ml: '8px',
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
      <Grid
        container
        mt={1}
        pt={1}
        pb={2}
        xl={12}
        lg={12}
        sx={{
          position: 'sticky',
          bottom: 0,
          width: '100%',
          backgroundColor: (theme) => (theme.palette.mode === 'dark' ? '#0B0F19' : 'neutral.50'),
          zIndex: 1,
          marginBottom: '-24px',
        }}
      >
        <Stack
          mb={1}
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
        icon={faCheckToSlot}
        iconBackgroundColor="#10b981"
        title={'Success'}
        content={
          'Move Request MR00072 created successfully. Click on the given ID to view the details or review them later'
        }
        button2Text={'OK'}
        button1Text={'Create Another Request'}
        Button2={() => {
          router.push(paths.dashboard.locations.locationAssets.index);
          // showSnackbar('success', 'Request for asset BBU-4729 relocation has been submitted!');
        }}
        Button1={() => {
          // showSnackbar('success', 'Request for asset BBU-4729 relocation submitted successfully!');
          handleDialogClose();
          router.push(paths.dashboard.locations.locationAssets.createMoveRequest.index);
        }}
      />
      <CustomDialog
        isOpen={isCancelDialogOpen}
        onClose={handleDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor="#FF1100"
        title={'Confirm Discard'}
        content={
          'Are you sure you want to discard this move request creation. All entered information will be lost.'
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setCancelDialogOpen(false);
        }}
        Button2={() => {
          // showSnackbar('error', 'Asset move request not submitted!');
          router.push(paths.dashboard.locations.locationAssets.index);
        }}
      />
    </>
  );
};

export default AssetRequestForm;
