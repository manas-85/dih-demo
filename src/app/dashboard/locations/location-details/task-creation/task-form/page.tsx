'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Autocomplete,
  Breadcrumbs,
  Button,
  Card,
  CardContent,
  Chip,
  Link,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Unstable_Grid2';
import SearchIcon from '@mui/icons-material/Search';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker/DateTimePicker';
import { paths } from 'src/paths';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/contexts/ui';
import type { File } from 'src/components/file-dropzone';
import { FileDropzone } from 'src/components/file-dropzone';
import { useRouter } from 'src/hooks/use-router';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { faLocationCheck, faTriangleExclamation } from '@fortawesome/pro-light-svg-icons';

const Page = () => {
  const TaskType = [
    {
      id: 0,
      name: 'Incidential Tasks',
    },
    {
      id: 1,
      name: 'Coordinated Tasks',
    },
    {
      id: 2,
      name: 'Planned Tasks',
    },
  ];

  const TaskForm = [
    {
      id: 0,
      name: 'Analysis Form',
    },
    {
      id: 1,
      name: 'Project Form',
    },
    {
      id: 2,
      name: 'Training Assessment Form',
    },
  ];

  const TaskSummary = [
    {
      id: 0,
      name: 'Task Analysis',
    },
    {
      id: 1,
      name: 'Cognitive and Hierarchical',
    },
  ];

  const Project = [
    {
      id: 0,
      name: 'Telenor',
    },
    {
      id: 1,
      name: 'Zong',
    },
    {
      id: 2,
      name: 'Ufone',
    },
  ];

  const Region = [
    {
      id: 0,
      name: 'North Region',
    },
    {
      id: 1,
      name: 'South Region',
    },
    {
      id: 2,
      name: 'Central Region',
    },
  ];

  const Location = [
    {
      id: 0,
      name: 'Head Office',
    },
    {
      id: 1,
      name: 'Branch Office',
    },
    {
      id: 2,
      name: 'Remote Office',
    },
  ];

  const Priority = [
    {
      id: 0,
      name: 'High-Priority',
    },
    {
      id: 1,
      name: 'Normal-Priority',
    },
    {
      id: 2,
      name: 'Low-Priority',
    },
  ];

  const WorkOrder = [
    {
      id: 0,
      name: 'Project Admin',
    },
    {
      id: 1,
      name: 'Project Manager',
    },
    {
      id: 2,
      name: 'Project User',
    },
  ];

  const Workflow = [
    {
      id: 0,
      name: 'Team Lead Admin',
    },
    {
      id: 1,
      name: 'Team Lead Manager',
    },
    {
      id: 2,
      name: 'Team Lead User',
    },
  ];

  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const router = useRouter();
  const { showSnackbar } = useUI();

  const [selectedTaskType, setSelectedTaskType] = useState<string[]>([]);
  const [selectedTaskForm, setSelectedTaskForm] = useState<string[]>([]);
  const [selectedSummary, setSelectedSummary] = useState<string[]>([]);
  const [selectedProject, setSelectedProject] = useState<string[]>([]);
  const [selectedRegion, setSelectedRegion] = useState<string[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<string[]>([]);
  const [selectedPriority, setSelectedPriority] = useState<string[]>([]);
  const [selectedWorkOrder, setSelectedWorkOrder] = useState<string[]>([]);
  const [selectedWorkflow, setSelectedWorkflow] = useState<string[]>([]);

  const [selectedAssignee, setSelectedAssignee] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState<string>('');

  const [isDialogOpen, setDialogOpen] = React.useState(false);
  const [isCancelDialogOpen, setCancelDialogOpen] = React.useState(false);

  const [files, setFiles] = useState<File[]>([]);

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

  const handleDialogClose = () => {
    setDialogOpen(false);
  };

  useEffect(() => {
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
                    href={paths.dashboard.locations.index}
                    variant="h2"
                  >
                    Locations
                  </Link>
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.locations.summary.index}
                    variant="h2"
                  >
                    FL04A
                  </Link>
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.locations.tasks.index}
                    variant="h2"
                  >
                    Task
                  </Link>
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.locations.tasks.createTask.index}
                    variant="h2"
                  >
                    Create New Task
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    Re: Scaling Project
                  </Link>
                </Breadcrumbs>
              </Stack>
            </>
          }
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <Grid
        container
        mt={3}
      >
        <Grid
          xl={11}
          lg={12}
          sx={{ margin: '0 auto' }}
        >
          <Card>
            <CardContent>
              <Grid
                container
                spacing={3}
                padding={{ xs: 0, lg: 4 }}
              >
                <Grid
                  xs={12}
                  md={4}
                  lg={4}
                >
                  <Typography variant="h6">Task Details</Typography>
                </Grid>
                <Grid
                  xs={12}
                  md={8}
                  lg={8}
                >
                  <Stack direction="row">
                    <Grid
                      container
                      spacing={3}
                    >
                      <Grid
                        lg={12}
                        xs={12}
                      >
                        <Autocomplete
                          id="role"
                          fullWidth
                          options={TaskType.map((type) => type.name).concat(selectedTaskType)}
                          onChange={(_, newValue) =>
                            setSelectedTaskType([(newValue ?? '') as string])
                          }
                          value={selectedTaskType[0]}
                          filterSelectedOptions
                          sx={{
                            '& .MuiFilledInput-root': {
                              pt: 1,
                              pb: 0,
                            },
                            '& .MuiInputBase-input': { marginTop: '8px' },
                          }}
                          ChipProps={{
                            size: 'small',
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              helperText="Select Task Type"
                              label="Task Type*"
                            />
                          )}
                          renderTags={(value) =>
                            value.map((option, index) => (
                              <Chip
                                key={index}
                                label={option}
                                onDelete={() => {
                                  const newValues = [...selectedTaskType];
                                  newValues.splice(index, 1);
                                  setSelectedTaskType(newValues);
                                }}
                                size="small"
                                sx={{ paddingLeft: '16px' }}
                              />
                            ))
                          }
                        />
                      </Grid>
                      <Grid
                        lg={12}
                        xs={12}
                      >
                        <Autocomplete
                          id="role"
                          fullWidth
                          options={TaskForm.map((type) => type.name).concat(selectedTaskForm)}
                          onChange={(_, newValue) =>
                            setSelectedTaskForm([(newValue ?? '') as string])
                          }
                          value={selectedTaskForm[0]}
                          filterSelectedOptions
                          sx={{
                            '& .MuiFilledInput-root': {
                              pt: 1,
                              pb: 0,
                            },
                            '& .MuiInputBase-input': { marginTop: '8px' },
                          }}
                          ChipProps={{
                            size: 'small',
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              helperText="Task form to be created"
                              label="Task Form*"
                            />
                          )}
                          renderTags={(value) =>
                            value.map((option, index) => (
                              <Chip
                                key={index}
                                label={option}
                                onDelete={() => {
                                  const newValues = [...selectedTaskForm];
                                  newValues.splice(index, 1);
                                  setSelectedTaskForm(newValues);
                                }}
                                size="small"
                              />
                            ))
                          }
                        />
                      </Grid>
                      <Grid
                        lg={12}
                        xs={12}
                      >
                        <Autocomplete
                          id="role"
                          fullWidth
                          options={TaskSummary.map((type) => type.name).concat(selectedSummary)}
                          onChange={(_, newValue) =>
                            setSelectedSummary([(newValue ?? '') as string])
                          }
                          value={selectedSummary[0]}
                          filterSelectedOptions
                          sx={{
                            '& .MuiFilledInput-root': {
                              pt: 1,
                              pb: 0,
                            },
                            '& .MuiInputBase-input': { marginTop: '8px' },
                          }}
                          ChipProps={{
                            size: 'small',
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              helperText="Summary of task to be performed"
                              label="Task Summary*"
                            />
                          )}
                          renderTags={(value) =>
                            value.map((option, index) => (
                              <Chip
                                key={index}
                                label={option}
                                onDelete={() => {
                                  const newValues = [...selectedSummary];
                                  newValues.splice(index, 1);
                                  setSelectedSummary(newValues);
                                }}
                                size="small"
                              />
                            ))
                          }
                        />
                      </Grid>
                      <Grid
                        lg={12}
                        xs={12}
                      >
                        <Autocomplete
                          id="role"
                          fullWidth
                          options={Project.map((type) => type.name).concat(selectedProject)}
                          onChange={(_, newValue) =>
                            setSelectedProject([(newValue ?? '') as string])
                          }
                          value={selectedProject[0]}
                          filterSelectedOptions
                          sx={{
                            '& .MuiFilledInput-root': {
                              pt: 1,
                              pb: 0,
                            },
                            '& .MuiInputBase-input': { marginTop: '8px' },
                          }}
                          ChipProps={{
                            size: 'small',
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              helperText="Project on which task needs to be performed"
                              label="Project"
                            />
                          )}
                          renderTags={(value) =>
                            value.map((option, index) => (
                              <Chip
                                key={index}
                                label={option}
                                onDelete={() => {
                                  const newValues = [...selectedProject];
                                  newValues.splice(index, 1);
                                  setSelectedProject(newValues);
                                }}
                                size="small"
                              />
                            ))
                          }
                        />
                      </Grid>
                      <Grid
                        lg={12}
                        xs={12}
                      >
                        <Autocomplete
                          id="role"
                          fullWidth
                          options={Region.map((type) => type.name).concat(selectedRegion)}
                          onChange={(_, newValue) =>
                            setSelectedRegion([(newValue ?? '') as string])
                          }
                          value={selectedRegion[0]}
                          filterSelectedOptions
                          sx={{
                            '& .MuiFilledInput-root': {
                              pt: 1,
                              pb: 0,
                            },
                            '& .MuiInputBase-input': { marginTop: '8px' },
                          }}
                          ChipProps={{
                            size: 'small',
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              helperText="Region(s) in which a task needs to be performed"
                              label="Region(s)"
                            />
                          )}
                          renderTags={(value) =>
                            value.map((option, index) => (
                              <Chip
                                key={index}
                                label={option}
                                onDelete={() => {
                                  const newValues = [...selectedRegion];
                                  newValues.splice(index, 1);
                                  setSelectedRegion(newValues);
                                }}
                                size="small"
                              />
                            ))
                          }
                        />
                      </Grid>
                      <Grid
                        lg={12}
                        xs={12}
                      >
                        <Autocomplete
                          id="role"
                          fullWidth
                          options={Location.map((type) => type.name).concat(selectedLocation)}
                          onChange={(_, newValue) =>
                            setSelectedLocation([(newValue ?? '') as string])
                          }
                          value={selectedLocation[0]}
                          filterSelectedOptions
                          sx={{
                            '& .MuiFilledInput-root': {
                              pt: 1,
                              pb: 0,
                            },
                            '& .MuiInputBase-input': { marginTop: '8px' },
                          }}
                          ChipProps={{
                            size: 'small',
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              helperText="Location(s) on which task needs to be performed"
                              label="Location(s)"
                            />
                          )}
                          renderTags={(value) =>
                            value.map((option, index) => (
                              <Chip
                                key={index}
                                label={option}
                                onDelete={() => {
                                  const newValues = [...selectedLocation];
                                  newValues.splice(index, 1);
                                  setSelectedLocation(newValues);
                                }}
                                size="small"
                              />
                            ))
                          }
                        />
                      </Grid>
                      <Grid
                        lg={12}
                        xs={12}
                      >
                        <Autocomplete
                          id="role"
                          fullWidth
                          options={Priority.map((type) => type.name).concat(selectedPriority)}
                          onChange={(_, newValue) =>
                            setSelectedPriority([(newValue ?? '') as string])
                          }
                          value={selectedPriority[0]}
                          filterSelectedOptions
                          sx={{
                            '& .MuiFilledInput-root': {
                              pt: 1,
                              pb: 0,
                            },
                            '& .MuiInputBase-input': { marginTop: '8px' },
                          }}
                          ChipProps={{
                            size: 'small',
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              helperText="Set the priority for your task i.e. High, Medium or Low"
                              label="Priority"
                            />
                          )}
                          renderTags={(value) =>
                            value.map((option, index) => (
                              <Chip
                                key={index}
                                label={option}
                                onDelete={() => {
                                  const newValues = [...selectedPriority];
                                  newValues.splice(index, 1);
                                  setSelectedPriority(newValues);
                                }}
                                size="small"
                              />
                            ))
                          }
                        />
                      </Grid>
                      <Grid
                        lg={12}
                        xs={12}
                      >
                        <Autocomplete
                          id="role"
                          fullWidth
                          options={WorkOrder.map((type) => type.name).concat(selectedWorkOrder)}
                          onChange={(_, newValue) =>
                            setSelectedWorkOrder([(newValue ?? '') as string])
                          }
                          value={selectedWorkOrder[0]}
                          filterSelectedOptions
                          sx={{
                            '& .MuiFilledInput-root': {
                              pt: 1,
                              pb: 0,
                            },
                            '& .MuiInputBase-input': { marginTop: '8px' },
                          }}
                          ChipProps={{
                            size: 'small',
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              helperText="Custom work order types created in the system to be performed via mobile application"
                              label="WO Type"
                            />
                          )}
                          renderTags={(value) =>
                            value.map((option, index) => (
                              <Chip
                                key={index}
                                label={option}
                                onDelete={() => {
                                  const newValues = [...selectedWorkOrder];
                                  newValues.splice(index, 1);
                                  setSelectedWorkOrder(newValues);
                                }}
                                size="small"
                              />
                            ))
                          }
                        />
                      </Grid>
                      <Grid
                        lg={12}
                        xs={12}
                      >
                        <Autocomplete
                          id="role"
                          fullWidth
                          options={Workflow.map((type) => type.name).concat(selectedWorkflow)}
                          onChange={(_, newValue) =>
                            setSelectedWorkflow([(newValue ?? '') as string])
                          }
                          value={selectedWorkflow[0]}
                          filterSelectedOptions
                          sx={{
                            '& .MuiFilledInput-root': {
                              pt: 1,
                              pb: 0,
                            },
                            '& .MuiInputBase-input': { marginTop: '8px' },
                          }}
                          ChipProps={{
                            size: 'small',
                          }}
                          renderInput={(params) => (
                            <TextField
                              {...params}
                              fullWidth
                              helperText="Custom work Flows created in the system to be performed via mobile application"
                              label="Work Flow"
                            />
                          )}
                          renderTags={(value) =>
                            value.map((option, index) => (
                              <Chip
                                key={index}
                                label={option}
                                onDelete={() => {
                                  const newValues = [...selectedWorkflow];
                                  newValues.splice(index, 1);
                                  setSelectedWorkflow(newValues);
                                }}
                                size="small"
                              />
                            ))
                          }
                        />
                      </Grid>
                    </Grid>
                  </Stack>
                </Grid>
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
          xl={11}
          lg={12}
          xs={12}
          sx={{ margin: '0 auto' }}
        >
          <Card>
            <CardContent>
              <Grid
                container
                spacing={3}
                padding={{ xs: 0, lg: 4 }}
              >
                <Grid
                  xs={12}
                  md={4}
                  lg={4}
                >
                  <Typography variant="h6">Assign Details</Typography>
                </Grid>
                <Grid
                  xs={12}
                  md={8}
                  lg={8}
                >
                  <Stack>
                    <Grid
                      container
                      spacing={3}
                    >
                      <Grid
                        lg={12}
                        xs={12}
                      >
                        <TextField
                          fullWidth
                          label="Assignee(s)"
                          helperText="The person(s) who will be performing the task. Max 5 Assignees."
                          value={inputValue}
                          onKeyDown={handleKeyDown}
                          onChange={(e) => setInputValue(e.target.value)}
                          InputProps={{
                            endAdornment: <SearchIcon />,
                            startAdornment: selectedAssignee.map((assignee, index) => (
                              <Chip
                                key={index}
                                label={assignee}
                                onDelete={() => handleDelete(index)}
                                size="small"
                                style={{ marginRight: '4px', marginBottom: '-20px' }}
                              />
                            )),
                          }}
                        />
                      </Grid>
                      <Grid
                        lg={12}
                        xs={12}
                      >
                        <TextField
                          fullWidth
                          helperText="Set the planned date for the task. Planned date can only be the current or any future date."
                          InputProps={{
                            inputComponent: () => (
                              <DatePicker
                                label="Planned Date"
                                sx={{
                                  width: '100%',
                                  borderColor: 'inherit',
                                  '& .MuiInputBase-root': {
                                    borderStyle: 'hidden',
                                  },
                                }}
                              />
                            ),
                          }}
                        />
                      </Grid>
                      <Grid
                        lg={12}
                        xs={12}
                      >
                        <TextField
                          fullWidth
                          helperText="Set the follow-on date for the task."
                          InputProps={{
                            inputComponent: () => (
                              <DatePicker
                                label="Follow-on Date"
                                sx={{
                                  width: '100%',
                                  borderColor: 'inherit',
                                  '& .MuiInputBase-root': {
                                    borderStyle: 'hidden',
                                  },
                                }}
                              />
                            ),
                          }}
                        />
                      </Grid>
                      <Grid
                        lg={12}
                        xs={12}
                      >
                        <TextField
                          fullWidth
                          helperText="Set the start date & time for the task."
                          InputProps={{
                            inputComponent: () => (
                              <DateTimePicker
                                label="Start Date & Time"
                                views={['year', 'month', 'day', 'hours', 'minutes']}
                                sx={{
                                  width: '100%',
                                  borderColor: 'inherit',
                                  '& .MuiInputBase-root': {
                                    borderStyle: 'hidden',
                                  },
                                }}
                              />
                            ),
                          }}
                        />
                      </Grid>
                      <Grid
                        lg={12}
                        xs={12}
                      >
                        <TextField
                          fullWidth
                          helperText="Set the end date & time for the task."
                          InputProps={{
                            inputComponent: () => (
                              <DateTimePicker
                                label="End Date & Time"
                                views={['year', 'month', 'day', 'hours', 'minutes']}
                                sx={{
                                  width: '100%',
                                  borderColor: 'inherit',
                                  '& .MuiInputBase-root': {
                                    borderStyle: 'hidden',
                                  },
                                }}
                              />
                            ),
                          }}
                        />
                      </Grid>
                      <Grid
                        lg={12}
                        xs={12}
                      >
                        <TextField
                          fullWidth
                          helperText="Due date for the task."
                          InputProps={{
                            inputComponent: () => (
                              <DatePicker
                                label="Due Date"
                                sx={{
                                  width: '100%',
                                  borderColor: 'inherit',
                                  '& .MuiInputBase-root': {
                                    borderStyle: 'hidden',
                                  },
                                }}
                              />
                            ),
                          }}
                        />
                      </Grid>
                    </Grid>
                  </Stack>
                </Grid>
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
          xl={11}
          lg={12}
          sx={{ margin: '0 auto' }}
        >
          <Card>
            <CardContent>
              <Grid
                container
                spacing={3}
                padding={{ xs: 0, lg: 4 }}
              >
                <Grid
                  xs={12}
                  md={4}
                  lg={4}
                >
                  <Typography variant="h6">Upload Documents</Typography>
                </Grid>
                <Grid
                  xs={12}
                  md={8}
                  lg={8}
                >
                  <FileDropzone
                    accept={{ 'image/*': [] }}
                    caption="(SVG, JPG, PNG, or gif maximum 900x400)"
                    files={files}
                    onDrop={handleFilesDrop}
                    onRemove={handleFileRemove}
                    onRemoveAll={handleFilesRemoveAll}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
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
          backgroundColor: (theme) => theme.palette.background.default,
          zIndex: 1,
          marginBottom: '-24px',
        }}
      >
        <Stack
          display="flex"
          direction="row"
          width="95%"
          mb={0}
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
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            onClick={() => {
              setDialogOpen(true);
            }}
          >
            Save
          </Button>
        </Stack>
      </Grid>
      <CustomDialog
        isOpen={isDialogOpen}
        onClose={handleDialogClose}
        icon={faLocationCheck}
        iconBackgroundColor="#10b981"
        title={'Location Task Created Successfully'}
        content={
          'Location task has been created successfully. Click on the Location ID to view task details or navigate back to the Location Listing Page.'
        }
        button1Text={'OK'}
        button2Text={'Create Another Location'}
        Button1={() => {
          router.push(paths.dashboard.locations.tasks.index);
          showSnackbar('success', 'Location Task saved Successfully!');
        }}
        Button2={() => {
          showSnackbar('success', 'Location Task saved Successfully!');
          router.push(paths.dashboard.locations.tasks.createTask.index);
        }}
      />
      <CustomDialog
        isOpen={isCancelDialogOpen}
        onClose={handleDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor="#f79009"
        title={'Discard Changes ?'}
        content={'Do you want to cancel without creating the Location Task?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setCancelDialogOpen(false);
        }}
        Button2={() => {
          showSnackbar('warning', 'Location Task not created!');
          router.push(paths.dashboard.locations.tasks.index);
        }}
      />
    </>
  );
};

export default Page;
